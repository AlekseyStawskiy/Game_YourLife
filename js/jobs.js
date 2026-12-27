const V=window.__v||'0';
const {t}=await import('./i18n.js?v='+V);
const {sheet,BTN}=await import('./util.js?v='+V);
const {getWallet}=await import('./economy.js?v='+V);

export const JOBS=[
  {id:'restaurant',loc:'restaurant',icon:'🍽️',minLevel:1,nameKey:'job_waiter',infoKey:'job_info'},
  {id:'garden',loc:'garden',icon:'🌿',minLevel:2,nameKey:'job_gardener',infoKey:'job_info_garden'}
];

export function openJobs(onStart){
  const w=getWallet();
  const sh=sheet(t('jobs'));
  JOBS.forEach(j=>{
    const ok=w.level>=j.minLevel;
    const b=document.createElement('button');
    b.style.cssText=BTN+';display:flex;align-items:center;gap:14px'+(ok?'':';opacity:0.55');
    const ico=document.createElement('span');
    ico.textContent=ok?j.icon:'🔒';
    ico.style.cssText='font-size:30px;line-height:1';
    const col=document.createElement('span');
    col.style.cssText='display:flex;flex-direction:column;gap:3px';
    const nm=document.createElement('span');
    nm.textContent=t(j.nameKey)+' · '+t('level')+' '+j.minLevel;
    nm.style.cssText='font:700 17px sans-serif;color:#fff';
    const sub=document.createElement('span');
    sub.textContent=ok?t(j.infoKey):t('need_level')+' '+j.minLevel;
    sub.style.cssText='font:400 13px sans-serif;color:#8c97c9';
    col.appendChild(nm);
    col.appendChild(sub);
    b.appendChild(ico);
    b.appendChild(col);
    b.onclick=()=>{
      if(!ok)return;
      sh.close();
      onStart(j);
    };
    sh.card.appendChild(b);
  });
}
