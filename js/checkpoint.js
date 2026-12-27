import * as THREE from 'three';

const V=window.__v||'0';
const {canvasTex}=await import('./blocks.js?v='+V);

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

function iconTex(emoji){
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
    g.fillText(emoji,128,134);
  });
}

function labelTex(text){
  return canvasTex(512,128,(g,w,h)=>{
    const x=10,y=14,ww=w-20,hh=h-28,r=26;
    g.shadowColor='rgba(120,255,180,0.9)';
    g.shadowBlur=14;
    g.fillStyle='rgba(20,8,40,0.9)';
    g.strokeStyle='#8affc0';
    g.lineWidth=6;
    g.beginPath();
    g.moveTo(x+r,y);
    g.arcTo(x+ww,y,x+ww,y+hh,r);
    g.arcTo(x+ww,y+hh,x,y+hh,r);
    g.arcTo(x,y+hh,x,y,r);
    g.arcTo(x,y,x+ww,y,r);
    g.closePath();
    g.fill();
    g.stroke();
    g.shadowBlur=0;
    let fs=60;
    g.font='800 '+fs+'px sans-serif';
    while(g.measureText(text).width>w-70&&fs>22){
      fs-=2;
      g.font='800 '+fs+'px sans-serif';
    }
    g.fillStyle='#ffffff';
    g.textAlign='center';
    g.textBaseline='middle';
    g.fillText(text,w/2,h/2+2);
  });
}

export function makeCheckpoint(root,cp,emoji,label){
  const add=(m)=>{root.add(m);return m};
  const flat=(geo,matl,y)=>{
    const m=new THREE.Mesh(geo,matl);
    m.rotation.x=-Math.PI/2;
    m.position.set(cp.x,y,cp.z);
    return add(m);
  };
  const glow=flat(new THREE.PlaneGeometry(2.2,2.2),new THREE.MeshBasicMaterial({map:glowTex(),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),0.03);
  const ring=flat(new THREE.RingGeometry(0.58,0.66,64),new THREE.MeshBasicMaterial({color:0x6dffb0,side:THREE.DoubleSide,transparent:true,opacity:0.95}),0.04);
  const dash=flat(new THREE.PlaneGeometry(1.34,1.34),new THREE.MeshBasicMaterial({map:dashTex(),transparent:true,depthWrite:false,side:THREE.DoubleSide}),0.045);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,1.7,32,1,true),new THREE.MeshBasicMaterial({map:beamTex(),transparent:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
  beam.position.set(cp.x,0.85,cp.z);
  add(beam);
  const icon=new THREE.Sprite(new THREE.SpriteMaterial({map:iconTex(emoji),transparent:true}));
  icon.scale.setScalar(0.7);
  icon.position.set(cp.x,1.9,cp.z);
  add(icon);
  let tag=null;
  if(label){
    tag=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTex(label),transparent:true,depthTest:false}));
    tag.scale.set(2.1,0.525,1);
    tag.position.set(cp.x,2.7,cp.z);
    tag.renderOrder=20;
    add(tag);
  }
  return t=>{
    const k=0.5+0.5*Math.sin(t*3);
    glow.material.opacity=0.6+0.4*k;
    ring.material.opacity=0.75+0.25*k;
    ring.scale.setScalar(1+0.03*k);
    dash.rotation.z=-t*0.8;
    beam.material.opacity=0.75+0.25*k;
    icon.position.y=1.9+0.08*Math.sin(t*2.2);
    if(tag)tag.position.y=2.7+0.08*Math.sin(t*2.2);
  };
}
