/* برگشت از مدل‌ها: صفحه پر از خرده‌مو می‌شود و فرچه پاکش می‌کند */
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv,x,W,H;
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function make(){cv=cvs(innerWidth,innerHeight);W=cv.width;H=cv.height;x=cv.getContext('2d');
 cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:99';document.body.appendChild(cv)}
/* خرده‌موها؛ با عدد ثابت تا دو صفحه یکی باشند */
function clips(){
 let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;
 const cols=['#050303','#1d1411','#31221a','#453025','#66503f'];
 return Array.from({length:Math.min(9000,Math.round(W*H/110))},(_,i)=>{const a=r()*6.283,l=6+r()*18;
  return{x:r()*W,y:r()*H,dx:Math.cos(a)*l,dy:Math.sin(a)*l,b:(r()-.5)*10,c:cols[i%5],w:.7+r()*1.6}});
}
function hair(k,h,oy=0){k.strokeStyle=h.c;k.lineWidth=h.w;k.lineCap='round';k.beginPath();k.moveTo(h.x,h.y+oy);
 k.quadraticCurveTo(h.x+h.dx/2+h.b,h.y+h.dy/2-h.b+oy,h.x+h.dx,h.y+h.dy+oy);k.stroke()}
function full(list){const c=cvs(W,H),k=c.getContext('2d');k.fillStyle='#100b09';k.fillRect(0,0,W,H);list.forEach(h=>hair(k,h));return c}
function tween(ms,step,end){let t0;requestAnimationFrame(function f(t){t0=t0||t;const p=Math.min(1,(t-t0)/ms);step(p);p<1?requestAnimationFrame(f):end&&end()})}
window.clipCover=done=>{
 if(calm)return done();
 if(cv&&cv.isConnected)return;
 make();const list=clips(),pile=cvs(W,H),k=pile.getContext('2d'),layer=full(list);let n=0;
 window.sfx&&sfx.fall(.75);
 tween(750,p=>{
  const upto=Math.floor(list.length*p*p);while(n<upto)hair(k,list[n++]);
  x.clearRect(0,0,W,H);x.drawImage(pile,0,0);
  list.slice(n,n+350).forEach((h,i)=>hair(x,h,-(i%70)*6));
  x.globalAlpha=Math.max(0,(p-.6)/.4);x.drawImage(layer,0,0);x.globalAlpha=1;
 },done);
};
window.clipWipe=()=>{
 if(!cv||!cv.isConnected){make();x.drawImage(full(clips()),0,0)}
 const clean=cvs(W,H),k=clean.getContext('2d'),art=art3d.brush(),bits=[];
 k.drawImage(cv,0,0);k.globalCompositeOperation='destination-out';k.lineCap=k.lineJoin='round';
 const rows=Math.max(4,Math.ceil(H/150)),step=H/rows;k.lineWidth=step*1.5;
 const pos=p=>{const r=Math.min(rows-1,Math.floor(p*rows)),f=p*rows-r,d=r%2?-1:1;
  return[-70+(r%2?1-f:f)*(W+140),(r+.5)*step+Math.sin(f*Math.PI)*30,d]};
 let last=pos(0),did=0;
 window.sfx&&sfx.brush(1.2,rows);
 tween(1200,p=>{
  while(did<p){did=Math.min(p,did+.005);const q=pos(did);k.beginPath();k.moveTo(last[0],last[1]);k.lineTo(q[0],q[1]);k.stroke();last=q}
  const[bx,by,d]=last;
  for(let i=0;i<5;i++)bits.push({x:bx+d*50,y:by+(Math.random()-.5)*step,dx:(Math.random()-.5)*16,dy:(Math.random()-.5)*16,b:4,c:'#2a1d16',w:1.5,vx:d*(3+Math.random()*7),vy:Math.random()*4-3,l:30});
  x.clearRect(0,0,W,H);x.drawImage(clean,0,0);
  for(const b of bits)if(b.l-->0){b.x+=b.vx;b.y+=b.vy;b.vy+=.35;hair(x,b)}
  const s=Math.min(1.1,W/600+.3);
  x.save();x.translate(bx,by);x.rotate(d*(.75+Math.sin(p*60)*.12));x.scale(s,s);
  x.shadowColor='#000a';x.shadowBlur=22;x.shadowOffsetX=10;x.shadowOffsetY=18;
  x.drawImage(art,-120,-90);x.restore();
 },()=>cv.remove());
};
let flag;try{flag=sessionStorage.getItem('clip');sessionStorage.removeItem('clip')}catch(e){}
if(flag&&!calm){make();x.drawImage(full(clips()),0,0);document.getElementById('hold')?.remove();clipWipe();
 addEventListener('pagereveal',e=>e.viewTransition&&e.viewTransition.skipTransition(),{once:true})}
addEventListener('pageshow',e=>{if(e.persisted&&cv)cv.remove()});
})();
