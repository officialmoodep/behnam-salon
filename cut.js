/* قیچی صفحه را می‌برد و صفحهٔ بعد از وسط برش باز می‌شود */
(()=>{
const G='<defs><linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#aab1ba"/><stop offset=".6" stop-color="#eef1f4"/><stop offset="1" stop-color="#5d636c"/></linearGradient><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe9b4"/><stop offset=".5" stop-color="#c29a48"/><stop offset="1" stop-color="#6f511d"/></linearGradient></defs>';
const blade='<g class="a"><path d="M60 40L124 34Q130 39 118 44L60 47Z" fill="url(#cs)"/><path d="M62 40L122 36" stroke="#fff" stroke-width="1"/><path d="M60 40L33 58" stroke="url(#cg)" stroke-width="8" stroke-linecap="round"/><circle cx="24" cy="65" r="12" fill="none" stroke="url(#cg)" stroke-width="7"/></g>';
const svg=(cls,z)=>`<svg class="${cls}" style="--z:${z}px" viewBox="0 0 130 80">${G}${blade}<g transform="matrix(1 0 0 -1 0 80)">${blade}</g><circle cx="60" cy="40" r="5" fill="url(#cg)"/></svg>`;
/* چند لایه پشت هم = ضخامت؛ یک لایهٔ تار = سایه */
const art=`<i></i><div class="fly"><div class="spin">${svg('shade',-40)}${[6,5,4,3,2,1].map(n=>svg('side',-n*1.6)).join('')}${svg('face',0)}</div></div>`;
window.scissorCut=(done)=>{
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return done();
 if(document.getElementById('cut'))return;
 const o=document.createElement('div');o.id='cut';o.setAttribute('aria-hidden','true');o.innerHTML=art;
 document.body.appendChild(o);
 window.sfx&&sfx.snip();
 setTimeout(()=>done(()=>o.remove()),600);
};
const go=(flag,url)=>{try{sessionStorage.setItem(flag,'1');
 const c=[...document.body.children].filter(e=>e.tagName==='CANVAS').pop();if(c)sessionStorage.setItem('shot',c.toDataURL('image/jpeg',.8))}catch(e){}
 location.href=url};
addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||a.target)return;
 const u=new URL(a.href);
 if(u.origin!==location.origin||!/\.html$/.test(u.pathname)||u.pathname===location.pathname.replace(/\/$/,'/index.html'))return;
 e.preventDefault();
 if(window.hairCover&&u.pathname.endsWith('models.html'))hairCover(()=>go('hair',u.href));
 else if(window.clipCover&&location.pathname.endsWith('models.html')&&u.pathname.endsWith('index.html'))clipCover(()=>go('clip',u.href));
 else if(window.sprayCover&&u.pathname.endsWith('index.html'))sprayCover(()=>go('wet',u.href));
 else scissorCut(()=>location.href=u.href);
});
/* صفحهٔ بعدی با نزدیک شدن انگشت یا موس از قبل گرفته می‌شود */
const fetched=new Set();
const warm=e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const u=new URL(a.href);
 if(u.origin!==location.origin||!/\.html$/.test(u.pathname)||u.pathname===location.pathname||fetched.has(u.pathname))return;
 fetched.add(u.pathname);const l=document.createElement('link');l.rel='prefetch';l.href=u.pathname;document.head.appendChild(l)};
addEventListener('pointerover',warm,{passive:true});addEventListener('touchstart',warm,{passive:true});
addEventListener('pageshow',e=>{const o=document.getElementById('cut');if(o&&e.persisted)o.remove()});
})();
