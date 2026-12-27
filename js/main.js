import * as THREE from 'three';
const {boot}=await import('./profile.js?v='+(window.__v||'0'));

const HERO_SCALE=1.3;
const SPEED=2.4;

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

let ang=Math.PI/4;
let wallB,wallL;
const target=new THREE.Vector3(0,1.3,0);
const goal=new THREE.Vector3(0,1.3,0);
let zoomGoal=1,animating=false;
function placeCam(){
  cam.position.set(target.x+Math.cos(ang)*14,target.y+8.7,target.z+Math.sin(ang)*14);
  cam.lookAt(target);
  if(wallB){wallB.visible=cam.position.z>0;wallL.visible=cam.position.x>0}
}
placeCam();

const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.8,metalness:0.05},o));
function box(w,h,d,m,x,y,z,cast=true){
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
  b.position.set(x,y,z);b.castShadow=cast;b.receiveShadow=true;scene.add(b);return b;
}

box(8,0.3,8,mat(0x3b4a7a),0,-0.15,0,false);
wallB=box(8,4,0.3,mat(0x6a5f9a),0,2,-4.15,false);
wallL=box(0.3,4,8,mat(0x5a6aa8),-4.15,2,0,false);placeCam();

box(3,0.5,4.2,mat(0x23294d),1.8,0.25,-1.9);
box(2.8,0.25,3.2,mat(0x4a56a0),1.8,0.62,-1.4);
box(1,0.2,0.7,mat(0xe8e6f5),1.1,0.85,-3.4);
box(1,0.2,0.7,mat(0xe8e6f5),2.5,0.85,-3.4);
box(3,1.1,0.2,mat(0x1c2040),1.8,0.8,-3.95);

box(1.4,0.12,3,mat(0xb8642a),-3.2,1.3,-0.2);
box(0.12,1.3,0.12,mat(0x1c2040),-2.6,0.65,1.2);
box(0.12,1.3,0.12,mat(0x1c2040),-2.6,0.65,-1.6);
box(0.12,1.3,0.12,mat(0x1c2040),-3.8,0.65,1.2);
box(0.12,1.3,0.12,mat(0x1c2040),-3.8,0.65,-1.6);
box(0.15,0.9,1.3,mat(0x66b3ff,{emissive:0x2266cc,emissiveIntensity:1.2}),-3.6,1.85,-0.2);
box(0.9,0.12,0.9,mat(0x1c2040),-2.0,0.9,-0.2);
box(0.9,0.9,0.9,mat(0x303a6b),-2.0,0.45,-0.2);

box(1.2,3.2,0.7,mat(0x151a36),-2.7,1.6,-3.55);
box(0.1,2.0,1.6,mat(0xcfe6ff,{emissive:0xaad4ff,emissiveIntensity:1.5}),-3.95,2.3,2.0,false);

box(4,0.05,3,mat(0x2a2f5c),0.2,0.03,1.6,false);

scene.add(new THREE.AmbientLight(0x4a5a9a,0.7));
const sun=new THREE.DirectionalLight(0xaab8ff,0.8);
sun.position.set(6,10,6);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
const sc=sun.shadow.camera;sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-8;
scene.add(sun);
const lamp1=new THREE.PointLight(0xff9a3c,28,9);lamp1.position.set(3.4,1.4,-3.2);scene.add(lamp1);
const lamp2=new THREE.PointLight(0xff9a3c,16,7);lamp2.position.set(0.3,1.2,-3.4);scene.add(lamp2);
const win=new THREE.PointLight(0x9fc8ff,22,10);win.position.set(-3.2,2.4,2.0);scene.add(win);

const CELL=0.25,GN=30,G0=-3.75,INF=0.45;
const OBST=[[0.3,3.3,-4,0.2],[-3.9,-2.5,-1.7,1.3],[-2.45,-1.55,-0.65,0.25],[-3.3,-2.1,-3.9,-3.2]];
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

let hero=null,spr=null,path=[],walkT=0,facing=1;
function setHero(g){
  hero=g;
  spr=g.children.find(o=>o.isSprite)||null;
  if(spr){
    spr.material.depthTest=false;
    spr.material.depthWrite=false;
    spr.material.needsUpdate=true;
    spr.renderOrder=10;
  }
  g.scale.setScalar(HERO_SCALE);
}
function setFacing(f){
  if(!spr||!spr.material.map||f===facing)return;
  facing=f;
  const t=spr.material.map;
  t.repeat.x=f;
  t.offset.x=f>0?0:1;
}
function walkTo(x,z){
  if(!hero)return;
  path=findPath(hero.position.x,hero.position.z,x,z);
}

const el=renderer.domElement;
el.style.touchAction='none';
const ptrs=new Map();
let pd=0,tap=null;
const rc=new THREE.Raycaster();
const floor=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function onTap(cx,cy){
  if(!hero)return;
  const r=el.getBoundingClientRect();
  rc.setFromCamera(new THREE.Vector2(((cx-r.left)/r.width)*2-1,-((cy-r.top)/r.height)*2+1),cam);
  const pt=new THREE.Vector3();
  if(rc.ray.intersectPlane(floor,pt))walkTo(pt.x,pt.z);
}
function clampZoom(z){return Math.max(0.6,Math.min(5,z))}
el.addEventListener('pointerdown',e=>{
  el.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===1)tap={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),moved:false};
  else tap=null;
  if(ptrs.size===2){const p=[...ptrs.values()];pd=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}
});
el.addEventListener('pointermove',e=>{
  const p=ptrs.get(e.pointerId);
  if(!p)return;
  if(tap&&tap.id===e.pointerId&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>8)tap.moved=true;
  if(ptrs.size===1){
    ang-=(e.clientX-p.x)*0.006;
    p.x=e.clientX;p.y=e.clientY;
    placeCam();
  }else if(ptrs.size===2){
    p.x=e.clientX;p.y=e.clientY;
    const q=[...ptrs.values()];
    const d=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y);
    if(pd>0){cam.zoom=clampZoom(cam.zoom*d/pd);cam.updateProjectionMatrix()}
    pd=d;
  }
});
function up(e){
  if(tap&&tap.id===e.pointerId&&!tap.moved&&performance.now()-tap.t<600&&e.type==='pointerup')onTap(e.clientX,e.clientY);
  if(tap&&tap.id===e.pointerId)tap=null;
  ptrs.delete(e.pointerId);
  pd=0;
}
el.addEventListener('pointerup',up);
el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>{
  e.preventDefault();
  cam.zoom=clampZoom(cam.zoom*(e.deltaY<0?1.1:0.9));
  cam.updateProjectionMatrix();
},{passive:false});

window.game={
  focus(v,z){
    if(v){goal.copy(v);zoomGoal=z||3}else{goal.set(0,1.3,0);zoomGoal=1}
    animating=true;
  },
  walkTo
};
let last=performance.now();
function loop(){
  const now=performance.now();
  const dt=Math.min(0.05,(now-last)/1000);
  last=now;
  if(animating){
    target.lerp(goal,0.12);
    cam.zoom+=(zoomGoal-cam.zoom)*0.12;
    cam.updateProjectionMatrix();
    placeCam();
    if(target.distanceTo(goal)<0.005&&Math.abs(cam.zoom-zoomGoal)<0.005)animating=false;
  }
  if(hero&&spr){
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
      spr.position.y=Math.abs(Math.sin(walkT*8))*0.08;
      spr.material.rotation=Math.sin(walkT*8)*0.05;
    }else{
      spr.position.y*=0.6;
      spr.material.rotation*=0.6;
    }
  }
  renderer.render(scene,cam);
  requestAnimationFrame(loop);
}
loop();
boot(scene).then(()=>{
  const g=scene.children.filter(o=>o.type==='Group').pop();
  if(g)setHero(g);
});
