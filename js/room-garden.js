import * as THREE from 'three';

const V=window.__v||'0';
const {mat,em,bx,cyl,canvasTex}=await import('./blocks.js?v='+V);
const {makeCheckpoint}=await import('./checkpoint.js?v='+V);

function grassTex(){
  let s=5;
  const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
  return canvasTex(256,256,(g)=>{
    g.fillStyle='#5fb52f';
    g.fillRect(0,0,256,256);
    const cols=['#6cc238','#54a528','#76c944'];
    for(let i=0;i<520;i++){
      g.fillStyle=cols[Math.floor(r()*3)];
      g.fillRect(r()*256,r()*256,6,6);
    }
  },[3,3]);
}

function cobbleTex(){
  let s=9;
  const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
  return canvasTex(256,256,(g)=>{
    g.fillStyle='#a88a58';
    g.fillRect(0,0,256,256);
    const cols=['#e0c48b','#d4b57a','#caa96e','#e6cd98'];
    for(let row=0;row<8;row++){
      for(let c=-1;c<8;c++){
        g.fillStyle=cols[Math.floor(r()*4)];
        g.fillRect(c*32+(row%2)*16+1,row*32+1,30,30);
      }
    }
  },[4,1]);
}

const GEO_B=new THREE.IcosahedronGeometry(0.5,1);
const GEO_F=new THREE.SphereGeometry(0.08,6,6);
const GEO_C=new THREE.ConeGeometry(0.42,1.0,14);
const PALETTE=[0xf06a8c,0xffd95a,0xffffff,0xff9a4a,0xe84a4a,0xf8a6c8];
const FM=PALETTE.map(c=>mat(c,{roughness:0.6}));
const GREEN=mat(0x3d9a34,{flatShading:true});
const GREEN2=mat(0x2f8a2e,{flatShading:true});

function bush(par,x,z,s,seed){
  const g=new THREE.Group();
  g.position.set(x,0,z);
  const m=new THREE.Mesh(GEO_B,GREEN);
  m.scale.set(s,0.8*s,s);
  m.position.y=0.38*s;
  m.castShadow=true;
  m.receiveShadow=true;
  g.add(m);
  let sd=seed;
  const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  for(let i=0;i<11;i++){
    const a=r()*6.283,b=r()*1.2+0.2;
    const f=new THREE.Mesh(GEO_F,FM[Math.floor(r()*FM.length)]);
    f.position.set(Math.cos(a)*Math.sin(b)*0.5*s,0.38*s+Math.cos(b)*0.4*s,Math.sin(a)*Math.sin(b)*0.5*s);
    g.add(f);
  }
  par.add(g);
}

function topiary(par,x,z,tiers,s){
  bx(par,0.12,0.3,0.12,mat(0x6a4a2a),x,0.15,z,false);
  for(let i=0;i<tiers;i++){
    const m=new THREE.Mesh(GEO_C,GREEN2);
    const k=s*(1-i*0.14);
    m.scale.set(k,k,k);
    m.position.set(x,0.75*s+i*0.7*s,z);
    m.castShadow=true;
    par.add(m);
  }
}

function pot(par,x,y,z,seed){
  bx(par,0.3,0.24,0.3,mat(0xf2f2f2),x,y,z,false);
  let sd=seed;
  const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  bx(par,0.34,0.2,0.34,GREEN,x,y+0.2,z,false);
  for(let i=0;i<5;i++){
    bx(par,0.1,0.1,0.1,FM[Math.floor(r()*FM.length)],x+(r()-0.5)*0.3,y+0.3+r()*0.1,z+(r()-0.5)*0.3,false);
  }
}

function chair(par,x,z,ry){
  const g=new THREE.Group();
  g.position.set(x,0,z);
  g.rotation.y=ry;
  const m=mat(0x23303a);
  bx(g,0.4,0.05,0.4,m,0,0.46,0);
  bx(g,0.4,0.42,0.05,m,0,0.72,-0.19);
  [[-0.17,-0.17],[0.17,-0.17],[-0.17,0.17],[0.17,0.17]].forEach(p=>bx(g,0.04,0.44,0.04,m,p[0],0.22,p[1],false));
  par.add(g);
}

function table(par,x,z){
  const white=mat(0xf4f4f4);
  cyl(par,0.5,0.5,0.06,white,x,0.76,z,24);
  cyl(par,0.06,0.06,0.74,white,x,0.38,z,10);
  cyl(par,0.22,0.22,0.04,white,x,0.02,z,16);
  cyl(par,0.07,0.06,0.16,mat(0x3a6fd0,{emissive:0x15306a,emissiveIntensity:0.4}),x,0.88,z,10);
}

function bench(par,x,z){
  const g=new THREE.Group();
  g.position.set(x,0,z);
  g.rotation.y=Math.PI/2;
  const w=mat(0xf4f4f4);
  bx(g,1.5,0.08,0.45,w,0,0.45,0);
  bx(g,1.5,0.5,0.06,w,0,0.78,-0.2);
  [-0.65,0.65].forEach(px=>{
    bx(g,0.07,0.45,0.4,w,px,0.22,0,false);
  });
  par.add(g);
}

function fence(par,alongX,fixed){
  const w=mat(0xf6f6f6,{roughness:0.7});
  for(let i=0;i<28;i++){
    const p=-3.9+i*0.28;
    if(alongX)bx(par,0.12,0.6,0.05,w,p,0.3,fixed,false);
    else bx(par,0.05,0.6,0.12,w,fixed,0.3,p,false);
  }
  if(alongX){
    bx(par,7.9,0.05,0.04,w,0,0.2,fixed,false);
    bx(par,7.9,0.05,0.04,w,0,0.45,fixed,false);
  }else{
    bx(par,0.04,0.05,7.9,w,fixed,0.2,0,false);
    bx(par,0.04,0.05,7.9,w,fixed,0.45,0,false);
  }
}

function fountain(par,x,z){
  const stone=mat(0xb9c0c8,{roughness:0.8});
  cyl(par,1.05,1.1,0.4,stone,x,0.2,z,32);
  const water=new THREE.Mesh(new THREE.CylinderGeometry(0.9,0.9,0.06,32),new THREE.MeshStandardMaterial({color:0x4fc3f7,emissive:0x1b7fb0,emissiveIntensity:0.6,roughness:0.2,transparent:true,opacity:0.92}));
  water.position.set(x,0.38,z);
  par.add(water);
  cyl(par,0.14,0.2,0.9,stone,x,0.8,z,14);
  cyl(par,0.4,0.3,0.12,stone,x,1.2,z,20);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.04,20),new THREE.MeshStandardMaterial({color:0x7fd8ff,emissive:0x2a8fc0,emissiveIntensity:0.6}));
  top.position.set(x,1.27,z);
  par.add(top);
  cyl(par,0.05,0.08,0.45,mat(0xbfeaff,{emissive:0x5fb8e8,emissiveIntensity:0.7,transparent:true,opacity:0.8}),x,1.5,z,10);
  return water;
}

export function buildGarden(){
  const root=new THREE.Group();
  const gB=new THREE.Group(),gL=new THREE.Group();
  root.add(gB);
  root.add(gL);

  bx(root,8,0.3,8,mat(0xffffff,{map:grassTex(),roughness:1}),0,-0.15,0,false);
  const path=new THREE.Mesh(new THREE.PlaneGeometry(6.6,1.3),new THREE.MeshStandardMaterial({map:cobbleTex(),roughness:1}));
  path.rotation.x=-Math.PI/2;
  path.rotation.z=0.727;
  path.position.set(-0.75,0.012,1.0);
  path.receiveShadow=true;
  root.add(path);

  bx(gB,8,4,0.3,mat(0x2f5faa),0,2,-4.15,false);
  bx(gL,0.3,4,8,mat(0x274f94),-4.15,2,0,false);
  bx(gB,8.2,0.15,0.4,mat(0x6fa0e8),0,4.02,-4.1,false);
  bx(gL,0.4,0.15,8.2,mat(0x5a8fdc),-4.1,4.02,0,false);

  const white=mat(0xf4f4f4);
  bx(gL,0.06,1.3,1.5,mat(0x9fd0ff,{emissive:0x4a90d0,emissiveIntensity:0.5}),-3.97,2.2,-1.5,false);
  bx(gL,0.1,1.4,0.07,white,-3.94,2.2,-1.5,false);
  bx(gL,0.1,0.07,1.6,white,-3.94,2.2,-1.5,false);
  bx(gL,0.1,1.45,0.08,white,-3.94,2.2,-2.27,false);
  bx(gL,0.1,1.45,0.08,white,-3.94,2.2,-0.73,false);
  bx(gL,0.1,0.08,1.6,white,-3.94,2.92,-1.5,false);
  bx(gL,0.1,0.08,1.6,white,-3.94,1.48,-1.5,false);
  bx(gL,0.2,0.06,1.8,white,-3.88,1.42,-1.5,false);
  pot(gL,-3.8,1.4,-1.5,11);
  pot(gL,-3.8,2.9,-3.1,21);
  pot(gL,-3.8,2.5,1.3,31);
  pot(gB,-1.8,3.0,-3.8,41);
  pot(gB,1.0,2.8,-3.8,51);
  pot(gB,3.4,3.1,-3.8,61);

  topiary(root,-2.8,-3.4,2,1.2);
  topiary(root,-1.6,-3.5,2,1.3);
  topiary(root,0.3,-3.5,2,1.2);
  topiary(root,-3.5,1.8,3,0.95);
  topiary(root,3.5,-0.2,1,1.0);

  bush(root,-0.2,-3.4,1.0,3);
  bush(root,0.9,-3.3,0.9,7);
  bush(root,-3.3,-3.2,0.9,13);

  for(let i=0;i<7;i++)bush(root,-0.3+i*0.6,3.3,0.95,100+i*7);
  for(let i=0;i<6;i++)bush(root,3.3,-1.0+i*0.7,0.95,200+i*7);
  for(let i=0;i<3;i++)bush(root,-3.4,2.0+i*0.5,0.8,300+i*7);

  const lav=mat(0x7a7ae8,{emissive:0x2a2a6a,emissiveIntensity:0.3});
  const lav2=mat(0x4aa0e8,{emissive:0x15406a,emissiveIntensity:0.3});
  for(let i=0;i<9;i++){
    bx(root,0.08,0.5+((i*7)%5)*0.08,0.08,i%2?lav:lav2,1.3+((i*3)%4)*0.2,0.3,0.1+i*0.28-1.6,false);
  }

  const water=fountain(root,2.4,-2.5);

  bench(root,-3.45,-1.6);
  table(root,-2.4,-1.0);
  chair(root,-2.4,-0.25,Math.PI);
  chair(root,-1.65,-1.0,-Math.PI/2);
  table(root,-1.2,-0.1);
  chair(root,-1.2,-0.85,0);
  chair(root,-0.45,-0.1,-Math.PI/2);

  fence(root,true,3.9);
  fence(root,false,3.9);

  const cp={x:0.2,z:0.35};
  const cpTick=makeCheckpoint(root,cp,'🌱');
  const tick=t=>{
    cpTick(t);
    water.material.emissiveIntensity=0.5+0.2*Math.sin(t*2.4);
    water.scale.setScalar(1+0.015*Math.sin(t*3));
  };

  root.add(new THREE.AmbientLight(0xcfe4ff,0.9));
  const sun=new THREE.DirectionalLight(0xfff2d0,1.1);
  sun.position.set(6,10,6);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  const sc=sun.shadow.camera;
  sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-8;
  root.add(sun);
  const pl=new THREE.PointLight(0x7fd8ff,6,4);
  pl.position.set(2.4,1.0,-2.5);
  root.add(pl);

  const obst=[[1.3,3.5,-3.8,-1.3],[-4,-3.1,-2.3,-0.9],[-2.9,-1.9,-1.5,-0.5],[-1.7,-0.7,-0.6,0.4],[2.9,3.6,-1.2,2.9],[-0.6,3.4,2.9,3.6],[-3.9,-3.0,1.8,3.0]];
  return {id:'garden',root,gB,gL,obst,spawn:[-2.2,3.0],checkpoint:cp,tick};
}
