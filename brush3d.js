/* فرچه و آب‌پاش سه‌بعدی: سطح دوّار با نور و برق، یک بار ساخته می‌شوند */
(()=>{
const T=.26,st=Math.sin(T),ct=Math.cos(T),TAU=Math.PI*2;
const unit=v=>{const l=Math.hypot(...v)||1;return v.map(n=>n/l)};
const L=unit([-.55,-.5,.68]),L2=unit([.85,-.1,.3]),V=[0,-st,ct];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const half=l=>unit([l[0]+V[0],l[1]+V[1],l[2]+V[2]]),H1=half(L),H2=half(L2);
/* profile: نقطه‌های [ارتفاع، شعاع] از پایین به بالا */
function lathe(k,cx,cy,profile,col,shine=.9,flat){
 const N=56,rot=(x,y,z)=>flat?[y,-x,z]:[x,y,z];
 for(let i=1;i<profile.length;i++){
  const[y1,r1]=profile[i-1],[y2,r2]=profile[i],dy=y2-y1,dr=r2-r1;
  for(let j=0;j<N;j++){
   const a=j/N*TAU,b=(j+1)/N*TAU,m=(a+b)/2,n=unit(rot(-dy*Math.cos(m),dr,-dy*Math.sin(m)));
   if(dot(n,V)<=0)continue;
   const d=Math.max(0,dot(n,L)),sp=(Math.pow(Math.max(0,dot(n,H1)),38)+.45*Math.pow(Math.max(0,dot(n,H2)),22))*shine;
   const c=col.map(v=>Math.min(255,v*(.22+.9*d)+255*sp)|0);
   k.fillStyle=k.strokeStyle=`rgb(${c})`;k.lineWidth=.7;k.beginPath();
   [[y1,r1,a],[y1,r1,b],[y2,r2,b],[y2,r2,a]].forEach(([y,r,t])=>{const p=rot(r*Math.cos(t),y,r*Math.sin(t));k.lineTo(cx+p[0],cy+p[1]+p[2]*st)});
   k.closePath();k.fill();k.stroke();
  }
 }
}
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const GOLD=[205,162,74],BLACK=[34,32,38],WOOD=[128,70,34];
function bottle(){
 const c=cvs(200,340),k=c.getContext('2d');k.translate(30,30);
 lathe(k,68,0,[[290,0],[290,40],[284,50],[270,52],[245,50]],BLACK);
 lathe(k,68,0,[[284,50],[278,53],[272,52]],GOLD);
 lathe(k,68,0,[[245,50],[243,52],[182,52],[180,50]],GOLD);
 lathe(k,68,0,[[180,50],[145,51],[125,48],[110,38],[99,26],[94,22]],BLACK);
 lathe(k,68,0,[[94,22],[92,25],[72,25],[68,22],[68,0]],GOLD);
 lathe(k,68,0,[[68,17],[44,15],[36,15]],BLACK);
 lathe(k,68,14,[[34,0],[34,17],[24,23],[-30,21],[-46,14],[-52,0]],BLACK,.9,true);
 lathe(k,0,3,[[18,9],[16,13],[5,13],[1,9],[0,0]],GOLD,.9,true);
 k.fillStyle='#e8c877';k.font='700 46px Georgia,serif';k.textAlign='center';k.fillText('B',68,228);
 return c;
}
function brush(){
 const c=cvs(240,340),k=c.getContext('2d');k.translate(120,160);
 lathe(k,0,0,[[176,0],[174,15],[164,25],[146,27],[118,19],[90,11],[72,11],[52,18],[36,25],[26,23]],WOOD,.8);
 lathe(k,0,0,[[30,24],[26,30],[20,27],[4,31],[-2,34],[-6,30],[-6,0]],GOLD);
 k.lineCap='round';
 const hairs=Array.from({length:1900},()=>{const a=Math.random()*TAU,r=Math.sqrt(Math.random());return{x:r*Math.cos(a),z:r*Math.sin(a),r,j:.88+Math.random()*.2}}).sort((p,q)=>p.z-q.z);
 for(const h of hairs){
  const len=(132-h.r*h.r*40)*h.j,ex=h.x*92,ez=h.z*44,ey=-len;
  const light=Math.max(.25,Math.min(1.15,.72-h.x*.35+h.z*.3)),g=k.createLinearGradient(0,0,0,ey);
  const rgb=v=>`rgb(${v.map(n=>Math.min(255,n*light)|0)})`;
  g.addColorStop(0,rgb([70,48,30]));g.addColorStop(.55,rgb([190,160,115]));g.addColorStop(1,rgb([255,244,218]));
  k.strokeStyle=g;k.lineWidth=1.2;k.beginPath();
  k.moveTo(h.x*25,-6+h.z*25*st);k.quadraticCurveTo(h.x*40,ey*.55,ex,ey+ez*st);k.stroke();
 }
 return c;
}
let B,R;
window.art3d={bottle:()=>B||(B=bottle()),brush:()=>R||(R=brush())};
})();
(window.requestIdleCallback||(f=>setTimeout(f,1200)))(()=>{art3d.brush();art3d.bottle()});
