import * as THREE from 'three';
const {boot}=await import('./profile.js?v='+(window.__v||'0'));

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

const el=renderer.domElement;
el.style.touchAction='none';
const ptrs=new Map();
let pd=0;
function clampZoom(z){return Math.max(0.6,Math.min(5,z))}
el.addEventListener('pointerdown',e=>{
  el.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===2){const p=[...ptrs.values()];pd=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}
});
el.addEventListener('pointermove',e=>{
  const p=ptrs.get(e.pointerId);
  if(!p)return;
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
function up(e){ptrs.delete(e.pointerId);pd=0}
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
  }
};
function loop(){
  if(animating){
    target.lerp(goal,0.12);
    cam.zoom+=(zoomGoal-cam.zoom)*0.12;
    cam.updateProjectionMatrix();
    placeCam();
    if(target.distanceTo(goal)<0.005&&Math.abs(cam.zoom-zoomGoal)<0.005)animating=false;
  }
  renderer.render(scene,cam);
  requestAnimationFrame(loop);
}
loop();
boot(scene);
