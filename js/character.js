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
function pic(t){
  return new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.55,roughness:1});
}
function boxMesh(w,h,d,mats,x,y,z){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats);
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;
  return m;
}

export async function buildCharacter(sex,hi,oi){
  const H=await getHead(sex,hi),O=await getOutfit(sex,oi);
  const f=sex==='f';
  const TW=f?0.66:0.74,LW=f?0.33:0.36,LX=f?0.165:0.18,HW=f?0.46:0.5,HH=f?0.56:0.6;
  const g=new THREE.Group();
  const white=col(0xf2f2f2);

  g.add(boxMesh(0.34,0.12,0.46,white,-0.18,0.06,0.05));
  g.add(boxMesh(0.34,0.12,0.46,white,0.18,0.06,0.05));

  const bc=col(O.botC);
  for(const s of [-1,1]){
    let front=bc;
    if(O.bot){
      const t=tex(O.bot);
      t.repeat.set(0.5,1);
      t.offset.set(s<0?0:0.5,0);
      front=pic(t);
    }
    g.add(boxMesh(LW,0.9,0.34,[bc,bc,bc,bc,front,bc],s*LX,0.57,0));
  }

  const tc=col(O.topC);
  const tfront=O.top?pic(tex(O.top)):tc;
  g.add(boxMesh(TW,0.8,0.4,[tc,tc,tc,tc,tfront,tc],0,1.42,0));

  const skin=col(H.skin);
  g.add(boxMesh(0.14,0.1,0.14,skin,0,1.86,0));
  g.add(boxMesh(0.12,0.14,0.12,skin,-(TW/2+0.06),1.08,0.02));
  g.add(boxMesh(0.12,0.14,0.12,skin,TW/2+0.06,1.08,0.02));

  const hc=col(H.hair);
  const hfront=H.cv?pic(tex(H.cv)):skin;
  g.add(boxMesh(HW,HH,0.46,[hc,hc,hc,skin,hfront,hc],0,1.9+HH/2,0));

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
