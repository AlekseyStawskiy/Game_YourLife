import * as THREE from 'three';

const V=window.__v||'0';
const {msk,weather}=await import('./gametime.js?v='+V);

const hex=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
const KEYS=[
  [0,'#070b22','#121c42'],
  [360,'#151a4a','#4a4478'],
  [420,'#4a6ec0','#f2a46a'],
  [540,'#4b8be0','#a9d4ff'],
  [1020,'#4b8be0','#a9d4ff'],
  [1110,'#3e5fb0','#f08a5a'],
  [1170,'#18204f','#5a3f78'],
  [1260,'#070b22','#121c42'],
  [1440,'#070b22','#121c42']
].map(k=>[k[0],hex(k[1]),hex(k[2])]);

const mixc=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);

function skyAt(min){
  for(let i=0;i<KEYS.length-1;i++){
    const a=KEYS[i],b=KEYS[i+1];
    if(min>=a[0]&&min<=b[0]){
      const f=(min-a[0])/(b[0]-a[0]||1);
      return {top:mixc(a[1],b[1],f),bot:mixc(a[2],b[2],f)};
    }
  }
  return {top:KEYS[0][1],bot:KEYS[0][2]};
}

const lum=c=>(0.3*c[0]+0.6*c[1]+0.1*c[2])/255;
const rgb=(c,a)=>'rgba('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+','+(a===undefined?1:a)+')';

const W=192,H=240;
const stars=[];
const clouds=[];
for(let i=0;i<42;i++)stars.push([(i*67%W),(i*41%150),0.6+(i%3)*0.5,i]);
for(let i=0;i<9;i++)clouds.push({x:(i*53)%(W+160),y:20+((i*37)%110),s:0.7+(i%4)*0.25,v:3+(i%3)*2});

function cloud(g,x,y,s,col){
  g.fillStyle=col;
  g.beginPath();
  g.arc(x,y,12*s,0,7);
  g.arc(x+14*s,y-6*s,15*s,0,7);
  g.arc(x+30*s,y,12*s,0,7);
  g.arc(x+15*s,y+4*s,13*s,0,7);
  g.fill();
}

function daylightOf(min){
  const s=skyAt(min);
  return Math.max(0,Math.min(1,(lum(s.top)-0.06)/0.35));
}

function draw(g,t,min,wx){
  const s=skyAt(min);
  const d=daylightOf(min);
  const gr=wx==='clear'?0:(wx==='cloudy'?0.4:0.55);
  const fix=c=>{
    const L=lum(c)*255*0.9;
    return mixc(c,[L,L,L*1.05],gr);
  };
  const top=fix(s.top),bot=fix(s.bot);
  const lg=g.createLinearGradient(0,0,0,H);
  lg.addColorStop(0,rgb(top));
  lg.addColorStop(1,rgb(bot));
  g.fillStyle=lg;
  g.fillRect(0,0,W,H);

  const sa=Math.max(0,1-d*1.7)*(wx==='clear'?1:(wx==='cloudy'?0.25:0));
  if(sa>0.02){
    stars.forEach(st=>{
      const tw=0.6+0.4*Math.sin(t*2+st[3]);
      g.fillStyle='rgba(255,255,255,'+(sa*tw)+')';
      g.fillRect(st[0],st[1],st[2],st[2]);
    });
  }

  const oa=wx==='clear'?1:(wx==='cloudy'?0.45:0);
  if(oa>0){
    const ps=(min-360)/780;
    if(ps>=0&&ps<=1){
      const x=ps*W,y=H*0.8-Math.sin(ps*Math.PI)*H*0.62;
      const rg=g.createRadialGradient(x,y,2,x,y,62);
      rg.addColorStop(0,'rgba(255,230,150,'+(0.7*oa)+')');
      rg.addColorStop(1,'rgba(255,230,150,0)');
      g.fillStyle=rg;
      g.fillRect(x-64,y-64,128,128);
      g.fillStyle='rgba(255,243,176,'+oa+')';
      g.beginPath();g.arc(x,y,17,0,7);g.fill();
    }
    const pm=((min-1140+1440)%1440)/720;
    if(pm>=0&&pm<=1){
      const x=pm*W,y=H*0.75-Math.sin(pm*Math.PI)*H*0.55;
      const rg=g.createRadialGradient(x,y,2,x,y,46);
      rg.addColorStop(0,'rgba(190,210,255,'+(0.5*oa)+')');
      rg.addColorStop(1,'rgba(190,210,255,0)');
      g.fillStyle=rg;
      g.fillRect(x-48,y-48,96,96);
      g.fillStyle='rgba(238,242,255,'+oa+')';
      g.beginPath();g.arc(x,y,13,0,7);g.fill();
    }
  }

  const n=wx==='clear'?3:9;
  const k=0.25+0.75*d;
  const dim=wx==='clear'?1:(wx==='cloudy'?0.88:0.62);
  const base=[205*k*dim,212*k*dim,228*k*dim];
  const ca=wx==='clear'?0.55:0.88;
  for(let i=0;i<n;i++){
    const c=clouds[i];
    const x=((c.x+t*c.v)%(W+160))-80;
    cloud(g,x,c.y,c.s,rgb(base,ca));
  }

  if(wx==='rain'){
    g.strokeStyle='rgba(190,210,255,0.6)';
    g.lineWidth=1.2;
    g.beginPath();
    for(let i=0;i<60;i++){
      const x=(i*53)%W,y=((i*97)%H+t*330)%H;
      g.moveTo(x,y);g.lineTo(x-3,y+14);
    }
    g.stroke();
  }else if(wx==='snow'){
    g.fillStyle='rgba(255,255,255,0.9)';
    for(let i=0;i<55;i++){
      const x=(i*47)%W+Math.sin(t*1.2+i)*8;
      const y=((i*89)%H+t*(26+(i%3)*12))%H;
      g.beginPath();g.arc(x,y,1.4+(i%3)*0.7,0,7);g.fill();
    }
  }
}

export function attachSky(h){
  const cv=document.createElement('canvas');
  cv.width=W;cv.height=H;
  const g=cv.getContext('2d');
  const tex=new THREE.CanvasTexture(cv);
  tex.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.9),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
  m.rotation.y=Math.PI/2;
  m.position.set(-3.9,2.1,-0.2);
  h.gL.add(m);

  let amb=null,dir=null,wl=null;
  h.root.children.forEach(o=>{
    if(o.isAmbientLight)amb=o;
    else if(o.isDirectionalLight)dir=o;
    else if(o.isPointLight&&Math.abs(o.position.x+3.2)<0.01)wl=o;
  });
  const aN=new THREE.Color(0x4a5a9a),aD=new THREE.Color(0x9aa8d8);
  const sN=new THREE.Color(0xaab8ff),sD=new THREE.Color(0xfff0dc);
  const wN=new THREE.Color(0x4f68c8),wD=new THREE.Color(0xbfdcff);

  let last=0;
  return function update(){
    const now=performance.now();
    if(now-last<70)return;
    last=now;
    const t=msk(),wx=weather();
    draw(g,now/1000,t.min,wx);
    tex.needsUpdate=true;
    const d=daylightOf(t.min);
    const k=wx==='clear'?1:(wx==='cloudy'?0.6:0.45);
    const e=d*k;
    if(amb){amb.intensity=0.8+0.35*e;amb.color.copy(aN).lerp(aD,e)}
    if(dir){dir.intensity=0.8+0.6*e;dir.color.copy(sN).lerp(sD,e)}
    if(wl){wl.intensity=24*(0.5+0.9*e);wl.color.copy(wN).lerp(wD,e)}
  };
}
