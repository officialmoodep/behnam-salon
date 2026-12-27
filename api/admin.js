/* سرور صفحهٔ مدیریت. متغیرهای لازم در Vercel: GITHUB_TOKEN و ADMIN_SECRET */
const crypto=require('crypto');
const env=process.env;
const API=env.GITHUB_API||'https://api.github.com';
const repo=()=>env.GITHUB_REPO||`${env.VERCEL_GIT_REPO_OWNER}/${env.VERCEL_GIT_REPO_SLUG}`;

class Fail extends Error{constructor(msg,status=400){super(msg);this.status=status}}
async function gh(path,method='GET',body){
 const r=await fetch(`${API}/repos/${repo()}${path}`,{method,cache:'no-store',
  headers:{Authorization:`Bearer ${env.GITHUB_TOKEN}`,Accept:'application/vnd.github+json','User-Agent':'shop-admin'},
  body:body&&JSON.stringify(body)});
 if(!r.ok)throw new Fail({401:'GITHUB_TOKEN درست نیست یا تاریخش گذشته.',403:'GITHUB_TOKEN اجازهٔ نوشتن ندارد.',404:'مخزن GitHub پیدا نشد.',422:'هم‌زمان تغییر دیگه‌ای ثبت شده؛ دوباره امتحان کن.'}[r.status]||`خطای GitHub (${r.status})`,502);
 return r.json();
}
async function snapshot(){
 const branch=env.GITHUB_BRANCH||env.VERCEL_GIT_COMMIT_REF||(await gh('')).default_branch;
 const head=(await gh(`/git/ref/heads/${branch}`)).object.sha;
 const tree=(await gh(`/git/commits/${head}`)).tree.sha;
 const list=(await gh(`/git/trees/${tree}?recursive=1`)).tree;
 const page=list.filter(f=>/(^|\/)data\.js$/.test(f.path)).sort((a,b)=>a.path.length-b.path.length)[0];
 if(!page)throw new Fail('فایل data.js توی مخزن پیدا نشد.',502);
 const dir=page.path.slice(0,-'data.js'.length);
 const find=p=>list.find(f=>f.path===dir+p);
 const read=async p=>{const f=find(p);return f?Buffer.from((await gh(`/git/blobs/${f.sha}`)).content,'base64').toString('utf8'):null};
 return{branch,head,tree,list,dir,find,read};
}
const makeBlob=async(content,encoding='utf-8')=>(await gh('/git/blobs','POST',{content,encoding})).sha;
async function commit(s,files,message){
 const tree=Object.entries(files).map(([p,sha])=>({path:s.dir+p,mode:'100644',type:'blob',sha}));
 const t=(await gh('/git/trees','POST',{base_tree:s.tree,tree})).sha;
 const c=(await gh('/git/commits','POST',{message,tree:t,parents:[s.head]})).sha;
 await gh(`/git/refs/heads/${s.branch}`,'PATCH',{sha:c});
}

/* حساب مدیر: رمزنگاری‌شده در account.enc (روی سایت منتشر نمی‌شود) */
const key=()=>crypto.createHash('sha256').update('enc:'+env.ADMIN_SECRET).digest();
function seal(o){const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key(),iv);
 const d=Buffer.concat([c.update(JSON.stringify(o)),c.final()]);return Buffer.concat([iv,c.getAuthTag(),d]).toString('base64')}
function open(t){try{const b=Buffer.from(t,'base64'),d=crypto.createDecipheriv('aes-256-gcm',key(),b.subarray(0,12));
 d.setAuthTag(b.subarray(12,28));return JSON.parse(Buffer.concat([d.update(b.subarray(28)),d.final()]))}catch(e){return null}}
const hash=(p,salt=crypto.randomBytes(16).toString('hex'))=>salt+':'+crypto.scryptSync(String(p),salt,64).toString('hex');
const same=(a,b)=>{const x=crypto.createHash('sha256').update(String(a)).digest(),y=crypto.createHash('sha256').update(String(b)).digest();return crypto.timingSafeEqual(x,y)};
const check=(p,h)=>same(hash(p,h.split(':')[0]),h);
const sign=s=>crypto.createHmac('sha256',env.ADMIN_SECRET).update(s).digest('base64url');
const session=u=>{const p=Buffer.from(JSON.stringify({i:u.id,v:u.ver,exp:Date.now()+7*864e5})).toString('base64url');return p+'.'+sign(p)};
function verify(token,a){const [p,s]=String(token||'').split('.');
 if(!a||!p||!s||!same(sign(p),s))throw new Fail('دوباره وارد شو.',401);
 const d=JSON.parse(Buffer.from(p,'base64url')),u=a.users.find(x=>x.id===d.i);
 if(!u||d.exp<Date.now()||d.v!==u.ver)throw new Fail('دوباره وارد شو.',401);return u}
function ownerOnly(token,a){const u=verify(token,a);if(!u.owner)throw new Fail('فقط مدیر اصلی اجازه دارد.',403);return u}
function free(a,f,self){if(a.users.some(u=>u!==self&&(u.email===f.email||low(u.username)===low(f.username))))throw new Fail('این جیمیل یا نام کاربری قبلاً ثبت شده.')}
function makeUser(f,password,owner){const recovery=newRecovery();return{recovery,user:{id:crypto.randomUUID(),...f,pass:hash(strong(password)),recovery:hash(recovery),ver:Date.now(),owner}}}
const list=a=>a.users.map(u=>({id:u.id,username:u.username,email:u.email,owner:u.owner}));
const newRecovery=()=>crypto.randomBytes(9).toString('hex').match(/.{6}/g).join('-');
const low=v=>String(v||'').trim().toLowerCase();
function fields(b){
 const email=low(b.email),username=String(b.username||'').trim();
 if(!/^[^\s@]+@gmail\.com$/.test(email))throw new Fail('یک آدرس جیمیل درست وارد کن.');
 if(!/^[\w.\-\u0600-\u06ff]{3,30}$/.test(username))throw new Fail('نام کاربری ۳ تا ۳۰ حرف و بدون فاصله باشه.');
 return{email,username};
}
const strong=p=>{if(String(p||'').length<8)throw new Fail('رمز عبور حداقل ۸ حرف باشه.');return String(p)};
async function saveAccount(s,a){await commit(s,{'account.enc':await makeBlob(seal(a))},'update admin account')}
const wrong=async msg=>{await new Promise(r=>setTimeout(r,1500));throw new Fail(msg,403)};

/* پاک‌سازی محتوا قبل از ذخیره */
const clean=v=>typeof v==='string'?v.replace(/[<>"`\\]/g,'').trim():Array.isArray(v)?v.map(clean):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[clean(k),clean(x)])):v;
const latin=s=>String(s??'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).trim();
function content(d){
 const o=clean(d);
 o.name=String(o.name||'');if(!o.name)throw new Fail('اسم سایت خالیه.');
 o.phone=latin(o.phone).replace(/[^\d+]/g,'');if(!o.phone)throw new Fail('شمارهٔ تماس خالیه.');
 o.instagram=String(o.instagram||'').replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/^@/,'').split(/[/?]/)[0];
 o.open=+latin(o.open);o.close=+latin(o.close);
 if(!(o.open>=0&&o.open<o.close&&o.close<=24))throw new Fail('ساعت باز و بسته شدن رو درست وارد کن.');
 if(o.mapLink&&!/^https:\/\//.test(o.mapLink))throw new Fail('لینک مسیریابی باید با https:// شروع بشه.');
 for(const c of Object.values(o.colors||{}))if(!/^#[0-9a-f]{6}$/i.test(c))throw new Fail('رنگ درست نیست.');
 if([...o.products,...o.models].some(x=>!x.name))throw new Fail('یکی از محصول‌ها یا مدل‌ها اسم نداره.');
 if(o.products.some(p=>!p.images?.length))throw new Fail('هر محصول حداقل یک عکس لازم داره.');
 return o;
}
const UPLOAD=/^uploads\/[a-z0-9-]+\.(webp|jpg|png|mp4)$/,SHA=/^[0-9a-f]{40}$/;

const actions={
 async status({s,a}){return{hasAccount:!!a}},
 async signup({s,a,b}){
  if(a)throw new Fail('قبلاً ثبت‌نام شده؛ وارد شو.');
  if(!same(b.code,env.ADMIN_SECRET))await wrong('کد فعال‌سازی درست نیست.');
  const {user,recovery}=makeUser(fields(b),b.password,true);
  await saveAccount(s,{users:[user]});return{token:session(user),recovery};
 },
 async login({a,b}){
  if(!a)throw new Fail('هنوز ثبت‌نام نشده.');
  const id=low(b.id),u=a.users.find(x=>low(x.username)===id||x.email===id);
  if(!u||!check(String(b.password),u.pass))await wrong('نام کاربری یا رمز عبور اشتباهه.');
  return{token:session(u)};
 },
 async recover({s,a,b}){
  if(!a)throw new Fail('هنوز ثبت‌نام نشده.');
  const code=String(b.code||'').trim(),master=same(code,env.ADMIN_SECRET);
  let u=a.users.find(x=>x.email===low(b.email));
  if(master)u=u||a.users.find(x=>x.owner);
  else if(!u||!check(code.toLowerCase(),u.recovery))await wrong('جیمیل یا کد بازیابی اشتباهه.');
  const recovery=newRecovery();Object.assign(u,{pass:hash(strong(b.password)),recovery:hash(recovery),ver:Date.now()});
  await saveAccount(s,a);return{token:session(u),recovery,username:u.username};
 },
 async account({s,a,b}){
  const u=verify(b.token,a);
  if(!check(String(b.current),u.pass))await wrong('رمز فعلی اشتباهه.');
  const f=fields(b);free(a,f,u);Object.assign(u,f,{ver:Date.now()});
  if(b.password)u.pass=hash(strong(b.password));
  await saveAccount(s,a);return{token:session(u)};
 },
 async addAdmin({s,a,b}){
  ownerOnly(b.token,a);
  if(a.users.length>=10)throw new Fail('حداکثر ۱۰ ادمین.');
  const f=fields(b);free(a,f);
  const {user,recovery}=makeUser(f,b.password,false);a.users.push(user);
  await saveAccount(s,a);return{recovery,admins:list(a)};
 },
 async removeAdmin({s,a,b}){
  ownerOnly(b.token,a);
  const u=a.users.find(x=>x.id===b.id);
  if(!u||u.owner)throw new Fail('این حساب حذف نمی‌شه.');
  a.users=a.users.filter(x=>x!==u);
  await saveAccount(s,a);return{admins:list(a)};
 },
 async load({s,a,b}){
  const u=verify(b.token,a);
  const text=await s.read('data.js'),m=text.match(/Object\.assign\(SHOP,([\s\S]*)\);\s*$/);
  if(!m)throw new Fail('فایل data.js خرابه.',502);
  return{data:JSON.parse(m[1]),sha:s.find('data.js').sha,username:u.username,email:u.email,owner:u.owner,admins:u.owner?list(a):[]};
 },
 async blob({a,b}){verify(b.token,a);return{sha:await makeBlob(String(b.content),'base64')}},
 async join({a,b}){
  verify(b.token,a);
  if(!Array.isArray(b.shas)||b.shas.length>10||!b.shas.every(x=>SHA.test(x)))throw new Fail('فایل درست آپلود نشد.');
  const parts=[];for(const x of b.shas)parts.push(Buffer.from((await gh(`/git/blobs/${x}`)).content,'base64'));
  return{sha:await makeBlob(Buffer.concat(parts).toString('base64'),'base64')};
 },
 async publish({s,a,b}){
  verify(b.token,a);
  if(s.find('data.js').sha!==b.sha)throw new Fail('از جای دیگه‌ای تغییر ثبت شده. صفحه رو تازه کن.',409);
  const out=content(b.data),used=new Set(JSON.stringify(out).match(/uploads\/[a-z0-9-]+\.\w+/g)||[]),files={};
  for(const [p,sha] of Object.entries(b.files||{}))if(used.has(p)&&UPLOAD.test(p)&&SHA.test(sha))files[p]=sha;
  for(const p of used)if(!files[p]&&!s.find(p))throw new Fail('یکی از فایل‌ها آپلود نشده.');
  s.list.filter(f=>f.type==='blob'&&f.path.startsWith(s.dir+'uploads/')&&!used.has(f.path.slice(s.dir.length))).forEach(f=>files[f.path.slice(s.dir.length)]=null);
  const sha=await makeBlob(`/* این فایل را صفحهٔ مدیریت (admin.html) می‌سازد؛ دستی تغییرش ندهید */\nObject.assign(SHOP,${JSON.stringify(out,null,1)});\n`);
  await commit(s,{...files,'data.js':sha},'update shop content from admin page');
  return{sha,data:out};
 }
};


module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 try{
  if(req.method!=='POST')throw new Fail('فقط POST.',405);
  if(!env.GITHUB_TOKEN||!env.ADMIN_SECRET||env.ADMIN_SECRET.length<12)throw new Fail('تنظیمات سرور کامل نیست: GITHUB_TOKEN و ADMIN_SECRET (حداقل ۱۲ حرف) را در Vercel بگذار و دوباره Deploy کن.',500);
  const b=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
  if(!Object.hasOwn(actions,b.action))throw new Fail('درخواست نامعتبر.');
  const s=await snapshot(),enc=await s.read('account.enc'),a=enc?open(enc):null;
  res.status(200).json(await actions[b.action]({s,a,b}));
 }catch(e){res.status(e.status||500).json({error:e instanceof Fail?e.message:'خطای سرور.'})}
};
