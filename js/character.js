import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as skClone} from 'three/addons/utils/SkeletonUtils.js';

const REPO='AlekseyStawskiy/Game_YourLife';
export const HEADS={m:[],f:[]};
export const OUTFITS={m:[],f:[]};

async function ls(dir){
  const key='yl_ls_'+dir;
  try{
    const c=JSON.parse(sessionStorage.getItem(key)||'null');
    if(c&&Date.now()-c.t<120000)return c.v;
  }catch(e){}
  try{
    const r=await fetch('https://api.github.com/repos/'+REPO+'/contents/'+dir);
    if(!r.ok)return [];
    const j=await r.json();
    const v=j.filter(x=>x.type==='file'&&/\.(jpe?g|png|webp)$/i.test(x.name)).map(x=>dir+'/'+x.name).sort().slice(0,12);
    try{sessionStorage.setItem(key,JSON.stringify({t:Date.now(),v}))}catch(e){}
    return v;
  }catch(e){return []}
}

let listsP=null;
export function loadLists(){
  if(!listsP)listsP=(async()=>{
    const r=await Promise.all([ls('heads/male'),ls('heads/female')]);
    HEADS.m=r[0].map(f=>({f}));
    HEADS.f=r[1].map(f=>({f}));
  })();
  return listsP;
}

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

function cropSquare(img,w){
  const s=Math.min(img.width,img.height);
  const sx=(img.width-s)/2,sy=(img.height-s)*0.2;
  const cv=document.createElement('canvas');
  cv.width=cv.height=w;
  cv.getContext('2d').drawImage(img,sx,sy,s,s,0,0,w,w);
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

function hairColor(cv){
  const w=cv.width;
  const d=cv.getContext('2d').getImageData(Math.floor(w*0.25),Math.floor(w*0.05),Math.floor(w*0.5),Math.floor(w*0.16)).data;
  let r=0,g=0,b=0,n=0;
  for(let i=0;i<d.length;i+=4){
    const l=d[i]*0.3+d[i+1]*0.59+d[i+2]*0.11;
    if(l<215){r+=d[i];g+=d[i+1];b+=d[i+2];n++}
  }
  if(n<20)return 0x3a2a1e;
  return ((r/n|0)<<16)|((g/n|0)<<8)|(b/n|0);
}

const headCache={};
const FALLBACK={cv:null,face:null,hair:0x2b1c10,skin:0xe0ac84};

export async function getHead(g,i){
  const h=HEADS[g]&&HEADS[g][i];
  if(!h)return FALLBACK;
  const k=g+i+h.f;
  if(headCache[k])return headCache[k];
  headCache[k]=(async()=>{
    const img=await loadImg(h.f);
    if(!img)return FALLBACK;
    const cv=cropSquare(img,256);
    const face=document.createElement('canvas');
    face.width=face.height=256;
    face.getContext('2d').drawImage(cv,256*0.24,256*0.20,256*0.52,256*0.52,0,0,256,256);
    return {cv,face,hair:hairColor(cv),skin:avg(face,.25,.55,.5,.2)};
  })();
  return headCache[k];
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

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

const loader=new GLTFLoader();
const texLoader=new THREE.TextureLoader();
const bodyCache={};
const loadTex=url=>new Promise(res=>texLoader.load(url,t=>res(t),undefined,()=>res(null)));

async function loadBody(sex){
  if(bodyCache[sex])return bodyCache[sex];
  bodyCache[sex]=(async()=>{
    const nm=sex==='f'?'Female':'Male';
    const base='models/';
    const v=window.__v||'0';
    const txt=await (await fetch(base+'Superhero_'+nm+'_FullBody.gltf?v='+v)).text();
    const j=JSON.parse(txt);
    (j.materials||[]).forEach(m=>{
      delete m.normalTexture;delete m.occlusionTexture;delete m.emissiveTexture;
      if(m.pbrMetallicRoughness){
        delete m.pbrMetallicRoughness.baseColorTexture;
        delete m.pbrMetallicRoughness.metallicRoughnessTexture;
      }
    });
    delete j.textures;delete j.images;delete j.samplers;
    const gltf=await new Promise((res,rej)=>loader.parse(JSON.stringify(j),base,res,rej));
    const sk=sex==='f'?'T_Superhero_Female_Dark_BaseColor.png':'T_Superhero_Male_Dark.png';
    const t=await Promise.all([loadTex(base+sk),loadTex(base+'T_Eye_Brown.png')]);
    [t[0],t[1]].forEach(x=>{if(x){x.flipY=false;x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=4}});
    return {gltf,bt:t[0],et:t[1]};
  })();
  return bodyCache[sex];
}

function texSkin(img){
  const c=document.createElement('canvas');
  c.width=c.height=64;
  const g=c.getContext('2d');
  g.drawImage(img,0,0,64,64);
  const d=g.getImageData(0,0,64,64).data;
  let r=0,gg=0,b=0,n=0;
  for(let i=0;i<d.length;i+=4){
    const l=d[i]*0.3+d[i+1]*0.59+d[i+2]*0.11;
    if(l>80){r+=d[i];gg+=d[i+1];b+=d[i+2];n++}
  }
  return n?[r/n,gg/n,b/n]:[200,160,130];
}
const lin=x=>Math.pow(Math.max(x,1)/255,2.2);

function lowerArm(root,name,ang){
  const b=root.getObjectByName(name);
  if(!b||!b.parent)return;
  root.updateMatrixWorld(true);
  const wp=new THREE.Vector3();
  b.getWorldPosition(wp);
  const sign=wp.x>0?-1:1;
  const P=new THREE.Quaternion();
  b.parent.getWorldQuaternion(P);
  const R=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),sign*ang);
  const q=P.clone().invert().multiply(R).multiply(P).multiply(b.quaternion);
  b.quaternion.copy(q);
  root.updateMatrixWorld(true);
}

function hairCap(rx,ry,rz,color){
  const sg=new THREE.SphereGeometry(1,32,24);
  const pos=sg.attributes.position,idx=sg.index.array,keep=[];
  for(let i=0;i<idx.length;i+=3){
    let x=0,y=0,z=0;
    for(let k=0;k<3;k++){x+=pos.getX(idx[i+k]);y+=pos.getY(idx[i+k]);z+=pos.getZ(idx[i+k])}
    x/=3;y/=3;z/=3;
    if(y>0.58||(z<-0.12&&y>-0.55)||(Math.abs(x)>0.88&&y>-0.05&&z<0.4))keep.push(idx[i],idx[i+1],idx[i+2]);
  }
  sg.setIndex(keep);
  sg.scale(rx*1.04,ry*1.04,rz*1.05);
  return new THREE.Mesh(sg,col(color));
}

export async function buildCharacter(sex,hi,oi){
  const H=await getHead(sex,hi);
  const B=await loadBody(sex);
  const f=sex==='f';
  const g=new THREE.Group();
  const root=skClone(B.gltf.scene);
  let body=null,eyes=null;
  const sc=B.bt?texSkin(B.bt.image):null;
  const pr=(H.skin>>16)&255,pg2=(H.skin>>8)&255,pb=H.skin&255;
  root.traverse(o=>{
    if(!o.isMesh)return;
    o.frustumCulled=false;
    o.castShadow=true;
    const m=o.material.clone();
    m.vertexColors=false;
    m.normalMap=null;
    m.metalness=0;
    if(o.name==='Eyes'){
      eyes=o;
      if(B.et){m.map=B.et;m.color.set(0xffffff);m.emissive=new THREE.Color(0xffffff);m.emissiveMap=B.et;m.emissiveIntensity=0.3}
    }else if(o.name==='Eyebrows'){
      m.map=null;
      m.color=new THREE.Color(H.hair).multiplyScalar(0.7);
    }else{
      if(!body||/^Superhero/.test(o.name))body=o;
      m.roughness=0.8;
      if(B.bt){
        m.map=B.bt;
        const kr=clamp(lin(pr)/lin(sc[0]),0.5,2),kg=clamp(lin(pg2)/lin(sc[1]),0.5,2),kb=clamp(lin(pb)/lin(sc[2]),0.5,2);
        m.color=new THREE.Color().setRGB(kr,kg,kb);
        m.emissive=new THREE.Color(0xffffff);
        m.emissiveMap=B.bt;
        m.emissiveIntensity=0.3;
      }else{
        m.map=null;
        m.color=new THREE.Color(H.skin);
        m.emissive=new THREE.Color(H.skin);
        m.emissiveIntensity=0.45;
      }
    }
    m.needsUpdate=true;
    o.material=m;
  });
  if(!body)return g;

  lowerArm(root,'upperarm_l',1.2);
  lowerArm(root,'upperarm_r',1.2);

  body.geometry.computeBoundingBox();
  const bb=body.geometry.boundingBox;
  const H0=bb.max.y-bb.min.y;
  const u=H0/1.77;

  if(eyes){
    eyes.geometry.computeBoundingBox();
    const E=eyes.geometry.boundingBox;
    const rx=0.088*u,ry=0.125*u,rz=0.105*u;
    const eyeY=(E.min.y+E.max.y)/2;
    const cy=eyeY-0.012*u,cz=E.max.z+0.018*u-rz;
    const hc=hairCap(rx,ry,rz,H.hair);
    hc.position.set(0,cy,cz);
    root.add(hc);
    if(f){
      const lg=new THREE.SphereGeometry(1,24,18);
      lg.scale(rx*1.12,ry*1.9,rz*0.85);
      const lm=new THREE.Mesh(lg,col(H.hair));
      lm.position.set(0,cy-ry*0.95,cz-rz*0.45);
      root.add(lm);
    }
    if(H.face){
      const pg=new THREE.SphereGeometry(1,36,24,Math.PI/2-1.05,2.1,0.3,2.3);
      const fc=oval(H.face);
      const hw=0.85*rx,hh=hw;
      root.add(layer(pg,[0,cy,cz],[-hw,hw,eyeY-hh,eyeY+hh],fc,[rx*1.02,ry*1.02,rz*1.06]));
    }
  }

  const TARGET=2.1;
  const s=TARGET/H0;
  root.scale.setScalar(s);
  root.position.y=-bb.min.y*s;
  g.add(root);
  g.rotation.y=Math.PI/4;
  return g;
}

export function avatarURL(H){
  if(!H.cv)return '';
  const c=document.createElement('canvas');
  c.width=c.height=96;
  c.getContext('2d').drawImage(H.cv,0,0,96,96);
  return c.toDataURL('image/jpeg',0.85);
}
