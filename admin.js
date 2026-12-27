/* صفحهٔ مدیریت: همه‌چیز از طریق /api/admin ذخیره می‌شود */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
let token='',data,sha,files=new Map(),changed=false;
const say=(t,keep)=>{const m=$('#msg');m.textContent=t;m.hidden=false;clearTimeout(say.t);if(!keep)say.t=setTimeout(()=>m.hidden=true,7000)};
const store={get:()=>{try{return localStorage.getItem('session')}catch(e){return null}},set:v=>{try{v?localStorage.setItem('session',v):localStorage.removeItem('session')}catch(e){}}};

async function api(action,body={}){
 let r,j;
 try{r=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,token,...body})});j=await r.json()}
 catch(e){throw new Error('سرور جواب نداد. سایت باید روی Vercel منتشر شده باشه.')}
 if(!r.ok){const err=new Error(j.error||'خطا');err.status=r.status;throw err}
 return j;
}
const show=id=>{['wait','signup','login','recover','code','panel'].forEach(x=>$('#'+x).hidden=x!==id);$('#auth').hidden=id==='panel'};
/* هر بخش یک صفحهٔ جدا؛ دکمهٔ Back مرورگر هم کار می‌کند */
let owner=false,group=0;
function route(){
 let k=location.hash.slice(2)||'home';if(!$('#page-'+k)||(k==='admins'&&!owner))k='home';
 $$('.page').forEach(p=>p.hidden=p.id!=='page-'+k);
 $$('#nav a').forEach(a=>a.classList.toggle('on',a.hash==='#/'+k));
 scrollTo(0,0);
}
addEventListener('hashchange',route);
function counts(){for(const k of ['products','models','services'])$(`[data-count=${k}]`).textContent=data[k].length.toLocaleString('fa-IR')}
function pickGroup(n){group=n;$$('#chips button').forEach((b,i)=>b.classList.toggle('on',i===n));$$('#texts>div').forEach((d,i)=>d.hidden=i!==n)}
$$('[data-show]').forEach(b=>b.onclick=()=>show(b.dataset.show));

/* ثبت‌نام، ورود، بازیابی */
$$('form[data-action]').forEach(form=>form.onsubmit=async e=>{
 e.preventDefault();const b=Object.fromEntries(new FormData(form)),btn=form.querySelector('.main');
 if('repeat' in b&&b.repeat!==b.password)return say('رمز و تکرارش یکی نیستن.');
 btn.disabled=true;say('کمی صبر کن…',true);
 try{
  const r=await api(form.dataset.action,b);token=r.token;store.set(token);form.reset();$('#msg').hidden=true;
  if(r.recovery){$('#recovery').value=r.recovery;$('#who').textContent=r.username?`نام کاربری تو: ${r.username}`:'';show('code')}else await enter();
 }catch(err){say(err.message)}
 btn.disabled=false});
$('#copyCode').onclick=()=>navigator.clipboard.writeText($('#recovery').value).then(()=>say('کپی شد.'),()=>say('کد رو دستی کپی کن.'));
$('#gotIt').onclick=()=>enter().catch(e=>say(e.message));
$('#logout').onclick=()=>{store.set(null);changed=false;location.reload()};

async function enter(){
 const r=await api('load');sha=r.sha;
 data=structuredClone({...SHOP,...r.data});data.texts={...data.texts};data.colors={...data.colors};data.servicePrices=[...data.servicePrices||[]];
 $('#account').email.value=r.email;$('#account').username.value=r.username;
 owner=r.owner;$('#adminsBox').hidden=$('[data-owner]').hidden=!owner;$('#hello').textContent=r.username;admins(r.admins);
 show('panel');fill();draw();route();
}
function touch(){changed=true;$('#save').disabled=false;$('#state').textContent='تغییرات هنوز منتشر نشده‌اند';counts()}

/* فیلدهای ساده */
const preview=p=>files.get(p)?.url||p;
function fill(){
 $$('[data-k]').forEach(i=>{i.value=data[i.dataset.k]??'';i.oninput=()=>{data[i.dataset.k]=i.value;touch()}});
 $$('[data-color]').forEach(i=>{i.value=data.colors[i.dataset.color]||i.dataset.def;i.oninput=()=>{data.colors[i.dataset.color]=i.value;touch()}});
 $('#logoNow').src=preview(data.logo||'images/logo.webp');
 $('#days').replaceChildren(el('legend',{textContent:'روزهای تعطیل'}),...[[6,'شنبه'],[0,'یکشنبه'],[1,'دوشنبه'],[2,'سه‌شنبه'],[3,'چهارشنبه'],[4,'پنجشنبه'],[5,'جمعه']].map(([n,name])=>
  el('label',{className:'row'},el('input',{type:'checkbox',checked:(data.closedDays||[]).includes(n),onchange(){data.closedDays=(data.closedDays||[]).filter(x=>x!==n).concat(this.checked?n:[]);touch()}}),name)));
 $('#chips').replaceChildren(...TEXT_LIST.map(([title],i)=>el('button',{type:'button',textContent:title,onclick:()=>pickGroup(i)})));
 $('#texts').replaceChildren(...TEXT_LIST.map(([title,items])=>el('div',{className:'card'},el('h3',{textContent:title}),...items.map(([k,label,def])=>
  el('label',{},label,el('textarea',{rows:def.length>40?3:1,value:data.texts[k]??def,oninput(){if(this.value===def)delete data.texts[k];else data.texts[k]=this.value;touch()}}))))));
 pickGroup(group);
}
$('#resetColors').onclick=()=>{data.colors={};fill();touch()};

/* لیست‌ها */
const field=(obj,k,label)=>el('label',{},label,el('input',{value:obj[k]??'',oninput(){obj[k]=this.value;touch()}}));
const picker=(label,accept,multiple,done)=>el('label',{},label,el('input',{type:'file',accept,multiple,async onchange(){
 if(!this.files.length)return;say('در حال آماده کردن فایل…',true);
 try{await done([...this.files]);touch();draw();say('آماده شد. برای انتشار «ذخیره و انتشار» رو بزن.')}catch(e){say(e.message)}}}));
function tools(list,i,extra){
 const move=d=>()=>{const j=i+d;if(j<0||j>=list.length)return;for(const a of [list,extra])if(a)[a[i],a[j]]=[a[j],a[i]];touch();draw()};
 return el('div',{className:'tools'},el('button',{type:'button',textContent:'↑',ariaLabel:'بالاتر',onclick:move(-1)}),el('button',{type:'button',textContent:'↓',ariaLabel:'پایین‌تر',onclick:move(1)}),
  el('button',{type:'button',className:'del',textContent:'حذف',onclick(){
   if(!this.dataset.sure){this.dataset.sure=1;this.textContent='مطمئنی؟ دوباره بزن';setTimeout(()=>{delete this.dataset.sure;this.textContent='حذف'},3000);return}
   list.splice(i,1);extra?.splice(i,1);touch();draw()}}));
}
const thumb=p=>p?el('img',{src:preview(p),alt:''}):el('span',{className:'ph',textContent:'بدون عکس'});
function draw(){
 counts();
 $('#products').replaceChildren(...data.products.map((p,i)=>el('div',{className:'item'},thumb(p.images[0]),el('div',{},
  field(p,'name','اسم'),field(p,'about','توضیح'),field(p,'price','قیمت (خالی = در دایرکت)'),
  picker(p.images.length?'عوض کردن عکس‌ها (تا ۴)':'انتخاب عکس (تا ۴)','image/*',true,async f=>{const out=[];for(const x of f.slice(0,4))out.push(await photo(x));p.images=out}),
  tools(data.products,i)))));
 $('#models').replaceChildren(...data.models.map((m,i)=>el('div',{className:'item'},thumb(m.poster),el('div',{},
  field(m,'name','اسم مدل'),picker('عکس یا ویدئوی mp4 (تا ۲۰ مگ)','image/*,video/mp4',false,([f])=>media(m,f)),tools(data.models,i)))));
 $('#services').replaceChildren(...data.services.map((name,i)=>el('div',{className:'item'},el('div',{},
  el('label',{},'اسم خدمت',el('input',{value:name,oninput(){data.services[i]=this.value;touch()}})),
  field(data.servicePrices,i,'قیمت (خالی = در دایرکت)'),tools(data.services,i,data.servicePrices)))));
}
$$('[data-add]').forEach(b=>b.onclick=()=>{const k=b.dataset.add;
 data[k].push(k==='products'?{name:'',about:'',images:[]}:k==='models'?{name:''}:'');if(k==='services')data.servicePrices[data[k].length-1]='';touch();draw()});

/* فایل‌ها: عکس‌ها قبل از آپلود کوچک می‌شوند */
const newName=ext=>`uploads/${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}.${ext}`;
function keep(blob,ext){const p=newName(ext);files.set(p,{blob,url:URL.createObjectURL(blob)});return p}
async function image(file){const img=new Image();img.src=URL.createObjectURL(file);try{await img.decode()}catch(e){throw new Error('این عکس باز نشد؛ JPG یا PNG انتخاب کن.')}return img}
async function shrink(src,w,h,max=1200,type='image/webp'){
 const k=Math.min(1,max/Math.max(w,h)),c=el('canvas',{width:Math.round(w*k),height:Math.round(h*k)});
 c.getContext('2d').drawImage(src,0,0,c.width,c.height);
 const to=t=>new Promise(ok=>c.toBlob(ok,t,.84));
 let b=await to(type);if(!b||b.type!==type)b=await to('image/png');
 return keep(b,b.type.split('/')[1]);
}
const photo=async file=>{const i=await image(file);return shrink(i,i.naturalWidth,i.naturalHeight)};
function poster(file){return new Promise(ok=>{
 const v=el('video',{muted:true,playsInline:true,preload:'auto',src:URL.createObjectURL(file)});
 const fail=setTimeout(()=>ok(''),8000);
 v.onloadeddata=()=>v.currentTime=Math.min(.5,v.duration/2||0);
 v.onseeked=()=>{clearTimeout(fail);shrink(v,v.videoWidth,v.videoHeight).then(ok,()=>ok(''))};
 v.onerror=()=>{clearTimeout(fail);ok('')};v.load()})}
async function media(m,file){
 if(file.type.startsWith('video/')){
  if(file.type!=='video/mp4')throw new Error('ویدئو باید mp4 باشه.');
  if(file.size>20*1024*1024)throw new Error('ویدئو بیشتر از ۲۰ مگابایته.');
  m.video=keep(file,'mp4');m.poster=await poster(file);
 }else{m.poster=await photo(file);delete m.video}
}
$('#logo').onchange=async function(){
 if(!this.files[0])return;
 try{const i=await image(this.files[0]),w=i.naturalWidth,h=i.naturalHeight;
  data.logo=await shrink(i,w,h,640);data.logoSmall=await shrink(i,w,h,96);data.icon=await shrink(i,w,h,180,'image/png');
  $('#logoNow').src=preview(data.logo);touch()}catch(e){say(e.message)}};

/* آپلود تکه‌تکه، چون هر درخواست Vercel محدودیت حجم دارد */
const b64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(blob)});
const CHUNK=3*1024*1024;
async function upload(blob){
 const shas=[];for(let at=0;at<blob.size;at+=CHUNK)shas.push((await api('blob',{content:await b64(blob.slice(at,at+CHUNK))})).sha);
 return shas.length===1?shas[0]:(await api('join',{shas})).sha;
}
$('#save').onclick=async()=>{
 $('#save').disabled=true;
 try{
  const used=JSON.stringify(data),fresh=[...files.keys()].filter(p=>used.includes(p)&&!files.get(p).sha);
  let n=0;for(const p of fresh){say(`در حال آپلود فایل ${++n} از ${fresh.length}…`,true);files.get(p).sha=await upload(files.get(p).blob)}
  say('در حال ذخیره…',true);
  const map=Object.fromEntries([...files].filter(([p,f])=>f.sha&&used.includes(p)).map(([p,f])=>[p,f.sha]));
  const r=await api('publish',{data,files:map,sha});sha=r.sha;
  if(JSON.stringify(data)===used){data=r.data;data.texts={...data.texts};data.colors={...data.colors};data.servicePrices=[...data.servicePrices||[]];changed=false;$('#state').textContent='تغییری ذخیره‌نشده نداری';fill();draw()}
  else $('#save').disabled=false;
  say('ذخیره شد. سایت تا یکی دو دقیقهٔ دیگه به‌روز می‌شه.');
 }catch(e){say(e.message);$('#save').disabled=false}
};
$('#account').onsubmit=async e=>{
 e.preventDefault();const b=Object.fromEntries(new FormData(e.target));
 if(b.password!==b.repeat)return say('رمز و تکرارش یکی نیستن.');
 try{token=(await api('account',b)).token;store.set(token);e.target.current.value=e.target.password.value=e.target.repeat.value='';say('حساب به‌روز شد.')}catch(err){say(err.message)}};
function admins(list){
 $('#admins').replaceChildren(...list.map(u=>el('div',{className:'item'},el('div',{},el('b',{textContent:u.username+(u.owner?' (مدیر اصلی)':'')}),el('bdi',{textContent:u.email}),
  ...(u.owner?[]:[el('button',{type:'button',className:'del',textContent:'حذف',async onclick(){
   if(!this.dataset.sure){this.dataset.sure=1;this.textContent='مطمئنی؟ دوباره بزن';setTimeout(()=>{delete this.dataset.sure;this.textContent='حذف'},3000);return}
   try{admins((await api('removeAdmin',{id:u.id})).admins);say('حذف شد.')}catch(e){say(e.message)}}})])))));
}
$('#addAdmin').onsubmit=async e=>{
 e.preventDefault();const f=e.target,btn=f.querySelector('button:not(.eye)');btn.disabled=true;
 try{const r=await api('addAdmin',Object.fromEntries(new FormData(f)));f.reset();admins(r.admins);
  $('#newCode output').value=r.recovery;$('#newCode').hidden=false;say('ادمین اضافه شد.')}catch(err){say(err.message)}
 btn.disabled=false};
addEventListener('beforeunload',e=>{if(changed)e.preventDefault()});

(async()=>{
 try{
  token=store.get()||'';
  if(token)try{return await enter()}catch(e){if(e.status!==401)throw e;token='';store.set(null)}
  show((await api('status')).hasAccount?'login':'signup');
 }catch(e){$('#wait').textContent=e.message}
})();

/* دکمهٔ چشم: دیدن یا پنهان کردن رمز و کد */
$$('input[type=password],input[name=code]').forEach(input=>{
 const eye=p=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>${p?'<path d="M4 4l16 16"/>':''}</svg>`;
 const btn=el('button',{type:'button',className:'eye'}),wrap=el('span',{className:'secret'});
 const set=visible=>{input.type=visible?'text':'password';btn.innerHTML=eye(visible);btn.ariaLabel=visible?'پنهان کردن':'نمایش';btn.ariaPressed=visible};
 input.autocapitalize='off';input.spellcheck=false;input.dir='ltr';
 input.before(wrap);wrap.append(input,btn);set(false);
 btn.onclick=()=>set(input.type==='password');
 input.form.addEventListener('reset',()=>set(false));
 input.form.addEventListener('submit',()=>set(false));
});
