import * as THREE from 'three';

const V=window.__v||'0';
const {mat,em,bx,cyl,canvasTex}=await import('./blocks.js?v='+V);

const H=4.4,LH=1.2,DH=3.5,S=1.8,SY=1.3;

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
  const top=new THREE.Group();
  const root=new THREE.Group();
  root.scale.set(S,SY,S);
  top.add(root);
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
  const tileWall=mat(0x4a4036),green=mat(0x4a7a4a);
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
      bx(g,0.1,hh,t+0.06,m,s,cy,f,false);
      bx(g,0.1,hh,t+0.06,m,e,cy,f,false);
      bx(g,op.w+0.1,0.1,t+0.06,m,op.c,op.y1,f,false);
      if(op.y0>0)bx(g,op.w+0.1,0.1,t+0.06,m,op.c,op.y0,f,false);
    }else{
      bx(g,t+0.06,hh,0.1,m,f,cy,s,false);
      bx(g,t+0.06,hh,0.1,m,f,cy,e,false);
      bx(g,t+0.06,0.1,op.w+0.1,m,f,op.y1,op.c,false);
      if(op.y0>0)bx(g,t+0.06,0.1,op.w+0.1,m,f,op.y0,op.c,false);
    }
  }
  function leaf(g,hx,hz,wl,hl,rotY,alongX,m){
    const grp=new THREE.Group();
    grp.position.set(hx,0,hz);
    grp.rotation.y=rotY;
    if(alongX){
      bx(grp,wl,hl,0.08,m,wl/2,hl/2,0,false);
      bx(grp,wl-0.3,hl-0.4,0.02,mat(0x3a2418),wl/2,hl/2,0.05,false);
      bx(grp,0.22,0.06,0.14,gold,wl-0.2,1.7,0,false);
    }else{
      bx(grp,0.08,hl,wl,m,0,hl/2,wl/2,false);
      bx(grp,0.02,hl-0.4,wl-0.3,mat(0x3a2418),0.05,hl/2,wl/2,false);
      bx(grp,0.14,0.06,0.22,gold,0,1.7,wl-0.2,false);
    }
    g.add(grp);
  }
  function chair(px,pz,ry,m){
    const c=new THREE.Group();
    c.position.set(px,0,pz);
    c.rotation.y=ry;
    bx(c,0.75,0.08,0.75,m,0,0.77,0,false);
    bx(c,0.75,0.8,0.08,m,0,1.2,0.34,false);
    [[-0.3,-0.3],[0.3,-0.3],[-0.3,0.3],[0.3,0.3]].forEach(l=>bx(c,0.07,0.77,0.07,black,l[0],0.38,l[1],false));
    root.add(c);
  }

  bx(root,10.6,0.3,9.3,mat(0x8a6a58,{map:floorTex()}),0,-0.15,0,false);

  wall({ax:'x',f:-4.5,a0:-5.3,a1:5.3,t:0.3,m:wallN,low:gB,up:gB});
  const opWinW={c:-1.3,w:3.2,y0:1.5,y1:3.7};
  wall({ax:'z',f:-5.15,a0:-4.65,a1:4.65,t:0.3,m:wallW,low:gL,up:gL,ops:[opWinW]});
  const opEntry={c:0.55,w:1.5,y0:0,y1:DH};
  wall({ax:'z',f:5.15,a0:-4.65,a1:4.65,t:0.3,m:wallW,low:root,up:gR,ops:[opEntry]});
  wall({ax:'x',f:4.5,a0:-5.3,a1:5.3,t:0.3,m:wallN,low:root,up:gF});
  const opBath={c:2.3,w:1.5,y0:0,y1:DH},opCloset={c:4.0,w:1.5,y0:0,y1:DH};
  wall({ax:'z',f:1.0,a0:-4.35,a1:-0.2,t:0.16,m:wallP,low:root,up:gR});
  wall({ax:'x',f:-0.2,a0:1.0,a1:5.0,t:0.16,m:wallP,low:root,up:gF,ops:[opBath]});
  wall({ax:'z',f:3.0,a0:-0.2,a1:1.3,t:0.16,m:wallP,low:root,up:gR});
  wall({ax:'x',f:1.3,a0:3.0,a1:5.0,t:0.16,m:wallP,low:root,up:gF,ops:[opCloset]});

  bx(gB,10,0.2,0.04,black,0,0.1,-4.33,false);
  bx(gL,0.04,0.2,8.7,black,-4.98,0.1,0,false);

  frame('z',-5.15,0.3,opWinW,gL,black);
  bx(gL,0.05,2.2,3.2,em(0x8fb0cc,0.7),-5.15,2.6,-1.3,false);
  bx(gL,0.1,2.2,0.08,black,-4.98,2.6,-1.3,false);
  bx(gL,0.1,0.08,3.2,black,-4.98,2.6,-1.3,false);
  for(let i=0;i<8;i++)bx(gL,0.05,0.09,3.1,mat(0x55585e),-4.9,3.62-i*0.14,-1.3,false);
  bx(gL,0.4,0.07,3.3,mat(0x2b2c30),-4.9,1.52,-1.3,false);
  bx(gL,0.2,1.0,2.4,white,-4.88,0.85,-1.3,false);
  for(let i=0;i<12;i++)bx(gL,0.05,0.9,0.05,cream,-4.76,0.85,-2.4+i*0.2,false);

  frame('z',5.15,0.3,opEntry,gR,black);
  leaf(gR,5.05,-0.2,1.45,3.4,-1.1,false,woodD);
  bx(root,1.3,0.03,1.4,mat(0x2a2a2e),4.2,0.02,0.55,false);

  frame('x',-0.2,0.16,opBath,root,black);
  leaf(gF,1.55,-0.2,1.45,3.4,1.2,true,woodD);
  frame('x',1.3,0.16,opCloset,root,black);
  leaf(gF,3.25,1.3,1.45,3.4,1.2,true,woodD);

  bx(root,4.6,0.03,3.6,mat(0x9a8a78),0.5,0.02,2.4,false);

  bx(root,2.7,0.55,3.2,wood,-3.35,0.28,2.55);
  bx(root,2.55,0.4,3.05,sheet,-3.35,0.72,2.55,false);
  bx(root,2.6,0.28,2.0,bedding,-3.35,1.0,1.95,false);
  bx(root,2.62,0.1,0.5,mat(0x5e544c),-3.35,1.12,3.0,false);
  bx(root,2.7,1.6,0.25,woodL,-3.35,1.1,4.22);
  bx(root,1.1,0.28,0.65,pillowA,-4.0,1.12,3.75,false);
  bx(root,1.1,0.28,0.65,pillowB,-2.7,1.12,3.75,false);
  bx(root,0.8,0.18,0.5,pillowB,-3.3,1.28,3.55,false);

  bx(root,1.5,0.8,3.35,leather,-0.9,0.4,2.45);
  bx(root,0.4,1.7,3.35,leather2,-1.5,1.0,2.45);
  bx(root,1.5,1.15,0.4,leather2,-0.9,0.58,0.98);
  bx(root,1.5,1.15,0.4,leather2,-0.9,0.58,3.92);
  bx(root,1.0,0.28,1.4,leather,-0.65,0.95,1.7,false);
  bx(root,1.0,0.28,1.4,leather,-0.65,0.95,3.2,false);
  bx(root,0.35,0.7,0.7,pillowB,-1.15,1.5,1.4,false);
  bx(root,0.35,0.7,0.7,pillowA,-1.15,1.5,3.3,false);

  cyl(root,0.5,0.5,0.07,black,1.5,0.9,3.2,24);
  cyl(root,0.05,0.05,0.88,black,1.5,0.45,3.2,8);
  cyl(root,0.32,0.32,0.05,black,1.5,0.03,3.2,16);
  bx(root,0.5,0.1,0.4,mat(0xd8d2c4),1.4,0.99,3.1,false);
  bx(root,0.46,0.1,0.36,mat(0x7a5a3a),1.4,1.09,3.1,false);
  bx(root,0.07,3.0,0.07,black,-0.4,1.5,4.0);
  cyl(root,0.3,0.4,0.5,em(0xffd9a0,0.8),-0.4,3.1,4.0,16);

  bx(root,1.2,3.9,1.05,dark,-4.1,1.95,-3.825);
  bx(root,1.0,0.5,0.04,em(0x15161a,0.5),-4.1,2.9,-3.27,false);
  bx(root,0.25,0.05,0.03,em(0x55c8ff,0.9),-3.75,2.6,-3.25,false);
  bx(root,1.0,0.75,0.04,em(0x15161a,0.5),-4.1,1.9,-3.27,false);
  bx(root,0.85,0.05,0.06,metal,-4.1,2.35,-3.24,false);
  bx(root,1.0,0.4,0.04,dark2,-4.1,1.1,-3.27,false);
  bx(root,1.0,0.4,0.04,dark2,-4.1,0.6,-3.27,false);
  bx(root,0.5,0.04,0.05,metal,-4.1,0.85,-3.24,false);

  bx(root,4.3,1.45,1.0,dark,-1.35,0.73,-3.85);
  [-2.4,-1.3,-0.2].forEach(x=>bx(root,0.04,1.3,0.03,black,x,0.75,-3.34,false));
  [-2.95,-1.85,-0.75,0.3].forEach(x=>bx(root,0.35,0.04,0.05,metal,x,1.25,-3.32,false));
  bx(root,4.4,0.1,1.1,stone,-1.35,1.5,-3.8);
  bx(root,1.1,0.03,0.9,black,-1.9,1.57,-3.8,false);
  [[-0.25,-0.2],[0.25,-0.2],[-0.25,0.2],[0.25,0.2]].forEach(d=>cyl(root,0.17,0.17,0.02,em(0xff6a2a,0.45),-1.9+d[0],1.59,-3.8+d[1],16));
  bx(root,0.95,0.03,0.75,mat(0x6a6d73),0.0,1.56,-3.8,false);
  cyl(root,0.025,0.025,0.45,metal,0.0,1.8,-4.2,8);
  bx(root,0.04,0.04,0.3,metal,0.0,2.0,-4.05,false);
  cyl(root,0.18,0.18,0.35,mat(0xcfcac0),-3.0,1.75,-4.1,14);
  cyl(root,0.09,0.09,0.28,mat(0xb8a080),-0.75,1.7,-4.2,10);
  cyl(root,0.09,0.09,0.28,mat(0x8a6a50),-0.55,1.7,-4.2,10);
  bx(root,0.8,0.05,0.5,woodL,-0.6,1.58,-3.6,false);
  bx(root,0.35,0.28,0.3,mat(0x3a3b40),-2.6,1.66,-4.15,false);
  cyl(root,0.12,0.1,0.25,mat(0x5a8a5a),0.5,1.68,-4.1,10);

  bx(gB,2.4,1.8,0.08,wood,-1.7,2.45,-4.31,false);
  bx(gB,0.95,1.3,0.65,gray,-3.0,3.1,-4.0);
  bx(gB,1.6,1.3,0.65,gray,0.0,3.1,-4.0);
  bx(gB,4.1,0.05,0.06,em(0xffc27a,1.2),-1.35,2.4,-3.75,false);
  bx(gB,1.2,0.25,0.8,black,-1.9,3.0,-3.9,false);
  bx(gB,0.5,1.3,0.4,black,-1.9,3.8,-4.1,false);

  bx(root,1.5,0.1,1.5,woodL,-0.1,1.28,-1.7);
  [[-0.7,-2.3],[0.5,-2.3],[-0.7,-1.1],[0.5,-1.1]].forEach(p=>bx(root,0.1,1.25,0.1,black,p[0],0.63,p[1],false));
  bx(root,0.7,0.04,0.5,metal,0.2,1.35,-1.5,false);
  const scr=bx(root,0.7,0.45,0.03,em(0x6aa6ff,0.9),0.2,1.6,-1.78,false);
  scr.rotation.x=-0.25;
  cyl(root,0.12,0.1,0.3,mat(0x4a5a3a),-0.5,1.5,-2.1,10);
  chair(-1.35,-1.7,-Math.PI/2,woodD);
  chair(-0.1,-0.45,0,woodD);
  bx(gB,0.04,1.2,0.04,black,-0.1,3.8,-1.7,false);
  cyl(root,0.45,0.6,0.35,em(0xffd9a0,0.6),-0.1,3.3,-1.7,18);

  bx(root,0.06,3.7,1.7,dark,4.95,1.85,3.5);
  bx(root,1.1,3.7,0.08,dark,4.45,1.85,2.65);
  bx(root,1.1,3.7,0.08,dark,4.45,1.85,4.3);
  bx(root,1.1,0.08,1.7,dark,4.45,3.7,3.5);
  [1.5,2.1,2.7,3.3].forEach(y=>bx(root,1.05,0.06,1.6,woodL,4.45,y,3.5,false));
  bx(root,0.06,1.0,1.6,dark,3.95,0.5,3.5);
  [0xb86a4a,0xd8cfc0,0x3a4a5a,0xc8a050,0x5a6a4a,0x9a4a4a].forEach((c,i)=>bx(root,0.6,0.55,0.18,mat(c),4.6,1.85,2.9+i*0.2,false));
  bx(root,0.6,0.5,0.6,mat(0xd8cfc0),4.5,2.4,2.95,false);
  bx(root,0.5,0.5,0.5,mat(0x7a5a3a),4.5,3.0,3.95,false);
  cyl(root,0.18,0.12,0.4,mat(0xb8a080),4.5,3.5,3.05,10);
  bx(root,0.6,0.5,0.7,mat(0x3a4a5a),4.5,1.78,3.95,false);

  bx(root,0.5,0.9,0.5,woodD,3.5,0.45,-0.0,false);
  cyl(root,0.1,0.15,0.25,em(0xffd9a0,1.0),3.5,1.05,0.0,12);

  bx(root,3.95,0.04,4.1,mat(0x50525a,{map:tileTex()}),3.0,0.02,-2.28,false);
  bx(gB,3.95,3.9,0.06,tileWall,3.0,2.0,-4.31,false);
  bx(gR,0.06,3.9,4.1,tileWall,4.97,2.0,-2.28,false);
  bx(root,1.4,0.1,1.45,mat(0x1a1b1e),4.3,0.07,-3.6,false);
  bx(root,1.4,3.4,0.05,glass,4.3,1.85,-2.9,false);
  bx(root,0.05,3.4,1.45,glass,3.6,1.85,-3.6,false);
  bx(root,1.44,0.07,0.08,black,4.3,3.55,-2.9,false);
  bx(root,0.08,0.07,1.5,black,3.6,3.55,-3.6,false);
  bx(root,0.08,3.4,0.08,black,3.6,1.85,-2.9,false);
  bx(root,0.05,2.6,0.05,metal,4.9,1.6,-4.3,false);
  cyl(root,0.24,0.24,0.03,metal,4.5,3.4,-4.0,18);
  bx(root,0.05,0.05,0.7,metal,4.5,3.4,-4.25,false);
  bx(root,0.05,0.9,0.05,metal,4.9,2.2,-4.0,false);
  bx(root,1.5,0.8,0.8,woodD,1.9,1.1,-3.95);
  bx(root,1.0,0.15,0.6,white,1.9,1.55,-3.95,false);
  cyl(root,0.025,0.025,0.35,metal,1.9,1.75,-4.2,8);
  bx(gB,1.3,1.9,0.05,black,1.9,2.85,-4.31,false);
  bx(gB,1.2,1.8,0.03,em(0xcfe0ee,0.3),1.9,2.85,-4.28,false);
  bx(gB,0.9,0.05,0.06,em(0xfff0d0,1.2),1.9,3.9,-4.25,false);
  bx(root,0.35,0.9,0.7,white,1.3,0.95,-2.1);
  bx(root,0.8,0.6,0.6,white,1.8,0.5,-2.1);
  cyl(root,0.32,0.32,0.05,white,1.85,0.82,-2.1,18);
  bx(root,0.06,0.06,1.0,metal,1.1,2.4,-3.2,false);
  bx(root,0.08,1.0,0.6,mat(0x8a7a6a),1.18,1.9,-3.2,false);

  root.add(new THREE.AmbientLight(0xffd8b8,0.85));
  const sun=new THREE.DirectionalLight(0xffe8d0,0.45);
  sun.position.set(6,10,6);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  const sc=sun.shadow.camera;
  sc.left=-11;sc.right=11;sc.top=11;sc.bottom=-11;
  root.add(sun);
  const pl=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d*S);l.position.set(x,y,z);root.add(l)};
  pl(0xffb060,9,7,-1.6,3.2,-3.0);
  pl(0xffc080,8,8,-1.0,3.0,2.0);
  pl(0xffd0a0,7,5,3.0,3.0,-2.3);
  pl(0xffe0b0,5,5,-0.1,2.8,-1.7);
  pl(0x9ec4ff,5,6,-4.2,3.0,-1.3);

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

  const obst0=[
    [-5,5,-6,-4.35],
    [-5,5,4.35,6],
    [-4.7,-2.0,0.95,4.15],
    [-1.65,-0.15,0.8,4.15],
    [1.05,1.95,2.75,3.65],
    [-4.7,-3.4,-4.35,-3.3],
    [-3.5,0.8,-4.35,-3.3],
    [-0.85,0.65,-2.45,-0.95],
    [0.92,1.08,-4.35,-0.2],
    [1.0,1.55,-0.28,-0.12],
    [3.05,5,-0.28,-0.12],
    [3.6,5,-4.35,-2.9],
    [1.1,2.6,-4.35,-3.55],
    [1.05,2.1,-2.5,-1.7],
    [2.92,3.08,-0.2,1.3],
    [3.0,3.25,1.22,1.38],
    [4.75,5,1.22,1.38],
    [3.9,5,2.65,4.35]
  ];
  const obst=obst0.map(o=>[o[0]*S,o[1]*S,o[2]*S,o[3]*S]);
  return {id:'dark_studio',root:top,gB,gL,obst,spawn:[3.0*S,1.9*S],half:9.0,zoom:0.45,zmin:0.29,tick};
}
