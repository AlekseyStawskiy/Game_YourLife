import * as THREE from 'three';

export const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.8,metalness:0.05},o));
export const em=(c,i)=>mat(c,{emissive:c,emissiveIntensity:i||1});

export function bx(par,w,h,d,m,x,y,z,cast=true){
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
  b.position.set(x,y,z);
  b.castShadow=cast;
  b.receiveShadow=true;
  par.add(b);
  return b;
}

export function cyl(par,rt,rb,h,m,x,y,z,seg=16){
  const c=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);
  c.position.set(x,y,z);
  c.castShadow=true;
  c.receiveShadow=true;
  par.add(c);
  return c;
}

export function canvasTex(w,h,draw,rep){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;
  if(rep){
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.repeat.set(rep[0],rep[1]);
  }
  return t;
}
