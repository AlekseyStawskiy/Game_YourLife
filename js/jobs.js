const V=window.__v||'0';
const {t}=await import('./i18n.js?v='+V);
const {sheet,BTN}=await import('./util.js?v='+V);
const {getJobLevel,shiftsToNext,payTiers,JOB_MAX}=await import('./economy.js?v='+V);

export const JOBS=[
  {id:'restaurant',loc:'restaurant',icon:'🍽️',nameKey:'job_waiter'},
  {id:'garden',loc:'garden',icon:'🌿',nameKey:'job_gardener'}
];

export function openJobs(onStart){
  const sh=sheet(t('jobs'));
  JOBS.forEach(j=>{
    const lvl=getJobLevel(j.id);
    const pay=payTiers(j.id,lvl)[0];
    const b=document.createElement('button');
    b.style.cssText=BTN+';display:flex;align-items:center;gap:14px';
    const ico=document.createElement('span');
    ico.textContent=j.icon;
    ico.style.cssText='font-size:30px;line-height:1';
    const col=document.createElement('span');
    col.style.cssText='display:flex;flex-direction:column;gap:3px';
    const nm=document.createElement('span');
    nm.textContent=t(j.nameKey)+' · '+t('level')+' '+lvl+'/'+JOB_MAX;
    nm.style.cssText='font:700 17px sans-serif;color:#fff';
    const sub=document.createElement('span');
    sub.textContent=t('job_pay').replace('{n}',pay);
    sub.style.cssText='font:400 13px sans-serif;color:#8c97c9';
    const nx=document.createElement('span');
    const left=shiftsToNext(j.id);
    nx.textContent=left>0?t('job_next').replace('{n}',left):t('job_max');
    nx.style.cssText='font:400 12px sans-serif;color:#7fd39a';
    col.appendChild(nm);
    col.appendChild(sub);
    col.appendChild(nx);
    b.appendChild(ico);
    b.appendChild(col);
    b.onclick=()=>{
      sh.close();
      onStart(j);
    };
    sh.card.appendChild(b);
  });
}
