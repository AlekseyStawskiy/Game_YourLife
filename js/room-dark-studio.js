import * as THREE from 'three';

const V=window.__v||'0';
const {mat,em,bx,cyl,canvasTex}=await import('./blocks.js?v='+V);

const H=3.2,LH=1.0,DH=2.1;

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
  const gB=new THREE.Group(),gL=new THREE.Group(),gR=new THREE.Group(),gF=new THREE.Group();
  root.add(gB);
  root.add(gL);
  root.add(gR);
  root.add(gF);

  const dark=mat(0x26272b),dark2=mat(0x303136),gray=mat(0x3a3c41),black=mat(0x0e0e10);
  const wood=mat(0x6b4630),woodD=mat(0x4a2e20),woodL=mat(0x8a5a3c);
  const stone=mat(0x17181b),leather=mat(0x6e4e38),leather2=mat(0x5a3f2e);
  const cream=mat(0xd8c9b4),white=mat(0xf0ece6),metal=mat(0x9a9ca2,{metalness:0.6,roughness:0.4});
  const bedding=mat(0x4b4540),sheet=mat(0xb8a995),pillowA=mat(0xb9a794),pillowB=mat(0x2f2c2a);
  const glass=mat(0x9ec4d8,{transparent:true,opacity:0.22,roughness:0.1});
  const wallN=mat(0x3a3c42),wallW=mat(0x45474d),wallP=mat(0x34363b);
  const tileWall=mat(0x4a4036);
  const gold=em(0xd9b46a,0.6);

  function put(o,a0,a1,y0,y1){
    if(a1-a0<0.001||y1-y0<0.001)return;
    const cut=o.low!==o.up;
    let parts;
    if(cut&&y0<LH&&y1>LH)parts=[[y0,LH,o.low],[LH,y1,o.up]];
    else parts=[[y0,y1,(cut&&y0>=LH)?o.up:o.low]];
    parts.forEach(p=>{
      const hh=p[1]-p[0],cy=(p[0]+p[1])/2,ca=(a0+a1)/2,la=a1-a0;
      if(o.ax==='x')bx(p[2],la,hh,o.t,o.m,ca,cy,o.f,false);
      else bx(p[2],o.t,hh,la,o.m,o.f,cy,ca,false);
    });
  }
  function wall(o){
    const ops=(o.ops||[]).slice().sort((p,q)=>p.c-q.c);
    let cur=o.a0;
    ops.forEach(op=>{
      const s=op.c-op.w/2,e=op.c+op.w/2;
      put(o,cur,s,0,H);
      if(op.y0>0)put(o,s,e,0,op.y0);
      if(op.y1<H)put(o,s,e,op.y1,H);
      cur=e;
    });
    put(o,cur,o.a1,0,H);
  }
  function frame(ax,f,t,op,g,m){
    const s=op.c-op.w/2,e=op.c+op.w/2,hh=op.y1-op.y0,cy=(op.y0+op.y1)/2;
    if(ax==='x'){
      bx(g,0.07,hh,t+0.05,m,s,cy,f,false);
      bx(g,0.07,hh,t+0.05,m,e,cy,f,false);
      bx(g,op.w+0.07,0.07,t+0.05,m,op.c,op.y1,f,false);
      if(op.y0>0)bx(g,op.w+0.07,0.07,t+0.05,m,op.c,op.y0,f,false);
    }else{
      bx(g,t+0.05,hh,0.07,m,f,cy,s,false);
      bx(g,t+0.05,hh,0.07,m,f,cy,e,false);
      bx(g,t+0.05,0.07,op.w+0.07,m,f,op.y1,op.c,false);
      if(op.y0>0)bx(g,t+0.05,0.07,op.w+0.07,m,f,op.y0,op.c,false);
    }
  }
  function leaf(g,hx,hz,wl,hl,rotY,alongX,m){
    const grp=new THREE.Group();
    grp.position.set(hx,0,hz);
    grp.rotation.y=rotY;
    if(alongX){
      bx(grp,wl,hl,0.05,m,wl/2,hl/2,0,false);
      bx(grp,0.16,0.04,0.09,gold,wl-0.15,1.0,0,false);
    }else{
      bx(grp,0.05,hl,wl,m,0,hl/2,wl/2,false);
      bx(grp,0.09,0.04,0.16,gold,0,1.0,wl-0.15,false);
    }
    g.add(grp);
  }
  function chair(px,pz,ry,m){
    const c=new THREE.Group();
    c.position.set(px,0,pz);
    c.rotation.y=ry;
    bx(c,0.42,0.05,0.42,m,0,0.45,0,false);
    bx(c,0.42,0.5,0.05,m,0,0.75,0.2,false);
    [[-0.17,-0.17],[0.17,-0.17],[-0.17,0.17],[0.17,0.17]].forEach(l=>bx(c,0.04,0.45,0.04,black,l[0],0.22,l[1],false));
    root.add(c);
  }

  bx(root,10.4,0.3,10.4,mat(0x8a6a58,{map:floorTex()}),0,-0.15,0,false);

  wall({ax:'x',f:-5.1,a0:-5.2,a1:5.2,t:0.2,m:wallN,low:gB,up:gB});
  const opWinW={c:-1.8,w:2.8,y0:1.0,y1:2.9},opDoorW={c:3.6,w:1.0,y0:0,y1:DH};
  wall({ax:'z',f:-5.1,a0:-5.2,a1:5.2,t:0.2,m:wallW,low:gL,up:gL,ops:[opWinW,opDoorW]});
  const opWinE={c:0.2,w:2.0,y0:1.0,y1:2.6},opWinS={c:-1.5,w:2.4,y0:1.0,y1:2.6};
  wall({ax:'z',f:5.1,a0:-5.2,a1:5.2,t:0.2,m:wallW,low:root,up:gR,ops:[opWinE]});
  wall({ax:'x',f:5.1,a0:-5.2,a1:5.2,t:0.2,m:wallN,low:root,up:gF,ops:[opWinS]});
  const opBath={c:4.0,w:1.3,y0:0,y1:DH};
  wall({ax:'z',f:3.1,a0:-5,a1:-1.9,t:0.16,m:wallP,low:root,up:gR});
  wall({ax:'x',f:-1.9,a0:3.1,a1:5.0,t:0.16,m:wallP,low:root,up:gF,ops:[opBath]});

  bx(gB,10,0.1,0.03,black,0,0.05,-4.985,false);
  bx(gL,0.03,0.1,10,black,-4.985,0.05,0,false);

  frame('z',-5.1,0.2,opWinW,gL,black);
  bx(gL,0.04,1.9,2.8,em(0x8fb0cc,0.7),-5.1,1.95,-1.8,false);
  bx(gL,0.08,1.9,0.06,black,-4.96,1.95,-1.8,false);
  bx(gL,0.08,0.06,2.8,black,-4.96,1.95,-1.8,false);
  for(let i=0;i<6;i++)bx(gL,0.04,0.06,2.7,mat(0x55585e),-4.9,2.85-i*0.11,-1.8,false);
  bx(gL,0.3,0.05,2.9,mat(0x2b2c30),-4.88,1.02,-1.8,false);
  bx(gL,0.1,0.55,2.0,white,-4.9,0.5,-1.8,false);
  for(let i=0;i<10;i++)bx(gL,0.04,0.5,0.03,cream,-4.84,0.5,-2.6+i*0.18,false);

  frame('z',-5.1,0.2,opDoorW,gL,black);
  leaf(gL,-5.0,3.1,0.95,2.05,1.1,false,woodD);
  bx(root,0.9,0.02,0.7,mat(0x2a2a2e),-4.4,0.02,3.6,false);

  frame('z',5.1,0.2,opWinE,gR,black);
  bx(gR,0.04,1.5,2.0,em(0x8fb0cc,0.7),5.1,1.8,0.2,false);
  bx(gR,0.08,1.5,0.06,black,4.96,1.8,0.2,false);
  for(let i=0;i<5;i++)bx(gR,0.04,0.06,1.9,mat(0x55585e),4.9,2.5-i*0.11,0.2,false);

  frame('x',5.1,0.2,opWinS,gF,black);
  bx(gF,2.4,1.5,0.04,em(0x8fb0cc,0.7),-1.5,1.8,5.1,false);
  bx(gF,0.06,1.5,0.08,black,-1.5,1.8,4.96,false);
  for(let i=0;i<5;i++)bx(gF,2.3,0.06,0.04,mat(0x55585e),-1.5,2.5-i*0.11,4.9,false);

  frame('x',-1.9,0.16,opBath,root,black);
  leaf(gF,3.35,-1.9,1.25,2.05,1.2,true,woodD);

  bx(root,2.8,0.02,2.6,mat(0x9a8a78),-2.5,0.01,0.4,false);

  bx(root,1.6,0.3,2.8,wood,-4.2,0.15,0.4);
  bx(root,1.5,0.2,2.7,sheet,-4.2,0.4,0.4,false);
  bx(root,1.52,0.14,1.7,bedding,-4.2,0.54,-0.2,false);
  bx(root,1.54,0.04,0.3,mat(0x5e544c),-4.2,0.62,0.62,false);
  bx(root,1.6,0.95,0.12,woodL,-4.2,0.62,1.86);
  bx(root,0.62,0.14,0.36,pillowA,-4.55,0.56,1.55,false);
  bx(root,0.62,0.14,0.36,pillowB,-3.85,0.56,1.55,false);
  bx(root,0.4,0.1,0.28,pillowB,-3.95,0.65,1.4,false);
  bx(root,0.4,0.4,0.4,wood,-3.2,0.2,1.7);
  bx(root,0.12,0.3,0.12,em(0xffd9a0,1.4),-3.2,0.55,1.7,false);

  bx(root,0.9,0.38,2.0,leather,-1.6,0.22,0.4);
  bx(root,0.25,0.55,2.0,leather2,-1.2,0.72,0.4);
  bx(root,0.9,0.3,0.2,leather2,-1.6,0.5,-0.6);
  bx(root,0.9,0.3,0.2,leather2,-1.6,0.5,1.4);
  bx(root,0.5,0.14,0.8,leather,-1.7,0.47,0.0,false);
  bx(root,0.5,0.14,0.8,leather,-1.7,0.47,0.85,false);
  bx(root,0.12,0.34,0.34,pillowB,-1.38,0.75,-0.3,false);
  bx(root,0.12,0.34,0.34,pillowA,-1.38,0.75,1.0,false);

  cyl(root,0.32,0.32,0.04,black,-2.65,0.5,0.4,24);
  cyl(root,0.03,0.03,0.48,black,-2.65,0.25,0.4,8);
  cyl(root,0.2,0.2,0.03,black,-2.65,0.03,0.4,16);
  bx(root,0.26,0.05,0.2,mat(0xd8d2c4),-2.7,0.55,0.35,false);
  bx(root,0.24,0.05,0.18,mat(0x7a5a3a),-2.7,0.6,0.35,false);
  bx(root,0.06,1.5,0.06,black,-1.0,0.75,1.95);
  cyl(root,0.16,0.2,0.28,em(0xffd9a0,0.8),-1.0,1.55,1.95,16);

  bx(root,0.65,2.4,0.62,dark,-1.68,1.2,-4.69);
  bx(root,0.48,0.3,0.03,em(0x15161a,0.5),-1.68,1.8,-4.37,false);
  bx(root,0.12,0.03,0.02,em(0x55c8ff,0.9),-1.5,1.65,-4.35,false);
  bx(root,0.48,0.42,0.03,em(0x15161a,0.5),-1.68,1.15,-4.37,false);
  bx(root,0.4,0.02,0.03,metal,-1.68,1.4,-4.35,false);
  bx(root,0.48,0.25,0.03,dark2,-1.68,0.72,-4.37,false);
  bx(root,0.48,0.25,0.03,dark2,-1.68,0.42,-4.37,false);
  bx(root,0.25,0.02,0.03,metal,-1.68,0.55,-4.35,false);
  bx(root,4.35,0.88,0.62,dark,0.825,0.44,-4.69);
  [-0.3,0.75,1.8].forEach(x=>bx(root,0.02,0.8,0.02,black,x,0.45,-4.375,false));
  [-0.8,0.2,1.3,2.4].forEach(x=>bx(root,0.2,0.02,0.03,metal,x,0.8,-4.35,false));
  bx(root,4.4,0.06,0.68,stone,0.8,0.91,-4.67);
  bx(root,0.62,0.015,0.5,black,0.2,0.95,-4.68,false);
  [[-0.1,-0.1],[0.1,-0.1],[-0.1,0.1],[0.1,0.1]].forEach(d=>cyl(root,0.08,0.08,0.012,em(0xff6a2a,0.45),0.2+d[0]*1.2,0.96,-4.68+d[1]*1.2,14));
  bx(root,0.5,0.015,0.42,mat(0x6a6d73),2.0,0.95,-4.68,false);
  cyl(root,0.015,0.015,0.25,metal,2.0,1.06,-4.88,8);
  bx(root,0.02,0.02,0.15,metal,2.0,1.18,-4.8,false);
  cyl(root,0.1,0.1,0.18,mat(0xcfcac0),2.8,1.0,-4.7,12);
  cyl(root,0.05,0.05,0.14,mat(0xb8a080),2.55,0.99,-4.85,10);
  cyl(root,0.05,0.05,0.14,mat(0x8a6a50),2.65,0.99,-4.85,10);
  bx(root,0.4,0.03,0.28,woodL,1.0,0.96,-4.6,false);
  bx(root,0.18,0.14,0.14,mat(0x3a3b40),-0.7,1.0,-4.8,false);
  cyl(root,0.06,0.05,0.12,mat(0x5a8a5a),1.4,1.0,-4.85,10);

  bx(gB,1.35,1.05,0.05,wood,0.325,1.5,-4.97,false);
  bx(gB,1.0,0.75,0.38,gray,-0.85,2.45,-4.8);
  bx(gB,2.0,0.75,0.38,gray,2.0,2.45,-4.8);
  bx(gB,4.3,0.03,0.04,em(0xffc27a,1.2),0.85,2.05,-4.6,false);
  bx(gB,0.8,0.14,0.45,black,0.2,2.15,-4.78,false);
  bx(gB,0.3,0.9,0.25,black,0.2,2.75,-4.85,false);

  bx(root,0.9,0.05,0.9,woodL,2.0,0.75,-2.4);
  [[1.6,-2.8],[2.4,-2.8],[1.6,-2.0],[2.4,-2.0]].forEach(p=>bx(root,0.06,0.72,0.06,black,p[0],0.36,p[1],false));
  bx(root,0.14,0.2,0.14,mat(0x4a5a3a),2.0,0.88,-2.4,false);
  chair(1.2,-2.4,-Math.PI/2,woodD);
  chair(2.0,-1.6,0,woodD);

  bx(root,1.6,0.06,0.8,woodL,-4.1,0.75,-4.5);
  [[-4.85,-4.85],[-3.35,-4.85],[-4.85,-4.15],[-3.35,-4.15]].forEach(p=>bx(root,0.05,0.72,0.05,black,p[0],0.36,p[1],false));
  bx(root,0.4,0.02,0.28,metal,-4.1,0.79,-4.4,false);
  const scr=bx(root,0.4,0.26,0.02,em(0x6aa6ff,0.9),-4.1,0.93,-4.55,false);
  scr.rotation.x=-0.2;
  bx(root,0.12,0.5,0.12,black,-4.7,1.0,-4.7,false);
  bx(root,0.22,0.06,0.2,em(0xffd9a0,1.4),-4.7,1.28,-4.65,false);
  chair(-4.1,-3.55,0,leather2);
  bx(gB,1.3,0.04,0.25,wood,-4.1,1.55,-4.88,false);
  [0xb86a4a,0xd8cfc0,0x3a4a5a,0xc8a050].forEach((c,i)=>bx(gB,0.1,0.28,0.18,mat(c),-4.55+i*0.13,1.72,-4.88,false));
  bx(gB,0.7,0.9,0.04,black,-4.1,2.45,-4.97,false);
  bx(gB,0.6,0.8,0.03,em(0x3a5a7a,0.4),-4.1,2.45,-4.95,false);

  bx(root,0.4,0.55,0.9,dark,-4.78,0.28,2.45);
  cyl(root,0.1,0.07,0.14,mat(0xb8a080),-4.78,0.62,2.2,10);
  cyl(root,0.07,0.06,0.2,mat(0x5a8a5a),-4.78,0.7,2.6,10);

  bx(root,0.04,2.1,1.5,dark,4.93,1.05,3.65);
  bx(root,0.75,2.1,0.05,dark,4.55,1.05,2.93);
  bx(root,0.75,2.1,0.05,dark,4.55,1.05,4.37);
  bx(root,0.75,0.05,1.5,dark,4.55,2.1,3.65);
  [0.5,0.95,1.4,1.85].forEach(y=>bx(root,0.72,0.04,1.4,woodL,4.55,y,3.65,false));
  bx(root,0.04,0.45,1.4,dark,4.17,0.25,3.65);
  [0xb86a4a,0xd8cfc0,0x3a4a5a,0xc8a050,0x5a6a4a].forEach((c,i)=>bx(root,0.25,0.3,0.1,mat(c),4.6,1.1,3.1+i*0.13,false));
  bx(root,0.3,0.28,0.35,mat(0xd8cfc0),4.6,1.57,3.9,false);
  bx(root,0.25,0.25,0.25,mat(0x7a5a3a),4.6,2.0,3.3,false);
  cyl(root,0.1,0.07,0.2,mat(0xb8a080),4.6,0.6,4.1,10);

  bx(root,1.9,0.03,3.1,mat(0x50525a,{map:tileTex()}),4.05,0.02,-3.45,false);
  bx(gB,1.9,2.6,0.04,tileWall,4.05,1.3,-4.97,false);
  bx(gR,0.04,2.6,3.1,tileWall,4.97,1.3,-3.45,false);
  bx(root,0.95,0.06,1.2,mat(0x1a1b1e),4.5,0.06,-4.35,false);
  bx(root,0.95,2.0,0.03,glass,4.5,1.05,-3.78,false);
  bx(root,0.03,2.0,1.2,glass,4.02,1.05,-4.35,false);
  bx(root,0.97,0.04,0.05,black,4.5,2.06,-3.78,false);
  bx(root,0.05,0.04,1.22,black,4.02,2.06,-4.35,false);
  bx(root,0.05,2.0,0.05,black,4.02,1.05,-3.78,false);
  bx(root,0.03,1.6,0.03,metal,4.9,1.1,-4.9,false);
  cyl(root,0.13,0.13,0.02,metal,4.55,2.0,-4.7,16);
  bx(root,0.04,0.04,0.4,metal,4.6,2.0,-4.88,false);
  bx(root,0.9,0.5,0.5,woodD,3.55,0.7,-4.72);
  bx(root,0.6,0.1,0.38,white,3.55,1.0,-4.72,false);
  cyl(root,0.015,0.015,0.2,metal,3.55,1.1,-4.88,8);
  bx(gB,0.86,1.1,0.03,black,3.55,1.85,-4.97,false);
  bx(gB,0.8,1.04,0.02,em(0xcfe0ee,0.3),3.55,1.85,-4.95,false);
  bx(gB,0.5,0.03,0.04,em(0xfff0d0,1.2),3.55,2.45,-4.93,false);
  bx(root,0.2,0.5,0.4,white,3.28,0.5,-3.3);
  bx(root,0.5,0.33,0.38,white,3.58,0.27,-3.3);
  cyl(root,0.18,0.18,0.03,white,3.6,0.45,-3.3,18);
  bx(root,0.05,0.04,0.5,metal,3.16,1.3,-2.6,false);
  bx(root,0.04,0.5,0.3,mat(0x8a7a6a),3.16,1.1,-2.6,false);

  root.add(new THREE.AmbientLight(0xffd8b8,0.85));
  const sun=new THREE.DirectionalLight(0xffe8d0,0.45);
  sun.position.set(6,10,6);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  const sc=sun.shadow.camera;
  sc.left=-9;sc.right=9;sc.top=9;sc.bottom=-9;
  root.add(sun);
  const pl=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d);l.position.set(x,y,z);root.add(l)};
  pl(0xffb060,9,6,0.6,2.0,-4.0);
  pl(0xffc080,7,6,-2.2,2.4,0.4);
  pl(0xffd0a0,7,4,4.0,2.0,-3.4);
  pl(0xffe0b0,5,4,-4.1,1.6,-4.3);
  pl(0x9ec4ff,5,5,-4.2,2.2,-1.8);

  let camRef=null;
  const probe=new THREE.Mesh(new THREE.PlaneGeometry(0.001,0.001),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
  probe.frustumCulled=false;
  probe.onBeforeRender=(r,s,cam)=>{camRef=cam};
  root.add(probe);
  const tick=()=>{
    if(!camRef)return;
    gR.visible=camRef.position.x<0;
    gF.visible=camRef.position.z<0;
  };

  const obst=[
    [-5,-3.4,-1.05,1.9],
    [-2.1,-1.1,-0.7,1.6],
    [-3.0,-2.3,0.05,0.75],
    [-2.0,3.0,-5,-4.05],
    [1.5,2.5,-2.9,-1.9],
    [-5,-3.3,-5,-4.05],
    [-5,-4.5,1.95,2.85],
    [4.0,5,2.85,4.5],
    [3.04,3.18,-5,-1.9],
    [3.1,3.35,-1.98,-1.82],
    [4.65,5,-1.98,-1.82],
    [4.0,5,-5,-3.7],
    [3.1,4.0,-5,-4.4],
    [3.15,3.9,-3.55,-3.05]
  ];
  return {id:'dark_studio',root,gB,gL,obst,spawn:[0.8,2.0],half:5,zoom:0.82,zmin:0.55,tick};
}
