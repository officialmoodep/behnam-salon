/* برگشت به صفحهٔ اصلی: آب‌پاش خیس می‌کند، فرچه پاک می‌کند */
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv,x,W,H;
const rnd=(a,b)=>a+Math.random()*(b-a), TAU=Math.PI*2;
function make(){
 cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
 cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:99';
 document.body.appendChild(cv);W=cv.width=innerWidth;H=cv.height=innerHeight;x=cv.getContext('2d');
}
function drop(c,px,py,r){
 const g=c.createRadialGradient(px-r*.35,py-r*.4,r*.1,px,py,r);
 g.addColorStop(0,'#fff');g.addColorStop(.3,'#cfe6f2cc');g.addColorStop(.85,'#5d879eaa');g.addColorStop(1,'#1d3644cc');
 c.fillStyle=g;c.beginPath();c.arc(px,py,r,0,TAU);c.fill();
}
function tween(ms,step,end){let t0;requestAnimationFrame(function f(t){t0=t0||t;const p=Math.min(1,(t-t0)/ms);step(p);p<1?requestAnimationFrame(f):end&&end()})}
/* دهانه در نقطهٔ (0,0) و رو به چپ */
function bottle(px,py,s,press){
 x.save();x.translate(px+press*5,py);x.rotate(press*.035);x.scale(s,s);
 x.save();x.shadowColor='#000a';x.shadowBlur=28;x.shadowOffsetX=14;x.shadowOffsetY=20;x.drawImage(art3d.bottle(),-30,-30);x.restore();
 /* ماشه */
 x.translate(48,32);x.rotate(press*.28);x.lineCap='round';
 const curve=new Path2D('M0 6 Q-2 52 -30 82');
 [['#4d3610',15],['#c29a48',11],['#fff0bd',3]].forEach(([c,w])=>{x.strokeStyle=c;x.lineWidth=w;x.stroke(curve)});
 x.restore();
}
/* لایهٔ بخار و قطره‌ها، یک بار ساخته می‌شود */
function wet(){
 let s=23;const rnd=(a,b)=>a+(s=s*16807%2147483647)/2147483647*(b-a);
 const c=document.createElement('canvas');c.width=W;c.height=H;const k=c.getContext('2d');
 k.fillStyle='#8fa9b6f5';k.fillRect(0,0,W,H);
 const sprite=document.createElement('canvas');sprite.width=sprite.height=48;drop(sprite.getContext('2d'),24,24,23);
 for(let i=0;i<500;i++){const r=rnd(0,1)<.07?rnd(10,22):rnd(2,8);k.drawImage(sprite,rnd(0,W)-r,rnd(0,H)-r,r*2,r*2)}
 return c;
}
window.sprayCover=done=>{
 if(calm)return done();
 if(cv&&cv.isConnected)return;
 make();window.sfx&&sfx.spray(.275,4);const layer=wet(),s=Math.min(1.15,W/520+.2),bx=W-135*s,by=H*.5-90*s,mist=[];
 let prev=0;
 tween(1100,p=>{
  const t=p*1100,dt=Math.min(3,(t-prev)/16.7);prev=t;
  const phase=(p*4)%1,press=p<.85?Math.sin(Math.min(1,phase/.6)*Math.PI):0; // چهار بار فشار
  x.clearRect(0,0,W,H);
  x.globalAlpha=Math.max(0,(p-.4)/.6);x.drawImage(layer,0,0);x.globalAlpha=1;
  const nx=bx+press*5,ny=by+2*s;
  if(press>.5)for(let i=0;i<28;i++){const a=rnd(-.45,.45),v=rnd(9,24);mist.push({x:nx,y:ny,vx:-v*Math.cos(a),vy:v*Math.sin(a),r:rnd(.7,3),l:1})}
  x.lineCap='round';
  for(const m of mist){if(m.l<=0)continue;m.x+=m.vx*dt;m.y+=m.vy*dt;m.vy+=.25*dt;m.vx*=.975;m.l-=.022*dt;
   x.strokeStyle=`rgba(225,244,255,${Math.max(0,m.l)*.85})`;x.lineWidth=m.r;x.beginPath();x.moveTo(m.x,m.y);x.lineTo(m.x-m.vx*1.3,m.y-m.vy*1.3);x.stroke()}
  if(p<.9){const g=x.createRadialGradient(nx-50,ny,0,nx-50,ny,90);g.addColorStop(0,`rgba(230,246,255,${press*.45})`);g.addColorStop(1,'rgba(230,246,255,0)');
   x.fillStyle=g;x.fillRect(nx-140,ny-90,180,180)}
  bottle(bx+Math.pow(Math.max(0,(p-.85)/.15),2)*W*.6,by,s,press);
 },()=>{x.clearRect(0,0,W,H);x.drawImage(layer,0,0);done()});
};
function brush(px,py,a){
 const s=Math.min(1.1,W/600+.3);
 x.save();x.translate(px,py);x.rotate(a);x.scale(s,s);x.shadowColor='#000a';x.shadowBlur=22;x.shadowOffsetX=10;x.shadowOffsetY=18;
 x.drawImage(art3d.brush(),-120,-160);x.restore();
}
window.sprayWipe=()=>{
 if(!cv||!cv.isConnected){make();x.drawImage(wet(),0,0)}
 const rows=Math.max(4,Math.ceil(H/150)),step=H/rows;
 const clean=document.createElement('canvas');clean.width=W;clean.height=H;
 const k=clean.getContext('2d');k.drawImage(cv,0,0);
 k.globalCompositeOperation='destination-out';k.lineCap=k.lineJoin='round';k.lineWidth=step*1.5;
 const pos=p=>{const r=Math.min(rows-1,Math.floor(p*rows)),f=p*rows-r;
  return[-60+(r%2?1-f:f)*(W+120),(r+.5)*step+Math.sin(f*Math.PI)*24,(r%2?-1:1)*.6]};
 let last=pos(0),done=0;
 window.sfx&&sfx.brush(1.05,rows);
 tween(1050,p=>{
  while(done<p){done=Math.min(p,done+.005);const n=pos(done);k.beginPath();k.moveTo(last[0],last[1]);k.lineTo(n[0],n[1]);k.stroke();last=n}
  x.clearRect(0,0,W,H);x.drawImage(clean,0,0);brush(...last);
 },()=>cv.remove());
};
let flag;try{flag=sessionStorage.getItem('wet');sessionStorage.removeItem('wet')}catch(e){}
if(flag&&!calm){make();x.drawImage(wet(),0,0);document.getElementById('hold')?.remove();sprayWipe();
 addEventListener('pagereveal',e=>e.viewTransition&&e.viewTransition.skipTransition(),{once:true})}
addEventListener('pageshow',e=>{if(e.persisted&&cv)cv.remove()});
})();
