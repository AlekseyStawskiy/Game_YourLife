import * as THREE from 'three';
const {boot}=await import('./profile.js?v='+(window.__v||'0'));

const HERO_SCALE=1.3;
const SPEED=2.4;
const ZMIN=0.7,ZMAX=3.5;

try{
  const T=window.Telegram&&window.Telegram.WebApp;
  if(T&&T.disableVerticalSwipes)T.disableVerticalSwipes();
}catch(e){}

const app=document.getElementById('app');
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;
app.appendChild(renderer.domElement);

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x0a0f1e);
const cam=new THREE.OrthographicCamera(-1,1,1,-1,0.1,100);

function resize(){
  const w=window.innerWidth,h=window.innerHeight,a=w/h;
  const halfW=5.8,halfH=7.5;
  let sx=halfW,sy=halfW/a;
  if(sy<halfH){sy=halfH;sx=halfH*a}
  renderer.setSize(w,h);
  cam.left=-sx;cam.right=sx;cam.top=sy;cam.bottom=-sy;
  cam.updateProjectionMatrix();
}
window.addEventListener('resize',resize);
resize();

let ang=Math.PI/4,angGoal=ang;
let gB=null,gL=null;
const target=new THREE.Vector3(0,1.3,0);
const goalT=new THREE.Vector3(0,1.3,0);
let zoomGoal=1;
function placeCam(){
  cam.position.set(target.x+Math.cos(ang)*14,target.y+8.7,target.z+Math.sin(ang)*14);
  cam.lookAt(target);
  cam.updateMatrixWorld();
  if(gB)gB.visible=cam.position.z>0;
  if(gL)gL.visible=cam.position.x>0;
}
placeCam();

const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.8,metalness:0.05},o));
const em=(c,i)=>mat(c,{emissive:c,emissiveIntensity:i||1});
function bx(par,w,h,d,m,x,y,z,cast=true){
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
  b.position.set(x,y,z);b.castShadow=cast;b.receiveShadow=true;par.add(b);return b;
}
function tileTex(){
  const c=document.createElement('canvas');
  c.width=c.height=256;
  const g=c.getContext('2d');
  g.fillStyle='#262f55';
  g.fillRect(0,0,256,256);
  const cols=['#3a4772','#323f6a','#3d4a76','#2f3b66'];
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    g.fillStyle=cols[i+j*2];
    g.fillRect(i*128+3,j*128+3,122,122);
  }
  const t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.repeat.set(4,4);
  t.colorSpace=THREE.SRGBColorSpace;
  return t;
}

bx(scene,8,0.3,8,mat(0x5a6aa0,{map:tileTex()}),0,-0.15,0,false);

gB=new THREE.Group();
gL=new THREE.Group();
scene.add(gB);scene.add(gL);
bx(gB,8,4,0.3,mat(0x44509a),0,2,-4.15,false);
bx(gL,0.3,4,8,mat(0x6a5f9f),-4.15,2,0,false);
placeCam();

let seed=7;
const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

const dark=mat(0x15182f),dark2=mat(0x232850),navy=mat(0x1c2040);

bx(scene,0.5,2.4,2.0,dark,-3.75,1.2,2.6);
for(let i=0;i<=5;i++)bx(scene,0.52,0.05,2.0,dark2,-3.74,0.1+i*0.44,2.6,false);
const bc=[0xd94a4a,0x4a7ad9,0xe8e6f5,0xe0a040,0x7a4ad9,0x3ca090,0xc04a8a];
for(let r=0;r<4;r++){
  let z=1.65;
  while(z<3.45){
    const w=0.09+rnd()*0.08,h=0.28+rnd()*0.12;
    bx(scene,0.3,h,w,mat(bc[Math.floor(rnd()*bc.length)]),-3.7,0.13+r*0.44+h/2,z+w/2,false);
    z+=w+0.01;
  }
}
for(let k=0;k<3;k++)bx(scene,0.3,0.1,0.5,mat(0xe8e6f5),-3.7,0.1+4*0.44+0.08+k*0.1,2.0,false);

bx(gL,0.08,1.9,1.5,em(0xcfe6ff,1.6),-3.95,2.1,-0.2,false);
bx(gL,0.1,1.9,0.05,navy,-3.93,2.1,-0.2,false);
bx(gL,0.1,0.05,1.5,navy,-3.93,2.1,-0.2,false);
bx(gL,0.1,0.05,1.5,navy,-3.93,2.6,-0.2,false);
bx(gL,0.1,0.05,1.5,navy,-3.93,1.6,-0.2,false);
bx(gL,0.3,0.08,1.8,mat(0x2a2f5c),-3.85,1.12,-0.2,false);
bx(gL,0.14,2.7,0.45,mat(0x2b3a8a),-3.9,2.05,-1.2,false);
bx(gL,0.14,2.7,0.45,mat(0x2b3a8a),-3.9,2.05,0.8,false);
bx(gL,0.08,0.06,3.2,navy,-3.9,3.45,-0.2,false);

bx(scene,0.6,0.6,0.6,mat(0x4a4f66),-3.55,0.3,-2.2);

bx(scene,2.6,0.1,1.0,mat(0xb8642a),-1.85,1.0,-3.5);
bx(scene,0.8,0.95,0.95,mat(0x2a2f5c),-2.75,0.5,-3.5);
bx(scene,0.1,0.95,0.95,mat(0x2a2f5c),-0.65,0.5,-3.5);
bx(scene,1.3,0.75,0.06,em(0x3a8fff,1.3),-1.9,1.58,-3.8,false);
bx(scene,1.4,0.85,0.04,navy,-1.9,1.58,-3.84,false);
bx(scene,0.1,0.3,0.1,navy,-1.9,1.2,-3.8,false);
bx(scene,0.4,0.03,0.3,navy,-1.9,1.07,-3.75,false);
bx(scene,0.62,0.03,0.2,mat(0xe8e6f5),-1.9,1.07,-3.35,false);
bx(scene,0.18,0.35,0.18,navy,-2.75,1.22,-3.8,false);
bx(scene,0.18,0.35,0.18,navy,-1.05,1.22,-3.8,false);
bx(scene,0.65,0.1,0.65,navy,-1.7,0.65,-2.4);
bx(scene,0.65,0.8,0.1,navy,-1.7,1.1,-2.05);
bx(scene,0.08,0.4,0.08,navy,-1.7,0.4,-2.4,false);
bx(scene,0.8,0.05,0.12,navy,-1.7,0.06,-2.4,false);
bx(scene,0.12,0.05,0.8,navy,-1.7,0.06,-2.4,false);

bx(gB,0.95,1.35,0.06,mat(0xb06a3a),-2.5,2.9,-3.95,false);
bx(gB,0.75,1.15,0.07,mat(0xe3d4e6),-2.5,2.9,-3.94,false);
bx(gB,0.5,0.7,0.08,mat(0xc86a6a),-2.5,2.85,-3.93,false);
bx(gB,2.0,0.08,0.4,dark,-0.1,2.95,-3.8,false);
bx(gB,0.55,0.38,0.05,em(0xbcd8ff,0.9),-0.6,3.2,-3.85,false);
bx(gB,0.22,0.22,0.22,mat(0x3a3a5a),0.4,3.1,-3.78,false);
bx(gB,0.25,0.35,0.25,em(0x3ca060,0.5),0.4,3.38,-3.78,false);
bx(gB,0.5,0.12,0.3,mat(0xe0a040),0.8,3.05,-3.78,false);
bx(gB,0.45,0.1,0.28,mat(0xe8e6f5),0.8,3.16,-3.78,false);

bx(gB,1.9,1.9,0.05,mat(0x0e1130),2.8,2.5,-3.97,false);
const wl=em(0xffffff,1.6);
bx(gB,1.9,0.04,0.06,wl,2.8,3.45,-3.94,false);
bx(gB,1.9,0.04,0.06,wl,2.8,1.55,-3.94,false);
bx(gB,0.04,1.9,0.06,wl,1.85,2.5,-3.94,false);
bx(gB,0.04,1.9,0.06,wl,3.75,2.5,-3.94,false);
const nodes=[[2.3,3.1],[2.7,2.9],[3.1,3.2],[2.4,2.5],[2.9,2.4],[3.4,2.6],[2.5,1.95],[3.0,1.9],[3.4,2.1]];
nodes.forEach(n=>bx(gB,0.1,0.1,0.06,wl,n[0],n[1],-3.93,false));
function ln(x1,y1,x2,y2){
  const l=Math.hypot(x2-x1,y2-y1);
  const b=bx(gB,l,0.025,0.05,wl,(x1+x2)/2,(y1+y2)/2,-3.93,false);
  b.rotation.z=Math.atan2(y2-y1,x2-x1);
}
ln(2.3,3.1,2.7,2.9);ln(2.7,2.9,3.1,3.2);ln(2.7,2.9,2.9,2.4);ln(2.4,2.5,2.9,2.4);ln(2.9,2.4,3.4,2.6);ln(2.4,2.5,2.5,1.95);ln(2.9,2.4,3.0,1.9);ln(3.4,2.6,3.4,2.1);ln(2.5,1.95,3.0,1.9);

bx(scene,1.9,0.4,3.6,mat(0x23294d),2.4,0.2,-2.2);
bx(scene,1.8,0.28,1.5,mat(0xdcdcf0),2.4,0.54,-3.25);
bx(scene,1.8,0.3,2.1,mat(0x3d4a8f),2.4,0.55,-1.45);
bx(scene,1.8,0.31,0.35,mat(0xe8e6f5),2.4,0.555,-2.55);
bx(scene,0.75,0.18,0.45,mat(0xe8e6f5),1.95,0.74,-3.65);
bx(scene,0.75,0.18,0.45,mat(0xe8e6f5),2.85,0.74,-3.65);
bx(scene,1.9,1.0,0.12,navy,2.4,0.95,-3.94);

bx(scene,0.6,0.7,0.6,mat(0x2a1f2f),1.05,0.35,-3.7);
bx(scene,0.6,0.7,0.6,mat(0x2a1f2f),3.65,0.35,-3.7);
bx(scene,0.22,0.3,0.22,em(0xffb347,1.8),1.05,0.85,-3.7,false);
bx(scene,0.22,0.3,0.22,em(0xffb347,1.8),3.65,0.85,-3.7,false);
bx(gB,2.2,0.05,0.02,em(0xff9a3c,1.2),2.4,0.02,-3.98,false);

scene.add(new THREE.AmbientLight(0x4a5a9a,0.8));
const sun=new THREE.DirectionalLight(0xaab8ff,0.8);
sun.position.set(6,10,6);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
const sc=sun.shadow.camera;sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-8;
scene.add(sun);
const nl1=new THREE.PointLight(0xff9a3c,20,7);nl1.position.set(3.65,1.1,-3.2);scene.add(nl1);
const nl2=new THREE.PointLight(0xff9a3c,14,6);nl2.position.set(1.05,1.1,-3.2);scene.add(nl2);
const mon=new THREE.PointLight(0x6fb0ff,12,6);mon.position.set(-1.9,1.7,-3.0);scene.add(mon);
const win=new THREE.PointLight(0x9fc8ff,24,10);win.position.set(-3.2,2.3,-0.2);scene.add(win);

const CELL=0.25,GN=30,G0=-3.75,INF=0.4;
const OBST=[[-4,-3.2,1.6,3.6],[-3.9,-3.2,-2.55,-1.85],[-3.2,-0.5,-4,-2.95],[-2.1,-1.3,-2.8,-2.0],[1.45,3.35,-4,-0.4],[0.75,1.35,-4,-3.4],[3.35,3.95,-4,-3.4]];
const cellC=i=>G0+(i+0.5)*CELL;
const ci=v=>Math.max(0,Math.min(GN-1,Math.floor((v-G0)/CELL)));
function blockedXZ(x,z){
  if(x<-3.6||x>3.6||z<-3.6||z>3.6)return true;
  for(let k=0;k<OBST.length;k++){
    const o=OBST[k];
    if(x>o[0]-INF&&x<o[1]+INF&&z>o[2]-INF&&z<o[3]+INF)return true;
  }
  return false;
}
const blk=new Uint8Array(GN*GN);
for(let j=0;j<GN;j++)for(let i=0;i<GN;i++)blk[j*GN+i]=blockedXZ(cellC(i),cellC(j))?1:0;

function findPath(sx,sz,gx,gz){
  const si=ci(sx),sj=ci(sz);
  let gi=ci(gx),gj=ci(gz);
  if(blk[gj*GN+gi]){
    let bd=1e9,bi=-1,bj=-1;
    for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){
      if(blk[j*GN+i])continue;
      const dd=Math.hypot(cellC(i)-gx,cellC(j)-gz);
      if(dd<bd){bd=dd;bi=i;bj=j}
    }
    if(bi<0)return [];
    gi=bi;gj=bj;
  }
  const prev=new Int32Array(GN*GN).fill(-2);
  const q=[sj*GN+si];
  prev[sj*GN+si]=-1;
  let found=false;
  while(q.length){
    const c=q.shift();
    const ci0=c%GN,cj0=(c/GN)|0;
    if(ci0===gi&&cj0===gj){found=true;break}
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
      if(!di&&!dj)continue;
      const ni=ci0+di,nj=cj0+dj;
      if(ni<0||nj<0||ni>=GN||nj>=GN)continue;
      const n=nj*GN+ni;
      if(prev[n]!==-2||blk[n])continue;
      if(di&&dj&&(blk[cj0*GN+ni]||blk[nj*GN+ci0]))continue;
      prev[n]=c;
      q.push(n);
    }
  }
  if(!found)return [];
  const out=[];
  let c=gj*GN+gi;
  while(c>=0&&prev[c]!==-1){
    out.push([cellC(c%GN),cellC((c/GN)|0)]);
    c=prev[c];
  }
  out.reverse();
  if(out.length&&!blockedXZ(gx,gz))out[out.length-1]=[gx,gz];
  return out;
}

function makeTag(name){
  const fs=46,pad=34,H=96;
  const c=document.createElement('canvas');
  const g=c.getContext('2d');
  g.font='700 '+fs+'px sans-serif';
  const tw=Math.ceil(g.measureText(name).width);
  c.width=Math.max(180,tw+pad*2);
  c.height=H;
  g.font='700 '+fs+'px sans-serif';
  g.textAlign='center';
  g.textBaseline='middle';
  const r=H/2-4;
  g.beginPath();
  g.moveTo(4+r,4);
  g.lineTo(c.width-4-r,4);
  g.arc(c.width-4-r,H/2,r,-Math.PI/2,Math.PI/2);
  g.lineTo(4+r,H-4);
  g.arc(4+r,H/2,r,Math.PI/2,Math.PI*1.5);
  g.closePath();
  g.fillStyle='rgba(12,18,52,0.74)';
  g.fill();
  g.lineWidth=3;
  g.strokeStyle='rgba(110,185,255,0.9)';
  g.shadowColor='rgba(110,185,255,0.9)';
  g.shadowBlur=10;
  g.stroke();
  g.shadowBlur=8;
  g.fillStyle='#ffffff';
  g.fillText(name,c.width/2,H/2+2);
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false}));
  s.center.set(0.5,0);
  const hh=0.3;
  s.scale.set(hh*c.width/H,hh,1);
  s.position.y=2.62;
  s.renderOrder=20;
  return s;
}

let hero=null,spr=null,bm=null,path=[],walkT=0,facing=1;
function setHero(g){
  hero=g;
  spr=g.children.find(o=>o.isSprite)||null;
  if(spr&&spr.material.map){
    const w=spr.scale.x,h=spr.scale.y*1.18;
    const geo=new THREE.PlaneGeometry(w,h);
    geo.translate(0,h/2,0);
    const m=new THREE.MeshBasicMaterial({map:spr.material.map,transparent:true,alphaTest:0.3,side:THREE.DoubleSide,color:0xe6e6f0});
    bm=new THREE.Mesh(geo,m);
    bm.rotation.order='YXZ';
    g.add(bm);
    spr.visible=false;
  }
  const nm=document.querySelector('#hud span');
  if(nm&&nm.textContent)g.add(makeTag(nm.textContent));
  g.scale.setScalar(HERO_SCALE);
}
function setFacing(f){
  if(!bm||!bm.material.map||f===facing)return;
  facing=f;
  const t=bm.material.map;
  t.repeat.x=f;
  t.offset.x=f>0?0:1;
}
function walkTo(x,z){
  if(!hero)return;
  path=findPath(hero.position.x,hero.position.z,x,z);
}

const el=renderer.domElement;
el.style.touchAction='none';
const rc=new THREE.Raycaster();
const floor=new THREE.Plane(new THREE.Vector3(0,1,0),0);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function groundAt(cx,cy){
  const r=el.getBoundingClientRect();
  rc.setFromCamera(new THREE.Vector2(((cx-r.left)/r.width)*2-1,-((cy-r.top)/r.height)*2+1),cam);
  const pt=new THREE.Vector3();
  return rc.ray.intersectPlane(floor,pt)?pt:null;
}
function clampT(){
  target.x=clamp(target.x,-4,4);
  target.z=clamp(target.z,-4,4);
  goalT.copy(target);
}
function zoomAt(z,cx,cy){
  z=clamp(z,ZMIN,ZMAX);
  const P=groundAt(cx,cy);
  cam.zoom=z;zoomGoal=z;
  cam.updateProjectionMatrix();
  placeCam();
  const P2=groundAt(cx,cy);
  if(P&&P2){target.x+=P.x-P2.x;target.z+=P.z-P2.z}
  clampT();
  placeCam();
}
function panPx(dx,dy){
  const w=el.clientWidth||window.innerWidth;
  const u=(cam.right-cam.left)/cam.zoom/w;
  const s=Math.sin(ang),c=Math.cos(ang);
  target.x+=-s*dx*u+c*(-dy)*u/0.528;
  target.z+=c*dx*u+s*(-dy)*u/0.528;
  clampT();
  placeCam();
}

const ptrs=new Map();
let tap=null,pd=0,pa=0,pmx=0,pmy=0;
function pair(){
  const p=[...ptrs.values()];
  return {d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),a:Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x),mx:(p[0].x+p[1].x)/2,my:(p[0].y+p[1].y)/2};
}
el.addEventListener('pointerdown',e=>{
  if(!hero)return;
  el.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===1)tap={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),moved:false};
  else tap=null;
  if(ptrs.size===2){const q=pair();pd=q.d;pa=q.a;pmx=q.mx;pmy=q.my}
});
el.addEventListener('pointermove',e=>{
  const p=ptrs.get(e.pointerId);
  if(!p||!hero)return;
  if(ptrs.size===1){
    if(tap&&tap.id===e.pointerId&&!tap.moved){
      if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10){tap.moved=true}else return;
    }
    panPx(e.clientX-p.x,e.clientY-p.y);
    p.x=e.clientX;p.y=e.clientY;
  }else if(ptrs.size===2){
    p.x=e.clientX;p.y=e.clientY;
    const q=pair();
    if(pd>0&&q.d>0)zoomAt(cam.zoom*q.d/pd,q.mx,q.my);
    let da=q.a-pa;
    if(da>Math.PI)da-=2*Math.PI;
    if(da<-Math.PI)da+=2*Math.PI;
    ang-=da;angGoal=ang;
    panPx(q.mx-pmx,q.my-pmy);
    pd=q.d;pa=q.a;pmx=q.mx;pmy=q.my;
  }
});
function up(e){
  if(tap&&tap.id===e.pointerId&&!tap.moved&&performance.now()-tap.t<600&&e.type==='pointerup'){
    const pt=groundAt(e.clientX,e.clientY);
    if(pt)walkTo(pt.x,pt.z);
  }
  if(tap&&tap.id===e.pointerId)tap=null;
  ptrs.delete(e.pointerId);
  if(ptrs.size===1)tap=null;
  pd=0;
}
el.addEventListener('pointerup',up);
el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>{
  e.preventDefault();
  if(!hero)return;
  zoomAt(cam.zoom*(e.deltaY<0?1.12:0.89),e.clientX,e.clientY);
},{passive:false});

window.game={
  focus(v,z){
    if(v){goalT.copy(v);zoomGoal=z||3}else{goalT.set(0,1.3,0);zoomGoal=1}
  },
  walkTo
};
let last=performance.now();
function loop(){
  const now=performance.now();
  const dt=Math.min(0.05,(now-last)/1000);
  last=now;
  let ch=false;
  if(target.distanceToSquared(goalT)>1e-6){target.lerp(goalT,0.2);ch=true}
  if(Math.abs(cam.zoom-zoomGoal)>1e-3){cam.zoom+=(zoomGoal-cam.zoom)*0.2;cam.updateProjectionMatrix();ch=true}
  if(Math.abs(ang-angGoal)>1e-3){ang+=(angGoal-ang)*0.2;ch=true}
  if(ch)placeCam();
  if(hero&&bm){
    bm.rotation.y=Math.atan2(Math.cos(ang),Math.sin(ang));
    if(path.length){
      const t=path[0];
      const dx=t[0]-hero.position.x,dz=t[1]-hero.position.z;
      const dist=Math.hypot(dx,dz),step=SPEED*dt;
      const sxs=dx*Math.sin(ang)-dz*Math.cos(ang);
      if(Math.abs(sxs)>0.02)setFacing(sxs>0?1:-1);
      if(dist<=step){
        hero.position.x=t[0];hero.position.z=t[1];
        path.shift();
      }else{
        hero.position.x+=dx/dist*step;
        hero.position.z+=dz/dist*step;
      }
      walkT+=dt;
      bm.position.y=Math.abs(Math.sin(walkT*8))*0.08;
      bm.rotation.z=Math.sin(walkT*8)*0.05;
    }else{
      bm.position.y*=0.6;
      bm.rotation.z*=0.6;
    }
  }
  renderer.render(scene,cam);
  requestAnimationFrame(loop);
}
loop();
boot(scene).then(()=>{
  const g=scene.children.filter(o=>o.type==='Group'&&o!==gB&&o!==gL).pop();
  if(g)setHero(g);
});
