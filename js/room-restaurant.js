import * as THREE from 'three';

const V=window.__v||'0';
const {mat,em,bx,cyl,canvasTex}=await import('./blocks.js?v='+V);

function woodTex(){
  return canvasTex(512,512,(g)=>{
    g.fillStyle='#2a1a10';
    g.fillRect(0,0,512,512);
    const cols=['#6b4630','#5d3b27','#74502f','#573623'];
    for(let r=0;r<8;r++){
      const y=r*64,off=(r%2)*128;
      for(let k=-1;k<3;k++){
        g.fillStyle=cols[(r*3+k+5)%4];
        g.fillRect(off+k*256+2,y+2,252,60);
      }
    }
  },[3,3]);
}

function rugTex(){
  return canvasTex(256,256,(g,w,h)=>{
    g.fillStyle='#ece8e0';
    g.fillRect(0,0,w,h);
    g.strokeStyle='#161616';
    g.lineWidth=12;
    for(let y=24;y<h;y+=56){
      g.beginPath();
      for(let x=0;x<=w;x+=32)g.lineTo(x,y+((x/32)%2?14:-14));
      g.stroke();
    }
    g.lineWidth=14;
    g.strokeRect(7,7,w-14,h-14);
  });
}

function brickTex(){
  let s=3;
  const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  return canvasTex(512,512,(g)=>{
    g.fillStyle='#7d7873';
    g.fillRect(0,0,512,512);
    const bh=42;
    for(let r=0;r<12;r++){
      const y=r*bh,off=(r%2)*32;
      for(let x=-64;x<512;x+=64){
        const l=185+Math.floor(rnd()*40);
        g.fillStyle='rgb('+l+','+(l-4)+','+(l-10)+')';
        g.fillRect(x+off+2,y+2,60,bh-4);
      }
    }
  },[4,2]);
}

function neonTex(){
  return canvasTex(1536,192,(g,w,h)=>{
    g.font='700 96px sans-serif';
    g.textAlign='center';
    g.textBaseline='middle';
    g.fillStyle='#ffe3b8';
    g.shadowColor='rgba(255,185,100,1)';
    g.shadowBlur=36;
    g.fillText('BEER   COCKTAIL   FOOD',w/2,h/2+4);
    g.shadowBlur=14;
    g.fillText('BEER   COCKTAIL   FOOD',w/2,h/2+4);
  });
}

function glowTex(){
  return canvasTex(256,256,(g)=>{
    const r=g.createRadialGradient(128,128,10,128,128,126);
    r.addColorStop(0,'rgba(90,255,160,0.6)');
    r.addColorStop(0.55,'rgba(60,220,130,0.22)');
    r.addColorStop(1,'rgba(60,220,130,0)');
    g.fillStyle=r;
    g.fillRect(0,0,256,256);
  });
}

function dashTex(){
  return canvasTex(256,256,(g)=>{
    g.strokeStyle='rgba(190,255,215,0.95)';
    g.lineWidth=8;
    g.setLineDash([22,16]);
    g.beginPath();
    g.arc(128,128,112,0,6.283);
    g.stroke();
  });
}

function beamTex(){
  return canvasTex(8,128,(g,w,h)=>{
    const l=g.createLinearGradient(0,h,0,0);
    l.addColorStop(0,'rgba(120,255,180,0.6)');
    l.addColorStop(1,'rgba(120,255,180,0)');
    g.fillStyle=l;
    g.fillRect(0,0,w,h);
  });
}

function iconTex(){
  return canvasTex(256,256,(g)=>{
    const r=g.createRadialGradient(128,128,40,128,128,126);
    r.addColorStop(0,'rgba(90,255,160,0.5)');
    r.addColorStop(1,'rgba(90,255,160,0)');
    g.fillStyle=r;
    g.beginPath();g.arc(128,128,126,0,6.283);g.fill();
    g.shadowColor='rgba(120,255,180,0.95)';
    g.shadowBlur=16;
    g.fillStyle='rgba(10,30,20,0.94)';
    g.lineWidth=5;
    g.strokeStyle='#8affc0';
    g.beginPath();g.arc(128,128,76,0,6.283);g.fill();g.stroke();
    g.shadowBlur=0;
    g.font='80px sans-serif';
    g.textAlign='center';
    g.textBaseline='middle';
    g.fillText('🍔',128,134);
  });
}

function chair(root,x,z,ry){
  const g=new THREE.Group();
  g.position.set(x,0,z);
  g.rotation.y=ry;
  const wood=mat(0xc9a06b,{roughness:0.7}),leg=mat(0x6a4a2a);
  bx(g,0.42,0.05,0.42,wood,0,0.46,0);
  bx(g,0.42,0.42,0.05,wood,0,0.72,-0.2);
  [[-0.18,-0.18],[0.18,-0.18],[-0.18,0.18],[0.18,0.18]].forEach(p=>bx(g,0.04,0.44,0.04,leg,p[0],0.22,p[1],false));
  root.add(g);
}

function table(root,x,z){
  bx(root,1.0,0.06,1.0,mat(0xb9863f,{roughness:0.6}),x,0.78,z);
  bx(root,0.09,0.75,0.09,mat(0x24201c),x,0.38,z,false);
  bx(root,0.5,0.04,0.5,mat(0x24201c),x,0.02,z,false);
  cyl(root,0.04,0.05,0.26,mat(0x2f7a3a,{emissive:0x0f3a18,emissiveIntensity:0.6}),x-0.2,0.94,z+0.1);
  cyl(root,0.07,0.06,0.1,mat(0xf2f0e8),x+0.18,0.86,z-0.1);
}

function plant(par,x,y,z){
  bx(par,0.3,0.22,0.3,mat(0x1a1a1a),x,y,z,false);
  const leaf=mat(0x2e8a3e,{emissive:0x0d3a16,emissiveIntensity:0.5});
  [[-0.1,0.2,0],[0.1,0.22,0.05],[0,0.28,-0.08],[0.05,0.1,0.14],[-0.08,0.05,0.14]].forEach((o,i)=>{
    const b=bx(par,0.09,0.32,0.09,leaf,x+o[0],y+o[1],z+o[2],false);
    b.rotation.z=(i%2?0.35:-0.35);
  });
}

function checkpoint(root,cp){
  const add=(m)=>{root.add(m);return m};
  const flat=(geo,matl,y)=>{
    const m=new THREE.Mesh(geo,matl);
    m.rotation.x=-Math.PI/2;
    m.position.set(cp.x,y,cp.z);
    return add(m);
  };
  const glow=flat(new THREE.PlaneGeometry(2.2,2.2),new THREE.MeshBasicMaterial({map:glowTex(),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),0.014);
  const ring=flat(new THREE.RingGeometry(0.58,0.66,64),new THREE.MeshBasicMaterial({color:0x6dffb0,side:THREE.DoubleSide,transparent:true,opacity:0.95}),0.025);
  const dash=flat(new THREE.PlaneGeometry(1.34,1.34),new THREE.MeshBasicMaterial({map:dashTex(),transparent:true,depthWrite:false,side:THREE.DoubleSide}),0.03);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,1.7,32,1,true),new THREE.MeshBasicMaterial({map:beamTex(),transparent:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
  beam.position.set(cp.x,0.85,cp.z);
  add(beam);
  const icon=new THREE.Sprite(new THREE.SpriteMaterial({map:iconTex(),transparent:true}));
  icon.scale.setScalar(0.7);
  icon.position.set(cp.x,1.9,cp.z);
  add(icon);
  return t=>{
    const k=0.5+0.5*Math.sin(t*3);
    glow.material.opacity=0.6+0.4*k;
    ring.material.opacity=0.75+0.25*k;
    ring.scale.setScalar(1+0.03*k);
    dash.rotation.z=-t*0.8;
    beam.material.opacity=0.75+0.25*k;
    icon.position.y=1.9+0.08*Math.sin(t*2.2);
  };
}

export function buildRestaurant(){
  const root=new THREE.Group();
  const gB=new THREE.Group(),gL=new THREE.Group();
  root.add(gB);
  root.add(gL);

  bx(root,8,0.3,8,mat(0xffffff,{map:woodTex(),roughness:0.55}),0,-0.15,0,false);
  const rug=new THREE.Mesh(new THREE.PlaneGeometry(4.4,2.8),new THREE.MeshStandardMaterial({map:rugTex(),roughness:1}));
  rug.rotation.x=-Math.PI/2;
  rug.position.set(-0.6,0.012,0.9);
  rug.receiveShadow=true;
  root.add(rug);

  bx(gB,8,4,0.3,mat(0xffffff,{map:brickTex(),roughness:0.95}),0,2,-4.15,false);
  bx(gL,0.3,4,8,mat(0x2a2522,{roughness:0.9}),-4.15,2,0,false);

  const frame=mat(0x15110f);
  bx(gL,0.06,1.7,2.9,mat(0x0e1626,{emissive:0x16304f,emissiveIntensity:0.7}),-3.97,2.0,-1.3,false);
  [-2.25,-1.3,-0.35].forEach(z=>bx(gL,0.1,1.8,0.07,frame,-3.94,2.0,z,false));
  [1.2,1.62,2.05,2.5].forEach(y=>bx(gL,0.1,0.07,3.0,frame,-3.94,y,-1.3,false));
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(6.0,0.75),new THREE.MeshBasicMaterial({map:neonTex(),transparent:true,depthWrite:false}));
  sign.rotation.y=Math.PI/2;
  sign.position.set(-3.97,3.25,-0.2);
  gL.add(sign);
  bx(gL,0.12,2.3,1.1,mat(0x2b1d17),-3.93,1.15,2.2,false);
  bx(gL,0.14,0.8,0.5,em(0xffb35c,0.5),-3.9,1.6,2.2,false);
  bx(gL,0.16,0.04,0.12,mat(0xd9a441,{metalness:0.8}),-3.87,1.1,1.8,false);
  bx(gL,0.14,2.4,0.1,frame,-3.93,1.2,1.62,false);
  bx(gL,0.14,2.4,0.1,frame,-3.93,1.2,2.78,false);
  bx(gL,0.14,0.1,1.3,frame,-3.93,2.38,2.2,false);
  plant(gL,-3.75,2.2,3.3);

  bx(gB,3.8,1.9,0.12,mat(0x17110d),1.5,2.55,-3.94,false);
  const pal=[0x2f7a3a,0x7a3a2a,0xc9a14a,0x3a5a8a,0x8a2a3a,0xdadada];
  [1.9,2.5,3.1].forEach((y,i)=>{
    bx(gB,3.8,0.06,0.3,mat(0x3a2a20),1.5,y,-3.85,false);
    for(let k=0;k<17;k++){
      const c=pal[(k*5+i*3)%pal.length];
      cyl(gB,0.045,0.05,0.3,mat(c,{emissive:c,emissiveIntensity:0.25}),-0.2+k*0.2,y+0.18,-3.85,10);
    }
  });
  bx(gB,3.8,0.04,0.05,em(0xffd9a0,1.4),1.5,1.82,-3.72,false);
  bx(gB,0.8,1.0,0.05,mat(0xcf4038,{emissive:0x300a08,emissiveIntensity:0.3}),-2.6,2.6,-3.95,false);
  bx(gB,0.6,0.7,0.06,mat(0xf1d8d0),-2.6,2.65,-3.93,false);
  bx(gB,0.7,0.9,0.05,mat(0xe05a6a,{emissive:0x3a0a14,emissiveIntensity:0.3}),-1.5,3.0,-3.95,false);
  bx(gB,0.5,0.6,0.06,mat(0xf3c8c8),-1.5,3.05,-3.93,false);
  plant(gB,3.45,2.3,-3.75);

  bx(root,4.8,1.0,0.8,mat(0x1c1511),1.2,0.5,-3.0);
  for(let i=0;i<22;i++)bx(root,0.1,0.92,0.05,mat(0x8a5430),-1.05+i*0.215,0.48,-2.58,false);
  bx(root,5.0,0.08,1.0,mat(0x161210),1.2,1.04,-3.0);
  bx(root,5.0,0.05,0.07,em(0xe08a35,0.9),1.2,1.0,-2.5,false);
  bx(root,3.8,0.04,0.3,em(0x5fd8ff,1.6),1.4,1.1,-3.25,false);
  bx(root,4.8,1.0,0.45,mat(0x1c1511),1.2,0.5,-3.75);
  for(let i=0;i<4;i++){
    const x=0.1+i*0.42;
    cyl(root,0.04,0.04,0.38,mat(0x0e0e0e),x,1.27,-2.95);
    cyl(root,0.06,0.06,0.08,mat(0x1a1a1a),x,1.5,-2.95);
    cyl(root,0.07,0.06,0.16,em(0xf0a63c,0.7),x,1.17,-2.78,12);
  }
  bx(root,0.45,0.03,0.3,mat(0x2a2a2a),-0.5,1.1,-3.2,false);
  bx(root,0.45,0.28,0.03,em(0xbfe8ff,1.2),-0.5,1.26,-3.34,false);

  [-0.6,0.3,1.2,2.1,3.0].forEach(x=>{
    cyl(root,0.18,0.18,0.04,mat(0x1a1a1a),x,0.02,-1.95);
    cyl(root,0.035,0.035,0.68,mat(0x2a2a2a),x,0.36,-1.95,10);
    cyl(root,0.2,0.2,0.1,mat(0x2a2a2a),x,0.75,-1.95);
  });

  table(root,-2.1,-0.4);
  chair(root,-2.1,-1.15,0);
  chair(root,-2.85,-0.4,Math.PI/2);
  table(root,-0.3,1.0);
  chair(root,-1.05,1.0,Math.PI/2);
  chair(root,-0.3,1.75,Math.PI);
  table(root,1.6,2.0);
  chair(root,1.6,1.25,0);
  chair(root,2.35,2.0,-Math.PI/2);

  const cp={x:3.0,z:-0.6};
  const tick=checkpoint(root,cp);

  root.add(new THREE.AmbientLight(0x8a7766,0.7));
  const sun=new THREE.DirectionalLight(0xffe2c4,0.55);
  sun.position.set(5,10,6);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  const sc=sun.shadow.camera;
  sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-8;
  root.add(sun);
  const pl=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d);l.position.set(x,y,z);root.add(l)};
  pl(0xffa95a,24,9,-0.5,2.4,1.0);
  pl(0x6fd8ff,16,6,1.4,1.6,-3.0);
  pl(0xffb86b,10,6,-3.3,3.0,0);
  pl(0xff9a3c,10,5,3.0,2.0,2.0);
  pl(0x6dffb0,8,3.5,cp.x,0.6,cp.z);

  const obst=[[-1.2,3.6,-4,-1.6],[-2.6,-1.6,-0.9,0.1],[-0.8,0.2,0.5,1.5],[1.1,2.1,1.5,2.5]];
  return {id:'restaurant',root,gB,gL,obst,spawn:[-2.9,2.3],checkpoint:cp,tick};
}
