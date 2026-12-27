/* افکت‌های صدا: همه داخل مرورگر ساخته می‌شوند و فایل صوتی لازم ندارند */
(()=>{
const AC=window.AudioContext||window.webkitAudioContext;
let ctx,out,buf,muted=false;
try{muted=localStorage.getItem('mute')==='1'}catch(e){}
function boot(){
 if(ctx||!AC)return;
 ctx=new AC({latencyHint:'interactive'});out=ctx.createGain();out.gain.value=.5;out.connect(ctx.destination);
 buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
 const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
}
/* اگر مرورگر هنوز اجازهٔ صدا نداده، صدا دیرتر از تصویر پخش نمی‌شود */
function play(fn){
 if(muted)return;boot();if(!ctx)return;
 if(ctx.state==='running')return fn(ctx.currentTime);
 const t=performance.now();
 ctx.resume().then(()=>{if(performance.now()-t<200)fn(ctx.currentTime)},()=>{});
}
function env(t,dur,peak,att){const g=ctx.createGain();
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+att);
 g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(out);return g}
function noise(t,dur,type,f,peak,{to,q=1,att=.005}={}){
 const s=ctx.createBufferSource(),b=ctx.createBiquadFilter();s.buffer=buf;b.type=type;b.Q.value=q;
 b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+dur);
 s.connect(b);b.connect(env(t,dur,peak,att));s.start(t,Math.random(),dur+.05)}
function tone(t,dur,f,peak,{to,type='sine',att=.004}={}){
 const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);
 if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
 o.connect(env(t,dur,peak,att));o.start(t);o.stop(t+dur+.02)}
/* به‌هم خوردن دو تیغهٔ قیچی */
function blade(t){noise(t,.05,'bandpass',3200,.3,{to:6500,q:3,att:.004});
 noise(t+.02,.04,'highpass',5000,.7,{att:.001});tone(t+.02,.12,3150,.12);tone(t+.02,.09,4700,.08)}
window.sfx={
 snip:()=>play(t=>{blade(t+.07);blade(t+.27);blade(t+.47)}),
 spray:(gap,n)=>play(t=>{for(let i=0;i<n;i++){const a=t+i*gap;
  tone(a,.04,900,.12,{to:300,type:'square'});noise(a+.02,.2,'highpass',3500,.4,{att:.004})}}),
 brush:(dur,n)=>play(t=>{const d=dur/n;for(let i=0;i<n;i++)
  noise(t+i*d,d*.95,'bandpass',i%2?3800:1500,.45,{to:i%2?1500:3800,q:.9,att:.025})}),
 fall:dur=>play(t=>{noise(t,dur,'lowpass',900,.25,{to:2600,att:.04});
  for(let i=0;i<40;i++)noise(t+Math.random()*dur*.9,.03,'bandpass',2000+Math.random()*4000,.12,{q:4})}),
 comb:dur=>play(t=>{noise(t,dur,'bandpass',900,.22,{to:2400,q:.8,att:.03});
  for(let i=0;i<34;i++)noise(t+i/34*dur*.9,.025,'bandpass',3200+i*60,.3,{q:9,att:.001})}),
 tap:()=>play(t=>{noise(t,.025,'bandpass',2600,.35,{q:3,att:.001});tone(t,.05,1500,.07)}),
 ting:(i=0)=>play(t=>{const f=[1320,1480,1660,1760,1980][i%5];
  tone(t,.45,f,.16);tone(t,.3,f*2.76,.05);noise(t,.02,'highpass',6000,.25,{att:.001})}),
 ratchet:()=>play(t=>noise(t,.03,'bandpass',1900,.3,{q:8,att:.001})),
 swish:()=>play(t=>noise(t,.22,'bandpass',700,.22,{to:2400,q:1.2,att:.015}))
};
/* اولین لمس یا کلیک، صدا را فعال می‌کند */
const unlock=()=>{if(muted)return;boot();if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{})};
/* کل صفحه مثل یک دکمهٔ پنهان است، بدون اینکه جلوی چیزی را بگیرد */
['pointerdown','pointerup','touchend','click','keydown'].forEach(ev=>addEventListener(ev,unlock,{capture:true,passive:true}));
/* همان اول هم امتحان می‌شود؛ اگر مرورگر اجازه داده باشد صدا از ابتدا فعال است */
if(!muted&&document.querySelector('script[src="sound.js"]'))addEventListener('load',()=>{boot();ctx&&ctx.resume().catch(()=>{})});
/* صدای دکمه‌ها (لینک‌های بین صفحه‌ها صدای انتقال خودشان را دارند) */
addEventListener('pointerdown',e=>{const el=e.target.closest('button,a');if(!el||el.classList.contains('snd'))return;
 if(el.tagName==='A'&&/\.html$/.test(new URL(el.href||'',location.href).pathname))return;sfx.tap()});
/* دکمهٔ روشن و خاموش کردن صدا */
const nav=document.querySelector('nav');if(!nav||!AC)return;
const b=document.createElement('button');b.type='button';b.className='snd';
const paint=()=>{b.setAttribute('aria-pressed',!muted);b.setAttribute('aria-label',muted?'روشن کردن صدا':'خاموش کردن صدا');b.title=b.getAttribute('aria-label');
 b.innerHTML=`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/>${muted?'<path d="m23 9-6 6M17 9l6 6"/>':'<path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'}</svg>`};
b.onclick=()=>{muted=!muted;try{localStorage.setItem('mute',muted?'1':'0')}catch(e){}paint();if(!muted)sfx.ting()};
paint();nav.appendChild(b);
})();
