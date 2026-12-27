/* متن‌ها و قیمت‌ها در config.js هستند */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=v=>Math.min(1,Math.max(0,v)), ease=v=>v*v*(3-2*v);

const T=(k,vars={})=>String(SHOP.texts?.[k]??TEXTS[k]??'').replace(/\{(\w+)\}/g,(m,n)=>n==='name'?SHOP.name:vars[n]??m);
$$('.shop').forEach(e=>e.textContent=SHOP.name);
/* متن‌ها، لوگو و رنگ‌هایی که از صفحهٔ مدیریت عوض شده‌اند */
$$('[data-t]').forEach(e=>{e.textContent='';T(e.dataset.t).split('*').forEach((part,i)=>{if(i%2){const m=document.createElement('em');m.textContent=part;e.append(m)}else e.append(part)})});
for(const [file,path] of [['images/logo.webp',SHOP.logo],['images/logo-sm.webp',SHOP.logoSmall],['images/icon.png',SHOP.icon]])
 if(path)$$(`[src="${file}"],link[href="${file}"]`).forEach(e=>e[e.tagName==='LINK'?'href':'src']=path);
$$('img[alt="Behnam Salon"]').forEach(e=>e.alt=SHOP.name);
{const c=SHOP.colors||{},set=(k,v)=>document.documentElement.style.setProperty(k,v);
 if(c.bg){set('--g',c.bg);$('meta[name="theme-color"]').content=c.bg}
 if(c.text)set('--cream',c.text);
 if(c.accent){set('--brass',c.accent);set('--gold',`linear-gradient(135deg,color-mix(in srgb,${c.accent} 65%,#000),color-mix(in srgb,${c.accent} 45%,#fff) 45%,${c.accent} 70%,color-mix(in srgb,${c.accent} 60%,#fff))`)}
 set('--soon',JSON.stringify(T('soon')))}
document.title=T($('#home')?'titleHome':$('#video')?'titleModels':'titleShop');
$('meta[name="description"]').content=T('description');
/* قیمت‌ها نمایش داده نمی‌شوند: اسپویلری که به دایرکت اینستاگرام می‌رود */
const spoil=name=>{const inner=`<span class="dust" aria-hidden="true">۰۰۰٬۰۰۰</span><small>${T('priceDm')}</small>`,label=`aria-label="قیمت ${name} در دایرکت اینستاگرام"`;
 return SHOP.instagram?`<a class="spoil" ${label} href="https://ig.me/m/${SHOP.instagram}" target="_blank" rel="noopener">${inner}</a>`:`<button type="button" class="spoil" ${label} data-ask>${inner}</button>`};
const priced=(name,price)=>price?`<b class="price">${price}</b>`:spoil(name);
if($('#services'))$('#services').innerHTML=SHOP.services.map((n,i)=>`<li><span>${n}</span><i></i>${priced(n,SHOP.servicePrices?.[i])}</li>`).join('');
document.addEventListener('click',e=>{if(e.target.closest('[data-ask]'))toast(`${T('askPrice')}<br><bdi dir="ltr">${SHOP.phone}</bdi>`)});
const card=(p,i)=>`<article class="card"><div class="pic"><img src="${p.images[0]}" alt="${p.name}" loading="lazy" decoding="async"></div>${p.images.length>1?`<div class="thumbs">${p.images.map((u,j)=>`<button type="button" data-img="${u}" aria-label="عکس ${j+1}"><img src="${u}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>`:''}<h3>${p.name}</h3><p>${p.about||''}</p><strong>${priced(p.name,p.price)}</strong><button type="button" class="btn" data-i="${i}">${T('order')}</button></article>`;
['#grid','#samples'].forEach(id=>{if($(id))$(id).innerHTML=SHOP.products.slice(0,id==='#samples'?4:undefined).map(card).join('')});
document.addEventListener('click',e=>{const t=e.target.closest('[data-img]');if(t)t.closest('.card').querySelector('.pic img').src=t.dataset.img});
if($('#tape'))$('#tape').innerHTML=`<span>${T('tape')}</span>`.repeat(8);

/* پیام‌ها: با دکمهٔ بستن، و خودشان بعد از چند ثانیه می‌روند */
let tm,tmOut;
function closeToast(){const t=$('#toast');clearTimeout(tm);t.classList.add('out');tmOut=setTimeout(()=>t.hidden=true,220)}
function toast(h){const t=$('#toast'),call=h.includes(SHOP.phone),stay=h.includes('<textarea');
 clearTimeout(tm);clearTimeout(tmOut);
 t.innerHTML=`<button type="button" class="tx" aria-label="بستن">✕</button><div class="tm">${h}</div>${call?`<div class="ta"><a class="btn" href="tel:${SHOP.phone}">تماس</a><button type="button" class="btn ghost" data-copyphone>کپی شماره</button></div>`:''}${stay?'':'<i class="tl"></i>'}`;
 t.style.setProperty('--life',call?'6s':'3.5s');
 t.hidden=true;t.classList.remove('out','held');void t.offsetWidth;t.hidden=false;
 if(!stay)tm=setTimeout(closeToast,call?6000:3500)}
if($('#toast')){
 /* لمسِ پیام آن را نگه می‌دارد */
 $('#toast').addEventListener('pointerdown',()=>{clearTimeout(tm);$('#toast').classList.add('held')});
 $('#toast').addEventListener('click',e=>{if(e.target.closest('.tx'))closeToast();
  else if(e.target.closest('[data-copyphone]'))copy(SHOP.phone).then(()=>toast('شماره کپی شد.'),()=>toast('شماره رو نگه دار و کپی کن.'))});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#toast').hidden)closeToast()})}
const copy=t=>navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject();
const dm=()=>SHOP.instagram?`<a href="https://ig.me/m/${SHOP.instagram}" target="_blank" rel="noopener">باز کردن دایرکت</a>`:'';
document.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const p=SHOP.products[b.dataset.i];
 if(!SHOP.instagram){toast(`${T('askOrder',{item:p.name})}<br><bdi dir="ltr">${SHOP.phone}</bdi>`);return}
 const msg=T('msgOrder',{item:p.name});
 copy(msg).then(()=>toast(`متن سفارش کپی شد. ${dm()} و Paste کن.`),()=>toast(`این متن رو در دایرکت بفرست:<textarea readonly rows="2">${msg}</textarea>${dm()}`))});

/* تماس، شبکه‌ها، نقشه */
if($('#call2'))$('#call2').href='tel:'+SHOP.phone;
if($('#contact')){
$('#addr').textContent=SHOP.address;$('#hours').textContent=SHOP.hours||'';$('#phoneText').textContent=SHOP.phone;
$('#call').href='tel:'+SHOP.phone;
if(SHOP.instagram)$('#ig').href='https://instagram.com/'+SHOP.instagram;else $('#ig').hidden=true;
$('#copy').onclick=()=>copy(SHOP.phone).then(()=>toast('شماره کپی شد.'),()=>toast('شماره رو نگه دار و کپی کن.'));
$('#route').href=SHOP.mapLink;
if(SHOP.location)$('#mapbox').innerHTML=`<iframe title="نقشه" loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent(SHOP.location)}&z=16&output=embed"></iframe>`;else $('#mapbox').hidden=true;
}
if($('#homeModels'))$('#homeModels').innerHTML=SHOP.models.slice(0,3).map(m=>`<a href="models.html">${m.poster?`<img src="${m.poster}" alt="" loading="lazy" decoding="async">`:`<span class="ph">${T('soon')}</span>`}<b>${m.name}</b></a>`).join('');

if($('#grid')){
/* محصولات: هر بار فقط یکی */
const cards=$$('.card'),grid=$('#grid');let cur=0;
$('#dots').innerHTML=cards.map((_,i)=>`<button type="button" aria-label="محصول ${i+1}"></button>`).join('');
const dots=$$('#dots button');
const mark=i=>{if(i!==cur&&window.sfx)sfx.swish();cur=i;dots.forEach((d,j)=>d.classList.toggle('on',i===j));cards.forEach((c,j)=>c.classList.toggle('on',i===j))};
/* محصول فعال همانی است که به وسط نزدیک‌تر است */
const mid=el=>{const r=el.getBoundingClientRect();return r.left+r.width/2};
let wait=0;grid.addEventListener('scroll',()=>{if(wait)return;wait=requestAnimationFrame(()=>{wait=0;
 const c=mid(grid);let best=0;cards.forEach((el,i)=>{if(Math.abs(mid(el)-c)<Math.abs(mid(cards[best])-c))best=i});if(best!==cur)mark(best)})},{passive:true});mark(0);
/* اگر همه کنار هم جا شدند، دکمه‌ها لازم نیستند */
const fit=()=>$('.nav2').hidden=grid.scrollWidth<=grid.clientWidth+2;addEventListener('resize',fit);fit();
const show=i=>{i=(i+cards.length)%cards.length;grid.scrollBy({left:mid(cards[i])-mid(grid),behavior:calm?'auto':'smooth'})};
$('#next').onclick=()=>show(cur+1);$('#prev').onclick=()=>show(cur-1);dots.forEach((d,i)=>d.onclick=()=>show(i));

}
if($('#video')){
/* مدل‌ها: ویدئو وقتی دیده می‌شود پخش می‌شود */
const video=$('#video');let seen=false,userPaused=false,auto=false;
const play=()=>video.play().catch(()=>{});
const img=$('#video').parentElement.appendChild(new Image());
function pick(i,go){const m=SHOP.models[i],has=!!m.video;
 video.hidden=!has;img.hidden=has;
 if(has){video.poster=m.poster||'';video.src=m.video}else{video.pause();video.removeAttribute('src');if(m.poster)img.src=m.poster;else img.hidden=true}
 $('.player').classList.toggle('soon',!has&&!m.poster);
 $('#vname').textContent=m.name;cur_model=m.name;
 const deep=!has&&/model-/.test(m.poster||'')&&!!window.showDepth&&!!$('#depth');
 if($('#depth')){$('#depth').hidden=!deep;$('.player').hidden=deep;if(deep)showDepth(m.poster)}
 $$('#gallery button').forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)});
 if(go){userPaused=false;if(has)play();$(deep?'#depth':'.player').scrollIntoView({behavior:calm?'auto':'smooth',block:'center'})}}
let cur_model='';
$('#gallery').innerHTML=SHOP.models.map(m=>`<button type="button">${m.poster?`<img src="${m.poster}" alt="" loading="lazy" decoding="async">`:`<span class="ph">${T('soon')}</span>`}<b>${m.name}</b></button>`).join('');
$$('#gallery button').forEach((b,i)=>b.onclick=()=>pick(i,true));
SHOP.models.forEach((m,i)=>{if(window.makeDepth&&/model-/.test(m.poster||''))makeDepth($$('#gallery button')[i].querySelector('img'),'images/model-depth.png')});
/* «همین مدل رو می‌خوام»: دایرکت اینستاگرام با متن آماده */
const want=$('#want');
if(SHOP.instagram){want.href='https://ig.me/m/'+SHOP.instagram;want.target='_blank';want.rel='noopener'}else want.href='#models';
want.onclick=e=>{const msg=T('msgModel',{item:cur_model});
 if(!SHOP.instagram){e.preventDefault();toast(`${T('askModel',{item:cur_model})}<br><bdi dir="ltr">${SHOP.phone}</bdi>`);return}
 copy(msg).then(()=>toast('متن پیام کپی شد؛ توی دایرکت Paste کن.'),()=>{})};
video.onpause=()=>{if(seen&&!auto)userPaused=true;auto=false};video.onplay=()=>userPaused=false;
new IntersectionObserver(([e])=>{seen=e.intersectionRatio>=.5;
 if(seen){if(!calm&&!userPaused)play()}else if(!video.paused){auto=true;video.pause()}},{threshold:[0,.5]}).observe(video);
if(SHOP.models.length)pick(0);

}
/* Barber Pole سه‌بعدی: استوانه با نوار مارپیچ، نور و بازتاب شیشه */
const poles=$$('.pole canvas'),PW=72,PH=300;
const COL=[[196,32,44],[244,238,224],[28,62,150],[244,238,224]];
const lut=Array.from({length:PW},(_,x)=>{const u=(x+.5)/PW*2-1,z=Math.sqrt(1-u*u);
 return{a:Math.asin(u)/(Math.PI*2),light:.28+.92*Math.max(0,z*.9-u*.25),
  gloss:Math.exp(-(((u+.45)/.09)**2))*150+Math.exp(-(((u-.62)/.05)**2))*55,rim:Math.pow(1-z,3)*120}});
/* نوارها فقط یک بار ساخته می‌شوند؛ هر فریم همان تصویر جابه‌جا می‌شود */
const STEP=150;
const frames=poles.map((c,n)=>{c.width=PW;c.height=PH;
 const tile=document.createElement('canvas');tile.width=PW;tile.height=PH+STEP;
 const tx=tile.getContext('2d'),d=tx.createImageData(PW,PH+STEP),px=d.data,dir=n?-1:1;let o=0;
 for(let y=0;y<PH+STEP;y++)for(let i=0;i<PW;i++){const l=lut[i];
  let v=(y/STEP+dir*l.a*2)*4;v-=Math.floor(v/4)*4;
  const k=Math.floor(v),f=v-k,e=Math.max(0,(f-.92)/.08),c1=COL[k],c2=COL[(k+1)%4],lt=l.light;
  px[o++]=(c1[0]+(c2[0]-c1[0])*e)*lt+l.gloss+l.rim;
  px[o++]=(c1[1]+(c2[1]-c1[1])*e)*lt+l.gloss+l.rim*.8;
  px[o++]=(c1[2]+(c2[2]-c1[2])*e)*lt+l.gloss+l.rim*.45;
  px[o++]=255}
 tx.putImageData(d,0,0);
 const x=c.getContext('2d',{alpha:false}),shade=x.createLinearGradient(0,0,0,PH);
 for(let s=0;s<=16;s++)shade.addColorStop(s/16,`rgba(0,0,0,${.35*Math.pow(Math.abs(s/8-1),8)})`);
 return{x,tile,shade}});
function drawPoles(t){
 const sy=((-t*STEP)%STEP+STEP)%STEP;
 frames.forEach(({x,tile,shade})=>{x.drawImage(tile,0,sy,PW,PH,0,0,PW,PH);x.fillStyle=shade;x.fillRect(0,0,PW,PH)})}
/* تابلوی «الان باز است» به وقت مشهد */
function openSign(){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tehran',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),h=+p.hour+p.minute/60,off=SHOP.closedDays||[];
 const on=!off.includes(day)&&h>=SHOP.open&&h<SHOP.close,fa=n=>n.toLocaleString('fa-IR');
 const next=!off.includes(day)&&h<SHOP.open?T('today'):off.includes((day+1)%7)?'':T('tomorrow');
 const el=$('#openSign');el.classList.toggle('off',!on);
 el.textContent=on?T('openNow',{time:fa(SHOP.close)}):T('closedNow')+(next?' · '+T('opensAt',{day:next,time:fa(SHOP.open)}):'')}
if($('#openSign')){openSign();setInterval(openSign,30000)}

let heroSeen=true;const heroIO=new IntersectionObserver(([e])=>heroSeen=e.isIntersecting);
if($('#home')){heroIO.observe($('#home'));drawPoles(0)}
/* چرخش: آرام در حالت ساکن، و همراه سرعت و جهت اسکرول */
let spin=0,vel=0,lastY=scrollY,lastT=0;
function turnPoles(now){
 const dt=Math.min(50,now-lastT)/1000,dy=scrollY-lastY;lastT=now;lastY=scrollY;
 vel+=(dy/220-vel)*.15;
 spin+=dt*.35+Math.max(-.12,Math.min(.12,vel)); /* سقف سرعت تا نوارها چشمک نزنند */
 if(heroSeen)drawPoles(spin)}

/* فریم‌ها: اول هر هشتمی، بعد بقیه؛ چندتاچندتا تا صفحه گیر نکند */
let dirty=true;
function sequence(n){const a=Array(n),order=[];
 for(const s of [8,4,2,1])for(let i=0;i<n;i+=s)if(!order.includes(i))order.push(i);
 order.splice(1,0,n-1);let q=0;
 const next=()=>{while(q<order.length&&a[order[q]])q++;if(q>=order.length)return;const i=order[q++],im=a[i]=new Image();
  im.onload=()=>{(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{im.ready=true;dirty=true;next()})};im.onerror=next;
  im.src=`${i<48?'images':'images2'}/${String(i).padStart(2,'0')}.webp`};
 for(let c=0;c<6;c++)next();
 return i=>{for(let d=0;d<n;d++)for(const j of [i-d,i+d]){const im=a[j];if(im&&im.ready)return im}}}
const tools=$('#kit')?sequence(96):null;
const rc=$('#reel'),rx=rc&&rc.getContext('2d');

/* نام، توضیح و جای هر ابزار در تصویر (نسبت به عرض) اول و آخر کلیپ */
const TOOLS=[[.155,.17],[.38,.39],[.585,.565],[.76,.72],[.915,.895]].map(([a,b],i)=>[T('tool'+i),a,b,T('tool'+i+'d')]);
if($('#labels'))$('#labels').innerHTML=TOOLS.map(t=>`<li>${t[0]}</li>`).join('');
const lis=$$('#labels li');

const prog=id=>{const r=$(id).getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
let pk=rc?prog('#kit'):0,lastReel;
function drawReel(p){
 /* ۰ تا ۵۵٪: بازشدن قطعات؛ بعد: تمرکز روی تک‌تک ابزارها */
 const k=clamp(p/.55),im=tools(Math.round(k*95));if(!im)return;
 const narrow=innerWidth<700;
 const box=rc.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
 const W=Math.round(box.width*dpr),H=Math.round(box.height*dpr);
 if(rc.width!==W||rc.height!==H){rc.width=W;rc.height=H;lastReel=null}
 const t=clamp((p-.58)/.38)*4, focus=p>.58;
 const i=Math.round(t), pos=TOOLS.map(x=>x[1]+(x[2]-x[1])*k);
 const z=ease(clamp((p-.55)/.07));
 let cx=.5,zoom=1;
 if(narrow){const a=Math.floor(t),b=Math.min(4,a+1),f=ease(clamp((t-a-.25)/.5));cx=.5+(pos[a]+(pos[b]-pos[a])*f-.5)*z;zoom=1+z*.9}
 /* عرض تصویر روی بوم */
 const fit=Math.min(W/640,H/360)*zoom, dw=640*fit, dh=360*fit;
 const key=[im.src,cx.toFixed(4),zoom.toFixed(3),W].join();
 if(key!==lastReel){lastReel=key;
  rx.clearRect(0,0,W,H);
  const x=W/2-cx*dw, y=(H-dh)/2;
  rx.drawImage(im,x,y,dw,dh);

 }
 const lw=$('#labels').clientWidth;
 lis.forEach((li,j)=>{li.classList.toggle('on',focus&&j===i);
  li.style.left=(narrow&&focus?lw/2:pos[j]*lw)+'px'});
 $('#labels').classList.toggle('focus',narrow&&focus);
 $('#kitTitle').textContent=T(p>.97?'toolsEnd':'toolsTitle');
 const text=focus?TOOLS[i][3]:T(p>.05?'toolsMid':'toolsStart');
 if($('#kitText').textContent!==text)$('#kitText').textContent=text;
}
/* فقط وقتی چیزی عوض شده محاسبه و رسم می‌شود */
let seenY=-1,target=pk,prevNow=0,dockOn=false,lastStep=-1,lastTool=-1;
const redo=()=>dirty=true;addEventListener('resize',redo,{passive:true});
if(window.ResizeObserver)new ResizeObserver(redo).observe(document.body);
function kitSound(p){
 const step=Math.round(clamp(p/.55)*14),tool=p>.58?Math.round(clamp((p-.58)/.38)*4):-1;
 if(window.sfx&&lastStep>=0){if(tool!==lastTool&&tool>=0)sfx.ting(tool);else if(step!==lastStep)sfx.ratchet()}
 lastStep=step;lastTool=tool}
function loop(now=0){
 const dt=Math.min(50,now-prevNow||16.7);prevNow=now;
 if(!calm&&$('#home'))turnPoles(now);
 const moved=dirty||scrollY!==seenY;
 if(rc){if(moved)target=prog('#kit');
  if(moved||Math.abs(target-pk)>.0004){pk+=(target-pk)*(calm?1:1-Math.pow(.8,dt/16.7));drawReel(pk);kitSound(pk)}}
 if(moved){seenY=scrollY;dirty=false;
  const max=document.documentElement.scrollHeight-innerHeight;
  const bk=$('#contact')&&$('#contact').getBoundingClientRect();
  const past=rc?$('#kit').getBoundingClientRect().bottom<innerHeight:scrollY>innerHeight*.6;
  const on=past&&!(bk&&bk.top<innerHeight*.8&&bk.bottom>0);
  $('#bar').style.transform=`scaleX(${scrollY/Math.max(1,max)})`;
  if(on!==dockOn){dockOn=on;$('#dock').classList.toggle('show',on)}}
 requestAnimationFrame(loop)}
loop();
/* انیمیشن‌هایی که دیده نمی‌شوند متوقف می‌مانند */
const still=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('still',!e.isIntersecting)));
$$('#home,.tape,.spoil').forEach(e=>still.observe(e));
/* موج و جهش دکمه‌ها */
if(!calm){const sel='.btn,.gallery button,.gallery a,.nav2>button,.snd,.thumbs button,.spoil';
addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest(sel);if(!b)return;
 const r=b.getBoundingClientRect(),d=Math.hypot(r.width,r.height)*2,w=document.createElement('span');
 w.className='wave';w.setAttribute('aria-hidden','true');
 w.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
 b.appendChild(w);w.onanimationend=()=>w.remove();
 b.animate([{scale:1},{scale:.92},{scale:1.05},{scale:1}],{duration:320,easing:'ease-out'})},{passive:true})}
