import * as THREE from 'three';

const V=window.__v||'0';
const {mat,em,bx,cyl,canvasTex}=await import('./blocks.js?v='+V);
const {makeCheckpoint}=await import('./checkpoint.js?v='+V);

const WOOD=mat(0xb9803f,{roughness:0.8});
const WOOD_D=mat(0x8a5a2a,{roughness:0.85});
const WOOD_L=mat(0xd09a55,{roughness:0.8});
const TERRA=mat(0xc8693a,{roughness:0.8});
const LEAF=mat(0x4fae3a,{roughness:0.7});
const LEAF2=mat(0x3b8f2f,{roughness:0.7});
const METAL=mat(0x3a3a40,{roughness:0.6,metalness:0.3});
const GREENW=mat(0x7d8f48,{roughness:0.9});
const GREENW2=mat(0x6f8240,{roughness:0.9});

function rr(g,x,y,w,h,r){
  g.beginPath();
  g.moveTo(x+r,y);
  g.arcTo(x+w,y,x+w,y+h,r);
  g.arcTo(x+w,y+h,x,y+h,r);
  g.arcTo(x,y+h,x,y,r);
  g.arcTo(x,y,x+w,y,r);
  g.closePath();
  g.fill();
}

function tilesTex(){
  let s=7;
  const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
  return canvasTex(256,256,(g)=>{
    g.fillStyle='#6e4224';
    g.fillRect(0,0,256,256);
    const cols=['#c98a4a','#bd7c3e','#d29655','#c28244','#b87438'];
    for(let row=0;row<4;row++){
      for(let c=-1;c<4;c++){
        g.fillStyle=cols[Math.floor(r()*cols.length)];
        rr(g,c*64+(row%2)*32+3,row*64+3,58,58,14);
      }
    }
  },[4,4]);
}

function sunTex(){
  return canvasTex(256,256,(g)=>{
    g.clearRect(0,0,256,256);
    g.fillStyle='rgba(255,236,170,0.9)';
    for(let i=0;i<3;i++){
      for(let j=0;j<4;j++){
        g.fillRect(14+i*82,10+j*62,70,52);
      }
    }
  });
}

function leafBox(par,x,y,z,len,theta,tilt,m){
  const g=new THREE.Group();
  g.position.set(x,y,z);
  g.rotation.y=theta;
  const b=bx(g,0.16,0.03,len,m||LEAF,0,0,len/2,false);
  b.rotation.x=-tilt;
  par.add(g);
}

function pot(par,x,y,z,r,h,m){
  return cyl(par,r,r*0.75,h,m||TERRA,x,y+h/2,z,14);
}

function bigPlant(par,x,z){
  pot(par,x,0,z,0.45,0.5);
  const n=9;
  for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2;
    leafBox(par,x+Math.cos(a)*0.2,0.55,z+Math.sin(a)*0.2,1.0,Math.PI/2-a,0.45,i%2?LEAF:LEAF2);
  }
  bx(par,0.22,0.1,0.22,mat(0xd23a3a),x,1.0,z,false);
}

function smallPlant(par,x,y,z,s,col){
  pot(par,x,y,z,0.16*s,0.22*s,col);
  for(let i=0;i<5;i++){
    const a=i/5*Math.PI*2;
    leafBox(par,x,y+0.22*s,z,0.3*s,Math.PI/2-a,0.8,i%2?LEAF:LEAF2);
  }
}

function crate(par,x,y,z,w,h,d,ry){
  const g=new THREE.Group();
  g.position.set(x,y,z);
  g.rotation.y=ry||0;
  bx(g,w,h,d,WOOD,0,0,0);
  [-0.3,0,0.3].forEach(k=>{
    bx(g,w+0.02,0.05,d+0.02,WOOD_D,0,k*h,0,false);
  });
  bx(g,0.06,h+0.02,d+0.02,WOOD_D,-w/2+0.04,0,0,false);
  bx(g,0.06,h+0.02,d+0.02,WOOD_D,w/2-0.04,0,0,false);
  par.add(g);
}

function wateringCan(par,x,y,z){
  const g=new THREE.Group();
  g.position.set(x,y,z);
  const m=mat(0x3c8a4a,{roughness:0.5,metalness:0.2});
  cyl(g,0.17,0.19,0.3,m,0,0.15,0,14);
  const sp=bx(g,0.05,0.05,0.4,m,0.28,0.25,0,false);
  sp.rotation.z=0.6;
  bx(g,0.05,0.28,0.05,m,-0.2,0.32,0,false);
  bx(g,0.22,0.05,0.05,m,-0.1,0.46,0,false);
  par.add(g);
}

function ladderShelf(par,x,z,sc,rows){
  const g=new THREE.Group();
  g.position.set(x,0,z);
  g.scale.setScalar(sc);
  const h=0.75*rows+0.4;
  [-0.5,0.5].forEach(px=>{
    const p=bx(g,0.08,h,0.08,WOOD,px,h/2,0.15);
    p.rotation.z=px<0?-0.09:0.09;
    const p2=bx(g,0.08,h,0.08,WOOD,px,h/2,-0.15);
    p2.rotation.z=px<0?-0.09:0.09;
  });
  for(let i=0;i<rows;i++){
    const w=1.05-i*0.14;
    bx(g,w,0.07,0.55,WOOD_L,0,0.4+i*0.75,0);
    const y=0.44+i*0.75;
    const kind=i%3;
    if(kind===0){
      pot(g,-0.2,y,0,0.14,0.2);
      leafBox(g,-0.2,y+0.2,0,0.25,0.4,0.9);
      pot(g,0.18,y,0.05,0.12,0.16,mat(0xd9a05a));
    }else if(kind===1){
      cyl(g,0.1,0.12,0.3,mat(0xcfd8cf),0.05,y+0.15,0,12);
      pot(g,-0.25,y,0.0,0.1,0.14);
    }else{
      smallPlant(g,-0.1,y,0,0.9);
      cyl(g,0.09,0.09,0.2,mat(0xcfd8cf),0.22,y+0.1,0,12);
    }
  }
  par.add(g);
}

function tool(par,x,y,z,kind,handleM){
  bx(par,0.1,0.1,0.1,METAL,x,y+0.75,z,false);
  bx(par,0.05,1.5,0.05,handleM,x,y,z,false);
  if(kind==='shovel'){
    bx(par,0.07,0.45,0.3,METAL,x,y-0.95,z,false);
  }else if(kind==='rake'){
    bx(par,0.07,0.07,0.4,METAL,x,y-0.78,z,false);
    for(let i=0;i<4;i++)bx(par,0.05,0.25,0.04,METAL,x,y-0.95,z-0.15+i*0.1,false);
  }else{
    bx(par,0.06,0.3,0.12,METAL,x,y-0.9,z,false);
  }
}

function mushroom(par,x,y,z,s){
  cyl(par,0.05*s,0.06*s,0.2*s,mat(0xf1e6cf),x,y+0.1*s,z,8);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(0.14*s,10,8,0,Math.PI*2,0,Math.PI/2),mat(0xd03a3a,{roughness:0.6}));
  cap.position.set(x,y+0.2*s,z);
  cap.castShadow=true;
  par.add(cap);
  for(let i=0;i<3;i++){
    bx(par,0.04*s,0.02*s,0.04*s,mat(0xffffff),x+Math.cos(i*2.1)*0.07*s,y+0.3*s,z+Math.sin(i*2.1)*0.07*s,false);
  }
}

export function buildGarden(){
  const root=new THREE.Group();
  const gB=new THREE.Group(),gL=new THREE.Group();
  root.add(gB);
  root.add(gL);

  bx(root,8,0.3,8,mat(0xffffff,{map:tilesTex(),roughness:0.8}),0,-0.15,0,false);
  const sun=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.6),new THREE.MeshBasicMaterial({map:sunTex(),transparent:true,opacity:0.32,blending:THREE.AdditiveBlending,depthWrite:false}));
  sun.rotation.x=-Math.PI/2;
  sun.position.set(-1.9,0.02,1.2);
  root.add(sun);

  const cream=mat(0xdccb83,{roughness:0.95});
  bx(gB,8,4,0.3,cream,0,2,-4.15,false);
  bx(gL,0.3,4,8,mat(0xd4c37b,{roughness:0.95}),-4.15,2,0,false);
  bx(gB,8,1.5,0.06,GREENW,0,0.75,-3.99,false);
  bx(gL,0.06,1.5,8,GREENW,-3.99,0.75,0,false);
  for(let i=0;i<26;i++){
    const m=i%2?GREENW2:GREENW;
    bx(gB,0.05,1.5,0.08,m,-3.9+i*0.31,0.75,-3.97,false);
    bx(gL,0.08,1.5,0.05,m,-3.97,0.75,-3.9+i*0.31,false);
  }
  bx(gB,8,0.07,0.1,WOOD_L,0,1.52,-3.96,false);
  bx(gL,0.1,0.07,8,WOOD_L,-3.96,1.52,0,false);

  const glass=em(0xfff0c4,1.7);
  bx(gL,0.06,2.3,1.5,glass,-3.97,2.05,1.2,false);
  const arch=cyl(gL,0.75,0.75,0.06,glass,-3.97,3.2,1.2,24);
  arch.rotation.z=Math.PI/2;
  [0.45,1.2,1.95].forEach(z=>bx(gL,0.1,2.4,0.07,WOOD_D,-3.93,2.05,z,false));
  [1.2,1.75,2.3,2.85].forEach(y=>bx(gL,0.1,0.07,1.6,WOOD_D,-3.93,y,1.2,false));
  bx(gL,0.1,0.08,1.62,WOOD_D,-3.93,0.9,1.2,false);
  const ar=new THREE.Mesh(new THREE.TorusGeometry(0.78,0.05,6,24,Math.PI),WOOD_D);
  ar.rotation.y=Math.PI/2;
  ar.position.set(-3.93,3.2,1.2);
  gL.add(ar);
  [0.95,1.45].forEach(z=>bx(gL,0.1,0.8,0.05,WOOD_D,-3.93,3.45,z,false));
  bx(gL,0.2,0.07,1.9,WOOD_L,-3.88,0.95,1.2,false);

  bx(gB,1.0,0.7,0.06,glass,2.1,3.2,-3.97,false);
  const arch2=cyl(gB,0.5,0.5,0.06,glass,2.1,3.55,-3.97,20);
  arch2.rotation.x=Math.PI/2;
  [1.6,2.1,2.6].forEach(x=>bx(gB,0.05,0.9,0.1,WOOD_D,x,3.35,-3.93,false));
  [3.0,3.35,3.7].forEach(y=>bx(gB,1.1,0.05,0.1,WOOD_D,2.1,y,-3.93,false));

  tool(gL,-3.8,2.6,-0.3,'shovel',mat(0xc8793a));
  tool(gL,-3.8,2.6,-0.85,'shovel',mat(0xc8793a));
  tool(gL,-3.8,2.6,-1.4,'rake',mat(0xc8793a));
  tool(gB,3.0,3.2,-3.8,'fork',mat(0xc8793a));
  tool(gB,3.35,3.2,-3.8,'shovel',mat(0xc8793a));
  tool(gB,3.7,3.2,-3.8,'rake',mat(0xc8793a));

  const lamp=em(0xfff6e0,1.4);
  bx(gL,0.28,0.28,0.28,lamp,-3.82,3.3,-2.2,false);
  bx(gB,0.28,0.28,0.28,lamp,0.6,2.5,-3.82,false);

  bx(gB,7.4,0.1,0.8,WOOD,-0.2,2.95,-3.55,false);
  bx(gL,0.8,0.1,3.8,WOOD,-3.55,2.95,-2.0,false);
  for(let i=0;i<22;i++){
    const x=-3.2+i*0.17;
    if(x>0.9)break;
    bx(gB,0.06,0.42,0.04,WOOD_L,x,3.2,-3.18,false);
  }
  bx(gB,4.2,0.05,0.04,WOOD_L,-1.1,3.28,-3.18,false);
  bx(gB,4.2,0.05,0.04,WOOD_L,-1.1,3.12,-3.18,false);
  const pav=[0xe0a030,0xd9822a,0xe8b84a,0xc8742a];
  for(let i=0;i<10;i++)bx(gB,0.3,0.03,0.3,mat(pav[i%4]),1.2+i*0.28,3.01,-3.55,false);
  crate(gB,-2.5,3.2,-3.55,0.9,0.45,0.7,0.05);
  crate(gB,-2.5,3.65,-3.55,0.75,0.4,0.6,-0.1);
  cyl(gB,0.3,0.25,0.12,mat(0x6a5a4a),-2.5,3.92,-3.55,14);
  mushroom(gB,-2.62,3.95,-3.55,1.5);
  mushroom(gB,-2.38,3.95,-3.5,1.1);
  const pump=new THREE.Mesh(new THREE.SphereGeometry(0.42,14,10),mat(0xe3732a,{roughness:0.7}));
  pump.scale.set(1.1,0.85,1.0);
  pump.position.set(-0.6,3.4,-3.55);
  pump.castShadow=true;
  gB.add(pump);
  bx(gB,0.08,0.18,0.08,mat(0x4a7a2a),-0.6,3.8,-3.55,false);
  for(let i=0;i<6;i++){
    bx(gB,0.05,0.5+(i%3)*0.2,0.05,LEAF2,1.0+i*0.5,2.65,-3.15,false);
    bx(gB,0.14,0.04,0.1,LEAF,1.0+i*0.5,2.45-(i%3)*0.1,-3.15,false);
  }
  for(let i=0;i<4;i++){
    bx(gL,0.05,1.2+(i%2)*0.5,0.05,LEAF2,-3.85,3.3,-3.4+i*0.25,false);
    bx(gL,0.1,0.04,0.14,LEAF,-3.85,2.8-(i%2)*0.2,-3.4+i*0.25,false);
  }
  [[-3.88,3.4,-0.6],[-3.88,3.0,-0.3]].forEach(p=>{
    bx(gL,0.05,0.9,0.05,LEAF2,p[0],p[1],p[2],false);
    bx(gL,0.1,0.04,0.14,LEAF,p[0],p[1]-0.45,p[2],false);
  });

  const tb=new THREE.Group();
  tb.position.set(-2.5,0,1.2);
  bx(tb,1.0,0.1,2.2,WOOD,0,0.95,0);
  [[-0.42,-0.95],[0.42,-0.95],[-0.42,0.95],[0.42,0.95]].forEach(p=>bx(tb,0.1,0.95,0.1,WOOD_D,p[0],0.47,p[1],false));
  bx(tb,0.9,0.06,2.0,WOOD_D,0,0.35,0,false);
  bx(tb,1.0,0.08,0.06,WOOD_D,0,0.8,-1.0,false);
  root.add(tb);
  smallPlant(root,-2.5,1.0,0.5,1.2,TERRA);
  cyl(root,0.2,0.15,0.12,mat(0xc77a3a),-2.45,1.05,1.3,14);
  pot(root,-2.7,1.0,1.9,0.12,0.14,mat(0xd9a05a));
  pot(root,-2.3,1.0,2.0,0.1,0.12);
  pot(root,-2.55,0.35,0.8,0.15,0.2);
  pot(root,-2.5,0.35,1.7,0.14,0.18,mat(0xd9a05a));
  bx(root,0.3,0.05,0.15,METAL,-2.4,1.03,0.0,false);

  const ch=new THREE.Group();
  ch.position.set(-3.3,0,-0.55);
  ch.rotation.y=Math.PI/2;
  bx(ch,0.5,0.06,0.5,WOOD_D,0,0.5,0);
  bx(ch,0.5,0.9,0.06,WOOD_D,0,0.95,-0.22);
  [[-0.2,-0.2],[0.2,-0.2],[-0.2,0.2],[0.2,0.2]].forEach(p=>bx(ch,0.05,0.5,0.05,WOOD_D,p[0],0.25,p[1],false));
  root.add(ch);

  cyl(root,0.25,0.25,0.45,mat(0x4fb7a6,{roughness:0.6}),-2.6,0.23,3.0,16);
  for(let i=0;i<3;i++)pot(root,-2.6,0.45+i*0.17,3.0,0.17-i*0.02,0.2);

  const bn=new THREE.Group();
  bn.position.set(-1.2,0,1.8);
  bx(bn,0.5,0.08,0.95,WOOD,0,0.5,0);
  [[-0.2,-0.4],[0.2,-0.4],[-0.2,0.4],[0.2,0.4]].forEach(p=>bx(bn,0.07,0.5,0.07,WOOD_D,p[0],0.25,p[1],false));
  bx(bn,0.46,0.05,0.9,WOOD_D,0,0.2,0,false);
  root.add(bn);

  crate(root,-0.3,0.27,-3.3,1.1,0.55,0.8,0);
  crate(root,-0.2,0.78,-3.3,0.9,0.45,0.7,0.12);
  smallPlant(root,0.0,1.0,-3.3,1.5,TERRA);
  wateringCan(root,-0.85,0.55,-3.1);
  pot(root,-0.55,1.0,-3.4,0.12,0.14,mat(0xd9a05a));

  bigPlant(root,0.9,-1.4);
  pot(root,-0.2,0,-2.3,0.4,0.5,mat(0xb85a30));
  pot(root,1.8,0,-3.4,0.3,0.4);
  smallPlant(root,1.8,0.4,-3.4,1.2,TERRA);
  pot(root,2.1,0,-2.5,0.28,0.38);
  for(let i=0;i<8;i++){
    const bnd=bx(root,0.05,0.35,0.05,LEAF2,2.1+Math.sin(i*1.3)*0.1,0.55+i*0.28,-2.5+Math.cos(i*1.3)*0.1,false);
    bnd.rotation.z=Math.sin(i)*0.2;
    if(i%2)bx(root,0.2,0.04,0.12,LEAF,2.1+Math.sin(i*1.3)*0.2,0.6+i*0.28,-2.5,false);
  }
  bx(root,0.04,2.4,0.04,WOOD_D,2.1,1.2,-2.5,false);

  ladderShelf(root,3.1,-3.45,1.0,4);
  ladderShelf(root,-3.55,3.0,0.7,2);

  pot(root,3.3,0,-1.2,0.24,0.32);
  smallPlant(root,3.3,0.32,-1.2,1.1,TERRA);
  pot(root,1.5,0,-0.2,0.2,0.28,mat(0xd9a05a));
  bx(root,0.18,0.5,0.18,mat(0x3f8a34),1.5,0.55,-0.2,false);
  bx(root,0.16,0.06,0.16,mat(0xe8789a),1.5,0.86,-0.2,false);

  const cp={x:1.3,z:0.9};
  const cpTick=makeCheckpoint(root,cp,'🌱');
  const tick=t=>{
    cpTick(t);
    sun.material.opacity=0.28+0.06*Math.sin(t*0.8);
  };

  root.add(new THREE.AmbientLight(0xffe9bf,0.9));
  const sn=new THREE.DirectionalLight(0xffdca0,0.9);
  sn.position.set(-4,10,6);
  sn.castShadow=true;
  sn.shadow.mapSize.set(1024,1024);
  const sc=sn.shadow.camera;
  sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-8;
  root.add(sn);
  const pl=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d);l.position.set(x,y,z);root.add(l)};
  pl(0xffe2a0,20,9,-3.0,2.4,1.2);
  pl(0xfff0c8,8,5,-3.4,3.2,-2.2);
  pl(0xfff0c8,8,5,0.8,2.4,-3.4);

  const obst=[[-3.0,-2.0,0.1,2.3],[-3.7,-2.9,-1.0,-0.1],[-1.2,0.2,-3.9,-2.7],[0.2,1.6,-2.0,-0.9],[2.5,3.9,-3.9,-2.9],[1.7,2.5,-3.0,-2.0],[-3.1,-2.1,2.5,3.5],[-4,-3.1,2.7,3.6],[-1.7,-0.7,1.3,2.3]];
  return {id:'garden',root,gB,gL,obst,spawn:[0.6,2.8],checkpoint:cp,tick};
}
