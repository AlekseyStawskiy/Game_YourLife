const V=window.__v||'0';
const {t}=await import('./i18n.js?v='+V);
const {sheet,BTN}=await import('./util.js?v='+V);
const {startShift,finishShift,payTiers,getJobLevel}=await import('./economy.js?v='+V);

const N=20,FIRST=2,GAP=3,MIN_SEC=123;
const MID=['patty','cheese','tomato','lettuce','onion','pickle'];
const ICON={bun_b:'🍞',bun_t:'🍞',patty:'🥩',cheese:'🧀',tomato:'🍅',lettuce:'🥬',onion:'🧅',pickle:'🥒'};
const SPEC={
  bun_b:'height:30px;width:150px;background:linear-gradient(#e3a456,#c27a2b);border-radius:6px 6px 24px 24px',
  patty:'height:26px;width:152px;background:linear-gradient(#7a4328,#4a2616);border-radius:13px',
  cheese:'height:13px;width:158px;background:#f7c93e;clip-path:polygon(0 0,100% 0,100% 50%,88% 100%,74% 50%,45% 50%,30% 100%,14% 50%,0 50%)',
  tomato:'height:14px;width:146px;background:#e64a33;border-radius:7px',
  lettuce:'height:16px;width:162px;background:linear-gradient(#8fdc5c,#5aa83a);border-radius:12px/16px',
  onion:'height:10px;width:140px;background:#efe1f4;border-radius:5px',
  pickle:'height:10px;width:138px;background:#7fa63c;border-radius:5px',
  bun_t:'height:46px;width:150px;background:radial-gradient(circle at 25% 32%,#fff 0 3px,transparent 4px),radial-gradient(circle at 52% 22%,#fff 0 3px,transparent 4px),radial-gradient(circle at 78% 34%,#fff 0 3px,transparent 4px),linear-gradient(#eeb061,#c27a2b);border-radius:75px 75px 10px 10px'
};
const TRAY=['bun_b','patty','cheese','tomato','lettuce','onion','pickle','bun_t'];

let active=false;

function el(tag,css,txt){
  const e=document.createElement(tag);
  if(css)e.style.cssText=css;
  if(txt!==undefined)e.textContent=txt;
  return e;
}
function layer(id){
  return el('div',SPEC[id]+';margin-top:-3px;flex:none;box-shadow:0 2px 3px rgba(0,0,0,0.35)');
}
function stackEl(ids){
  const c=el('div','display:flex;flex-direction:column-reverse;align-items:center');
  ids.forEach(id=>c.appendChild(layer(id)));
  return c;
}
function recipe(){
  const mids=MID.filter(x=>x!=='patty').sort(()=>Math.random()-0.5).slice(0,2);
  mids.push('patty');
  mids.sort(()=>Math.random()-0.5);
  return ['bun_b'].concat(mids,['bun_t']);
}
const fmt=s=>{
  s=Math.floor(s);
  return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
};

export function openShiftMenu(onDone){
  if(active)return;
  const lvl=getJobLevel('restaurant');
  const PT=payTiers('restaurant',lvl);
  const sh=sheet(t('shift_title')+' · '+t('level')+' '+lvl);
  const rules=t('shift_rules').replace('{n}',String(N)).replace('{a}',PT[0]).replace('{b}',PT[1]).replace('{c}',PT[2]);
  sh.card.appendChild(el('div','color:#cfd8ff;font:500 15px sans-serif;text-align:center;line-height:1.4',rules));
  const err=el('div','color:#ff7a7a;font-size:13px;text-align:center;min-height:16px');
  const go=el('button','padding:14px;border:0;border-radius:12px;background:#66b3ff;color:#0a0f1e;font:700 17px sans-serif',t('start_shift'));
  const no=el('button',BTN+';text-align:center',t('cancel'));
  go.onclick=async()=>{
    go.disabled=true;
    err.textContent='';
    try{
      await startShift('restaurant');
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
  const PT=payTiers('restaurant',getJobLevel('restaurant'));
  const t0=performance.now();
  const now_=()=>(performance.now()-t0)/1000;
  let done=0,nextAt=FIRST,order=null,stack=[],busy=false,over=false;

  const o=el('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:65;display:flex;flex-direction:column;background:linear-gradient(#17120f,#2b1e15 55%,#4a3220);font-family:sans-serif;color:#fff;-webkit-user-select:none;user-select:none;touch-action:none');

  const bar=el('div','display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 8px');
  const q=el('button','width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,0.25);background:rgba(20,26,64,0.85);color:#fff;font-size:18px;padding:0','✕');
  const timeEl=el('div','font:700 24px sans-serif;flex:1;text-align:center','00:00');
  const payEl=el('div','padding:6px 12px;border-radius:14px;font:700 15px sans-serif;background:#1d6b3a','$'+PT[0]);
  const cntEl=el('div','padding:6px 12px;border-radius:14px;font:700 15px sans-serif;background:rgba(21,27,58,0.9);border:1px solid rgba(110,185,255,0.6)','0/'+N);
  bar.appendChild(q);bar.appendChild(timeEl);bar.appendChild(payEl);bar.appendChild(cntEl);

  const mid=el('div','flex:1;position:relative;min-height:0;overflow:hidden');
  const band=el('div','position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(#8a5a33,#5a3a22);border-top:4px solid #a8743f;box-shadow:0 -6px 18px rgba(0,0,0,0.45)');
  const msg=el('div','position:absolute;left:12px;right:136px;top:10px;text-align:center;font:600 16px sans-serif;color:#ffe3b8;text-shadow:0 2px 6px #000');
  const plate=el('div','position:absolute;left:12px;width:calc(100% - 148px);bottom:calc(46% - 14px);height:24px;border-radius:50%;background:radial-gradient(#fff,#d8d4cc);box-shadow:0 6px 10px rgba(0,0,0,0.5)');
  const stackBox=el('div','position:absolute;left:12px;width:calc(100% - 148px);bottom:calc(46% - 2px);display:flex;justify-content:center');
  const sample=el('div','position:absolute;right:12px;top:10px;width:112px;padding:8px 6px 10px;border-radius:14px;background:rgba(20,15,12,0.82);border:1px solid rgba(255,214,150,0.5);text-align:center');
  sample.appendChild(el('div','font:700 13px sans-serif;color:#ffd9a0;margin-bottom:6px',t('sample')));
  const sbox=el('div','position:relative;height:104px');
  sample.appendChild(sbox);
  mid.appendChild(band);mid.appendChild(msg);mid.appendChild(plate);mid.appendChild(stackBox);mid.appendChild(sample);

  const tray=el('div','display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:14px 10px calc(env(safe-area-inset-bottom,0px) + 16px);background:#3a2819;border-top:4px solid #a8743f');
  TRAY.forEach(id=>{
    const b=el('button','position:relative;height:62px;border-radius:12px;border:2px solid #7a5230;background:#2a1d14;padding:0;overflow:hidden');
    const inner=el('div','position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(0.44);transform-origin:center');
    inner.appendChild(layer(id));
    b.appendChild(inner);
    b.appendChild(el('span','position:absolute;left:4px;top:2px;font-size:13px',ICON[id]));
    b.onclick=()=>press(id,b);
    tray.appendChild(b);
  });

  o.appendChild(bar);o.appendChild(mid);o.appendChild(tray);
  document.body.appendChild(o);

  function renderStack(){
    stackBox.innerHTML='';
    if(stack.length)stackBox.appendChild(stackEl(stack));
  }
  function renderSample(){
    sbox.innerHTML='';
    if(order){
      const w=el('div','position:absolute;left:50%;bottom:0;transform:translateX(-50%) scale(0.64);transform-origin:bottom center');
      w.appendChild(stackEl(order.recipe));
      sbox.appendChild(w);
    }else{
      sbox.appendChild(el('div','position:absolute;left:0;right:0;top:34px;font-size:34px','⏳'));
    }
  }
  function press(id,b){
    if(!order||busy||over)return;
    const need=order.recipe[stack.length];
    if(id===need){
      stack.push(id);
      renderStack();
      if(stack.length===order.recipe.length)serve();
    }else{
      b.style.background='#7a1f1f';
      b.style.borderColor='#ff5a5a';
      setTimeout(()=>{b.style.background='#2a1d14';b.style.borderColor='#7a5230'},220);
    }
  }
  function serve(){
    busy=true;
    done++;
    cntEl.textContent=done+'/'+N;
    msg.textContent='✅ '+t('served');
    setTimeout(()=>{
      stack=[];order=null;busy=false;
      renderStack();renderSample();
      msg.textContent=t('waiting');
      nextAt=now_()+GAP;
      if(done>=N)finish();
    },500);
  }
  function tick(){
    if(over)return;
    const s=now_();
    timeEl.textContent=fmt(s);
    if(s<=180){payEl.textContent='$'+PT[0];payEl.style.background='#1d6b3a'}
    else if(s<=300){payEl.textContent='$'+PT[1];payEl.style.background='#8a6a12'}
    else{payEl.textContent='$'+PT[2];payEl.style.background='#8a2222'}
    if(!order&&!busy&&done<N&&s>=nextAt){
      order={recipe:recipe()};
      stack=[];
      renderStack();renderSample();
      msg.textContent='';
    }
  }
  const timer=setInterval(tick,100);
  msg.textContent=t('waiting');
  renderSample();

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
    tray.style.display='none';
    const card=el('div','position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:80%;max-width:320px;padding:26px 20px;border-radius:18px;background:rgba(20,15,12,0.92);border:1px solid rgba(255,214,150,0.6);text-align:center;display:flex;flex-direction:column;gap:12px;align-items:center');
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
