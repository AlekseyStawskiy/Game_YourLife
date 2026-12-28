const V=window.__v||'0';
const {getUI}=await import('./i18n.js?v='+V);
const {sheet,BTN}=await import('./util.js?v='+V);

const L={
  ru:{title:'Развлечения',casino:'Казино',sub:'5 игр на ваши $'},
  en:{title:'Entertainment',casino:'Casino',sub:'5 games for your $'},
  uk:{title:'Розваги',casino:'Казино',sub:'5 ігор на ваші $'},
  de:{title:'Unterhaltung',casino:'Casino',sub:'5 Spiele um dein $'},
  es:{title:'Entretenimiento',casino:'Casino',sub:'5 juegos con tu $'}
};
const tr=k=>{
  const d=L[getUI()]||L.en;
  return d[k]!==undefined?d[k]:L.en[k];
};

export const FUN=[
  {id:'casino',loc:'casino',icon:'🎰',nameKey:'casino',img:'Фото загрузка/0dce4891702b26a5ec6e566e4e8e797d.jpg'}
];

function icon(j){
  const box=document.createElement('span');
  box.style.cssText='flex:none;width:96px;height:76px;border-radius:12px;overflow:hidden;border:1px solid rgba(255,120,220,0.7);background:#0a0f1e;display:flex;align-items:center;justify-content:center';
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
  return box;
}

export function openFun(onPick){
  const sh=sheet(tr('title'));
  const items=[];
  FUN.forEach(j=>{
    const b=document.createElement('button');
    b.style.cssText=BTN+';display:flex;align-items:center;gap:14px';
    const col=document.createElement('span');
    col.style.cssText='display:flex;flex-direction:column;gap:3px';
    const nm=document.createElement('span');
    nm.textContent=j.icon+' '+tr(j.nameKey);
    nm.style.cssText='font:700 18px sans-serif;color:#fff';
    const sub=document.createElement('span');
    sub.textContent=tr('sub');
    sub.style.cssText='font:400 13px sans-serif;color:#8c97c9';
    col.appendChild(nm);
    col.appendChild(sub);
    b.appendChild(icon(j));
    b.appendChild(col);
    b.onclick=()=>{
      sh.close();
      onPick(j);
    };
    sh.card.appendChild(b);
    items.push({loc:j.loc,el:b});
  });
  import('./counts.js?v='+V).then(m=>m.liveCounts(sh.card,items)).catch(()=>{});
}
