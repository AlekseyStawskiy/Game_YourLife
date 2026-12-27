import * as THREE from 'three';

const V=window.__v||'0';
const {mat,em,bx,canvasTex}=await import('./blocks.js?v='+V);

function floorTex(){
  return canvasTex(256,256,(g)=>{
    g.fillStyle='#8c5c52';
    g.fillRect(0,0,256,256);
    const sh=['#9a6a5c','#8a5a50','#a2705f','#94645a'];
    for(let r=0;r<4;r++){
      const y=r*64;
      g.fillStyle=sh[r];
      g.fillRect(0,y+2,256,60);
      g.fillStyle='#4a2a3a';
      g.fillRect(0,y,256,2);
      g.fillRect((r%2)*128+40,y,3,64);
    }
  },[2,2]);
}

function screenTex(a,b){
  return canvasTex(128,128,(g)=>{
    const gr=g.createLinearGradient(0,0,128,128);
    gr.addColorStop(0,a);
    gr.addColorStop(1,b);
    g.fillStyle=gr;
    g.fillRect(0,0,128,128);
    g.fillStyle='rgba(255,255,255,0.18)';
    g.fillRect(14,20,70,6);
    g.fillRect(14,36,96,6);
    g.fillRect(14,52,54,6);
  },[1,1]);
}

export function buildNeonLoft(){
  const root=new THREE.Group();
  const gB=new THREE.Group(),gL=new THREE.Group();
  root.add(gB);
  root.add(gL);

  bx(root,8,0.3,8,mat(0xa8786a,{map:floorTex()}),0,-0.15,0,false);
  bx(gB,8,4,0.3,mat(0x5b46aa),0,2,-4.15,false);
  bx(gL,0.3,4,8,mat(0x4b3a98),-4.15,2,0,false);

  const dark=mat(0x15122e),navy=mat(0x211a48),wood=mat(0xc9906e),wood2=mat(0xb97f5c),wood3=mat(0xa86c4a);
  const cream=mat(0xf2eef8);

  const mag=em(0xff4fd8,2.0),cyn=em(0x35f0ff,2.0);
  const wave=(s,o)=>3.3+o+0.22*Math.sin(s*1.1);
  for(let z=-3.9;z<3.9;z+=0.3){
    const z1=z+0.3;
    [[mag,0],[cyn,-0.14]].forEach(c=>{
      const y0=wave(z,c[1]),y1=wave(z1,c[1]);
      const len=Math.hypot(0.3,y1-y0);
      const b=bx(gL,0.05,0.06,len+0.02,c[0],-3.97,(y0+y1)/2,(z+z1)/2,false);
      b.rotation.x=-Math.atan2(y1-y0,0.3);
    });
  }
  for(let x=-3.9;x<3.9;x+=0.3){
    const x1=x+0.3;
    [[mag,0],[cyn,-0.14]].forEach(c=>{
      const y0=wave(x+1.5,c[1]),y1=wave(x1+1.5,c[1]);
      const len=Math.hypot(0.3,y1-y0);
      const b=bx(gB,len+0.02,0.06,0.05,c[0],(x+x1)/2,(y0+y1)/2,-3.97,false);
      b.rotation.z=Math.atan2(y1-y0,0.3);
    });
  }

  bx(root,1.2,0.1,4.2,wood,-3.35,1.0,-1.8);
  bx(root,1.1,0.95,0.9,wood2,-3.4,0.48,-3.4);
  bx(root,1.1,0.95,0.9,wood2,-3.4,0.48,-0.25);
  for(let k=0;k<3;k++){
    bx(root,0.04,0.2,0.7,wood3,-2.84,0.15+k*0.28,-3.4,false);
    bx(root,0.04,0.2,0.7,wood3,-2.84,0.15+k*0.28,-0.25,false);
    bx(root,0.06,0.05,0.14,em(0xffd9a0,0.6),-2.8,0.15+k*0.28,-3.4,false);
    bx(root,0.06,0.05,0.14,em(0xffd9a0,0.6),-2.8,0.15+k*0.28,-0.25,false);
  }

  const zs=[-2.6,-1.5,-0.4];
  const tex=[['#ff7ad9','#7a5cff'],['#7a5cff','#35c8ff'],['#ff7ad9','#a07cff']];
  zs.forEach((zc,i)=>{
    const sm=new THREE.MeshBasicMaterial({map:screenTex(tex[i][0],tex[i][1])});
    bx(root,0.06,0.7,1.0,sm,-3.58,1.55,zc,false);
    bx(root,0.04,0.78,1.08,navy,-3.63,1.55,zc,false);
    bx(root,0.12,0.3,0.12,navy,-3.6,1.2,zc,false);
    bx(root,0.3,0.03,0.4,navy,-3.52,1.06,zc,false);
  });

  bx(root,0.5,0.9,0.5,dark,-3.5,1.5,-3.5);
  bx(root,0.03,0.28,0.28,em(0xff5fd8,1.8),-3.24,1.72,-3.5,false);
  bx(root,0.03,0.28,0.28,em(0x35f0ff,1.8),-3.24,1.32,-3.5,false);

  bx(root,0.35,0.03,1.0,em(0x9a7aff,0.7),-3.0,1.07,-1.5,false);
  bx(root,0.12,0.04,0.18,dark,-3.0,1.07,-0.7,false);
  bx(root,0.12,0.16,0.12,mat(0x3aa0ff),-3.1,1.13,-3.0,false);
  bx(root,0.2,0.1,0.2,mat(0xd0b0e0),-3.4,1.1,0.1,false);
  bx(root,0.15,0.4,0.15,em(0xff60c8,1.5),-3.4,1.4,0.1,false);

  const rug=new THREE.Mesh(new THREE.CylinderGeometry(1.0,1.0,0.03,32),mat(0xb6a6e8));
  rug.position.set(-2.0,0.02,-1.5);
  rug.receiveShadow=true;
  root.add(rug);

  bx(root,0.65,0.1,0.65,navy,-2.3,0.65,-1.5);
  bx(root,0.1,0.85,0.65,navy,-1.97,1.1,-1.5);
  bx(root,0.08,0.4,0.08,navy,-2.3,0.4,-1.5,false);
  bx(root,0.8,0.05,0.12,navy,-2.3,0.06,-1.5,false);
  bx(root,0.12,0.05,0.8,navy,-2.3,0.06,-1.5,false);

  bx(root,1.9,0.4,2.3,wood2,1.5,0.2,-2.8);
  bx(root,1.9,0.9,0.12,wood3,1.5,0.75,-3.9);
  bx(root,1.8,0.22,2.1,mat(0xe8e0f5),1.5,0.5,-2.75);
  bx(root,1.82,0.12,1.5,mat(0x9a7cf0),1.5,0.62,-2.35);
  bx(root,1.2,0.02,0.8,em(0x7af0ff,0.6),1.5,0.69,-2.3,false);
  bx(root,1.84,0.14,0.4,cream,1.5,0.64,-3.05);
  bx(root,1.2,0.16,0.5,cream,1.5,0.7,-3.55);

  bx(root,0.7,0.7,0.7,wood2,2.95,0.35,-3.6);
  bx(root,0.2,0.1,0.2,mat(0xd0b0e0),2.95,0.75,-3.6,false);
  bx(root,0.15,0.42,0.15,em(0x4ff4ff,1.6),2.95,1.05,-3.6,false);
  bx(root,0.14,0.02,0.26,dark,2.8,0.71,-3.3,false);

  bx(gB,1.5,1.25,0.06,em(0x7ff6ff,1.4),1.5,2.55,-3.97,false);
  bx(gB,1.8,0.07,0.3,cream,1.5,1.9,-3.85,false);
  for(let i=0;i<5;i++)bx(gB,1.5,0.05,0.08,mat(0xcfc6f0),1.5,3.1-i*0.08,-3.9,false);
  bx(gB,0.03,0.4,0.03,em(0xff9ad9,0.8),2.3,2.9,-3.88,false);

  bx(gB,0.5,0.7,0.06,mat(0x2a2050),-0.9,2.3,-3.96,false);
  bx(gB,0.36,0.55,0.07,em(0x3a9fd8,0.8),-0.9,2.3,-3.95,false);

  bx(gL,0.4,0.08,3.0,wood,-3.85,2.5,-1.9,false);
  bx(gL,0.2,0.28,0.2,mat(0xf0a0d0),-3.85,2.68,-3.0,false);
  bx(gL,0.2,0.28,0.2,mat(0xa07cf0),-3.85,2.68,-2.6,false);
  bx(gL,0.2,0.28,0.2,mat(0x6ce0a0),-3.85,2.68,-2.2,false);
  bx(gL,0.2,0.2,0.2,mat(0xd8c0e8),-3.85,2.64,-1.2,false);
  bx(gL,0.3,0.32,0.3,mat(0x4cbc6a),-3.85,2.9,-1.2,false);
  bx(gL,0.2,0.2,0.2,mat(0xd8c0e8),-3.85,2.64,-0.6,false);
  bx(gL,0.28,0.3,0.28,mat(0x3ca860),-3.85,2.88,-0.6,false);

  bx(gB,2.0,0.08,0.4,wood,-1.2,2.9,-3.85,false);
  const bc=[0xd94a8a,0x4a7ad9,0xe8e6f5,0xe0a040,0x7a4ad9];
  bc.forEach((c,i)=>bx(gB,0.12,0.4,0.28,mat(c),-1.95+i*0.14,3.14,-3.85,false));
  bx(gB,0.2,0.2,0.2,mat(0xd8c0e8),-0.5,3.04,-3.85,false);
  bx(gB,0.3,0.28,0.3,mat(0x4cbc6a),-0.5,3.28,-3.85,false);

  root.add(new THREE.AmbientLight(0x7a5cc0,0.9));
  const sun=new THREE.DirectionalLight(0xd8c8ff,0.55);
  sun.position.set(6,10,6);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  const sc=sun.shadow.camera;
  sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-8;
  root.add(sun);
  const pl=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d);l.position.set(x,y,z);root.add(l)};
  pl(0xff4fd8,16,8,-3.3,3.2,-1.5);
  pl(0x35f0ff,14,8,1.5,3.0,-3.3);
  pl(0xb070ff,12,6,-3.2,1.6,-1.5);
  pl(0xff60c8,6,4,-3.4,1.5,0.1);
  pl(0x4ff4ff,8,4,2.95,1.2,-3.4);

  const obst=[[-3.95,-2.75,-3.9,0.3],[-2.65,-1.95,-1.85,-1.15],[0.55,2.45,-3.95,-1.65],[2.6,3.3,-3.95,-3.25]];
  const tick=t=>{
    mag.emissiveIntensity=1.8+0.5*Math.sin(t*2.2);
    cyn.emissiveIntensity=1.8+0.5*Math.sin(t*2.2+1.5);
  };
  return {id:'neon_loft',root,gB,gL,obst,spawn:[0.2,1.2],tick};
}
