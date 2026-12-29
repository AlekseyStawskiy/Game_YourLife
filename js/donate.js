import {getAuth} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

const V=window.__v||'0';
const URL_FN='https://hjxmgesnhnrtzxhxyshe.supabase.co/functions/v1/rapid-endpoint';
const MAXDON=10000;
const SHOP=[
  {id:'s67',stars:67,usd:10000},
  {id:'s335',stars:335,usd:50000},
  {id:'s670',stars:670,usd:100000},
  {id:'s3350',stars:3350,usd:500000},
  {id:'s6700',stars:6700,usd:1000000},
  {id:'s33500',stars:33500,usd:5000000},
  {id:'s67000',stars:67000,usd:10000000}
];
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const tgApp=()=>(window.Telegram&&window.Telegram.WebApp)||null;
const mk=(tag,css,text)=>{
  const n=document.createElement(tag);
  if(css)n.style.cssText=css;
  if(text!==undefined)n.textContent=text;
  return n;
};

let eco=null,balEl=null;
async function getEco(){
  if(!eco){
    eco=await import('./economy.js?v='+V);
    eco.onWallet(w=>{
      if(balEl&&balEl.isConnected)balEl.textContent='⭐ '+fmt(w.stars|0);
    });
  }
  return eco;
}

async function call(body){
  const u=getAuth().currentUser;
  if(!u)return {ok:false,error:'auth'};
  try{
    const tok=await u.getIdToken();
    const r=await fetch(URL_FN,{method:'POST',headers:{'Authorization':'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify(body)});
    const d=await r.json().catch(()=>null);
    return d||{ok:false,error:'server'};
  }catch(e){
    return {ok:false,error:'net'};
  }
}

async function waitFor(check){
  const e=await getEco();
  for(const ms of [1500,2500,4000,6000,10000]){
    await new Promise(r=>setTimeout(r,ms));
    await e.ensureWallet();
    if(check(e.getWallet()))return true;
  }
  return false;
}

function closeModal(){
  const m=document.getElementById('donmodal');
  if(m)m.remove();
  balEl=null;
}

async function openModal(){
  closeModal();
  const e=await getEco();
  const m=mk('div','position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;font-family:sans-serif');
  m.id='donmodal';
  m.onclick=ev=>{if(ev.target===m)closeModal()};
  const box=mk('div','width:min(340px,92vw);max-height:88vh;overflow:auto;box-sizing:border-box;padding:16px;border-radius:18px;background:rgba(21,27,58,.97);border:1px solid rgba(110,185,255,.6);color:#fff;box-shadow:0 4px 24px rgba(0,0,0,.6)');
  box.appendChild(mk('div','font:800 18px sans-serif;text-align:center','⭐ Донат'));
  balEl=mk('div','text-align:center;font:700 15px sans-serif;margin:6px 0 10px;color:#ffd75e','⭐ '+fmt(e.getWallet().stars|0));
  box.appendChild(balEl);
  const msg=mk('div','min-height:18px;text-align:center;font:600 13px sans-serif;margin:8px 0;color:#9fd0ff');
  let busy=false;

  box.appendChild(mk('div','font:700 14px sans-serif;margin:4px 0','Задонатить'));
  const inp=mk('input','width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid rgba(110,185,255,.7);background:rgba(10,16,48,.9);color:#fff;font:600 15px sans-serif');
  inp.type='number';
  inp.inputMode='numeric';
  inp.min='1';
  inp.max=String(MAXDON);
  inp.placeholder='Сколько ⭐ (1–10 000)';
  box.appendChild(inp);
  const dBtn=mk('button','display:block;width:100%;margin:6px 0 12px;padding:12px;border-radius:12px;border:1px solid rgba(255,215,94,.8);background:rgba(120,90,10,.9);color:#fff;font:700 15px sans-serif;cursor:pointer','Задонатить');
  dBtn.onclick=async()=>{
    if(busy)return;
    const n=Math.floor(Number(inp.value));
    if(!(n>=1&&n<=MAXDON)){
      msg.textContent='Введите от 1 до 10 000 ⭐';
      return;
    }
    const app=tgApp();
    if(!app||typeof app.openInvoice!=='function'){
      msg.textContent='Оплата доступна только из Telegram';
      return;
    }
    busy=true;
    msg.textContent='Создаю счёт...';
    const r=await call({action:'donate',amount:n});
    if(!r||!r.ok||!r.url){
      msg.textContent='Не удалось создать счёт ('+((r&&r.error)||'?')+')';
      busy=false;
      return;
    }
    const before=e.getWallet().stars|0;
    try{
      app.openInvoice(r.url,async st=>{
        if(st==='paid'){
          msg.textContent='Оплачено! Зачисляю...';
          const ok=await waitFor(w=>(w.stars|0)>before);
          busy=false;
          msg.textContent=ok?'Спасибо! ⭐ зачислены':'Платёж принят, баланс скоро обновится';
        }else{
          busy=false;
          msg.textContent=st==='cancelled'?'Отменено':(st==='failed'?'Платёж не прошёл':'');
        }
      });
    }catch(err){
      msg.textContent='Не удалось открыть оплату';
      busy=false;
    }
  };
  box.appendChild(dBtn);

  box.appendChild(mk('div','font:700 14px sans-serif;margin:4px 0','Магазин: $ за ⭐ с баланса'));
  SHOP.forEach(p=>{
    const b=mk('button','display:block;width:100%;margin:5px 0;padding:11px;border-radius:12px;border:1px solid rgba(110,185,255,.7);background:rgba(40,60,130,.9);color:#fff;font:700 14px sans-serif;cursor:pointer',fmt(p.stars)+' ⭐  →  $'+fmt(p.usd));
    b.onclick=async()=>{
      if(busy)return;
      if((e.getWallet().stars|0)<p.stars){
        msg.textContent='Не хватает ⭐: нужно '+fmt(p.stars);
        return;
      }
      busy=true;
      msg.textContent='Покупаю...';
      const r=await call({action:'buy',pack:p.id});
      if(r&&r.ok){
        await e.ensureWallet();
        msg.textContent='Куплено: +$'+fmt(p.usd);
      }else{
        msg.textContent=(r&&r.error==='poor')?'Не хватает ⭐':'Ошибка покупки ('+((r&&r.error)||'?')+')';
      }
      busy=false;
    };
    box.appendChild(b);
  });

  box.appendChild(msg);
  const x=mk('button','display:block;width:100%;padding:10px;border-radius:12px;border:0;background:rgba(255,255,255,.12);color:#fff;font:600 14px sans-serif;cursor:pointer','Закрыть');
  x.onclick=closeModal;
  box.appendChild(x);
  m.appendChild(box);
  document.body.appendChild(m);
}

function addButton(){
  const grp=document.getElementById('hudgrp');
  if(!grp||document.getElementById('hudstar'))return;
  const it=mk('div','display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;min-width:56px');
  it.id='hudstar';
  const b=mk('div',null,'⭐');
  b.className='hb';
  const c=mk('div','font-size:10px;font-weight:700;letter-spacing:.1px;color:#fff;text-shadow:0 1px 3px #000,0 0 6px rgba(110,185,255,.7);text-align:center;line-height:1.1','Донат');
  it.appendChild(b);
  it.appendChild(c);
  it.onclick=openModal;
  grp.appendChild(it);
}

const hud=document.getElementById('hud');
if(hud){
  new MutationObserver(addButton).observe(hud,{childList:true,subtree:true});
  addButton();
}
