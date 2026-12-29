import * as THREE from 'three';

const V=window.__v||'0';
const {t,getUI}=await import('./i18n.js?v='+V);
const {sheet,BTN}=await import('./util.js?v='+V);
const {homesOf}=await import('./locations.js?v='+V);

const EARTH='https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/planets/earth_atmos_2048.jpg';
const PLACES=[
  {id:'home',icon:'🏠',lat:53.9,lon:27.6},
  {id:'work',icon:'💼',lat:40,lon:52},
  {id:'fun',icon:'🎰',lat:43.7,lon:7.4}
];
const LBL={
  work:{ru:'Работа',en:'Work',uk:'Робота',de:'Arbeit',es:'Trabajo'},
  fun:{ru:'Казино',en:'Casino',uk:'Казино',de:'Casino',es:'Casino'}
};
const labelOf=id=>{
  if(id==='home')return String(t('my_homes')||'');
  const d=LBL[id]||{};
  return d[getUI()]||d.en||'';
};
const D=Math.PI/180;
const S0=0.52;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ll=(lat,lon,r)=>new THREE.Vector3(r*Math.cos(lat*D)*Math.cos(lon*D),r*Math.sin(lat*D),-r*Math.cos(lat*D)*Math.sin(lon*D));

function fallbackTex(){
  const c=document.createElement('canvas');
  c.width=1024;c.height=512;
  const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,512);
  gr.addColorStop(0,'#1d4f8f');gr.addColorStop(0.5,'#2467b3');gr.addColorStop(1,'#1d4f8f');
  g.fillStyle=gr;
  g.fillRect(0,0,1024,512);
  let s=11;
  const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
  g.fillStyle='#4f9a4f';
  for(let i=0;i<70;i++){
    const x=r()*1024,y=60+r()*390,rad=15+r()*45;
    g.beginPath();g.ellipse(x,y,rad*1.4,rad,r()*3,0,6.283);g.fill();
  }
  const tx=new THREE.CanvasTexture(c);
  tx.colorSpace=THREE.SRGBColorSpace;
  return tx;
}

function markerTex(icon){
  const c=document.createElement('canvas');
  c.width=c.height=256;
  const g=c.getContext('2d');
  const rg=g.createRadialGradient(128,128,60,128,128,126);
  rg.addColorStop(0,'rgba(90,190,255,0.45)');
  rg.addColorStop(1,'rgba(90,190,255,0)');
  g.fillStyle=rg;
  g.beginPath();g.arc(128,128,126,0,6.283);g.fill();
  g.shadowColor='rgba(120,220,255,0.95)';
  g.shadowBlur=16;
  g.fillStyle='rgba(10,20,60,0.94)';
  g.lineWidth=5;
  g.strokeStyle='#8fe3ff';
  g.beginPath();g.arc(128,128,76,0,6.283);g.fill();g.stroke();
  g.shadowBlur=0;
  g.font='80px sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(icon,128,134);
  const tx=new THREE.CanvasTexture(c);
  tx.colorSpace=THREE.SRGBColorSpace;
  return tx;
}

function labelTex(text){
  const c=document.createElement('canvas');
  c.width=512;c.height=128;
  const g=c.getContext('2d');
  g.font='700 54px sans-serif';
  g.textAlign='center';
  g.textBaseline='middle';
  const w=Math.min(496,g.measureText(text).width+48);
  const x=256-w/2;
  g.fillStyle='rgba(8,14,44,0.88)';
  g.strokeStyle='rgba(143,227,255,0.95)';
  g.lineWidth=4;
  g.beginPath();
  if(g.roundRect)g.roundRect(x,22,w,84,42);
  else g.rect(x,22,w,84);
  g.fill();g.stroke();
  g.fillStyle='#ffffff';
  g.fillText(text,256,66,w-30);
  const tx=new THREE.CanvasTexture(c);
  tx.colorSpace=THREE.SRGBColorSpace;
  return tx;
}

function ringTex(){
  const c=document.createElement('canvas');
  c.width=c.height=256;
  const g=c.getContext('2d');
  g.lineWidth=6;g.strokeStyle='rgba(140,227,255,1)';
  g.beginPath();g.arc(128,128,100,0,6.283);g.stroke();
  const tx=new THREE.CanvasTexture(c);
  tx.colorSpace=THREE.SRGBColorSpace;
  return tx;
}

let S=null;

export function hideLobby(){
  if(!S)return;
  S.stop=true;
  cancelAnimationFrame(S.raf);
  window.removeEventListener('resize',S.onResize);
  S.renderer.dispose();
  if(S.root.parentNode)S.root.parentNode.removeChild(S.root);
  S=null;
}

function homeIcon(h){
  const box=document.createElement('span');
  if(h.img){
    box.style.cssText='flex:none;width:72px;height:96px;border-radius:10px;overflow:hidden;border:1px solid rgba(110,185,255,0.55);background:#0a0f1e;display:flex;align-items:center;justify-content:center';
    const im=document.createElement('img');
    im.alt=h.name;
    im.src=encodeURI(h.img)+'?v='+V;
    im.style.cssText='display:block;width:100%;height:100%;object-fit:cover';
    im.onerror=()=>{
      if(im.parentNode)im.parentNode.removeChild(im);
      box.textContent=h.icon||'🏠';
      box.style.fontSize='32px';
    };
    box.appendChild(im);
  }else{
    box.textContent=h.icon||'🏠';
    box.style.cssText='flex:none;width:72px;display:flex;align-items:center;justify-content:center;font-size:44px;line-height:1';
  }
  return box;
}

function openHomes(p,onEnter){
  const sh=sheet(t('my_homes'));
  homesOf(p).forEach(h=>{
    const b=document.createElement('button');
    b.style.cssText=BTN+';display:flex;align-items:center;gap:14px';
    const ico=homeIcon(h);
    const col=document.createElement('span');
    col.style.cssText='display:flex;flex-direction:column;gap:3px';
    const nm=document.createElement('span');
    nm.textContent=h.name;
    nm.style.cssText='font:700 17px sans-serif;color:#fff';
    col.appendChild(nm);
    if(h.isDefault){
      const sub=document.createElement('span');
      sub.textContent=t('home_default');
      sub.style.cssText='font:400 13px sans-serif;color:#8c97c9';
      col.appendChild(sub);
    }
    b.appendChild(ico);
    b.appendChild(col);
    b.onclick=()=>{sh.close();onEnter(h)};
    sh.card.appendChild(b);
  });
}

export function showLobby(p,cb){
  hideLobby();
  const root=document.createElement('div');
  root.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:15;background:radial-gradient(ellipse at 50% 40%,#10204a 0%,#070b1e 55%,#02030a 100%);touch-action:none;-webkit-user-select:none;user-select:none';
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  const el=renderer.domElement;
  el.style.cssText='display:block;width:100%;height:100%';
  root.appendChild(el);

  const hint=document.createElement('div');
  hint.id='lobby-hint';
  hint.textContent=t('home_hint');
  hint.style.cssText='position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 48px);text-align:center;color:#cfe8ff;font:600 17px sans-serif;text-shadow:0 2px 8px #000;pointer-events:none';
  root.appendChild(hint);
  document.body.appendChild(root);

  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(40,1,0.1,200);
  scene.add(new THREE.AmbientLight(0xffffff,1.0));
  const sun=new THREE.DirectionalLight(0xffffff,1.3);
  sun.position.set(3,2,5);
  scene.add(sun);

  const tilt=new THREE.Group();
  tilt.position.y=-0.45;
  scene.add(tilt);

  const mat=new THREE.MeshStandardMaterial({map:fallbackTex(),roughness:1,metalness:0});
  const globe=new THREE.Mesh(new THREE.SphereGeometry(1.6,64,64),mat);
  tilt.add(globe);
  new THREE.TextureLoader().setCrossOrigin('anonymous').load(EARTH,tx=>{
    tx.colorSpace=THREE.SRGBColorSpace;
    mat.map=tx;
    mat.needsUpdate=true;
  },undefined,()=>{});

  const atm=new THREE.Mesh(new THREE.SphereGeometry(1.78,48,48),new THREE.ShaderMaterial({
    vertexShader:'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 vN;void main(){float i=pow(max(0.72-dot(vN,vec3(0.0,0.0,1.0)),0.0),3.0);gl_FragColor=vec4(0.35,0.65,1.0,1.0)*i;}',
    side:THREE.BackSide,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false
  }));
  tilt.add(atm);

  const sp=new Float32Array(700*3);
  for(let i=0;i<700;i++){
    const r=25+Math.random()*20,a=Math.random()*6.283,b=Math.acos(2*Math.random()-1);
    sp[i*3]=r*Math.sin(b)*Math.cos(a);
    sp[i*3+1]=r*Math.cos(b);
    sp[i*3+2]=r*Math.sin(b)*Math.sin(a);
  }
  const sg=new THREE.BufferGeometry();
  sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
  const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:0.14,transparent:true,opacity:0.85}));
  scene.add(stars);

  const markers=[];
  PLACES.forEach(pl=>{
    const pos=ll(pl.lat,pl.lon,1.66);
    const mk=new THREE.SpriteMaterial({map:markerTex(pl.icon),transparent:true,depthTest:false,depthWrite:false});
    const m=new THREE.Sprite(mk);
    m.position.copy(pos);
    m.scale.setScalar(S0);
    m.renderOrder=11;
    const rm=new THREE.SpriteMaterial({map:ringTex(),transparent:true,depthTest:false,depthWrite:false});
    const ring=new THREE.Sprite(rm);
    ring.position.copy(pos);
    ring.scale.setScalar(S0);
    ring.renderOrder=10;
    const lm=new THREE.SpriteMaterial({map:labelTex(labelOf(pl.id)),transparent:true,depthTest:false,depthWrite:false});
    const lb=new THREE.Sprite(lm);
    lb.position.copy(pos);
    lb.scale.set(S0*2,S0*0.5,1);
    lb.center.set(0.5,1+0.17/(S0*0.5));
    lb.renderOrder=12;
    globe.add(m);
    globe.add(ring);
    globe.add(lb);
    markers.push({pl,m,ring,lb,vis:1});
  });
  const base=-Math.PI/2-PLACES[0].lon*D;

  const resize=()=>{
    const w=window.innerWidth,h=window.innerHeight,a=w/h;
    renderer.setSize(w,h);
    el.style.width='100%';el.style.height='100%';
    camera.aspect=a;
    camera.position.set(0,0,Math.max(6,1.95/(Math.tan(20*D)*a)));
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize',resize);
  resize();

  let dragging=false,lx=0,ly=0,sx=0,sy=0,st=0,moved=false,uy=0,up=0,vy=0,vp=0,sw=1;
  const wp=new THREE.Vector3(),nv=new THREE.Vector3(),cv=new THREE.Vector3();
  const tap=(cx,cy)=>{
    const r=el.getBoundingClientRect();
    let best=null,bd=64;
    for(const mk of markers){
      if(mk.vis<0.3)continue;
      mk.m.getWorldPosition(wp);
      wp.project(camera);
      const px=r.left+(wp.x*0.5+0.5)*r.width,py=r.top+(-wp.y*0.5+0.5)*r.height;
      const d=Math.hypot(cx-px,cy-py);
      if(d<bd){bd=d;best=mk}
    }
    if(!best)return;
    if(best.pl.id==='home')setTimeout(()=>openHomes(p,cb.onEnter),400);
    else if(best.pl.id==='work'&&cb.onWork)setTimeout(()=>cb.onWork(),400);
    else if(best.pl.id==='fun'&&cb.onFun)setTimeout(()=>cb.onFun(),400);
  };
  el.addEventListener('pointerdown',e=>{
    dragging=true;lx=sx=e.clientX;ly=sy=e.clientY;st=performance.now();moved=false;vy=0;vp=0;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove',e=>{
    if(!dragging)return;
    const flip=Math.cos(0.55+up)<0?-1:1;
    const dx=(e.clientX-lx)*0.008*flip;
    const dy=(e.clientY-ly)*0.006;
    uy+=dx;
    vy=dx;
    up+=dy;
    vp=dy;
    lx=e.clientX;ly=e.clientY;
    if(Math.hypot(e.clientX-sx,e.clientY-sy)>10)moved=true;
  });
  el.addEventListener('pointerup',e=>{
    dragging=false;
    if(!moved&&performance.now()-st<600)tap(e.clientX,e.clientY);
  });
  el.addEventListener('pointercancel',()=>{dragging=false});

  S={root,renderer,stop:false,raf:0,onResize:resize};
  const t0=performance.now();
  const frame=()=>{
    if(!S||S.stop)return;
    const tm=(performance.now()-t0)/1000;
    if(dragging||moved)sw*=0.9;
    if(!dragging){
      uy+=vy;
      up+=vp;
      vy*=0.95;
      vp*=0.95;
      if(Math.abs(vy)<0.0001)vy=0;
      if(Math.abs(vp)<0.0001)vp=0;
    }
    globe.rotation.y=base+Math.sin(tm*0.5)*0.22*sw+uy;
    tilt.rotation.x=0.55+up;
    stars.rotation.y=tm*0.01;
    scene.updateMatrixWorld(true);
    markers.forEach(mk=>{
      mk.m.getWorldPosition(wp);
      nv.copy(wp).sub(tilt.position).normalize();
      cv.copy(camera.position).sub(wp).normalize();
      const f=nv.dot(cv);
      mk.vis=clamp((f-0.05)*5,0,1);
      const ph=(tm*0.7+mk.pl.lon*0.01)%1;
      mk.m.scale.setScalar(S0*(1+0.05*Math.sin(tm*3)));
      mk.ring.scale.setScalar(S0*(1+ph*0.5));
      mk.m.material.opacity=mk.vis;
      mk.ring.material.opacity=(1-ph)*0.8*mk.vis;
      mk.lb.material.opacity=mk.vis;
    });
    hint.style.opacity=String(0.65+0.35*Math.sin(tm*3));
    renderer.render(scene,camera);
    S.raf=requestAnimationFrame(frame);
  };
  frame();
}
