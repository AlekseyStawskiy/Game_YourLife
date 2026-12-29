let ctx=null,master=null,muted=false,clickBuf=null,noiseBuf=null;
try{muted=localStorage.getItem('cs_mute')==='1'}catch(e){}

function ac(){
  if(!ctx){
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C)return null;
    ctx=new C();
    master=ctx.createGain();
    master.gain.value=0.55;
    master.connect(ctx.destination);
  }
  if(ctx.state==='suspended')ctx.resume();
  return ctx;
}

function bufs(a){
  if(clickBuf)return;
  const n=Math.floor(a.sampleRate*0.016);
  clickBuf=a.createBuffer(1,n,a.sampleRate);
  const d=clickBuf.getChannelData(0);
  for(let i=0;i<n;i++){
    const t=i/a.sampleRate;
    d[i]=(Math.random()*2-1)*0.7*Math.exp(-t*380)+Math.sin(6.283*2300*t)*0.5*Math.exp(-t*450);
  }
  const m=Math.floor(a.sampleRate*1);
  noiseBuf=a.createBuffer(1,m,a.sampleRate);
  const e=noiseBuf.getChannelData(0);
  for(let i=0;i<m;i++)e[i]=Math.random()*2-1;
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

function click(v){
  const a=ac();
  if(!a||muted||!clickBuf)return;
  const s=a.createBufferSource();
  s.buffer=clickBuf;
  s.playbackRate.value=0.8+Math.random()*0.7;
  const g=a.createGain();
  g.gain.value=(v||0.12)*(0.6+Math.random()*0.8);
  s.connect(g);
  g.connect(master);
  s.start();
}

function bell(f,t,v,d){
  [[1,1],[2.76,0.5],[5.4,0.25],[8.93,0.12]].forEach(p=>{
    tone(f*p[0],t,(d||1.1)/(1+p[0]*0.15),'sine',v*p[1]);
  });
}

function coin(t,v){
  const f=2600+Math.random()*2200;
  tone(f,t,0.09,'sine',v*0.8);
  tone(f*1.52,t,0.07,'sine',v*0.5);
  tone(f*2.3,t,0.05,'triangle',v*0.3);
  noise(t,0.02,v*0.4,5000,2);
}

function coinRain(n,span,start){
  for(let i=0;i<n;i++)coin((start||0)+Math.pow(Math.random(),0.85)*span,0.1+Math.random()*0.05);
  for(let i=0;i<Math.max(2,Math.floor(n/6));i++)noise((start||0)+Math.random()*span,0.05,0.12,500,0.8);
}

export const snd={
  unlock(){ac()},
  get muted(){return muted},
  toggle(){
    muted=!muted;
    try{localStorage.setItem('cs_mute',muted?'1':'0')}catch(e){}
    return muted;
  },
  say(text,lang){
    if(muted)return;
    try{
      const s=window.speechSynthesis;
      if(!s)return;
      s.cancel();
      const u=new SpeechSynthesisUtterance(text);
      u.lang=lang||'ru-RU';
      u.rate=0.95;
      u.pitch=1;
      u.volume=1;
      const pre=(lang||'ru-RU').slice(0,2).toLowerCase();
      const vs=s.getVoices?s.getVoices():[];
      const v=vs.find(x=>x.lang&&x.lang.toLowerCase().indexOf(pre)===0);
      if(v)u.voice=v;
      s.speak(u);
    }catch(e){}
  },
  stopSay(){
    try{window.speechSynthesis&&window.speechSynthesis.cancel()}catch(e){}
  },
  chip(){
    tone(180,0,0.06,'sine',0.25,120);
    tone(2600,0,0.03,'square',0.05);
    noise(0,0.025,0.4,3500,3);
    tone(1900,0.05,0.03,'square',0.05);
    noise(0.05,0.025,0.35,3000,3);
    tone(2300,0.09,0.03,'square',0.04);
    noise(0.09,0.02,0.3,3200,3);
  },
  card(){
    noise(0,0.09,0.35,5500,0.6);
    noise(0.04,0.06,0.2,2500,1);
    tone(220,0.06,0.05,'sine',0.12,150);
  },
  flip(){
    noise(0,0.06,0.3,4000,0.8);
    tone(300,0.03,0.04,'triangle',0.1);
  },
  rattle(){
    const a=ac();
    if(!a||muted)return {stop(){}};
    bufs(a);
    let on=true;
    const loop=()=>{
      if(!on)return;
      click(0.22);
      if(Math.random()<0.5)click(0.15);
      if(Math.random()<0.35)noise(0,0.03,0.18,1500+Math.random()*2500,2);
      setTimeout(loop,28+Math.random()*30);
    };
    loop();
    return {stop(){on=false}};
  },
  diceHit(v){
    tone(190,0,0.12,'sine',0.35*v,70);
    noise(0,0.05,0.4*v,1100,0.8);
    tone(2200,0,0.03,'square',0.04*v);
  },
  roll(){
    noise(0,0.9,0.15,500,0.6);
  },
  push(){
    bell(1318,0,0.2,0.8);
    bell(1318,0.2,0.15,0.8);
  },
  blackjack(){
    [1047,1319,1568,2093,2637].forEach((f,i)=>bell(f,i*0.1,0.25,1.4));
    [523,659,784,1047].forEach(f=>tone(f,0.5,1.2,'sawtooth',0.07));
    coinRain(30,2.2,0.4);
  },
  lever(){
    noise(0,0.06,0.5,900,0.8);
    tone(95,0.02,0.18,'sine',0.5,45);
    for(let i=0;i<7;i++)noise(0.08+i*0.035,0.012,0.22,3200,2);
    tone(1700,0.34,0.05,'square',0.05);
  },
  spin(n){
    const a=ac();
    const nop={slow(){},stopReel(){},end(){}};
    if(!a||muted)return nop;
    bufs(a);
    snd.lever();
    const t0=a.currentTime+0.12;
    const hum=a.createOscillator(),hl=a.createBiquadFilter(),hg=a.createGain();
    hum.type='sawtooth';
    hum.frequency.setValueAtTime(38,t0);
    hum.frequency.linearRampToValueAtTime(74,t0+0.5);
    hl.type='lowpass';
    hl.frequency.value=280;
    hg.gain.setValueAtTime(0.0001,t0);
    hg.gain.exponentialRampToValueAtTime(0.09,t0+0.4);
    hum.connect(hl);
    hl.connect(hg);
    hg.connect(master);
    hum.start(t0);
    const lfo=a.createOscillator(),lg=a.createGain();
    lfo.frequency.value=7;
    lg.gain.value=3;
    lfo.connect(lg);
    lg.connect(hum.frequency);
    lfo.start(t0);
    const ws=a.createBufferSource();
    ws.buffer=noiseBuf;
    ws.loop=true;
    const wf=a.createBiquadFilter();
    wf.type='bandpass';
    wf.frequency.value=1200;
    wf.Q.value=0.7;
    const wg=a.createGain();
    wg.gain.setValueAtTime(0.0001,t0);
    wg.gain.exponentialRampToValueAtTime(0.06,t0+0.4);
    ws.connect(wf);
    wf.connect(wg);
    wg.connect(master);
    ws.start(t0);
    const R=[];
    for(let i=0;i<n;i++){
      const r={alive:true,slowAt:0,T:1,base:30+i*5,tm:0};
      const loop=()=>{
        if(!r.alive)return;
        click(0.13);
        let p=r.base*(0.8+Math.random()*0.4);
        if(r.slowAt){
          const pr=Math.min(1,(performance.now()-r.slowAt)/r.T);
          p=r.base*(1+6*pr*pr);
        }
        r.tm=setTimeout(loop,p);
      };
      r.tm=setTimeout(loop,160+i*20);
      R.push(r);
    }
    let ended=false;
    return {
      slow(i,T){
        if(R[i]){R[i].slowAt=performance.now();R[i].T=T}
      },
      stopReel(i){
        if(R[i]){R[i].alive=false;clearTimeout(R[i].tm)}
      },
      end(){
        if(ended)return;
        ended=true;
        R.forEach(r=>{r.alive=false;clearTimeout(r.tm)});
        const t=a.currentTime;
        hg.gain.cancelScheduledValues(t);
        hg.gain.setValueAtTime(Math.max(0.0001,hg.gain.value),t);
        hg.gain.exponentialRampToValueAtTime(0.0001,t+0.25);
        wg.gain.cancelScheduledValues(t);
        wg.gain.setValueAtTime(Math.max(0.0001,wg.gain.value),t);
        wg.gain.exponentialRampToValueAtTime(0.0001,t+0.25);
        setTimeout(()=>{
          try{hum.stop();lfo.stop();ws.stop()}catch(e){}
        },400);
      }
    };
  },
  tick(){
    tone(380+Math.random()*140,0,0.035,'square',0.06);
  },
  reelStop(){
    tone(130,0,0.16,'sine',0.5,50);
    noise(0,0.04,0.35,700,0.8);
    tone(2400,0,0.05,'square',0.05);
  },
  coins(n){
    coinRain(n,Math.max(0.6,n*0.07),0);
  },
  win(level){
    const BF=[1318,1568];
    const nb=level>=2?12:(level>=1?6:3);
    const gap=level>=2?0.1:(level>=1?0.14:0.2);
    if(level>=2)noise(0,0.18,0.45,300,0.7);
    for(let i=0;i<nb;i++)bell(BF[i%2]*(level>=2&&i>=6?1.26:1),0.04+i*gap,0.22,1.0);
    const nc=level>=2?55:(level>=1?22:8);
    const span=level>=2?3.2:(level>=1?1.8:1.0);
    coinRain(nc,span,0.12);
  },
  lose(){
    tone(210,0,0.28,'sine',0.35,85);
    noise(0,0.05,0.2,400,0.8);
  },
  scatter(){
    [1568,2093,2637].forEach((f,i)=>bell(f,i*0.12,0.2,1.2));
    coinRain(6,0.6,0.3);
  },
  crown(n,dl){
    const a=ac();
    if(!a||muted)return;
    const N=[698,784,880,988,1047,1175,1319];
    const f=N[Math.max(0,Math.min(N.length-1,(n||1)-1))];
    const s=a.currentTime+(dl||0),D=1.9;
    const g=a.createGain();
    g.gain.setValueAtTime(0.0001,s);
    g.gain.exponentialRampToValueAtTime(0.24,s+0.22);
    g.gain.exponentialRampToValueAtTime(0.17,s+1.0);
    g.gain.exponentialRampToValueAtTime(0.0001,s+D);
    g.connect(master);
    const lfo=a.createOscillator(),lg=a.createGain();
    lfo.frequency.value=5.2;
    lg.gain.value=f*0.007;
    lfo.connect(lg);
    lfo.start(s);
    lfo.stop(s+D+0.05);
    [[1,'sine',1],[2,'sine',0.35],[3,'sine',0.12],[1.004,'triangle',0.3]].forEach(p=>{
      const o=a.createOscillator(),og=a.createGain();
      o.type=p[1];
      o.frequency.setValueAtTime(f*p[0],s);
      og.gain.value=p[2];
      lg.connect(o.frequency);
      o.connect(og);
      og.connect(g);
      o.start(s);
      o.stop(s+D+0.05);
    });
    bell(f*3,dl||0,0.05,1.2);
  },
  bonus(){
    [[392,0],[523,0.14],[659,0.28],[784,0.42],[1047,0.62]].forEach(p=>{
      tone(p[0],p[1],0.3,'square',0.12);
      tone(p[0]/2,p[1],0.3,'triangle',0.2);
    });
    [523,659,784,1047].forEach(f=>tone(f,0.95,1.1,'sawtooth',0.07));
    for(let i=0;i<8;i++)bell(i%2?1568:1318,0.9+i*0.12,0.2,1.0);
    coinRain(28,2.0,1.0);
  },
  bonusEnd(){
    for(let i=0;i<10;i++)bell(i%2?1568:1318,i*0.11,0.22,1.0);
    [523,659,784,1047].forEach(f=>tone(f,0.5,1.0,'sawtooth',0.07));
    coinRain(40,2.6,0.2);
  }
};
