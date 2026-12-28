const V=window.__v||'0';
const {t}=await import('./i18n.js?v='+V);
const {sheet,BTN}=await import('./util.js?v='+V);
const {getJobLevel,shiftsToNext,payTiers,JOB_MAX}=await import('./economy.js?v='+V);

export const JOBS=[
  {id:'restaurant',loc:'restaurant',icon:'🍽️',nameKey:'job_waiter',img:'Фото загрузка/c4d121f3609f0546109de3ed021b88f8.jpg'},
  {id:'garden',loc:'garden',icon:'🌿',nameKey:'job_gardener',img:'Фото загрузка/3a423e80a6f352066d24cb657ee3ad58.jpg'}
];

function jobIcon(j){
  const box=document.createElement('span');
  if(j.img){
    box.style.cssText='flex:none;width:76px;height:76px;border-radius:12px;overflow:hidden;border:1px solid rgba(110,185,255,0.55);background:#0a0f1e;display:flex;align-items:center;justify-content:center';
    const im=document.createElement('img');
    im.alt='';
    im.src=encodeURI(j.img)+'?v='+V;
    im.style.cssText='display:block;width:100%;height:100%;object-fit:cover';
    im.onerror=()=>{
      if(im.parentNode)im.parentNode.removeChild(im);
      box.textContent=j.icon;
      box.style.fontSize='34px';
    };
    box.appendChild(im);
  }else{
    box.textContent=j.icon;
    box.style.cssText='flex:none;width:76px;display:flex;align-items:center;justify-content:center;font-size:34px;line-height:1';
  }
  return box;
}

export function openJobs(onStart){
  const sh=sheet(t('jobs'));
  const items=[];
  JOBS.forEach(j=>{
    const lvl=getJobLevel(j.id);
    const pay=payTiers(j.id,lvl)[0];
    const b=document.createElement('button');
    b.style.cssText=BTN+';display:flex;align-items:center;gap:14px';
    const ico=jobIcon(j);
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
    items.push({loc:j.loc,el:b});
  });
  import('./counts.js?v='+V).then(m=>m.liveCounts(sh.card,items)).catch(()=>{});
}
