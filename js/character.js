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
    i.src=encodeURI(f);
  });
  return imgCache[f];
}

function cutout(img){
  const k=Math.min(1,900/img.height);
  const w=Math.max(1,Math.round(img.width*k)),h=Math.max(1,Math.round(img.height*k));
  const N=w*h;
  const cv=document.createElement('canvas');
  cv.width=w;cv.height=h;
  const g=cv.getContext('2d',{willReadFrequently:true});
  g.drawImage(img,0,0,w,h);
  const im=g.getImageData(0,0,w,h),d=im.data;
  const ca=[0,w-1,(h-1)*w,(h-1)*w+w-1].map(p=>d[p*4+3]);
  if(Math.max.apply(null,ca)<20){
    let a0=w,a1=0,b0=h,b1=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(d[(y*w+x)*4+3]>12){
        if(x<a0)a0=x;
        if(x>a1)a1=x;
        if(y<b0)b0=y;
        if(y>b1)b1=y;
      }
    }
    if(a1<=a0||b1<=b0){a0=0;b0=0;a1=w-1;b1=h-1}
    const o=document.createElement('canvas');
    o.width=a1-a0+1;o.height=b1-b0+1;
    o.getContext('2d').drawImage(cv,a0,b0,o.width,o.height,0,0,o.width,o.height);
    return o;
  }
  const pts=[[0,0],[w-1,0],[0,h-1],[w-1,h-1]];
  let br=0,bg=0,bb=0;
  pts.forEach(p=>{const i=(p[1]*w+p[0])*4;br+=d[i];bg+=d[i+1];bb+=d[i+2]});
  br/=4;bg/=4;bb/=4;
  const near=(p,t)=>{const i=p*4;return Math.abs(d[i]-br)+Math.abs(d[i+1]-bg)+Math.abs(d[i+2]-bb)<t};
  const m=new Uint8Array(N),st=new Int32Array(N);
  let sp=0;
  const push=p=>{if(!m[p]&&near(p,46)){m[p]=1;st[sp++]=p}};
  for(let x=0;x<w;x++){push(x);push((h-1)*w+x)}
  for(let y=0;y<h;y++){push(y*w);push(y*w+w-1)}
  while(sp){
    const p=st[--sp],x=p%w,y=(p/w)|0;
    if(x>0)push(p-1);
    if(x<w-1)push(p+1);
    if(y>0)push(p-w);
    if(y<h-1)push(p+w);
  }
  const lite=(p,mn,sd)=>{const i=p*4,a=d[i],b=d[i+1],c=d[i+2];return Math.min(a,b,c)>mn&&Math.max(a,b,c)-Math.min(a,b,c)<sd};
  const sdiff=(p,q)=>{const i=p*4,j=q*4;return Math.abs(d[i]-d[j])+Math.abs(d[i+1]-d[j+1])+Math.abs(d[i+2]-d[j+2])};
  const hasM=p=>{const x=p%w,y=(p/w)|0;return (x>0&&m[p-1])||(x<w-1&&m[p+1])||(y>0&&m[p-w])||(y<h-1&&m[p+w])};
  let fr=[];
  for(let p=0;p<N;p++)if(!m[p]&&hasM(p))fr.push(p);
  for(let dep=0;dep<45&&fr.length;dep++){
    const add=[];
    for(let a=0;a<fr.length;a++){
      const p=fr[a];
      if(m[p])continue;
      const x=p%w,y=(p/w)|0;
      const low=y>h*0.86;
      if(dep>=6&&y<h*0.5)continue;
      if(low&&dep>=30)continue;
      if(!low&&!lite(p,170,50))continue;
      if(low&&!lite(p,150,45))continue;
      const lim=low?30:12;
      let ok=false;
      if(x>0&&m[p-1]&&sdiff(p,p-1)<=lim)ok=true;
      else if(x<w-1&&m[p+1]&&sdiff(p,p+1)<=lim)ok=true;
      else if(y>0&&m[p-w]&&sdiff(p,p-w)<=lim)ok=true;
      else if(y<h-1&&m[p+w]&&sdiff(p,p+w)<=lim)ok=true;
      if(ok)add.push(p);
    }
    const nf=[];
    for(let a=0;a<add.length;a++){m[add[a]]=1}
    for(let a=0;a<add.length;a++){
      const p=add[a],x=p%w,y=(p/w)|0;
      if(x>0&&!m[p-1])nf.push(p-1);
      if(x<w-1&&!m[p+1])nf.push(p+1);
      if(y>0&&!m[p-w])nf.push(p-w);
      if(y<h-1&&!m[p+w])nf.push(p+w);
    }
    fr=nf;
  }
  const peel=(mn,sd,ymin)=>{
    const rm=[];
    for(let y=ymin;y<h;y++)for(let x=0;x<w;x++){
      const p=y*w+x;
      if(m[p]||!lite(p,mn,sd))continue;
      if((x>0&&m[p-1])||(x<w-1&&m[p+1])||(y>0&&m[p-w])||(y<h-1&&m[p+w]))rm.push(p);
    }
    rm.forEach(p=>{m[p]=1});
  };
  for(let it=0;it<3;it++)peel(185,45,0);
  for(let it=0;it<4;it++)peel(150,40,Math.floor(h*0.88));
  const seen=new Uint8Array(N);
  for(let s=0;s<N;s++){
    if(m[s]||seen[s]||!lite(s,170,50))continue;
    const comp=[];
    let sp2=0,touch=false,sr=0,sg=0,sb=0;
    seen[s]=1;st[sp2++]=s;
    while(sp2){
      const p=st[--sp2],x=p%w,y=(p/w)|0;
      comp.push(p);
      const i=p*4;
      sr+=d[i];sg+=d[i+1];sb+=d[i+2];
      if(hasM(p))touch=true;
      if(x>0&&!m[p-1]&&!seen[p-1]&&lite(p-1,170,50)){seen[p-1]=1;st[sp2++]=p-1}
      if(x<w-1&&!m[p+1]&&!seen[p+1]&&lite(p+1,170,50)){seen[p+1]=1;st[sp2++]=p+1}
      if(y>0&&!m[p-w]&&!seen[p-w]&&lite(p-w,170,50)){seen[p-w]=1;st[sp2++]=p-w}
      if(y<h-1&&!m[p+w]&&!seen[p+w]&&lite(p+w,170,50)){seen[p+w]=1;st[sp2++]=p+w}
    }
    const n=comp.length;
    if(touch||n<80||n>N*0.06)continue;
    const dr=Math.abs(sr/n-br)+Math.abs(sg/n-bg)+Math.abs(sb/n-bb);
    if(dr<90)comp.forEach(p=>{m[p]=1});
  }
  const lab=new Int32Array(N),sizes=[0];
  let cnt=0;
  for(let s=0;s<N;s++){
    if(m[s]||lab[s])continue;
    cnt++;
    let n=0,sp3=0;
    lab[s]=cnt;st[sp3++]=s;
    while(sp3){
      const p=st[--sp3],x=p%w,y=(p/w)|0;
      n++;
      if(x>0&&!m[p-1]&&!lab[p-1]){lab[p-1]=cnt;st[sp3++]=p-1}
      if(x<w-1&&!m[p+1]&&!lab[p+1]){lab[p+1]=cnt;st[sp3++]=p+1}
      if(y>0&&!m[p-w]&&!lab[p-w]){lab[p-w]=cnt;st[sp3++]=p-w}
      if(y<h-1&&!m[p+w]&&!lab[p+w]){lab[p+w]=cnt;st[sp3++]=p+w}
    }
    sizes.push(n);
  }
  const mx=Math.max.apply(null,sizes);
  for(let p=0;p<N;p++)if(!m[p]&&sizes[lab[p]]<mx*0.04)m[p]=1;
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
