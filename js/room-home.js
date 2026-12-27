import * as THREE from 'three';

const V=window.__v||'0';
const {mat,em,bx,canvasTex}=await import('./blocks.js?v='+V);

function tileTex(){
  return canvasTex(256,256,(g)=>{
    g.fillStyle='#262f55';
    g.fillRect(0,0,256,256);
    const cols=['#3a4772','#323f6a','#3d4a76','#2f3b66'];
    for(let j=0;j<2;j++)for(let i=0;i<2;i++){
      g.fillStyle=cols[i+j*2];
      g.fillRect(i*128+3,j*128+3,122,122);
    }
  },[4,4]);
}

export function buildHome(){
  const root=new THREE.Group();
  const gB=new THREE.Group(),gL=new THREE.Group();
  root.add(gB);
  root.add(gL);

  bx(root,8,0.3,8,mat(0x5a6aa0,{map:tileTex()}),0,-0.15,0,false);
  bx(gB,8,4,0.3,mat(0x44509a),0,2,-4.15,false);
  bx(gL,0.3,4,8,mat(0x6a5f9f),-4.15,2,0,false);

  let seed=7;
  const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const dark=mat(0x15182f),dark2=mat(0x232850),navy=mat(0x1c2040);

  bx(root,0.5,2.4,2.0,dark,-3.75,1.2,2.6);
  for(let i=0;i<=5;i++)bx(root,0.52,0.05,2.0,dark2,-3.74,0.1+i*0.44,2.6,false);
  const bc=[0xd94a4a,0x4a7ad9,0xe8e6f5,0xe0a040,0x7a4ad9,0x3ca090,0xc04a8a];
  for(let r=0;r<4;r++){
    let z=1.65;
    while(z<3.45){
      const w=0.09+rnd()*0.08,h=0.28+rnd()*0.12;
      bx(root,0.3,h,w,mat(bc[Math.floor(rnd()*bc.length)]),-3.7,0.13+r*0.44+h/2,z+w/2,false);
      z+=w+0.01;
    }
  }
  for(let k=0;k<3;k++)bx(root,0.3,0.1,0.5,mat(0xe8e6f5),-3.7,0.1+4*0.44+0.08+k*0.1,2.0,false);

  bx(gL,0.08,1.9,1.5,em(0xcfe6ff,1.6),-3.95,2.1,-0.2,false);
  bx(gL,0.1,1.9,0.05,navy,-3.93,2.1,-0.2,false);
  bx(gL,0.1,0.05,1.5,navy,-3.93,2.1,-0.2,false);
  bx(gL,0.1,0.05,1.5,navy,-3.93,2.6,-0.2,false);
  bx(gL,0.1,0.05,1.5,navy,-3.93,1.6,-0.2,false);
  bx(gL,0.3,0.08,1.8,mat(0x2a2f5c),-3.85,1.12,-0.2,false);
  bx(gL,0.14,2.7,0.45,mat(0x2b3a8a),-3.9,2.05,-1.2,false);
  bx(gL,0.14,2.7,0.45,mat(0x2b3a8a),-3.9,2.05,0.8,false);
  bx(gL,0.08,0.06,3.2,navy,-3.9,3.45,-0.2,false);

  bx(root,0.6,0.6,0.6,mat(0x4a4f66),-3.55,0.3,-2.2);

  bx(root,2.6,0.1,1.0,mat(0xb8642a),-1.85,1.0,-3.5);
  bx(root,0.8,0.95,0.95,mat(0x2a2f5c),-2.75,0.5,-3.5);
  bx(root,0.1,0.95,0.95,mat(0x2a2f5c),-0.65,0.5,-3.5);
  bx(root,1.3,0.75,0.06,em(0x3a8fff,1.3),-1.9,1.58,-3.8,false);
  bx(root,1.4,0.85,0.04,navy,-1.9,1.58,-3.84,false);
  bx(root,0.1,0.3,0.1,navy,-1.9,1.2,-3.8,false);
  bx(root,0.4,0.03,0.3,navy,-1.9,1.07,-3.75,false);
  bx(root,0.62,0.03,0.2,mat(0xe8e6f5),-1.9,1.07,-3.35,false);
  bx(root,0.18,0.35,0.18,navy,-2.75,1.22,-3.8,false);
  bx(root,0.18,0.35,0.18,navy,-1.05,1.22,-3.8,false);
  bx(root,0.65,0.1,0.65,navy,-1.7,0.65,-2.4);
  bx(root,0.65,0.8,0.1,navy,-1.7,1.1,-2.05);
  bx(root,0.08,0.4,0.08,navy,-1.7,0.4,-2.4,false);
  bx(root,0.8,0.05,0.12,navy,-1.7,0.06,-2.4,false);
  bx(root,0.12,0.05,0.8,navy,-1.7,0.06,-2.4,false);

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
  const ln=(x1,y1,x2,y2)=>{
    const l=Math.hypot(x2-x1,y2-y1);
    const b=bx(gB,l,0.025,0.05,wl,(x1+x2)/2,(y1+y2)/2,-3.93,false);
    b.rotation.z=Math.atan2(y2-y1,x2-x1);
  };
  ln(2.3,3.1,2.7,2.9);ln(2.7,2.9,3.1,3.2);ln(2.7,2.9,2.9,2.4);ln(2.4,2.5,2.9,2.4);ln(2.9,2.4,3.4,2.6);ln(2.4,2.5,2.5,1.95);ln(2.9,2.4,3.0,1.9);ln(3.4,2.6,3.4,2.1);ln(2.5,1.95,3.0,1.9);

  bx(root,1.9,0.4,3.6,mat(0x23294d),2.4,0.2,-2.2);
  bx(root,1.8,0.28,1.5,mat(0xdcdcf0),2.4,0.54,-3.25);
  bx(root,1.8,0.3,2.1,mat(0x3d4a8f),2.4,0.55,-1.45);
  bx(root,1.8,0.31,0.35,mat(0xe8e6f5),2.4,0.555,-2.55);
  bx(root,0.75,0.18,0.45,mat(0xe8e6f5),1.95,0.74,-3.65);
  bx(root,0.75,0.18,0.45,mat(0xe8e6f5),2.85,0.74,-3.65);
  bx(root,1.9,1.0,0.12,navy,2.4,0.95,-3.94);

  bx(root,0.6,0.7,0.6,mat(0x2a1f2f),1.05,0.35,-3.7);
  bx(root,0.6,0.7,0.6,mat(0x2a1f2f),3.65,0.35,-3.7);
  bx(root,0.22,0.3,0.22,em(0xffb347,1.8),1.05,0.85,-3.7,false);
  bx(root,0.22,0.3,0.22,em(0xffb347,1.8),3.65,0.85,-3.7,false);
  bx(gB,2.2,0.05,0.02,em(0xff9a3c,1.2),2.4,0.02,-3.98,false);

  root.add(new THREE.AmbientLight(0x4a5a9a,0.8));
  const sun=new THREE.DirectionalLight(0xaab8ff,0.8);
  sun.position.set(6,10,6);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  const sc=sun.shadow.camera;
  sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-8;
  root.add(sun);
  const pl=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d);l.position.set(x,y,z);root.add(l)};
  pl(0xff9a3c,20,7,3.65,1.1,-3.2);
  pl(0xff9a3c,14,6,1.05,1.1,-3.2);
  pl(0x6fb0ff,12,6,-1.9,1.7,-3.0);
  pl(0x9fc8ff,24,10,-3.2,2.3,-0.2);

  const obst=[[-4,-3.2,1.6,3.6],[-3.9,-3.2,-2.55,-1.85],[-3.2,-0.5,-4,-2.95],[-2.1,-1.3,-2.8,-2.0],[1.45,3.35,-4,-0.4],[0.75,1.35,-4,-3.4],[3.35,3.95,-4,-3.4]];
  return {id:'home',root,gB,gL,obst,spawn:[0.2,1.6]};
}
