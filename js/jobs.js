const V=window.__v||'0';
const {t}=await import('./i18n.js?v='+V);
const {sheet,BTN}=await import('./util.js?v='+V);
const {getWallet}=await import('./economy.js?v='+V);

export const JOBS=[
  {id:'restaurant',icon:'🍔',minLevel:1,nameKey:'job_restaurant'}
];

function txt(s,css){
  const d=document.createElement('div');
  d.textContent=s;
  d.style.cssText=css;
  return d;
}

export function openJobs(){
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
    nm.textContent=t(j.nameKey);
    nm.style.cssText='font:700 17px sans-serif;color:#fff';
    const sub=document.createElement('span');
    sub.textContent=ok?t('job_info'):t('need_level')+' '+j.minLevel;
    sub.style.cssText='font:400 13px sans-serif;color:#8c97c9';
    col.appendChild(nm);
    col.appendChild(sub);
    b.appendChild(ico);
    b.appendChild(col);
    b.onclick=()=>{
      if(!ok)return;
      sh.close();
      const s2=sheet(t(j.nameKey));
      s2.card.appendChild(txt(t('job_info'),'color:#cfd8ff;font:500 15px sans-serif;text-align:center'));
      s2.card.appendChild(txt(t('soon'),'color:#ffd166;font:700 16px sans-serif;text-align:center'));
    };
    sh.card.appendChild(b);
  });
}
