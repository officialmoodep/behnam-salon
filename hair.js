/* رفتن به صفحهٔ مدل‌ها: مو می‌ریزد، شانه آن را کنار می‌زند */
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv,x,W,H,strands;
function make(){
 cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
 cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:99';
 document.body.appendChild(cv);W=cv.width=innerWidth;H=cv.height=innerHeight;x=cv.getContext('2d');
 let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647; // ثابت، تا دو صفحه یکی باشند
 strands=Array.from({length:700},(_,i)=>({x:(i+rnd())/700*W,w:4+rnd()*14,f:rnd()*6,k:i%4}));
}
/* جابه‌جایی هر نقطه نسبت به جای شانه */
const push=(px,y,comb)=>{const t=Math.max(0,Math.min(1,(comb-y)/(H*.45)));return (px<W/2?-1:1)*t*t*(3-2*t)*W*.56};
function draw(comb,drop){
 x.clearRect(0,0,W,H);x.save();x.translate(0,drop);
 x.fillStyle='#0c0807';
 for(const [edge,mid] of [[0,W/2-1],[W,W/2+1]]){x.beginPath();x.moveTo(edge,-30);
  for(let y=-30;y<=H+30;y+=30)x.lineTo(mid+push(mid,y,comb),y);
  x.lineTo(edge,H+30);x.fill()}
 /* مشکی و قهوه‌ای تیره، با دو نوار برق مثل موی سالم */
 const sheen=x.createLinearGradient(0,0,W*.12,H);
 [[0,0],[.2,.08],[.3,.85],[.4,.06],[.62,0],[.72,.6],[.82,.04],[1,0]].forEach(([p,a])=>sheen.addColorStop(p,`rgba(176,150,132,${a})`));
 ['#120c0a','#1f1511','#32231b',sheen].forEach((col,k)=>{x.strokeStyle=col;x.lineWidth=k===3?2:2.2;x.beginPath();
  for(const h of strands){if(h.k!==k)continue;
   for(let j=0;j<=16;j++){const y=j/16*(H+60)-30,px=h.x+Math.sin(j*.55+h.f)*h.w+push(h.x,y,comb);
    j?x.lineTo(px,y):x.moveTo(px,y)}}
  x.stroke()});
 x.restore();
}
function drawComb(y){
 const w=Math.min(W*.75,440),l=(W-w)/2,g=x.createLinearGradient(0,y-46,0,y);
 g.addColorStop(0,'#fbe9b4');g.addColorStop(.5,'#c29a48');g.addColorStop(1,'#6f511d');
 x.save();x.shadowColor='#000a';x.shadowBlur=18;x.shadowOffsetY=20;x.fillStyle=g;
 x.beginPath();x.moveTo(l,y-22);x.quadraticCurveTo(l,y-48,l+28,y-48);x.lineTo(l+w-28,y-48);
 x.quadraticCurveTo(l+w,y-48,l+w,y-22);x.lineTo(l+w,y);x.lineTo(l,y);x.fill();
 for(let t=l+4;t<l+w-6;t+=11){x.beginPath();x.moveTo(t,y-2);x.lineTo(t+6,y-2);x.lineTo(t+3,y+44);x.fill()}
 x.restore();
}
function tween(ms,step,end){let t0;requestAnimationFrame(function f(t){t0=t0||t;const p=Math.min(1,(t-t0)/ms);step(p);p<1?requestAnimationFrame(f):end&&end()})}
window.hairCover=done=>{
 if(calm)return done();
 if(cv&&cv.isConnected)return;
 make();draw(-99,-H-60);
 window.sfx&&sfx.fall(.4);
 tween(400,p=>draw(-99,-(H+60)*(1-p)*(1-p)),done);
};
window.hairComb=()=>{
 if(!cv||!cv.isConnected){make();draw(-99,0)}
 window.sfx&&sfx.comb(.95);
 tween(1000,p=>{const y=-60+p*(H*1.55+120);draw(y,0);drawComb(y)},()=>cv.remove());
};
let flag;try{flag=sessionStorage.getItem('hair');sessionStorage.removeItem('hair')}catch(e){}
if(flag&&!calm){make();draw(-99,0);document.getElementById('hold')?.remove();hairComb();
 addEventListener('pagereveal',e=>e.viewTransition&&e.viewTransition.skipTransition(),{once:true})}
addEventListener('pageshow',e=>{if(e.persisted&&cv)cv.remove()});
})();
