import * as THREE from 'three';

const V=window.__v||'0';
const {mat,em,bx,cyl,canvasTex}=await import('./blocks.js?v='+V);

function floorTex(){
  return canvasTex(256,256,(g)=>{
    g.fillStyle='#5a3a2a';
    g.fillRect(0,0,256,256);
    const sh=['#62402e','#573726','#6a4632','#5d3c2a','#664331'];
    for(let r=0;r<5;r++){
      const y=r*51;
      g.fillStyle=sh[r];
      g.fillRect(0,y+1,256,49);
      g.fillStyle='#2e1b12';
      g.fillRect(0,y,256,2);
      g.fillRect((r%2)*128+30+r*9,y,3,51);
    }
  },[3,3]);
}

function tileTex(){
  return canvasTex(128,128,(g)=>{
    g.fillStyle='#2b2c31';
    g.fillRect(0,0,128,128);
    g.fillStyle='#1a1b1e';
    for(let i=0;i<=128;i+=32){
      g.fillRect(i,0,2,128);
      g.fillRect(0,i,128,2);
    }
  },[3,4]);
}

export function buildDarkStudio(){
  const root=new THREE.Group();
  const gB=new THREE.Group(),gL=new THREE.Group();
  root.add(gB);
  root.add(gL);

  const dark=mat(0x26272b),gray=mat(0x3a3c41),black=mat(0x0e0e10);
  const wood=mat(0x6b4630),woodD=mat(0x4a2e20),woodL=mat(0x8a5a3c);
  const stone=mat(0x17181b),leather=mat(0x6e4e38),leather2=mat(0x5a3f2e);
  const cream=mat(0xd8c9b4),white=mat(0xf0ece6);
  const bedding=mat(0x4b4540),pillowA=mat(0xb9a794),pillowB=mat(0x2f2c2a);
  const glass=mat(0x9ec4d8,{transparent:true,opacity:0.22,roughness:0.1});

  bx(root,10,0.3,10,mat(0x8a6a58,{map:floorTex()}),0,-0.15,0,false);
  bx(gB,10,4,0.3,mat(0x3a3c42),0,2,-5.15,false);
  bx(gL,0.3,4,10,mat(0x45474d),-5.15,2,0,false);

  bx(root,2.6,0.02,2.8,mat(0x9a8a78),-1.8,0.01,0.3,false);

  bx(gL,0.1,2.3,2.9,black,-4.97,2.2,-2.6,false);
  bx(gL,0.05,2.0,2.6,em(0x8fb0cc,0.8),-4.93,2.2,-2.6,false);
  bx(gL,0.07,2.0,0.06,black,-4.9,2.2,-2.6,false);
  bx(gL,0.07,0.06,2.6,black,-4.9,2.2,-2.6,false);
  for(let i=0;i<6;i++)bx(gL,0.04,0.06,2.6,mat(0x55585e),-4.88,3.15-i*0.12,-2.6,false);
  bx(gL,0.3,0.05,2.9,mat(0x2b2c30),-4.85,1.08,-2.6,false);

  bx(gL,0.06,2.4,1.1,black,-4.97,1.2,1.6,false);
  bx(gL,0.1,2.3,0.95,woodD,-4.93,1.15,1.6,false);
  bx(gL,0.08,0.05,0.18,em(0xd9b46a,0.6),-4.86,1.1,1.25,false);

  bx(root,2.5,0.35,1.9,wood,-3.75,0.18,-2.6);
  bx(root,2.4,0.22,1.8,bedding,-3.7,0.46,-2.6);
  bx(root,0.12,0.95,1.9,woodL,-4.92,0.62,-2.6);
  bx(root,0.4,0.12,0.7,pillowA,-4.5,0.62,-3.2,false);
  bx(root,0.4,0.12,0.7,pillowB,-4.5,0.62,-2.0,false);
  bx(root,0.9,0.05,1.8,mat(0x6a5d54),-2.95,0.59,-2.6,false);

  bx(root,0.9,0.4,2.0,leather,-2.55,0.22,0.1);
  bx(root,0.25,0.55,2.0,leather2,-2.95,0.72,0.1);
  bx(root,0.9,0.28,0.18,leather2,-2.55,0.5,-0.9);
  bx(root,0.9,0.28,0.18,leather2,-2.55,0.5,1.1);
  bx(root,0.5,0.14,0.8,leather,-2.4,0.47,-0.3,false);
  bx(root,0.5,0.14,0.8,leather,-2.4,0.47,0.55,false);
  bx(root,0.12,0.34,0.34,pillowB,-2.82,0.75,-0.55,false);

  cyl(root,0.42,0.42,0.04,black,-1.2,0.5,0.1,24);
  cyl(root,0.04,0.04,0.48,black,-1.2,0.25,0.1,8);
  cyl(root,0.25,0.25,0.03,black,-1.2,0.03,0.1,16);
  bx(root,0.3,0.06,0.22,mat(0xd8d2c4),-1.3,0.55,0.05,false);
  bx(root,0.28,0.05,0.2,mat(0x7a5a3a),-1.3,0.6,0.05,false);

  bx(root,0.9,0.9,0.62,dark,0.5,0.45,-4.69);
  bx(root,3.2,0.9,0.62,dark,1.0,0.45,-4.69);
  bx(root,4.1,0.06,0.66,stone,0.45,0.93,-4.68);
  bx(root,0.6,0.02,0.5,black,-0.4,0.97,-4.68,false);
  [[-0.58,-4.8],[-0.22,-4.8],[-0.58,-4.56],[-0.22,-4.56]].forEach(p=>{
    cyl(root,0.09,0.09,0.015,em(0xff6a2a,0.5),p[0],0.985,p[1],14);
  });
  bx(root,0.7,0.02,0.45,mat(0x55585e),1.5,0.97,-4.68,false);
  bx(root,0.04,0.25,0.04,mat(0x55585e),1.5,1.1,-4.9,false);
  bx(root,0.2,0.04,0.04,mat(0x55585e),1.5,1.22,-4.82,false);
  for(let i=0;i<4;i++)bx(root,0.5,0.02,0.02,black,0.5+i*0.0,0.7,-4.37,false);
  bx(root,0.7,2.4,0.62,dark,-1.95,1.2,-4.69);
  bx(root,0.5,0.45,0.03,em(0x15161a,0.5),-1.95,0.9,-4.37,false);
  bx(root,0.5,0.3,0.03,em(0x15161a,0.5),-1.95,1.55,-4.37,false);
  bx(root,0.5,0.03,0.03,mat(0x9a9ca2),-1.95,1.2,-4.36,false);

  bx(gB,2.6,0.9,0.05,wood,0.4,1.5,-4.95,false);
  bx(gB,1.4,0.75,0.4,gray,-0.9,2.5,-4.8,false);
  bx(gB,1.5,0.75,0.4,gray,1.75,2.5,-4.8,false);
  bx(gB,3.9,0.03,0.04,em(0xffc27a,1.2),0.35,2.1,-4.55,false);
  bx(gB,0.5,0.5,0.4,black,-0.4,2.35,-4.8,false);

  bx(root,1.3,0.06,0.8,woodL,1.2,0.75,-2.5);
  [[0.6,-2.85],[1.8,-2.85],[0.6,-2.15],[1.8,-2.15]].forEach(p=>bx(root,0.06,0.72,0.06,black,p[0],0.36,p[1],false));
  [[0.7,-1.7,1],[1.7,-1.7,1]].forEach(c=>{
    bx(root,0.42,0.05,0.42,woodD,c[0],0.45,c[1],false);
    bx(root,0.42,0.5,0.05,woodD,c[0],0.72,c[1]+0.2,false);
    [[-0.17,-0.17],[0.17,-0.17],[-0.17,0.17],[0.17,0.17]].forEach(l=>bx(root,0.04,0.45,0.04,black,c[0]+l[0],0.22,c[1]+l[1],false));
  });
  bx(root,0.18,0.14,0.18,mat(0x4a5a3a),1.2,0.85,-2.5,false);

  bx(root,1.3,0.05,0.7,woodD,-4.4,0.5,3.35);
  bx(root,0.9,0.06,1.4,woodL,-4.55,0.75,3.35);
  [[-4.9,2.75],[-4.9,3.95],[-4.2,2.75],[-4.2,3.95]].forEach(p=>bx(root,0.05,0.72,0.05,black,p[0],0.36,p[1],false));
  bx(root,0.3,0.02,0.4,black,-4.5,0.8,3.3,false);
  const scr=bx(root,0.03,0.26,0.38,em(0x6aa6ff,0.9),-4.65,0.95,3.3,false);
  scr.rotation.z=-0.1;
  bx(root,0.4,0.04,0.4,woodD,-3.75,0.45,3.35,false);
  bx(root,0.05,0.5,0.4,woodD,-3.55,0.72,3.35,false);
  bx(root,0.12,0.5,0.12,black,-4.85,1.0,3.9,false);
  bx(root,0.2,0.06,0.2,em(0xffd9a0,1.4),-4.85,1.28,3.9,false);

  bx(root,0.65,2.2,1.4,dark,-4.67,1.1,-0.3);
  for(let k=0;k<5;k++)bx(root,0.55,0.04,1.3,woodL,-4.6,0.3+k*0.45,-0.3,false);
  const bc=[0xb86a4a,0xd8cfc0,0x3a4a5a,0xc8a050,0x5a6a4a,0x9a4a4a];
  bc.forEach((c,i)=>bx(root,0.3,0.3,0.1,mat(c),-4.55,0.5,-0.85+i*0.14,false));
  bx(root,0.3,0.28,0.3,mat(0x5a8a5a),-4.55,1.4,-0.2,false);
  bx(root,0.25,0.25,0.25,mat(0xd8cfc0),-4.55,0.98,0.2,false);

  const bath=bx(root,2.3,0.03,3.0,mat(0x50525a,{map:tileTex()}),3.85,0.02,-3.5,false);
  bath.receiveShadow=true;
  bx(root,0.1,1.1,3.0,gray,2.7,0.55,-3.5);
  bx(root,0.5,1.1,0.1,gray,2.95,0.55,-2.0);
  bx(root,0.4,1.1,0.1,gray,4.8,0.55,-2.0);
  bx(root,1.0,0.08,1.1,mat(0x1a1b1e),4.5,0.06,-4.45,false);
  bx(root,1.0,2.1,0.04,glass,4.5,1.1,-3.9,false);
  bx(root,0.04,2.1,1.1,glass,4.0,1.1,-4.45,false);
  bx(root,1.04,0.04,0.06,black,4.5,2.15,-3.9,false);
  bx(root,0.06,0.04,1.14,black,4.0,2.15,-4.45,false);
  bx(root,0.03,1.6,0.03,mat(0x9a9ca2),4.9,1.1,-4.9,false);
  bx(root,0.3,0.04,0.3,mat(0x9a9ca2),4.75,2.0,-4.85,false);
  bx(root,0.9,0.5,0.55,woodD,3.35,0.7,-4.7);
  bx(root,0.55,0.1,0.38,white,3.35,1.0,-4.7,false);
  bx(root,0.03,0.2,0.03,mat(0x9a9ca2),3.35,1.1,-4.88,false);
  bx(gB,0.8,1.0,0.04,em(0xcfe0ee,0.3),3.35,1.9,-4.95,false);
  bx(root,0.4,0.5,0.2,white,3.2,0.5,-3.5);
  bx(root,0.38,0.4,0.5,white,3.2,0.25,-3.15);

  root.add(new THREE.AmbientLight(0xffe0c0,0.85));
  const sun=new THREE.DirectionalLight(0xffe8d0,0.4);
  sun.position.set(6,10,6);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  const sc=sun.shadow.camera;
  sc.left=-9;sc.right=9;sc.top=9;sc.bottom=-9;
  root.add(sun);
  const pl=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d);l.position.set(x,y,z);root.add(l)};
  pl(0xffb870,10,6,0.4,2.0,-4.2);
  pl(0xffc890,8,6,-2.0,2.2,0.2);
  pl(0xffd9aa,7,4,3.9,2.0,-3.4);
  pl(0xffe0b0,6,4,-4.4,1.8,3.3);
  pl(0x9ec4ff,5,5,-4.2,2.2,-2.6);

  const obst=[
    [-5,-2.5,-3.6,-1.6],
    [-2.3,2.5,-5,-4.0],
    [0.5,1.9,-2.95,-2.05],
    [-3.1,-2.0,-1.0,1.2],
    [-1.6,-0.8,-0.3,0.5],
    [-5,-4.1,2.6,4.1],
    [-5,-4.3,-1.0,0.4],
    [2.65,2.75,-5,-2.0],
    [2.7,3.2,-2.05,-1.95],
    [4.6,5,-2.05,-1.95],
    [4.0,5,-5,-3.9],
    [2.9,3.8,-5,-4.4],
    [2.9,3.5,-3.4,-2.6]
  ];
  return {id:'dark_studio',root,gB,gL,obst,spawn:[0.8,2.0],half:5,zoom:0.82,zmin:0.55};
}
