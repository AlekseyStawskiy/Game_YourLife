import * as THREE from 'three';

export const HEADS={
  m:[
    {f:'heads/b0036290588d8c3a97e21d1bd6760f69.jpg',c:[.07,0,.86,.82]},
    {f:'heads/3e576bcd6dd6b09161f1c63037939515.jpg',c:[.15,.02,.72,.60]},
    {f:'heads/1a2514e3d6b4d57ce3c6e50aff02d9c6.jpg',c:[.14,.02,.70,.66]},
    {f:'heads/2598d2791f77eb8b04c02ab3e2549c17.jpg',c:[.17,.01,.66,.64]},
    {f:'heads/d74625a6d6f035fb26f3131e5a638b2d.jpg',c:[.12,.02,.76,.71]},
    {f:'heads/0f52277e7e5f7f0a592de75fc5d74119.jpg',c:[.06,.07,.88,.60]}
  ],
  f:[
    {f:'heads/5fd633b9dc5412cd340d4c1eea2a08a1.jpg',c:[.17,.01,.66,.69]},
    {f:'heads/a9e1e412381407e89d046f726ec32388.jpg',c:[.18,.05,.68,.55]},
    {f:'heads/c56a4a06e3d6fd3839b39fc54b80b6c8.jpg',c:[.2,.02,.6,.52]},
    {f:'heads/adcc2aaeef7ac88059cbfb5b8eaa0792.jpg',c:[.17,.02,.66,.72]},
    {f:'heads/b502d4f4b5711a82e99e382155e93aee.jpg',c:[.17,.01,.66,.70]},
    {f:'heads/bfd0d25ecd850f1477df086b1d4167b8.jpg',c:[.17,0,.66,.74]}
  ]
};

const MEN=[
  {f:'outfits/c0700dc72c05ce8724a303d418dafeac.jpg',top:[.36,.17,.32,.27],bot:[.31,.47,.38,.45]},
  {f:'outfits/5bf6ed0794608d086e8e27bee4a103c3.jpg',top:[.33,.21,.38,.24],bot:[.335,.48,.355,.36]},
  {f:'outfits/a1af2c6d3b24990a28121ebb09898f50.jpg',top:[.32,.06,.36,.35],bot:[.335,.43,.33,.49]},
  {f:'outfits/13936a1a6f75e01ecc85c368d627413f.jpg',top:[.375,.10,.315,.28],bot:[.31,.39,.39,.49]},
  {f:'outfits/b3d0ad673f1f395eaf558249b891675a.jpg',top:[.38,.13,.31,.27],bot:[.35,.41,.35,.46]},
  {f:'outfits/b4db3faa8c1fc801e1ec09e88bc89734.jpg',top:[.32,.09,.38,.29],bot:[.32,.38,.37,.46]}
];
const WOMEN=[
  {f:'outfits/594e90c45aa5e3f7f07b143545536253.jpg',top:[.10,.22,.37,.22],bot:[.09,.45,.35,.27]},
  {f:'outfits/b95290e0b2ad255ff517486bee600b5b.jpg',top:[.19,.22,.28,.19],bot:[.16,.40,.30,.46]},
  {f:'outfits/2eae51109359ec0654ffe065363c03bc.jpg',top:[.13,.14,.32,.23],bot:[.17,.39,.28,.48]},
  {f:'outfits/2e9890a0a48fc2afd726e19eedf86561.jpg',top:[.07,.10,.43,.27],bot:[.14,.43,.40,.43]},
  {f:'outfits/bf2037e93797c1cde1c497c410d45601.jpg',top:[.15,.37,.31,.20],bot:[.15,.57,.34,.38]},
  {f:'outfits/dfa648828b6f2e812b0e9bc2f830d7d5.jpg',top:[.10,.17,.38,.24],bot:[.12,.43,.34,.30]}
];
export const OUTFITS={m:MEN,f:WOMEN};

const imgCache={};
export function loadImg(f){
  if(!imgCache[f])imgCache[f]=new Promise(res=>{
    const i=new Image();
    i.onload=()=>res(i);
    i.onerror=()=>res(null);
    i.src=f;
  });
  return imgCache[f];
}

function crop(img,c,w){
  const sx=c[0]*img.width,sy=c[1]*img.height,sw=c[2]*img.width,sh=c[3]*img.height;
  const cv=document.createElement('canvas');
  cv.width=w;cv.height=Math.max(1,Math.round(w*sh/sw));
  cv.getContext('2d').drawImage(img,sx,sy,sw,sh,0,0,cv.width,cv.height);
  return cv;
}

function avg(cv,x,y,w,h){
  const s=document.createElement('canvas');
  s.width=s.height=12;
  const g=s.getContext('2d');
  g.drawImage(cv,x*cv.width,y*cv.height,Math.max(1,w*cv.width),Math.max(1,h*cv.height),0,0,12,12);
  const d=g.getImageData(0,0,12,12).data;
  let r=0,gg=0,b=0,n=0;
  for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2];n++}
  return ((r/n|0)<<16)|((gg/n|0)<<8)|(b/n|0);
}

const headCache={},outfitCache={};

export async function getHead(g,i){
  const k=g+i;
  if(headCache[k])return headCache[k];
  headCache[k]=(async()=>{
    const h=HEADS[g][i];
    const img=await loadImg(h.f);
    if(!img)return {cv:null,hair:0x2b1c10,skin:0xf1c9a5};
    const cv=crop(img,h.c,256);
    return {cv,hair:avg(cv,.3,.06,.4,.08),skin:avg(cv,.38,.5,.24,.12)};
  })();
  return headCache[k];
}

export async function getOutfit(g,i){
  const k=g+i;
  if(outfitCache[k])return outfitCache[k];
  outfitCache[k]=(async()=>{
    const o=OUTFITS[g][i];
    const img=await loadImg(o.f);
    if(!img)return {top:null,bot:null,topC:0x3e8bff,botC:0x23294d};
    const top=crop(img,o.top,256),bot=crop(img,o.bot,256);
    return {top,bot,topC:avg(top,.2,.2,.6,.6),botC:avg(bot,.2,.2,.6,.6)};
  })();
  return outfitCache[k];
}

export async function outfitCard(sex,i){
  const o=await getOutfit(sex,i);
  const cv=document.createElement('canvas');
  if(!o.top){cv.width=100;cv.height=150;return cv}
  const w=140,th=Math.round(w*o.top.height/o.top.width),bh=Math.round(w*o.bot.height/o.bot.width);
  cv.width=w;cv.height=th+bh;
  const g=cv.getContext('2d');
  g.drawImage(o.top,0,0,w,th);
  g.drawImage(o.bot,0,th,w,bh);
  return cv;
}

function tex(cv){
  const t=new THREE.CanvasTexture(cv);
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;
  return t;
}
const col=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85,emissive:c,emissiveIntensity:0.45});

function feather(cv,fx,fy){
  const o=document.createElement('canvas');
  o.width=cv.width;o.height=cv.height;
  const g=o.getContext('2d');
  g.drawImage(cv,0,0);
  g.globalCompositeOperation='destination-in';
  let q=g.createLinearGradient(0,0,o.width,0);
  q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(fx,'#000');q.addColorStop(1-fx,'#000');q.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=q;g.fillRect(0,0,o.width,o.height);
  q=g.createLinearGradient(0,0,0,o.height);
  q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(fy,'#000');q.addColorStop(1-fy,'#000');q.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=q;g.fillRect(0,0,o.width,o.height);
  return o;
}

function oval(cv){
  const o=document.createElement('canvas');
  o.width=cv.width;o.height=cv.height;
  const g=o.getContext('2d');
  g.drawImage(cv,0,0);
  g.globalCompositeOperation='destination-in';
  g.translate(o.width/2,o.height/2);
  g.scale(o.width/2,o.height/2);
  const q=g.createRadialGradient(0,0,0,0,0,1);
  q.addColorStop(0,'#000');q.addColorStop(0.74,'#000');q.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=q;g.fillRect(-1,-1,2,2);
  return o;
}

function proj(geo,ox,oy,b){
  const p=geo.attributes.position,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){
    uv[i*2]=(p.getX(i)+ox-b[0])/(b[1]-b[0]);
    uv[i*2+1]=(p.getY(i)+oy-b[2])/(b[3]-b[2]);
  }
  geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  return geo;
}

function layer(geo,pos,b,cv,k){
  const gg=geo.clone();
  gg.scale(k[0],k[1],k[2]);
  proj(gg,pos[0],pos[1],b);
  const t=tex(cv);
  const m=new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.55,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const mesh=new THREE.Mesh(gg,m);
  mesh.position.set(pos[0],pos[1],pos[2]);
  return mesh;
}

function solid(geo,mat,x,y,z){
  const m=new THREE.Mesh(geo,mat);
  m.position.set(x,y,z);
  m.castShadow=true;m.receiveShadow=true;
  return m;
}

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export async function buildCharacter(sex,hi,oi){
  const H=await getHead(sex,hi),O=await getOutfit(sex,oi);
  const f=sex==='f';
  const g=new THREE.Group();
  const skin=col(H.skin);
  const hairC=new THREE.Color(H.hair),skinC=new THREE.Color(H.skin);
  const topC=new THREE.Color(O.topC),botC=new THREE.Color(O.botC);

  const LX=f?0.14:0.15;
  const shoe=col(0xf2f2f2);
  for(const s of [-1,1]){
    const sg=new THREE.SphereGeometry(1,20,14);
    sg.scale(0.14,0.085,0.24);
    g.add(solid(sg,shoe,s*LX,0.085,0.06));
  }

  const legG=new THREE.CylinderGeometry(f?0.15:0.16,0.11,0.95,24,1,false);
  const legBase=col(O.botC);
  for(const s of [-1,1]){
    g.add(solid(legG,legBase,s*LX,0.55,0));
    if(O.bot)g.add(layer(legG,[s*LX,0.55,0],[-0.34,0.34,0.075,1.12],feather(O.bot,0.1,0.03),[1.03,1,1.05]));
  }

  const prof=f
   ?[[0.001,-0.47],[0.27,-0.46],[0.315,-0.36],[0.27,-0.18],[0.215,-0.02],[0.235,0.15],[0.27,0.3],[0.26,0.4],[0.16,0.46],[0.001,0.47]]
   :[[0.001,-0.47],[0.26,-0.46],[0.30,-0.38],[0.28,-0.2],[0.265,-0.05],[0.29,0.15],[0.33,0.32],[0.30,0.42],[0.17,0.47],[0.001,0.48]];
  const tg=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),32);
  tg.scale(1,1,0.62);
  const cols=[],tp=tg.attributes.position;
  for(let i=0;i<tp.count;i++){
    const k=clamp((tp.getY(i)+0.26)/0.1,0,1);
    const c=new THREE.Color().copy(botC).lerp(topC,k).multiplyScalar(1.45);
    cols.push(c.r,c.g,c.b);
  }
  tg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  g.add(solid(tg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.9}),0,1.4,0));
  if(O.bot)g.add(layer(tg,[0,1.4,0],[-0.34,0.34,0.075,1.12],feather(O.bot,0.1,0.03),[1.02,1,1.04]));
  if(O.top)g.add(layer(tg,[0,1.4,0],[-0.43,0.43,1.12,1.88],feather(O.top,0.1,0.04),[1.02,1,1.04]));

  const armG=new THREE.CapsuleGeometry(0.075,0.5,6,14);
  const armM=col(O.topC);
  const ax=f?0.36:0.4;
  for(const s of [-1,1]){
    const a=solid(armG,armM,s*ax,1.42,0);
    a.rotation.z=s*0.07;
    g.add(a);
    const hg=new THREE.SphereGeometry(0.07,14,12);
    g.add(solid(hg,skin,s*(ax+0.045),1.07,0.01));
  }

  g.add(solid(new THREE.CylinderGeometry(0.075,0.085,0.18,16),skin,0,1.9,0));

  const hg=new THREE.SphereGeometry(1,36,28);
  const hp=hg.attributes.position,hcols=[];
  for(let i=0;i<hp.count;i++){
    const t=clamp((hp.getY(i)-0.22)*3+(-hp.getZ(i))*1.6,0,1);
    const c=new THREE.Color().copy(skinC).lerp(hairC,t).multiplyScalar(1.45);
    hcols.push(c.r,c.g,c.b);
  }
  hg.setAttribute('color',new THREE.Float32BufferAttribute(hcols,3));
  hg.scale(0.25,0.31,0.27);
  g.add(solid(hg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.9}),0,2.15,0));

  if(f){
    const lg=new THREE.SphereGeometry(1,24,18);
    lg.scale(0.28,0.55,0.17);
    g.add(solid(lg,col(H.hair),0,1.98,-0.14));
  }

  if(H.cv){
    const pg=new THREE.SphereGeometry(1,30,24,Math.PI/2-0.8,1.6,0.3,2.3);
    const fc=oval(H.cv);
    const hh=0.38*fc.height/fc.width;
    g.add(layer(pg,[0,2.15,0],[-0.19,0.19,2.15-hh/2+0.02,2.15+hh/2+0.02],fc,[0.2545,0.3165,0.2775]));
  }

  g.scale.setScalar(0.85);
  g.rotation.y=Math.PI/4;
  return g;
}

export function avatarURL(H){
  if(!H.cv)return '';
  const c=document.createElement('canvas');
  c.width=c.height=96;
  const g=c.getContext('2d');
  const s=Math.min(H.cv.width,H.cv.height);
  g.drawImage(H.cv,(H.cv.width-s)/2,0,s,s,0,0,96,96);
  return c.toDataURL('image/jpeg',0.85);
}
