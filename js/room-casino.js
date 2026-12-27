import * as THREE from 'three';

const V=window.__v||'0';
const {mat,em,bx,cyl,canvasTex}=await import('./blocks.js?v='+V);
const {makeCheckpoint}=await import('./checkpoint.js?v='+V);
const {getUI}=await import('./i18n.js?v='+V);

const GOLD=mat(0xd9a93a,{roughness:0.35,metalness:0.7});
const DARK=mat(0x15112a,{roughness:0.9});
const WALL=mat(0x2b2150,{roughness:0.9});
const WALL2=mat(0x3a2766,{roughness:0.9});
const FELT=mat(0x1c8a4a,{roughness:0.95});
const LEAF=mat(0x2f9a45,{roughness:0.7});
const LEAF2=mat(0x23803a,{roughness:0.7});
const TRUNK=mat(0x7a5a3a,{roughness:0.9});
const CHAIR=mat(0x8a1a2a,{roughness:0.7});
const PINK=em(0xff3fd0,2);
const CYAN=em(0x34e0ff,2);
const BULB=em(0xfff0a0,2);
const WIN=em(0xffd77a,0.8);

function rp(g,x,y,w,h,r){
  g.beginPath();
  g.moveTo(x+r,y);
  g.arcTo(x+w,y,x+w,y+h,r);
  g.arcTo(x+w,y+h,x,y+h,r);
  g.arcTo(x,y+h,x,y,r);
  g.arcTo(x,y,x+w,y,r);
  g.closePath();
}

function signTex(text,W,Hh,fs){
  return canvasTex(W,Hh,(g)=>{
    const gr=g.createLinearGradient(0,0,0,Hh);
    gr.addColorStop(0,'#5a1678');
    gr.addColorStop(1,'#2a0a48');
    g.fillStyle=gr;
    rp(g,6,6,W-12,Hh-12,Hh*0.2);
    g.fill();
    g.lineWidth=7;
    g.strokeStyle='#ff3fd0';
    g.shadowColor='#ff3fd0';
    g.shadowBlur=20;
    rp(g,18,18,W-36,Hh-36,Hh*0.16);
    g.stroke();
    g.shadowColor='#ffd86b';
    g.shadowBlur=12;
    g.fillStyle='#fff3b8';
    const nx=Math.round(W/36),ny=Math.round(Hh/36);
    for(let i=0;i<nx;i++){
      const x=16+i*(W-32)/(nx-1);
      g.beginPath();g.arc(x,12,6,0,6.283);g.fill();
      g.beginPath();g.arc(x,Hh-12,6,0,6.283);g.fill();
    }
    for(let j=1;j<ny-1;j++){
      const y=12+j*(Hh-24)/(ny-1);
      g.beginPath();g.arc(12,y,6,0,6.283);g.fill();
      g.beginPath();g.arc(W-12,y,6,0,6.283);g.fill();
    }
    g.shadowColor='#ffb347';
    g.shadowBlur=26;
    const tg=g.createLinearGradient(0,Hh*0.25,0,Hh*0.78);
    tg.addColorStop(0,'#fffbe0');
    tg.addColorStop(0.5,'#ffd24a');
    tg.addColorStop(1,'#d08a18');
    g.fillStyle=tg;
    g.font='900 '+fs+'px Georgia, serif';
    g.textAlign='center';
    g.textBaseline='middle';
    g.fillText(text,W/2,Hh/2+fs*0.05);
  });
}

function tiles(c1,c2,ln,rep){
  return canvasTex(128,128,(g)=>{
    g.fillStyle=ln;
    g.fillRect(0,0,128,128);
    g.fillStyle=c1;
    g.fillRect(3,3,58,58);
    g.fillRect(67,67,58,58);
    g.fillStyle=c2;
    g.fillRect(67,3,58,58);
    g.fillRect(3,67,58,58);
  },rep);
}

function slotMachine(par,x,z,col,screens){
  const g=new THREE.Group();
  g.position.set(x,0,z);
  par.add(g);
  bx(g,0.62,1.6,0.72,mat(0x241446),0,0.8,0);
  bx(g,0.66,0.34,0.78,em(0xff3fd0,1.0),0,1.78,0);
  const sc=em(col,1.1);
  bx(g,0.05,0.5,0.52,sc,0.33,1.15,0,false);
  screens.push(sc);
  bx(g,0.12,0.12,0.5,GOLD,0.34,0.78,0,false);
  [-0.15,0,0.15].forEach(dz=>bx(g,0.06,0.07,0.07,em(0x34e0ff,1.5),0.34,0.62,dz,false));
  cyl(g,0.2,0.2,0.4,CHAIR,0.85,0.2,0,12);
}

function bjTable(par,x,z){
  const g=new THREE.Group();
  g.position.set(x,0,z);
  par.add(g);
  cyl(g,0.14,0.22,0.9,DARK,0,0.45,0,12);
  cyl(g,1.02,1.02,0.1,GOLD,0,0.92,0,32);
  cyl(g,0.95,0.95,0.12,FELT,0,0.96,0,32);
  bx(g,0.18,0.02,0.26,mat(0xffffff),-0.3,1.03,0.1,false);
  bx(g,0.18,0.02,0.26,mat(0xffffff),0.1,1.03,-0.2,false);
  [0xd23a3a,0x2a5bff,0xffffff].forEach((c,i)=>cyl(g,0.07,0.07,0.06+i*0.03,mat(c),0.4,1.04,0.1+i*0.16,10));
  [130,170,210,250].forEach(d=>{
    const a=d*Math.PI/180;
    cyl(g,0.22,0.22,0.5,CHAIR,Math.cos(a)*1.45,0.25,Math.sin(a)*1.45,12);
  });
}

function rouletteTable(par,x,z,pulses){
  const g=new THREE.Group();
  g.position.set(x,0,z);
  par.add(g);
  cyl(g,0.9,1.0,0.5,DARK,0,0.25,0,32);
  const glow=em(0x2a5bff,1.2);
  cyl(g,0.98,0.98,0.06,glow,0,0.53,0,32);
  pulses.push(glow);
  cyl(g,0.85,0.85,0.04,mat(0x14306a),0,0.58,0,32);
  cyl(g,0.5,0.5,0.1,mat(0x1a1a1a),0,0.64,0,24);
  for(let i=0;i<12;i++){
    const a=i/12*6.283;
    bx(g,0.14,0.05,0.14,mat(i%2?0xc01818:0x111111),Math.cos(a)*0.4,0.7,Math.sin(a)*0.4,false);
  }
  cyl(g,0.12,0.12,0.12,GOLD,0,0.74,0,12);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.02,0.05,8,48),em(0xb04bff,2));
  ring.rotation.x=Math.PI/2;
  ring.position.y=0.56;
  g.add(ring);
  pulses.push(ring.material);
  for(let i=0;i<5;i++){
    const a=i/5*6.283+0.3;
    cyl(g,0.22,0.22,0.5,CHAIR,Math.cos(a)*1.55,0.25,Math.sin(a)*1.55,12);
  }
}

function palm(par,x,z,s){
  cyl(par,0.1*s,0.17*s,2.6*s,TRUNK,x,1.3*s,z,8);
  for(let i=0;i<9;i++){
    const a=i/9*6.283;
    const g=new THREE.Group();
    g.position.set(x,2.6*s,z);
    g.rotation.y=a;
    const b=bx(g,0.3*s,0.04,1.5*s,i%2?LEAF:LEAF2,0,0,0.75*s,false);
    b.rotation.x=0.45;
    par.add(g);
  }
  for(let i=0;i<10;i++){
    const a=i*0.9;
    bx(par,0.08,0.08,0.08,em(0xffe28a,2),x+Math.cos(a)*0.17*s,0.3*s+i*0.24*s,z+Math.sin(a)*0.17*s,false);
  }
  cyl(par,0.35*s,0.4*s,0.35,mat(0x3a2a1a),x,0.17,z,12);
}

function fence(par,x0,x1,z0,z1){
  const st=0.6;
  for(let x=x0;x<=x1+0.01;x+=st){
    bx(par,0.08,0.7,0.08,GOLD,x,0.35,z0,false);
    bx(par,0.08,0.7,0.08,GOLD,x,0.35,z1,false);
  }
  for(let z=z0;z<=z1+0.01;z+=st){
    bx(par,0.08,0.7,0.08,GOLD,x0,0.35,z,false);
    bx(par,0.08,0.7,0.08,GOLD,x1,0.35,z,false);
  }
  const cx=(x0+x1)/2,cz=(z0+z1)/2;
  bx(par,x1-x0,0.06,0.06,GOLD,cx,0.64,z0,false);
  bx(par,x1-x0,0.06,0.06,GOLD,cx,0.64,z1,false);
  bx(par,0.06,0.06,z1-z0,GOLD,x0,0.64,cz,false);
  bx(par,0.06,0.06,z1-z0,GOLD,x1,0.64,cz,false);
  [[x0,z0],[x1,z0],[x0,z1],[x1,z1]].forEach(p=>bx(par,0.16,0.16,0.16,em(0xffe28a,2),p[0],0.82,p[1],false));
  bx(par,x1-x0-0.2,0.05,z1-z0-0.2,mat(0x123a2a),cx,0.03,cz,false);
  cyl(par,0.7,0.75,0.3,GOLD,cx,0.15,cz,24);
  cyl(par,0.55,0.55,0.32,em(0x34e0ff,0.6),cx,0.16,cz,24);
  cyl(par,0.1,0.1,0.9,GOLD,cx,0.6,cz,10);
  for(let i=0;i<6;i++){
    const a=i/6*6.283;
    bx(par,0.2,0.2,0.2,mat(i%2?0xff7a3a:0xff3f8a),cx+Math.cos(a)*0.95,0.15,cz+Math.sin(a)*0.95,false);
  }
}

export function buildCasino(){
  const root=new THREE.Group();
  const gB=new THREE.Group(),gL=new THREE.Group();
  root.add(gB);
  root.add(gL);
  const obst=[],screens=[],pulses=[],cpTicks=[];

  bx(root,16,0.3,16,mat(0xffffff,{map:tiles('#1a1534','#150f2c','#0c0818',[8,8]),roughness:0.85}),0,-0.15,0,false);
  bx(root,5.6,0.02,13.2,mat(0xffffff,{map:tiles('#7a2a30','#6a2229','#3a1015',[3,6]),roughness:0.85}),-5.2,0,0,false);
  bx(root,5.4,0.02,12.6,mat(0xffffff,{map:tiles('#5f2a6e','#4e215c','#2a1038',[3,6]),roughness:0.85}),5.3,0,0.1,false);

  bx(gB,16,6,0.3,WALL,0,3,-8.15);
  bx(gB,8,2.6,0.4,WALL2,0,7.3,-8.1);
  const signM=new THREE.Mesh(new THREE.PlaneGeometry(6,2.1),new THREE.MeshBasicMaterial({map:signTex('CASINO',1024,360,230),side:THREE.DoubleSide}));
  signM.position.set(0,7.35,-7.86);
  gB.add(signM);
  const star=bx(gB,0.5,0.5,0.1,em(0xff3fd0,1.6),0,8.95,-7.9,false);
  star.rotation.z=Math.PI/4;
  [-1.5,1.5].forEach(px=>bx(gB,0.35,3.0,0.45,GOLD,px,1.5,-7.9,false));
  const arc=new THREE.Mesh(new THREE.TorusGeometry(1.5,0.14,8,40,Math.PI),GOLD);
  arc.position.set(0,3.0,-7.9);
  gB.add(arc);
  const door=new THREE.Mesh(new THREE.CircleGeometry(1.4,32,0,Math.PI),new THREE.MeshBasicMaterial({color:0xffc060}));
  door.position.set(0,3.0,-7.97);
  gB.add(door);
  bx(gB,2.8,3.0,0.06,em(0xffb347,1.3),0,1.5,-7.97,false);
  [-0.7,0,0.7].forEach(dx=>bx(gB,0.07,3.0,0.1,DARK,dx,1.5,-7.92,false));
  for(let i=0;i<=14;i++){
    const a=i/14*Math.PI;
    bx(gB,0.12,0.12,0.12,BULB,Math.cos(a)*1.62,3.0+Math.sin(a)*1.62,-7.7,false);
  }
  [2.0,4.2].forEach(y=>[-7,-5.6,-4.2,4.2,5.6,7].forEach(x=>bx(gB,0.8,1.0,0.06,WIN,x,y,-7.98,false)));
  bx(gB,16,0.12,0.12,PINK,0,6.05,-7.95,false);
  bx(gB,16,0.1,0.1,CYAN,0,0.3,-7.95,false);
  [-4,4].forEach(x=>bx(gB,0.12,2.6,0.12,CYAN,x,7.3,-7.85,false));

  bx(gL,0.3,5.5,16,WALL,-8.15,2.75,0);
  const slotsM=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.5),new THREE.MeshBasicMaterial({map:signTex('SLOTS',512,180,125),side:THREE.DoubleSide}));
  slotsM.rotation.y=Math.PI/2;
  slotsM.position.set(-7.96,4.3,-2.5);
  gL.add(slotsM);
  bx(gL,0.12,0.12,16,CYAN,-7.95,5.5,0,false);
  bx(gL,0.1,0.1,16,PINK,-7.95,0.3,0,false);
  [3.6,5.2,6.8].forEach(z=>bx(gL,0.06,1.0,0.8,WIN,-7.98,3.4,z,false));

  const scol=[0x34e0ff,0xffd24a,0xff5a5a,0x7dff8a,0xb04bff];
  for(let i=0;i<7;i++)slotMachine(root,-7.4,-6.0+i*1.3,scol[i%5],screens);
  obst.push([-8,-6.4,-6.9,2.7]);

  [-3.6,-0.8,2.0,4.8].forEach(z=>{
    bjTable(root,-4.0,z);
    obst.push([-5.8,-2.9,z-1.1,z+1.1]);
  });

  [[4.6,-4.8],[6.6,-2.6],[4.6,-0.4],[6.6,1.8],[4.6,4.0]].forEach(p=>{
    rouletteTable(root,p[0],p[1],pulses);
    obst.push([p[0]-1.2,p[0]+1.2,p[1]-1.2,p[1]+1.2]);
  });

  fence(root,-1.2,1.2,-2.2,0.2);
  obst.push([-1.2,1.2,-2.2,0.2]);

  [[-2.4,-6.4],[2.4,-6.4],[-1.8,1.2],[1.8,1.2],[-2.0,5.6],[2.0,5.6]].forEach(p=>{
    palm(root,p[0],p[1],1.0);
    obst.push([p[0]-0.3,p[0]+0.3,p[1]-0.3,p[1]+0.3]);
  });

  [-1.1,1.1].forEach(px=>bx(root,0.3,3.2,0.3,GOLD,px,1.6,7.7,false));
  const gArc=new THREE.Mesh(new THREE.TorusGeometry(1.1,0.1,8,36,Math.PI),GOLD);
  gArc.position.set(0,3.2,7.7);
  root.add(gArc);
  const gateS=new THREE.Mesh(new THREE.PlaneGeometry(1.9,0.68),new THREE.MeshBasicMaterial({map:signTex('CASINO',512,184,100),side:THREE.DoubleSide}));
  gateS.position.set(0,4.75,7.7);
  root.add(gateS);
  for(let i=0;i<=10;i++){
    const a=i/10*Math.PI;
    bx(root,0.09,0.09,0.09,BULB,Math.cos(a)*1.2,3.2+Math.sin(a)*1.2,7.7,false);
  }
  bx(root,6.6,0.5,0.2,WALL,-4.7,0.25,8.1,false);
  bx(root,6.6,0.5,0.2,WALL,4.7,0.25,8.1,false);
  bx(root,0.2,0.5,16,WALL,8.1,0.25,0,false);
  bx(root,6.6,0.08,0.1,PINK,-4.7,0.55,8.1,false);
  bx(root,6.6,0.08,0.1,PINK,4.7,0.55,8.1,false);
  bx(root,0.1,0.08,16,CYAN,8.1,0.55,0,false);

  root.add(new THREE.AmbientLight(0x6a6aa8,0.8));
  const dl=new THREE.DirectionalLight(0x8a8ad0,0.5);
  dl.position.set(4,12,8);
  dl.castShadow=true;
  dl.shadow.mapSize.set(2048,2048);
  const sc=dl.shadow.camera;
  sc.left=-13;sc.right=13;sc.top=13;sc.bottom=-13;
  root.add(dl);
  const pl=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d);l.position.set(x,y,z);root.add(l)};
  pl(0xff3fd0,40,16,0,6,-6);
  pl(0x34e0ff,26,14,-6.5,4,0);
  pl(0xb04bff,26,14,5.5,3,0);
  pl(0xffc060,22,10,0,3,-6);
  pl(0xffd9a0,12,9,0,3.5,6.5);

  const ru=getUI()==='ru';
  const cps=[
    {id:'wheel',x:0,z:-5.0,e:'🎡',l:ru?'Колесо фортуны':'Wheel of Fortune'},
    {id:'blackjack',x:-2.2,z:-1.0,e:'🃏',l:ru?'Блэкджек':'Blackjack'},
    {id:'roulette',x:2.2,z:-1.0,e:'🔴',l:ru?'Рулетка':'Roulette'},
    {id:'slots',x:-2.2,z:3.0,e:'🎰',l:ru?'Слоты':'Slots'},
    {id:'dice',x:2.2,z:3.0,e:'🎲',l:ru?'Кости':'Dice'}
  ];
  cps.forEach(c=>cpTicks.push(makeCheckpoint(root,{x:c.x,z:c.z},c.e,c.l)));

  let lastFlick=0;
  const tick=t=>{
    cpTicks.forEach(f=>f(t));
    const k=0.5+0.5*Math.sin(t*2);
    PINK.emissiveIntensity=1.5+0.8*k;
    CYAN.emissiveIntensity=1.5+0.8*(1-k);
    pulses.forEach((m,i)=>{m.emissiveIntensity=1.0+0.8*(0.5+0.5*Math.sin(t*2.4+i))});
    if(t-lastFlick>0.25){
      lastFlick=t;
      screens.forEach(m=>{m.emissiveIntensity=0.6+Math.random()*1.2});
    }
  };

  return {id:'casino',root,gB,gL,obst,spawn:[0,6.0],half:8,zoom:0.62,zmin:0.38,checkpoints:cps.map(c=>({id:c.id,x:c.x,z:c.z})),tick};
}
