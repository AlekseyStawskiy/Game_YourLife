let ctx=null,master=null,muted=false;
try{muted=localStorage.getItem('cs_mute')==='1'}catch(e){}

function ac(){
  if(!ctx){
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C)return null;
    ctx=new C();
    master=ctx.createGain();
    master.gain.value=0.5;
    master.connect(ctx.destination);
  }
  if(ctx.state==='suspended')ctx.resume();
  return ctx;
}

function tone(f,t,d,type,v,to){
  const a=ac();
  if(!a||muted)return;
  const s=a.currentTime+t;
  const o=a.createOscillator(),g=a.createGain();
  o.type=type||'sine';
  o.frequency.setValueAtTime(f,s);
  if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);
  g.gain.setValueAtTime(0.0001,s);
  g.gain.exponentialRampToValueAtTime(v||0.3,s+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,s+d);
  o.connect(g);
  g.connect(master);
  o.start(s);
  o.stop(s+d+0.03);
}

function noise(t,d,v,f,q){
  const a=ac();
  if(!a||muted)return;
  const n=Math.max(1,Math.floor(a.sampleRate*d));
  const buf=a.createBuffer(1,n,a.sampleRate);
  const ch=buf.getChannelData(0);
  for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*(1-i/n);
  const src=a.createBufferSource();
  src.buffer=buf;
  const fl=a.createBiquadFilter();
  fl.type='bandpass';
  fl.frequency.value=f||1500;
  fl.Q.value=q||1;
  const g=a.createGain();
  g.gain.value=v||0.3;
  src.connect(fl);
  fl.connect(g);
  g.connect(master);
  src.start(a.currentTime+t);
}

export const snd={
  unlock(){ac()},
  get muted(){return muted},
  toggle(){
    muted=!muted;
    try{localStorage.setItem('cs_mute',muted?'1':'0')}catch(e){}
    return muted;
  },
  lever(){
    noise(0,0.2,0.35,600,0.8);
    tone(160,0,0.12,'square',0.15,70);
    tone(90,0.05,0.16,'sine',0.3,50);
  },
  tick(){
    tone(380+Math.random()*140,0,0.035,'square',0.06);
  },
  reelStop(){
    tone(150,0,0.14,'sine',0.45,55);
    noise(0,0.05,0.25,2500,1);
  },
  coins(n){
    for(let i=0;i<n;i++)tone(1500+Math.random()*900,i*0.07,0.09,'triangle',0.16,2400);
  },
  win(level){
    const N=[523,659,784,1047,1319];
    const k=level>=1?5:3;
    for(let i=0;i<k;i++)tone(N[i],i*0.09,0.22,'triangle',0.3);
    if(level>=1)tone(1047,0.45,0.5,'sine',0.2);
    if(level>=2){
      [523,659,784].forEach(f=>tone(f,0.5,0.9,'sawtooth',0.08));
      snd.coins(14);
    }
  },
  lose(){
    tone(300,0,0.22,'triangle',0.25,200);
    tone(220,0.2,0.34,'triangle',0.25,120);
  },
  scatter(){
    [880,1175,1568,2093].forEach((f,i)=>tone(f,i*0.1,0.4,'triangle',0.2));
  },
  bonus(){
    [[392,0],[523,0.14],[659,0.28],[784,0.42],[1047,0.62]].forEach(p=>{
      tone(p[0],p[1],0.3,'square',0.16);
      tone(p[0]/2,p[1],0.3,'triangle',0.2);
    });
    [523,659,784,1047].forEach(f=>tone(f,0.95,1.1,'sawtooth',0.08));
    snd.coins(10);
  },
  bonusEnd(){
    [784,988,1175,1568].forEach((f,i)=>tone(f,i*0.12,0.3,'triangle',0.25));
    [523,659,784,1047].forEach(f=>tone(f,0.55,1.0,'sawtooth',0.08));
    snd.coins(12);
  }
};
