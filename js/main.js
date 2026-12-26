import * as THREE from 'three';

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
  const halfW=7.2,halfH=7.5;
  let sx=halfW,sy=halfW/a;
  if(sy<halfH){sy=halfH;sx=halfH*a}
  renderer.setSize(w,h);
  cam.left=-sx;cam.right=sx;cam.top=sy;cam.bottom=-sy;
  cam.updateProjectionMatrix();
}
window.addEventListener('resize',resize);
resize();

let ang=Math.PI/4;
function placeCam(){
  cam.position.set(Math.cos(ang)*14,10,Math.sin(ang)*14);
  cam.lookAt(0,1.3,0);
}
placeCam();

const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.8,metalness:0.05},o));
function box(w,h,d,m,x,y,z,cast=true){
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
  b.position.set(x,y,z);b.castShadow=cast;b.receiveShadow=true;scene.add(b);return b;
}

box(8,0.3,8,mat(0x3b4a7a),0,-0.15,0,false);
box(8,4,0.3,mat(0x6a5f9a),0,2,-4.15,false);
box(0.3,4,8,mat(0x5a6aa8),-4.15,2,0,false);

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

let drag=false,lx=0;
const el=renderer.domElement;
el.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX});
el.addEventListener('pointermove',e=>{
  if(!drag)return;
  ang-=(e.clientX-lx)*0.006;lx=e.clientX;
  ang=Math.max(Math.PI/4-0.5,Math.min(Math.PI/4+0.5,ang));
  placeCam();
});
addEventListener('pointerup',()=>{drag=false});

function loop(){renderer.render(scene,cam);requestAnimationFrame(loop)}
loop();
