const V=window.__v||'0';
const {t,getUI}=await import('./i18n.js?v='+V);
const {$}=await import('./util.js?v='+V);

const CAP='font-size:11px;font-weight:700;letter-spacing:.2px;color:#fff;text-shadow:0 1px 4px #000,0 0 8px rgba(110,185,255,.85)';
const CAPG='font-size:10px;font-weight:700;letter-spacing:.1px;color:#fff;text-shadow:0 1px 3px #000,0 0 6px rgba(110,185,255,.7);text-align:center;line-height:1.1';
const GRP='display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer';
const GI='display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;min-width:56px';
const INV={ru:'Инвентарь',en:'Inventory',uk:'Інвентар',de:'Inventar',es:'Inventario'};
const FRN={ru:'Друзья',en:'Friends',uk:'Друзі',de:'Freunde',es:'Amigos'};
const MSN={ru:'Сообщения',en:'Messages',uk:'Повідомлення',de:'Nachrichten',es:'Mensajes'};
const NTF={ru:'Уведомления',en:'Alerts',uk:'Сповіщення',de:'Hinweise',es:'Avisos'};
const HK='yl_hud_hidden';

const st=document.createElement('style');
st.textContent='#hud{left:8px!important;gap:8px!important}#hud #hudav{width:48px!important;height:48px!important}#hud #hudgrp .hb{width:38px!important;height:38px!important;font-size:20px!important;box-shadow:0 0 10px rgba(110,185,255,.55),0 2px 6px rgba(0,0,0,.5)!important}@keyframes ylMoneyPop{0%{opacity:0;transform:translateY(6px)}15%{opacity:1;transform:translateY(0)}75%{opacity:1;transform:translateY(-10px)}100%{opacity:0;transform:translateY(-18px)}}';
document.head.appendChild(st);

let W={usd:0};
let shown=null,last=null,anim=0;
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');

function pill(){
  const d=document.createElement('div');
  d.style.cssText='display:flex;align-items:center;gap:8px;padding:5px 12px;border-radius:14px;background:rgba(21,27,58,0.88);border:1px solid rgba(110,185,255,0.55);color:#fff;font:700 14px sans-serif;box-shadow:0 2px 8px rgba(0,0,0,0.45)';
  return d;
}

function renderStats(){
  let s=$('stats');
  const hud=$('hud'),grp=$('hudgrp');
  if(!s){
    s=document.createElement('div');
    s.id='stats';
  }
  const inHud=!!(hud&&grp&&grp.parentNode===hud);
  if(inHud){
    s.style.cssText='align-self:center;display:flex;flex-direction:column;gap:3px;pointer-events:none;font-family:sans-serif';
    if(s.parentNode!==hud||s.nextSibling!==grp)hud.insertBefore(s,grp);
  }else{
    s.style.cssText='position:fixed;left:88px;top:calc(env(safe-area-inset-top,0px) + 14px);z-index:20;display:flex;flex-direction:column;gap:6px;pointer-events:none;font-family:sans-serif';
    if(s.parentNode!==document.body)document.body.appendChild(s);
  }
  s.innerHTML='';
  const a=pill();
  if(inHud){
    a.style.padding='3px 6px';
    a.style.gap='3px';
    a.style.font='700 10px sans-serif';
    a.style.borderRadius='11px';
  }
  const v=(shown===null)?(Number(W.usd)||0):shown;
  a.textContent='💵 '+fmt(Math.round(v));
  s.appendChild(a);
  const sv=Math.round(Number(W.stars)||0);
  if(sv>0){
    const b=pill();
    if(inHud){
      b.style.padding='3px 6px';
      b.style.gap='3px';
      b.style.font='700 10px sans-serif';
      b.style.borderRadius='11px';
    }
    b.textContent='⭐ '+fmt(sv);
    s.appendChild(b);
  }
}

function popDelta(d){
  const s=$('stats');
  const p=s&&s.firstChild;
  if(!p||!p.getBoundingClientRect)return;
  const r=p.getBoundingClientRect();
  const n=document.createElement('div');
  n.textContent=(d>0?'+$':'−$')+fmt(Math.abs(Math.round(d)));
  n.style.cssText='position:fixed;left:'+Math.round(r.left)+'px;top:'+Math.round(r.bottom+4)+'px;z-index:60;pointer-events:none;font:800 16px sans-serif;color:'+(d>0?'#7dff8a':'#ff6a6a')+';text-shadow:0 1px 4px #000,0 0 8px rgba(0,0,0,.8);animation:ylMoneyPop 1.5s ease-out forwards;white-space:nowrap';
  document.body.appendChild(n);
  setTimeout(()=>{if(n.parentNode)n.parentNode.removeChild(n)},1600);
}

export function setWallet(w){
  W=w;
  const target=Number(w&&w.usd)||0;
  if(last===null||shown===null){
    last=target;
    shown=target;
    renderStats();
    return;
  }
  if(target===last){
    renderStats();
    return;
  }
  const d=target-last;
  last=target;
  popDelta(d);
  cancelAnimationFrame(anim);
  const from=shown,t0=performance.now(),dur=700;
  const step=()=>{
    const u=Math.min(1,(performance.now()-t0)/dur);
    const e=1-Math.pow(1-u,3);
    shown=u>=1?target:from+(target-from)*e;
    renderStats();
    if(u<1)anim=requestAnimationFrame(step);
  };
  step();
}

export function setAvatar(url){
  const a=$('hudav');
  if(a&&a.tagName==='IMG'&&url)a.src=url;
}

export function buildHud({p,avatar,onProfile,onMap,onInv,onFriends,onMessages,onNotif}){
  const hud=$('hud');
  hud.innerHTML='';
  hud.style.gap='8px';

  const prof=document.createElement('div');
  prof.style.cssText=GRP;
  let av;
  if(avatar){
    av=document.createElement('img');
    av.id='hudav';
    av.src=avatar;
    av.alt='';
  }else{
    av=document.createElement('div');
    av.className='hb';
    av.textContent=(p.name||'?').slice(0,1).toUpperCase();
  }
  const cap=document.createElement('div');
  cap.id='hudcap';
  cap.style.cssText=CAP;
  cap.textContent=t('profile');
  prof.appendChild(av);
  prof.appendChild(cap);
  prof.onclick=onProfile;
  hud.appendChild(prof);

  const grp=document.createElement('div');
  grp.id='hudgrp';
  grp.style.cssText='display:flex;flex-direction:column;gap:10px;align-items:center;padding:8px 6px;border-radius:20px;box-sizing:border-box;background:rgba(10,16,48,0.38);border:1px solid rgba(110,185,255,0.5);box-shadow:inset 0 0 14px rgba(110,185,255,0.1),0 0 12px rgba(110,185,255,0.18);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)';
  hud.appendChild(grp);

  const mp=document.createElement('div');
  mp.style.cssText=GI;
  const mb=document.createElement('div');
  mb.className='hb';
  mb.textContent='🌍';
  const mcap=document.createElement('div');
  mcap.id='hmapcap';
  mcap.style.cssText=CAPG;
  mcap.textContent=t('map');
  mp.appendChild(mb);
  mp.appendChild(mcap);
  mp.onclick=onMap;
  grp.appendChild(mp);

  if(onInv){
    const iv=document.createElement('div');
    iv.style.cssText=GI;
    const ib=document.createElement('div');
    ib.className='hb';
    ib.textContent='🎒';
    const icap=document.createElement('div');
    icap.style.cssText=CAPG;
    icap.textContent=INV[getUI()]||INV.en;
    iv.appendChild(ib);
    iv.appendChild(icap);
    iv.onclick=onInv;
    grp.appendChild(iv);
  }

  if(onFriends){
    const fr=document.createElement('div');
    fr.style.cssText=GI;
    const fb=document.createElement('div');
    fb.className='hb';
    fb.textContent='👥';
    const fcap=document.createElement('div');
    fcap.style.cssText=CAPG;
    fcap.textContent=FRN[getUI()]||FRN.en;
    fr.appendChild(fb);
    fr.appendChild(fcap);
    fr.onclick=onFriends;
    grp.appendChild(fr);
  }

  if(onMessages){
    const ms=document.createElement('div');
    ms.id='hudmsg';
    ms.style.cssText=GI+';position:relative';
    const mgb=document.createElement('div');
    mgb.className='hb';
    mgb.textContent='💬';
    const mgc=document.createElement('div');
    mgc.style.cssText=CAPG;
    mgc.textContent=MSN[getUI()]||MSN.en;
    ms.appendChild(mgb);
    ms.appendChild(mgc);
    ms.onclick=onMessages;
    grp.appendChild(ms);
  }

  if(onNotif){
    const nt=document.createElement('div');
    nt.id='hudnot';
    nt.style.cssText=GI+';position:relative';
    const nb=document.createElement('div');
    nb.className='hb';
    nb.textContent='🔔';
    const nc=document.createElement('div');
    nc.style.cssText=CAPG;
    nc.textContent=NTF[getUI()]||NTF.en;
    nt.appendChild(nb);
    nt.appendChild(nc);
    nt.onclick=onNotif;
    grp.appendChild(nt);
  }

  const tog=document.createElement('div');
  tog.id='hudtog';
  tog.style.cssText='position:relative;flex:none;align-self:center;width:32px;height:32px;border-radius:50%;box-sizing:border-box;border:1px solid rgba(110,185,255,0.75);background:rgba(21,27,58,0.9);color:#fff;font:800 19px/28px sans-serif;text-align:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,0.5);user-select:none';
  const tb=document.createElement('div');
  tb.style.cssText='position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:9px;background:#ff3b4a;color:#fff;font:800 11px/18px sans-serif;text-align:center;pointer-events:none;display:none';
  const ar=document.createElement('div');
  tog.appendChild(ar);
  tog.appendChild(tb);
  hud.appendChild(tog);

  let hidden=false;
  try{hidden=localStorage.getItem(HK)==='1'}catch(e){}
  const cnt=id=>{
    const b=document.getElementById(id);
    return b?(Number(b.textContent)||0):0;
  };
  const unread=()=>cnt('hudmsgb')+cnt('hudnotb');
  const sync=()=>{
    grp.style.display=hidden?'none':'flex';
    ar.textContent=hidden?'\u203a':'\u2039';
    const n=unread();
    tb.textContent=String(n);
    tb.style.display=(hidden&&n>0)?'block':'none';
  };
  tog.onclick=()=>{
    hidden=!hidden;
    try{localStorage.setItem(HK,hidden?'1':'0')}catch(e){}
    sync();
  };
  if(typeof MutationObserver!=='undefined'){
    new MutationObserver(sync).observe(grp,{childList:true,subtree:true,characterData:true,attributes:true});
  }
  sync();

  const n=document.createElement('span');
  n.textContent=p.name;
  n.style.display='none';
  hud.appendChild(n);
  hud.style.display='flex';
  renderStats();
}
