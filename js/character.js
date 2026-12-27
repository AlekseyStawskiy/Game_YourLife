import * as THREE from 'three';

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
    const r=await Promise.all([ls('gender/male'),ls('gender/female')]);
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

function cutout(img){
  const k=Math.min(1,640/img.height);
  const w=Math.max(1,Math.round(img.width*k)),h=Math.max(1,Math.round(img.height*k));
  const cv=document.createElement('canvas');
  cv.width=w;cv.height=h;
  const g=cv.getContext('2d',{willReadFrequently:true});
  g.drawImage(img,0,0,w,h);
  const im=g.getImageData(0,0,w,h),d=im.data;
  const pts=[[0,0],[w-1,0],[0,h-1],[w-1,h-1]];
  let br=0,bg=0,bb=0;
  pts.forEach(p=>{const i=(p[1]*w+p[0])*4;br+=d[i];bg+=d[i+1];bb+=d[i+2]});
  br/=4;bg/=4;bb/=4;
  const isBg=p=>{const i=p*4;return Math.abs(d[i]-br)+Math.abs(d[i+1]-bg)+Math.abs(d[i+2]-bb)<60};
  const m=new Uint8Array(w*h),st=new Int32Array(w*h);
  let sp=0;
  const push=p=>{if(!m[p]&&isBg(p)){m[p]=1;st[sp++]=p}};
  for(let x=0;x<w;x++){push(x);push((h-1)*w+x)}
  for(let y=0;y<h;y++){push(y*w);push(y*w+w-1)}
  while(sp){
    const p=st[--sp],x=p%w,y=(p/w)|0;
    if(x>0)push(p-1);
    if(x<w-1)push(p+1);
    if(y>0)push(p-w);
    if(y<h-1)push(p+w);
  }
  let x0=w,x1=0,y0=h,y1=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const p=y*w+x,i=p*4;
    if(m[p]){d[i+3]=0;continue}
    const edge=(x>0&&m[p-1])||(x<w-1&&m[p+1])||(y>0&&m[p-w])||(y<h-1&&m[p+w]);
    if(edge)d[i+3]=110;
    if(x<x0)x0=x;
    if(x>x1)x1=x;
    if(y<y0)y0=y;
    if(y>y1)y1=y;
  }
  if(x1<=x0||y1<=y0){x0=0;y0=0;x1=w-1;y1=h-1}
  g.putImageData(im,0,0);
  const cw=x1-x0+1,ch=y1-y0+1;
  const out=document.createElement('canvas');
  out.width=cw;out.height=ch;
  out.getContext('2d').drawImage(cv,x0,y0,cw,ch,0,0,cw,ch);
  return out;
}

function card(cut){
  const S=256,c=document.createElement('canvas');
  c.width=c.height=S;
  const s=Math.min(S/cut.width,S/cut.height);
  const w=cut.width*s,h=cut.height*s;
  c.getContext('2d').drawImage(cut,(S-w)/2,S-h,w,h);
  return c;
}

const headCache={};
const FALLBACK={cv:null,cut:null,ar:0.5};

export async function getHead(g,i){
  const h=HEADS[g]&&HEADS[g][i];
  if(!h)return FALLBACK;
  const k=g+i+h.f;
  if(headCache[k])return headCache[k];
  headCache[k]=(async()=>{
    const img=await loadImg(h.f);
    if(!img)return FALLBACK;
    const cut=cutout(img);
    return {cv:card(cut),cut,ar:cut.width/cut.height};
  })();
  return headCache[k];
}

export async function buildCharacter(sex,hi,oi){
  const H=await getHead(sex,hi);
  const g=new THREE.Group();
  if(!H.cut)return g;
  const t=new THREE.CanvasTexture(H.cut);
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,alphaTest:0.04,color:0xe6e6f0}));
  const hh=2.1;
  sp.center.set(0.5,0);
  sp.scale.set(hh*H.ar,hh,1);
  g.add(sp);
  const sh=new THREE.Mesh(new THREE.CircleGeometry(0.5,28),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.35,depthWrite:false}));
  sh.rotation.x=-Math.PI/2;
  sh.scale.set(Math.max(0.6,hh*H.ar*0.9),0.45,1);
  sh.position.y=0.01;
  g.add(sh);
  return g;
}

export function avatarURL(H){
  if(!H.cut)return '';
  const c=document.createElement('canvas');
  c.width=c.height=96;
  const g=c.getContext('2d');
  g.fillStyle='#1c2040';
  g.fillRect(0,0,96,96);
  const sw=H.cut.width,sh=Math.min(H.cut.height,H.cut.width);
  g.drawImage(H.cut,0,0,sw,sh,0,0,96,96*sh/sw);
  return c.toDataURL('image/jpeg',0.85);
}
