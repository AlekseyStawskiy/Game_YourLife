import {getAuth} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

const V=window.__v||'0';
const URL_FN='https://hjxmgesnhnrtzxhxyshe.supabase.co/functions/v1/smooth-api';
const PACKS=[
  {id:'p67',stars:67,usd:1000},
  {id:'p335',stars:335,usd:5000},
  {id:'p670',stars:670,usd:10000},
  {id:'p3350',stars:3350,usd:50000}
];
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const tgApp=()=>(window.Telegram&&window.Telegram.WebApp)||null;

let eco=null;
async function getEco(){
  if(!eco)eco=await import('./economy.js?v='+V);
  return eco;
}

async function createInvoice(pack){
  const u=getAuth().currentUser;
  if(!u)return {ok:false,error:'auth'};
  try{
    const tok=await u.getIdToken();
    const r=await fetch(URL_FN,{method:'POST',headers:{'Authorization':'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({pack})});
    const d=await r.json().catch(()=>null);
    return d||{ok:false,error:'server'};
  }catch(e){
    return {ok:false,error:'net'};
  }
}

async function refreshAfterPay(before){
  const e=await getEco();
  for(const ms of [1500,2500,4000,6000,10000]){
    await new Promise(r=>setTimeout(r,ms));
    await e.ensureWallet();
    if((e.getWallet().usd|0)>before)return true;
  }
  return false;
}

function closeModal(){
  const m=document.getElementById('donmodal');
  if(m)m.remove();
}

function openModal(){
  closeModal();
  const m=document.createElement('div');
  m.id='donmodal';
  m.style.cssText='position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;font-family:sans-serif';
  m.onclick=ev=>{if(ev.target===m)closeModal()};
  const box=document.createElement('div');
  box.style.cssText='width:min(320px,90vw);box-sizing:border-box;padding:16px;border-radius:18px;background:rgba(21,27,58,.97);border:1px solid rgba(110,185,255,.6);color:#fff;box-shadow:0 4px 24px rgba(0,0,0,.6)';
  const h=document.createElement('div');
  h.textContent='⭐ Пополнить $';
  h.style.cssText='font:800 18px sans-serif;text-align:center;margin-bottom:10px';
  const msg=document.createElement('div');
  msg.style.cssText='min-height:18px;text-align:center;font:600 13px sans-serif;margin:8px 0;color:#9fd0ff';
  box.appendChild(h);
  let busy=false;
  PACKS.forEach(p=>{
    const b=document.createElement('button');
    b.textContent='$'+fmt(p.usd)+'  —  '+fmt(p.stars)+' ⭐';
    b.style.cssText='display:block;width:100%;margin:6px 0;padding:12px;border-radius:12px;border:1px solid rgba(110,185,255,.7);background:rgba(40,60,130,.9);color:#fff;font:700 15px sans-serif;cursor:pointer';
    b.onclick=async()=>{
      if(busy)return;
      const app=tgApp();
      if(!app||typeof app.openInvoice!=='function'){
        msg.textContent='Оплата доступна только из Telegram';
        return;
      }
      busy=true;
      msg.textContent='Создаю счёт...';
      const r=await createInvoice(p.id);
      if(!r||!r.ok||!r.url){
        msg.textContent='Не удалось создать счёт ('+((r&&r.error)||'?')+')';
        busy=false;
        return;
      }
      const e=await getEco();
      const before=e.getWallet().usd|0;
      try{
        app.openInvoice(r.url,async st=>{
          busy=false;
          if(st==='paid'){
            msg.textContent='Оплачено! Зачисляю...';
            const ok=await refreshAfterPay(before);
            msg.textContent=ok?'Готово! Баланс обновлён':'Платёж принят, баланс скоро обновится';
          }else if(st==='cancelled'){
            msg.textContent='Отменено';
          }else if(st==='failed'){
            msg.textContent='Платёж не прошёл';
          }else{
            msg.textContent='';
          }
        });
      }catch(err){
        msg.textContent='Не удалось открыть оплату';
        busy=false;
      }
    };
    box.appendChild(b);
  });
  box.appendChild(msg);
  const x=document.createElement('button');
  x.textContent='Закрыть';
  x.style.cssText='display:block;width:100%;padding:10px;border-radius:12px;border:0;background:rgba(255,255,255,.12);color:#fff;font:600 14px sans-serif;cursor:pointer';
  x.onclick=closeModal;
  box.appendChild(x);
  m.appendChild(box);
  document.body.appendChild(m);
}

function addButton(){
  const grp=document.getElementById('hudgrp');
  if(!grp||document.getElementById('hudstar'))return;
  const it=document.createElement('div');
  it.id='hudstar';
  it.style.cssText='display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;min-width:56px';
  const b=document.createElement('div');
  b.className='hb';
  b.textContent='⭐';
  const c=document.createElement('div');
  c.style.cssText='font-size:10px;font-weight:700;letter-spacing:.1px;color:#fff;text-shadow:0 1px 3px #000,0 0 6px rgba(110,185,255,.7);text-align:center;line-height:1.1';
  c.textContent='Донат';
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
