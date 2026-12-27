const V=window.__v||'0';
const {t,getUI}=await import('./i18n.js?v='+V);
const {$}=await import('./util.js?v='+V);

const CAP='font-size:12px;font-weight:700;letter-spacing:.3px;color:#fff;text-shadow:0 1px 4px #000,0 0 8px rgba(110,185,255,.85)';
const GRP='display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer';
const INV={ru:'Инвентарь',en:'Inventory',uk:'Інвентар',de:'Inventar',es:'Inventario'};
const FRN={ru:'Друзья',en:'Friends',uk:'Друзі',de:'Freunde',es:'Amigos'};
const MSN={ru:'Сообщения',en:'Messages',uk:'Повідомлення',de:'Nachrichten',es:'Mensajes'};

let W={usd:0};
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');

function pill(){
  const d=document.createElement('div');
  d.style.cssText='display:flex;align-items:center;gap:8px;padding:5px 12px;border-radius:14px;background:rgba(21,27,58,0.88);border:1px solid rgba(110,185,255,0.55);color:#fff;font:700 14px sans-serif;box-shadow:0 2px 8px rgba(0,0,0,0.45)';
  return d;
}

function renderStats(){
  let s=$('stats');
  if(!s){
    s=document.createElement('div');
    s.id='stats';
    s.style.cssText='position:fixed;left:88px;top:calc(env(safe-area-inset-top,0px) + 14px);z-index:20;display:flex;flex-direction:column;gap:6px;pointer-events:none;font-family:sans-serif';
    document.body.appendChild(s);
  }
  s.innerHTML='';
  const a=pill();
  a.textContent='💵 '+fmt(W.usd);
  s.appendChild(a);
}

export function setWallet(w){
  W=w;
  renderStats();
}

export function setAvatar(url){
  const a=$('hudav');
  if(a&&a.tagName==='IMG'&&url)a.src=url;
}

export function buildHud({p,avatar,onProfile,onMap,onInv,onFriends,onMessages}){
  const hud=$('hud');
  hud.innerHTML='';
  hud.style.gap='14px';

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

  const mp=document.createElement('div');
  mp.style.cssText=GRP;
  const mb=document.createElement('div');
  mb.className='hb';
  mb.style.fontSize='28px';
  mb.textContent='🌍';
  const mcap=document.createElement('div');
  mcap.id='hmapcap';
  mcap.style.cssText=CAP;
  mcap.textContent=t('map');
  mp.appendChild(mb);
  mp.appendChild(mcap);
  mp.onclick=onMap;
  hud.appendChild(mp);

  if(onInv){
    const iv=document.createElement('div');
    iv.style.cssText=GRP;
    const ib=document.createElement('div');
    ib.className='hb';
    ib.style.fontSize='28px';
    ib.textContent='🎒';
    const icap=document.createElement('div');
    icap.style.cssText=CAP;
    icap.textContent=INV[getUI()]||INV.en;
    iv.appendChild(ib);
    iv.appendChild(icap);
    iv.onclick=onInv;
    hud.appendChild(iv);
  }

  if(onFriends){
    const fr=document.createElement('div');
    fr.style.cssText=GRP;
    const fb=document.createElement('div');
    fb.className='hb';
    fb.style.fontSize='28px';
    fb.textContent='👥';
    const fcap=document.createElement('div');
    fcap.style.cssText=CAP;
    fcap.textContent=FRN[getUI()]||FRN.en;
    fr.appendChild(fb);
    fr.appendChild(fcap);
    fr.onclick=onFriends;
    hud.appendChild(fr);
  }

  if(onMessages){
    const ms=document.createElement('div');
    ms.id='hudmsg';
    ms.style.cssText=GRP+';position:relative';
    const mgb=document.createElement('div');
    mgb.className='hb';
    mgb.style.fontSize='28px';
    mgb.textContent='💬';
    const mgc=document.createElement('div');
    mgc.style.cssText=CAP;
    mgc.textContent=MSN[getUI()]||MSN.en;
    ms.appendChild(mgb);
    ms.appendChild(mgc);
    ms.onclick=onMessages;
    hud.appendChild(ms);
  }

  const n=document.createElement('span');
  n.textContent=p.name;
  n.style.display='none';
  hud.appendChild(n);
  hud.style.display='flex';
  renderStats();
}
