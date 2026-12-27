import * as THREE from 'three';

const V=window.__v||'0';
const {mat,em,bx,canvasTex}=await import('./blocks.js?v='+V);

function floorTex(){
  return canvasTex(256,256,(g)=>{
    g.fillStyle='#101014';
    g.fillRect(0,0,256,256);
    const c=['#2c2c33','#27272e','#303038','#292930'];
    for(let j=0;j<2;j++)for(let i=0;i<2;i++){
      g.fillStyle=c[i+j*2];
      g.fillRect(i*128+4,j*128+4,120,120);
    }
  },[4,4]);
}

function rugTex(){
  return canvasTex(256,170,(g)=>{
    g.fillStyle='#1b1b20';
    g.fillRect(0,0,256,170);
    g.strokeStyle='#ff3434';
    g.lineWidth=7;
    g.strokeRect(10,10,236,150);
    g.lineWidth=5;
    g.beginPath();
    g.moveTo(40,40);g.lineTo(120,40);g.lineTo(120,80);g.lineTo(80,80);g.lineTo(80,125);g.lineTo(170,125);g.lineTo(170,60);g.lineTo(215,60);
    g.moveTo(40,70);g.lineTo(55,70);g.moveTo(150,40);g.lineTo(215,40);g.moveTo(200,100);g.lineTo(215,100);g.lineTo(215,125);
    g.stroke();
  },[1,1]);
}

function panelTex(){
  return canvasTex(128,160,(g)=>{
    g.fillStyle='#12080a';
    g.fillRect(0,0,128,160);
    g.strokeStyle='#ff3030';
    g.lineWidth=6;
    g.lineJoin='round';
    g.strokeRect(8,8,112,144);
    g.beginPath();
    g.moveTo(26,120);g.lineTo(26,42);g.lineTo(62,120);g.lineTo(62,42);
    g.moveTo(80,50);g.lineTo(104,50);g.lineTo(104,80);g.lineTo(80,80);g.lineTo(80,110);g.lineTo(104,110);
    g.stroke();
  },[1,1]);
}

function monTex(){
  return canvasTex(128,80,(g)=>{
    const gr=g.createLinearGradient(0,0,128,80);
    gr.addColorStop(0,'#6a5cff');
    gr.addColorStop(1,'#c9a8ff');
    g.fillStyle=gr;
    g.fillRect(0,0,128,80);
    g.fillStyle='rgba(20,10,60,0.35)';
    g.fillRect(6,6,116,8);
    g.strokeStyle='#37e2ff';
    g.lineWidth=5;
    g.beginPath();
    g.arc(64,44,16,0.4,5.4);
    g.moveTo(44,30);g.lineTo(84,58);
    g.stroke();
  },[1,1]);
}

export function buildCrimsonDen(){
  const root=new THREE.Group();
  const gB=new THREE.Group(),gL=new THREE.Group();
  root.add(gB);
  root.add(gL);

  const red=em(0xff2a2a,2.0);
  const redSoft=em(0xd23030,1.1);
  const blk=mat(0x1b1a1e),blk2=mat(0x26252b),white=mat(0xf2f0ee);
  const rim=mat(0xaab4bb);

  bx(root,8,0.3,8,mat(0xb0b0b8,{map:floorTex()}),0,-0.15,0,false);
  bx(gB,8,4,0.3,mat(0x33262a),0,2,-4.15,false);
  bx(gL,0.3,4,8,mat(0x2a2124),-4.15,2,0,false);
  bx(gB,8.3,0.14,0.34,rim,0,4.07,-4.15,false);
  bx(gL,0.34,0.14,8.3,rim,-4.15,4.07,0,false);
  bx(gB,8,0.05,0.04,red,0,0.06,-3.99,false);
  bx(gL,0.04,0.05,8,red,-3.99,0.06,0,false);
  bx(root,8.2,0.12,0.12,red,0,0,4.06,false);
  bx(root,0.12,0.12,8.2,red,4.06,0,0,false);

  bx(root,2.4,0.03,1.5,mat(0xffffff,{map:rugTex()}),0.2,0.02,0.3,false);

  bx(root,2.3,0.35,1.7,blk,-2.8,0.18,1.7);
  bx(root,0.12,0.9,1.8,blk2,-3.9,0.65,1.7);
  bx(root,0.12,0.55,1.8,blk2,-1.7,0.45,1.7);
  bx(root,2.1,0.2,1.55,white,-2.8,0.45,1.7);
  bx(root,0.9,0.12,1.55,white,-3.45,0.55,1.7,false);
  bx(root,0.7,0.14,1.6,mat(0x4a4a50),-2.6,0.56,1.7,false);
  bx(root,0.8,0.15,1.6,mat(0xe0383c),-1.95,0.56,1.7,false);
  bx(root,0.45,0.15,0.9,white,-3.65,0.66,1.7,false);

  bx(root,0.7,0.8,0.7,blk2,-3.55,0.4,3.15);
  bx(root,0.04,0.05,0.4,red,-3.19,0.55,3.15,false);
  bx(root,0.18,0.2,0.18,white,-3.6,0.9,3.15,false);
  bx(root,0.32,0.26,0.32,mat(0xf5efe8),-3.6,1.12,3.15,false);
  bx(root,0.18,0.18,0.18,mat(0xe03038),-3.35,0.89,3.4,false);

  bx(root,0.7,0.75,0.7,blk2,-3.55,0.38,0.2);
  bx(root,0.04,0.05,0.4,red,-3.19,0.5,0.2,false);
  bx(root,0.22,0.2,0.22,mat(0xd9d4d0),-3.55,0.85,0.2,false);
  bx(root,0.3,0.28,0.3,mat(0x4cbc6a),-3.55,1.1,0.2,false);

  bx(gL,0.1,1.45,1.45,redSoft,-3.96,2.3,0,false);
  bx(gL,0.12,1.15,1.15,em(0xc8d4dc,0.7),-3.94,2.3,0,false);
  for(let i=0;i<5;i++)bx(gL,0.12,0.06,1.1,em(0xff4a4a,0.9),-3.92,2.8-i*0.1,0,false);
  bx(gL,0.3,0.06,1.6,mat(0xcc3a3c),-3.85,1.55,0,false);

  bx(gL,0.08,1.05,0.9,blk2,-3.97,2.6,-2.2,false);
  bx(gL,0.09,0.85,0.7,mat(0xe6e2e0),-3.95,2.6,-2.2,false);
  bx(gL,0.1,0.3,0.4,em(0xff3030,1.4),-3.94,2.6,-2.2,false);

  bx(gL,0.4,0.07,2.0,blk2,-3.8,2.0,2.4,false);
  bx(gL,0.4,0.07,2.0,blk2,-3.8,2.9,2.4,false);
  bx(gL,0.28,0.12,0.5,mat(0xc83a3c),-3.8,2.99,1.75,false);
  bx(gL,0.28,0.1,0.45,mat(0x2a2a30),-3.8,3.1,1.75,false);
  bx(gL,0.2,0.2,0.2,mat(0xd9d4d0),-3.8,3.04,3.0,false);
  bx(gL,0.3,0.28,0.3,mat(0x4cbc6a),-3.8,3.28,3.0,false);
  const bk=[0xc83a3c,0x8a2a30,0x2a2a30,0xe0e0e0];
  bk.forEach((c,i)=>bx(gL,0.3,0.45,0.1,mat(c),-3.8,2.28,1.7+i*0.13,false));
  bx(gL,0.2,0.2,0.2,mat(0xd9d4d0),-3.8,2.14,3.0,false);
  bx(gL,0.26,0.24,0.26,mat(0x3ca860),-3.8,2.36,3.0,false);

  bx(gB,1.45,1.5,0.1,redSoft,-0.2,2.4,-3.96,false);
  bx(gB,1.15,1.15,0.12,mat(0x15141a),-0.2,2.4,-3.94,false);
  for(let i=0;i<4;i++)bx(gB,1.1,0.06,0.12,em(0xff4a4a,0.9),-0.2,2.9-i*0.1,-3.9,false);

  bx(gB,2.2,0.07,0.4,blk2,2.3,2.5,-3.8,false);
  bx(root,0.14,0.2,0.14,mat(0xe02a30),0,0,0,false).position.set(1.5,2.65,-3.8);
  bx(root,0.14,0.2,0.14,mat(0xe02a30),0,0,0,false).position.set(1.9,2.65,-3.8);
  bx(gB,0.54,0.05,0.08,mat(0x2a2a30),1.7,2.82,-3.8,false);
  bx(gB,0.25,0.4,0.25,mat(0xe8e2dc),2.4,2.75,-3.8,false);
  bx(gB,0.3,0.3,0.25,mat(0x5a5a60),2.85,2.7,-3.8,false);
  bx(gB,0.1,0.1,0.04,red,2.85,2.7,-3.66,false);

  bx(root,4.6,0.1,1.1,mat(0x2a2a30),1.1,1.0,-3.45);
  bx(root,4.6,0.05,0.04,red,1.1,0.97,-2.9,false);
  bx(root,1.0,0.95,1.0,blk2,2.9,0.48,-3.45);
  for(let k=0;k<3;k++)bx(root,0.8,0.04,0.04,red,2.9,0.28+k*0.25,-2.94,false);
  bx(root,0.1,0.95,1.0,blk2,-1.15,0.48,-3.45);
  bx(root,0.04,0.9,0.04,red,-1.1,0.5,-2.93,false);

  bx(root,1.2,0.7,0.06,new THREE.MeshBasicMaterial({map:monTex()}),1.3,1.65,-3.75,false);
  bx(root,1.3,0.8,0.05,blk,1.3,1.65,-3.79,false);
  bx(root,0.1,0.35,0.1,blk,1.3,1.2,-3.75,false);
  bx(root,0.4,0.03,0.3,blk,1.3,1.07,-3.7,false);
  bx(root,0.9,0.04,0.3,mat(0x303036),1.25,1.07,-3.2,false);
  bx(root,0.95,0.02,0.34,em(0xff2a2a,1.3),1.25,1.05,-3.2,false);
  bx(root,0.5,0.02,0.4,mat(0x24242a),1.95,1.06,-3.25,false);
  bx(root,0.12,0.04,0.18,blk2,1.95,1.08,-3.25,false);
  bx(root,0.14,0.28,0.14,mat(0xe8e2dc),0.35,1.19,-3.75,false);
  bx(root,0.14,0.25,0.14,mat(0x3a3a40),0.55,1.17,-3.75,false);
  bx(root,0.4,0.65,0.4,mat(0x4a4a50),2.2,1.38,-3.7);
  bx(root,0.18,0.18,0.04,red,2.2,1.5,-3.49,false);
  bx(root,0.14,0.14,0.04,red,2.2,1.25,-3.49,false);

  bx(root,0.7,0.1,0.7,mat(0xe0383c),1.4,0.62,-2.3);
  bx(root,0.7,0.9,0.1,blk,1.4,1.1,-1.95);
  bx(root,0.08,0.06,0.5,blk,1.05,0.85,-2.3,false);
  bx(root,0.08,0.06,0.5,blk,1.75,0.85,-2.3,false);
  bx(root,0.08,0.4,0.08,blk2,1.4,0.38,-2.3,false);
  bx(root,0.9,0.05,0.12,blk,1.4,0.06,-2.3,false);
  bx(root,0.12,0.05,0.9,blk,1.4,0.06,-2.3,false);

  bx(root,0.9,1.5,0.9,mat(0x1a1a1f),-3.35,0.75,-3.4);
  bx(root,0.04,1.2,0.75,new THREE.MeshBasicMaterial({map:panelTex()}),-2.88,0.8,-3.4,false);
  bx(root,0.04,0.1,0.8,red,-2.88,0.12,-3.4,false);

  root.add(new THREE.AmbientLight(0x6d5560,0.9));
  const sun=new THREE.DirectionalLight(0xcfd8ff,0.5);
  sun.position.set(6,10,6);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  const sc=sun.shadow.camera;
  sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-8;
  root.add(sun);
  const pl=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d);l.position.set(x,y,z);root.add(l)};
  pl(0xff3030,12,6,-3.0,0.6,-3.2);
  pl(0xa088ff,10,6,1.3,1.8,-3.0);
  pl(0xe0e8ff,14,7,-3.2,2.3,0);
  pl(0xfff0e0,6,4,-3.5,1.2,3.1);
  pl(0xff2020,10,8,0,0.4,3.7);
  pl(0xff2020,10,8,3.7,0.4,0);

  const obst=[[-3.95,-1.65,0.85,2.55],[-3.9,-3.2,2.8,3.5],[-3.9,-3.2,-0.15,0.55],[-3.95,-2.9,-3.95,-2.95],[-1.2,3.4,-4,-2.9],[1.0,1.8,-2.7,-1.9]];
  const tick=t=>{
    red.emissiveIntensity=1.7+0.4*Math.sin(t*2);
  };
  return {id:'crimson_den',root,gB,gL,obst,spawn:[0.8,1.0],tick};
}
