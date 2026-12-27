const V=window.__v||'0';
const {t}=await import('./i18n.js?v='+V);
const {$}=await import('./util.js?v='+V);
const {LEVEL_STEP,MAX_LEVEL}=await import('./economy.js?v='+V);

const CAP='font-size:12px;font-weight:700;letter-spacing:.3px;color:#fff;text-shadow:0 1px 4px #000,0 0 8px rgba(110,185,255,.85)';
const GRP='display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer';

let W={usd:0,level:1,shifts:0};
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
  const b=pill();
  const lv=document.createElement('span');
  lv.textContent=t('level')+' '+W.level;
  b.appendChild(lv);
  const inLvl=W.level>=MAX_LEVEL?LEVEL_STEP:Math.max(0,W.shifts-(W.level-1)*LEVEL_STEP);
  const bar=document.createElement('span');
  bar.style.cssText='display:block;width:54px;height:6px;border-radius:3px;background:rgba(255,255,255,0.18);overflow:hidden';
  const fill=document.createElement('span');
  fill.style.cssText='display:block;height:100%;width:'+Math.min(100,inLvl/LEVEL_STEP*100)+'%;background:linear-gradient(90deg,#3e8bff,#66b3ff)';
  bar.appendChild(fill);
  b.appendChild(bar);
  const tx=document.createElement('span');
  tx.style.cssText='font:600 12px sans-serif;color:#cfd8ff';
  tx.textContent=W.level>=MAX_LEVEL?'MAX':inLvl+'/'+LEVEL_STEP;
  b.appendChild(tx);
  s.appendChild(a);
  s.appendChild(b);
}

new MutationObserver(()=>renderStats()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

export function setWallet(w){
  W=w;
  renderStats();
}

export function buildHud({p,avatar,onProfile,onMap}){
  const hud=$('hud');
  hud.innerHTML='';
  hud.style.gap='14px';

  const prof=document.createElement('div');
  prof.style.cssText=GRP;
  let av;
  if(avatar){
    av=document.createElement('img');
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

  const n=document.createElement('span');
  n.textContent=p.name;
  n.style.display='none';
  hud.appendChild(n);
  hud.style.display='flex';
  renderStats();
}
