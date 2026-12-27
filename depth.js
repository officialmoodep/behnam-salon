/* عکس با عمق ظاهری */
(()=>{
const init=box=>{
 let want=null,apply=null,fresh=true;
 const show=src=>{want=src;box.querySelector('img').src=src;if(apply)apply()};
const img=box.querySelector('img'), c=box.querySelector('canvas'), gl=c.getContext('webgl'); if(!gl)return show;
const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
Promise.all([load(img.src),load(box.dataset.depth)]).then(maps=>{
 const p=gl.createProgram();
 [[gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x+1.,1.-a.y)/2.;gl_Position=vec4(a,0,1);}'],
  [gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D t,d;uniform vec2 m;void main(){vec2 u=(v-.5)*.95+.5;float z=texture2D(d,u).r;z=texture2D(d,u+m*(z-.4)).r;gl_FragColor=texture2D(t,u+m*(z-.4));}']
 ].forEach(([type,src])=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(p,s)});
 gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS))return; gl.useProgram(p);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 maps.forEach((im,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im)});
 gl.uniform1i(gl.getUniformLocation(p,'d'),1);
 apply=()=>{const src=want;load(src).then(im=>{if(src!==want)return;gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);fresh=true})};
 if(want)apply();
 const um=gl.getUniformLocation(p,'m'); const size=Math.min(1024,Math.round((box.clientWidth||460)*Math.min(devicePixelRatio||1,2)));
 c.width=c.height=size;gl.viewport(0,0,size,size);
 let tx=0,ty=0,x=0,y=0,last=0,base=null,asked=false;
 const lim=v=>Math.max(-1,Math.min(1,v));
 const move=e=>{const r=box.getBoundingClientRect();tx=lim((e.clientX-r.left)/r.width*2-1);ty=lim((e.clientY-r.top)/r.height*2-1);last=Date.now()};
 box.onpointermove=box.onpointerdown=move;
 const tilt=e=>{if(e.gamma===null)return;base=base||[e.gamma,e.beta];tx=lim((e.gamma-base[0])/20);ty=lim((e.beta-base[1])/25);last=Date.now()};
 const D=window.DeviceOrientationEvent;
 if(D&&!D.requestPermission)addEventListener('deviceorientation',tilt);
 else if(D)box.onclick=()=>{if(asked)return;asked=true;D.requestPermission().then(r=>{if(r==='granted')addEventListener('deviceorientation',tilt)}).catch(()=>{})};
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let raf=0,px=9,py=9;
 function loop(t=0){
  if(!calm&&Date.now()-last>3000){tx=Math.sin(t/1300)*.7;ty=0}
  x+=(tx-x)*.08;y+=(ty-y)*.08;
  if(fresh||Math.abs(x-px)+Math.abs(y-py)>.002){fresh=false;px=x;py=y;gl.uniform2f(um,x*.022,y*.012);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  raf=requestAnimationFrame(loop)}
 new IntersectionObserver(([e])=>{cancelAnimationFrame(raf);if(e.isIntersecting){fresh=true;raf=requestAnimationFrame(loop)}}).observe(box);
 img.style.visibility='hidden';
}).catch(()=>{});
return show;
};
const main=document.getElementById('depth'); if(main)window.showDepth=init(main);
/* کارت‌های کنار هم */
window.makeDepth=(img,depth)=>{const d=document.createElement('span');d.className='dthumb';d.dataset.depth=depth;
 const c=document.createElement('canvas');img.replaceWith(d);d.append(img,c);init(d)};
})();
