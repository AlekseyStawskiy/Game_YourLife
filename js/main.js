import * as THREE from 'three';

const V=window.__v||'0';
const {boot}=await import('./profile.js?v='+V);
const {makeNav}=await import('./nav.js?v='+V);
const {buildAll}=await import('./rooms.js?v='+V);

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
const target=new THREE.Vector3(0,1.3,0);
const goalT=new THREE.Vector3(0,1.3,0);
let zoomGoal=1;
let hero=null,spr=null,bm=null,shadow=null,path=[],walkT=0,mv=0,phase=0,facing=1,inCp=false,live=false;
const LOCS={};
let cur=null;

const remotes=new Map();
const remoteColor=id=>{
  let h=0;
  for(let i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))>>>0;
  return new THREE.Color().setHSL((h%360)/360,0.55,0.55);
};
function disposeObj(o){
  o.traverse(c=>{
    if(c.geometry)c.geometry.dispose();
    if(c.material){
      if(c.material.map)c.material.map.dispose();
      c.material.dispose();
    }
  });
}
function remoteSet(id,name,x,z){
  if(remotes.has(id))return remotes.get(id);
  if(remotes.size>=60)return null;
  const g=new THREE.Group();
  g.userData.remote=true;
  const body=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.34,1.3,16),new THREE.MeshBasicMaterial({color:remoteColor(id)}));
  body.position.y=0.7;
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.27,16,12),new THREE.MeshBasicMaterial({color:0xf0d2b4}));
  head.position.y=1.6;
  const sh=new THREE.Mesh(new THREE.CircleGeometry(0.5,32),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.3,depthWrite:false}));
  sh.rotation.x=-Math.PI/2;
  sh.scale.set(0.7,0.5,1);
  sh.position.y=0.03;
  g.add(body);
  g.add(head);
  g.add(sh);
  const tg=makeTag(name);
  tg.position.y=2.25;
  g.add(tg);
  g.scale.setScalar(HERO_SCALE);
  g.position.set(x,0.06,z);
  scene.add(g);
  const r={id,g,path:[],body,head,sh,tag:tg,bm:null,facing:1,mv:0,phase:0,live:false};
  remotes.set(id,r);
  return r;
}
function remoteSkin(id,cut){
  const r=remotes.get(id);
  if(!r||!cut)return;
  const t=new THREE.CanvasTexture(cut);
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;
  const ar=cut.width/cut.height;
  const h=2.1*1.18,w=2.1*ar;
  const m=new THREE.Mesh(makeGeo(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:0.3,side:THREE.DoubleSide,color:0xe6e6f0}));
  m.rotation.order='YXZ';
  if(r.bm){
    r.g.remove(r.bm);
    disposeObj(r.bm);
  }
  r.bm=m;
  r.facing=1;
  r.live=false;
  r.g.add(m);
  r.body.visible=false;
  r.head.visible=false;
  r.tag.position.y=2.62;
  r.sh.scale.set(Math.max(0.55,w*0.5),0.4,1);
}
function remoteMove(id,pts){
  const r=remotes.get(id);
  if(!r||!pts||!pts.length)return;
  const s=pts[0];
  if(Math.hypot(s[0]-r.g.position.x,s[1]-r.g.position.z)>1.5){
    r.g.position.x=s[0];
    r.g.position.z=s[1];
  }
  r.path=pts.slice(1).map(p=>[p[0],p[1]]);
}
function remoteDel(id){
  const r=remotes.get(id);
  if(!r)return;
  scene.remove(r.g);
  disposeObj(r.g);
  remotes.delete(id);
}
function remoteClear(){
  Array.from(remotes.keys()).forEach(remoteDel);
}

function placeCam(){
  cam.position.set(target.x+Math.cos(ang)*14,target.y+8.7,target.z+Math.sin(ang)*14);
  cam.lookAt(target);
  cam.updateMatrixWorld();
  if(cur){
    cur.gB.visible=cam.position.z>0;
    cur.gL.visible=cam.position.x>0;
  }
}

function addLoc(def){
  def.root.visible=false;
  def.root.userData.loc=true;
  scene.add(def.root);
  def.nav=makeNav(def.obst,def.half);
  LOCS[def.id]=def;
}

function setLoc(id){
  const d=LOCS[id];
  if(!d)return;
  if(cur)cur.root.visible=false;
  cur=d;
  d.root.visible=true;
  inCp=false;
  if(hero){
    hero.position.set(d.spawn[0],0.06,d.spawn[1]);
    path=[];
    mv=0;
  }
  const z0=d.zoom||1;
  target.set(0,1.3,0);
  goalT.set(0,1.3,0);
  zoomGoal=z0;
  cam.zoom=z0;
  cam.updateProjectionMatrix();
  placeCam();
  if(window.game&&window.game.onLocation)window.game.onLocation(id);
}

buildAll().forEach(addLoc);
setLoc('home');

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

function makeGeo(w,h){
  const g=new THREE.PlaneGeometry(w,h,8,18);
  g.translate(0,h/2,0);
  g.userData.base=g.attributes.position.array.slice();
  g.userData.w=w;
  g.userData.h=h;
  return g;
}

function deform(g,m,ph,f){
  const p=g.attributes.position,b=g.userData.base,w=g.userData.w,h=g.userData.h;
  const sn=Math.sin(ph);
  const Lp=Math.max(0,sn),Rp=Math.max(0,-sn);
  for(let i=0;i<p.count;i++){
    const x=b[i*3],y=b[i*3+1];
    let lz=1-(y/h)/0.45;
    if(lz<0)lz=0;
    lz=lz*lz*(3-2*lz);
    const s=Math.max(-1,Math.min(1,x/w*6));
    const lift=s<0?-s*Lp:s*Rp;
    p.array[i*3]=x+f*lift*0.035*m*lz;
    p.array[i*3+1]=y+lift*0.075*m*lz;
  }
  p.needsUpdate=true;
}

function setHero(g){
  hero=g;
  g.children.forEach(o=>{if(o.isMesh)o.visible=false});
  spr=g.children.find(o=>o.isSprite)||null;
  if(spr&&spr.material.map){
    const w=spr.scale.x,h=spr.scale.y*1.18;
    const geo=makeGeo(w,h);
    const m=new THREE.MeshBasicMaterial({map:spr.material.map,transparent:true,alphaTest:0.3,side:THREE.DoubleSide,color:0xe6e6f0});
    bm=new THREE.Mesh(geo,m);
    bm.rotation.order='YXZ';
    g.add(bm);
    spr.visible=false;
    shadow=new THREE.Mesh(new THREE.CircleGeometry(0.5,32),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.3,depthWrite:false}));
    shadow.rotation.x=-Math.PI/2;
    shadow.scale.set(Math.max(0.55,w*0.5),0.4,1);
    shadow.position.y=0.03;
    shadow.userData.sx=shadow.scale.x;
    shadow.userData.sy=shadow.scale.y;
    g.add(shadow);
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
function setSkin(cut){
  if(!hero||!bm||!cut)return;
  const t=new THREE.CanvasTexture(cut);
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;
  const ar=cut.width/cut.height;
  const h=2.1*1.18,w=2.1*ar;
  const geo=makeGeo(w,h);
  bm.geometry.dispose();
  bm.geometry=geo;
  bm.material.map=t;
  bm.material.needsUpdate=true;
  t.repeat.x=facing;
  t.offset.x=facing>0?0:1;
  live=false;
}
function walkTo(x,z){
  if(!hero||!cur)return;
  path=cur.nav.findPath(hero.position.x,hero.position.z,x,z);
  if(path.length&&window.game&&window.game.onMove){
    window.game.onMove([[hero.position.x,hero.position.z]].concat(path.map(p=>[p[0],p[1]])));
  }
}
function stepOff(cpId){
  if(!hero||!cur)return false;
  const list=cur.checkpoints||(cur.checkpoint?[cur.checkpoint]:[]);
  if(!list.length)return false;
  const key=cpId||'cp';
  let cp=null;
  for(let i=0;i<list.length;i++){
    if((list[i].id||'cp')===key){cp=list[i];break}
  }
  if(!cp)cp=list[0];
  const sp=cur.spawn||[0,0];
  const base=Math.atan2(sp[1]-cp.z,sp[0]-cp.x);
  const rs=[1.15,1.4,1.7];
  for(let a=0;a<rs.length;a++){
    for(let k=0;k<12;k++){
      const off=(k%2?1:-1)*Math.ceil(k/2)*(Math.PI/6);
      const x=cp.x+Math.cos(base+off)*rs[a],z=cp.z+Math.sin(base+off)*rs[a];
      if(cur.nav.blockedXZ(x,z))continue;
      let ok=true;
      for(let i=0;i<list.length;i++){
        if(Math.hypot(x-list[i].x,z-list[i].z)<0.95){ok=false;break}
      }
      if(ok){walkTo(x,z);return true}
    }
  }
  return false;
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
  const L=(cur&&cur.half)||4;
  target.x=clamp(target.x,-L,L);
  target.z=clamp(target.z,-L,L);
  goalT.copy(target);
}
function zoomAt(z,cx,cy){
  z=clamp(z,(cur&&cur.zmin)||ZMIN,ZMAX);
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
    if(v){goalT.copy(v);zoomGoal=z||3}else{goalT.set(0,1.3,0);zoomGoal=(cur&&cur.zoom)||1}
  },
  walkTo,
  stepOff,
  setSkin,
  setLocation:setLoc,
  getLocation:()=>cur?cur.id:null,
  getPos:()=>hero?[hero.position.x,hero.position.z]:null,
  remoteSet,
  remoteSkin,
  remoteMove,
  remoteDel,
  remoteClear,
  onCheckpoint:null,
  onHeroReady:null,
  onLocation:null,
  onMove:null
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
  if(cur&&cur.tick)cur.tick(now/1000);
  if(hero&&bm){
    bm.rotation.y=Math.atan2(Math.cos(ang),Math.sin(ang));
    const tv=path.length?1:0;
    mv+=(tv-mv)*Math.min(1,dt*(tv?4.5:6));
    if(mv<0.01&&!tv)mv=0;
    if(path.length){
      const t=path[0];
      const dx=t[0]-hero.position.x,dz=t[1]-hero.position.z;
      const dist=Math.hypot(dx,dz);
      let k=Math.max(mv,0.22);
      if(path.length===1&&dist<0.7)k*=Math.max(0.4,dist/0.7);
      const step=SPEED*k*dt;
      const sxs=dx*Math.sin(ang)-dz*Math.cos(ang);
      if(Math.abs(sxs)>0.02)setFacing(sxs>0?1:-1);
      if(dist<=step){
        hero.position.x=t[0];hero.position.z=t[1];
        path.shift();
      }else{
        hero.position.x+=dx/dist*step;
        hero.position.z+=dz/dist*step;
      }
      phase+=dt*SPEED*k*2.9;
    }
    const sn=Math.sin(phase);
    const hop=sn*sn;
    bm.position.y=hop*0.02*mv;
    const tz=-facing*0.025*mv+sn*0.014*mv;
    bm.rotation.z+=(tz-bm.rotation.z)*Math.min(1,dt*10);
    const sq=(1-hop)*mv;
    bm.scale.set(1+0.008*sq,1-0.012*sq+Math.sin(now/1000*1.6)*0.005*(1-mv),1);
    if(mv>0||live){
      deform(bm.geometry,mv,phase,facing);
      live=mv>0;
    }
    if(shadow){
      const sh=1-0.1*hop*mv;
      shadow.scale.set(shadow.userData.sx*sh,shadow.userData.sy*sh,1);
      shadow.material.opacity=0.3-0.07*hop*mv;
    }
  }
  remotes.forEach(r=>{
    const tv=r.path.length?1:0;
    r.mv+=(tv-r.mv)*Math.min(1,dt*(tv?4.5:6));
    if(r.mv<0.01&&!tv)r.mv=0;
    if(r.bm)r.bm.rotation.y=Math.atan2(Math.cos(ang),Math.sin(ang));
    if(r.path.length){
      const t=r.path[0];
      const dx=t[0]-r.g.position.x,dz=t[1]-r.g.position.z;
      const dist=Math.hypot(dx,dz);
      let k=Math.max(r.mv,0.22);
      if(r.path.length===1&&dist<0.7)k*=Math.max(0.4,dist/0.7);
      const step=SPEED*k*dt;
      if(r.bm){
        const sxs=dx*Math.sin(ang)-dz*Math.cos(ang);
        if(Math.abs(sxs)>0.02){
          const f=sxs>0?1:-1;
          if(f!==r.facing){
            r.facing=f;
            const tx=r.bm.material.map;
            tx.repeat.x=f;
            tx.offset.x=f>0?0:1;
          }
        }
      }
      if(dist<=step){
        r.g.position.x=t[0];
        r.g.position.z=t[1];
        r.path.shift();
      }else{
        r.g.position.x+=dx/dist*step;
        r.g.position.z+=dz/dist*step;
      }
      r.phase+=dt*SPEED*k*2.9;
    }
    if(r.bm){
      const sn=Math.sin(r.phase);
      const hop=sn*sn;
      r.bm.position.y=hop*0.02*r.mv;
      const tz=-r.facing*0.025*r.mv+sn*0.014*r.mv;
      r.bm.rotation.z+=(tz-r.bm.rotation.z)*Math.min(1,dt*10);
      const sq=(1-hop)*r.mv;
      r.bm.scale.set(1+0.008*sq,1-0.012*sq+Math.sin(now/1000*1.6)*0.005*(1-r.mv),1);
      if(r.mv>0||r.live){
        deform(r.bm.geometry,r.mv,r.phase,r.facing);
        r.live=r.mv>0;
      }
    }
  });
  if(hero&&cur){
    const list=cur.checkpoints||(cur.checkpoint?[cur.checkpoint]:[]);
    let near=null,minD=1e9;
    for(let i=0;i<list.length;i++){
      const c=list[i];
      const d=Math.hypot(hero.position.x-c.x,hero.position.z-c.z);
      if(d<minD)minD=d;
      if(!near&&d<0.5&&path.length===0)near=c;
    }
    if(near){
      const key=near.id||'cp';
      if(inCp!==key){
        inCp=key;
        if(window.game&&window.game.onCheckpoint)window.game.onCheckpoint(cur.id,near.id);
      }
    }else if(inCp&&minD>0.9){
      inCp=false;
    }
  }
  renderer.render(scene,cam);
  requestAnimationFrame(loop);
}
loop();
boot(scene).then(()=>{
  const g=scene.children.filter(o=>o.type==='Group'&&!o.userData.loc&&!o.userData.remote).pop();
  if(g)setHero(g);
  if(window.game&&window.game.onHeroReady)window.game.onHeroReady();
  import('./online.js?v='+V).then(m=>m.startOnline()).catch(()=>{});
});
