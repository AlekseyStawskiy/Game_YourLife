const V=window.__v||'0';
const {t}=await import('./i18n.js?v='+V);
const {sheet,BTN}=await import('./util.js?v='+V);
const {startShift,finishShift,payTiers,getJobLevel}=await import('./economy.js?v='+V);

const COLS=3,ROWS=2,N=36,G1=7,G2=11,THIRST=9,MIN_SEC=123;
const FLOWERS=['🌹','🌷','🌻','🌼','🌸','🌺'];

let active=false;

function el(tag,css,txt){
  const e=document.createElement(tag);
  if(css)e.style.cssText=css;
  if(txt!==undefined)e.textContent=txt;
  return e;
}
const fmt=s=>{
  s=Math.floor(s);
  return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
};

export function openGardenMenu(onDone){
  if(active)return;
  const lvl=getJobLevel('garden');
  const PT=payTiers('garden',lvl);
  const sh=sheet(t('garden_title')+' · '+t('level')+' '+lvl);
  const rules=t('garden_rules').replace('{n}',String(N)).replace('{a}',PT[0]).replace('{b}',PT[1]).replace('{c}',PT[2]);
  sh.card.appendChild(el('div','color:#cfd8ff;font:500 15px sans-serif;text-align:center;line-height:1.4',rules));
  sh.card.appendChild(el('div','color:#9fe8b0;font:500 14px sans-serif;text-align:center;line-height:1.4',t('garden_hint')));
  const err=el('div','color:#ff7a7a;font-size:13px;text-align:center;min-height:16px');
  const go=el('button','padding:14px;border:0;border-radius:12px;background:#66b3ff;color:#0a0f1e;font:700 17px sans-serif',t('start_shift'));
  const no=el('button',BTN+';text-align:center',t('cancel'));
  go.onclick=async()=>{
    go.disabled=true;
    err.textContent='';
    try{
      await startShift('garden');
    }catch(e){
      err.textContent=t('shift_err')+': '+(e.code||e.message);
      go.disabled=false;
      return;
    }
    sh.close();
    run(onDone);
  };
  no.onclick=()=>{sh.close();if(onDone)onDone()};
  sh.card.appendChild(err);
  sh.card.appendChild(go);
  sh.card.appendChild(no);
}

function run(onDone){
  active=true;
  const PT=payTiers('garden',getJobLevel('garden'));
  const t0=performance.now();
  const now_=()=>(performance.now()-t0)/1000;
  let done=0,over=false;
  const plots=[];
  for(let i=0;i<COLS*ROWS;i++)plots.push({s:'empty',t:0,f:'🌸'});

  const o=el('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:65;display:flex;flex-direction:column;background:linear-gradient(#173a1a,#245a2a 60%,#2f7a38);font-family:sans-serif;color:#fff;-webkit-user-select:none;user-select:none;touch-action:none');

  const bar=el('div','display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 8px');
  const q=el('button','width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,0.25);background:rgba(20,26,64,0.85);color:#fff;font-size:18px;padding:0','✕');
  const timeEl=el('div','font:700 24px sans-serif;flex:1;text-align:center','00:00');
  const payEl=el('div','padding:6px 12px;border-radius:14px;font:700 15px sans-serif;background:#1d6b3a','$'+PT[0]);
  const cntEl=el('div','padding:6px 12px;border-radius:14px;font:700 15px sans-serif;background:rgba(21,27,58,0.9);border:1px solid rgba(110,185,255,0.6)','0/'+N);
  bar.appendChild(q);bar.appendChild(timeEl);bar.appendChild(payEl);bar.appendChild(cntEl);

  const mid=el('div','flex:1;position:relative;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:0 12px');
  const hint=el('div','font:600 14px sans-serif;color:#d8ffd8;text-align:center;text-shadow:0 2px 6px #000',t('garden_hint'));
  const grid=el('div','display:grid;grid-template-columns:repeat('+COLS+',1fr);gap:12px;width:100%;max-width:380px');
  mid.appendChild(hint);
  mid.appendChild(grid);
  o.appendChild(bar);o.appendChild(mid);
  document.body.appendChild(o);

  const cells=plots.map((p,i)=>{
    const b=el('button','position:relative;aspect-ratio:1/1;border-radius:16px;border:3px solid #5a3a1c;background:radial-gradient(#7a4f27,#4f3118);padding:0;overflow:hidden');
    const em=el('div','position:absolute;left:0;right:0;top:12%;font-size:46px;line-height:1.1;text-align:center');
    const bd=el('div','position:absolute;right:6px;top:4px;font-size:22px');
    const bw=el('div','position:absolute;left:8px;right:8px;bottom:8px;height:8px;border-radius:4px;background:rgba(0,0,0,0.4);overflow:hidden');
    const bf=el('div','height:100%;width:0%;background:#5be07a');
    bw.appendChild(bf);
    b.appendChild(em);b.appendChild(bd);b.appendChild(bw);
    b.onclick=()=>press(i);
    grid.appendChild(b);
    return {b,em,bd,bf,bw};
  });

  function press(i){
    if(over)return;
    const p=plots[i],n=now_();
    if(p.s==='empty'){p.s='thirst1';p.t=n}
    else if(p.s==='thirst1'){p.s='grow1';p.t=n}
    else if(p.s==='thirst2'){p.s='grow2';p.t=n}
    else if(p.s==='ripe'){
      p.s='empty';
      done++;
      cntEl.textContent=done+'/'+N;
      if(done>=N)finish();
    }else if(p.s==='wilt'){p.s='empty'}
    draw();
  }

  function draw(){
    const n=now_();
    plots.forEach((p,i)=>{
      const c=cells[i];
      let e='🌰',b='',f=0,col='#5be07a',op=0.55;
      if(p.s==='thirst1'){e='🌱';b='💧';f=1-(n-p.t)/THIRST;col='#ff6a6a';op=1}
      else if(p.s==='thirst2'){e='🌿';b='💧';f=1-(n-p.t)/THIRST;col='#ff6a6a';op=1}
      else if(p.s==='grow1'){e='🌱';f=(n-p.t)/G1;op=1}
      else if(p.s==='grow2'){e='🌿';f=(n-p.t)/G2;op=1}
      else if(p.s==='ripe'){e=p.f;b='✨';f=1;col='#ffd34a';op=1}
      else if(p.s==='wilt'){e='🥀';b='🗑';op=1}
      c.em.textContent=e;
      c.em.style.opacity=op;
      c.bd.textContent=b;
      c.bf.style.width=Math.max(0,Math.min(1,f))*100+'%';
      c.bf.style.background=col;
      c.bw.style.display=(p.s==='empty'||p.s==='wilt')?'none':'block';
      c.b.style.borderColor=p.s==='ripe'?'#ffd34a':(p.s==='wilt'?'#8a2222':'#5a3a1c');
    });
  }

  function tick(){
    if(over)return;
    const n=now_();
    timeEl.textContent=fmt(n);
    if(n<=180){payEl.textContent='$'+PT[0];payEl.style.background='#1d6b3a'}
    else if(n<=300){payEl.textContent='$'+PT[1];payEl.style.background='#8a6a12'}
    else{payEl.textContent='$'+PT[2];payEl.style.background='#8a2222'}
    plots.forEach(p=>{
      if((p.s==='thirst1'||p.s==='thirst2')&&n-p.t>THIRST)p.s='wilt';
      else if(p.s==='grow1'&&n-p.t>=G1){p.s='thirst2';p.t=n}
      else if(p.s==='grow2'&&n-p.t>=G2){p.s='ripe';p.f=FLOWERS[Math.floor(Math.random()*FLOWERS.length)]}
    });
    draw();
  }
  const timer=setInterval(tick,100);
  draw();

  function close(){
    clearInterval(timer);
    over=true;
    if(o.parentNode)o.parentNode.removeChild(o);
    active=false;
  }

  q.onclick=()=>{
    if(over)return;
    const sh=sheet(t('quit'));
    sh.card.appendChild(el('div','color:#cfd8ff;font:500 15px sans-serif;text-align:center',t('quit_ask')));
    const yes=el('button','padding:13px;border:0;border-radius:12px;background:#a33;color:#fff;font:700 16px sans-serif',t('quit'));
    const no=el('button',BTN+';text-align:center',t('cancel'));
    yes.onclick=()=>{sh.close();close();if(onDone)onDone()};
    no.onclick=sh.close;
    sh.card.appendChild(yes);
    sh.card.appendChild(no);
  };

  async function finish(){
    over=true;
    clearInterval(timer);
    mid.innerHTML='';
    const card=el('div','width:80%;max-width:320px;padding:26px 20px;border-radius:18px;background:rgba(10,30,14,0.92);border:1px solid rgba(160,255,180,0.6);text-align:center;display:flex;flex-direction:column;gap:12px;align-items:center');
    card.appendChild(el('div','font:700 22px sans-serif',t('shift_done')));
    const info=el('div','font:700 34px sans-serif;color:#ffd166','…');
    const sub=el('div','font:500 15px sans-serif;color:#cfd8ff;min-height:20px');
    const ok=el('button','margin-top:6px;padding:13px 40px;border:0;border-radius:12px;background:#66b3ff;color:#0a0f1e;font:700 17px sans-serif;display:none',t('rd'));
    card.appendChild(info);card.appendChild(sub);card.appendChild(ok);
    mid.appendChild(card);
    const left=MIN_SEC-now_();
    if(left>0)await new Promise(r=>setTimeout(r,left*1000));
    const r=await finishShift();
    if(r.ok){
      info.textContent='+'+r.pay+' $';
      sub.textContent=r.jobUp?'⭐ '+t('job_level_up').replace('{n}',r.jobLevel):'';
    }else{
      info.textContent='⚠️';
      info.style.fontSize='30px';
      sub.textContent=t('pay_err')+(r.error&&r.error.code?' ('+r.error.code+')':'');
    }
    ok.style.display='block';
    ok.onclick=()=>{close();if(onDone)onDone()};
  }
}
