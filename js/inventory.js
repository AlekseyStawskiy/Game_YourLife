const V=window.__v||'0';
const {getUI}=await import('./i18n.js?v='+V);
const {HEADS,getHead}=await import('./character.js?v='+V);
const {getWallet,removeItem}=await import('./economy.js?v='+V);
const {ITEMS}=await import('./items.js?v='+V);
const {saveProfile}=await import('./auth.js?v='+V);

const L={
  ru:{inv:'Инвентарь',now:'Сейчас надето',start:'Стартовый образ',wear:'Одеть',worn:'Надето ✓',pick:'Выберите вещь в клетках',fail:'Не удалось сохранить образ',del:'Удалить',delc:'Нажмите ещё раз: удалится без возврата денег',delcs:'Нажмите ещё раз: стартовый образ будет удалён',needOne:'Сначала нужна хотя бы одна другая вещь',delfail:'Не удалось удалить вещь. Проверьте правила Firestore.'},
  en:{inv:'Inventory',now:'Currently worn',start:'Starting look',wear:'Wear',worn:'Worn ✓',pick:'Pick an item in the cells',fail:'Could not save the look',del:'Delete',delc:'Tap again: deleted with no refund',delcs:'Tap again: the starting look will be deleted',needOne:'You need at least one other item first',delfail:'Could not delete the item. Check the Firestore rules.'},
  uk:{inv:'Інвентар',now:'Зараз надягнено',start:'Початковий образ',wear:'Одягнути',worn:'Надягнено ✓',pick:'Оберіть реч у клітинках',fail:'Не вдалося зберегти образ',del:'Видалити',delc:'Натисніть ще раз: без повернення грошей',delcs:'Натисніть ще раз: початковий образ буде видалено',needOne:'Спочатку потрібна бодай одна інша реч',delfail:'Не вдалося видалити реч. Перевірте правила Firestore.'},
  de:{inv:'Inventar',now:'Aktuell getragen',start:'Start-Look',wear:'Anziehen',worn:'Getragen ✓',pick:'Wähle einen Gegenstand',fail:'Look konnte nicht gespeichert werden',del:'Löschen',delc:'Nochmal tippen: ohne Rückerstattung',delcs:'Nochmal tippen: Start-Look wird gelöscht',needOne:'Du brauchst zuerst einen anderen Gegenstand',delfail:'Gegenstand konnte nicht gelöscht werden. Prüfe die Firestore-Regeln.'},
  es:{inv:'Inventario',now:'Puesto ahora',start:'Aspecto inicial',wear:'Vestir',worn:'Puesto ✓',pick:'Elige un objeto en las casillas',fail:'No se pudo guardar el aspecto',del:'Eliminar',delc:'Toca otra vez: sin reembolso',delcs:'Toca otra vez: se eliminará el aspecto inicial',needOne:'Primero necesitas otro objeto',delfail:'No se pudo eliminar el objeto. Revisa las reglas de Firestore.'}
};
const tr=k=>{
  const d=L[getUI()]||L.en;
  return d[k]!==undefined?d[k]:L.en[k];
};
const nameOf=it=>(it.name&&(it.name[getUI()]||it.name.en))||it.id;

const SVG_X='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

function el(tag,css,txt){
  const e=document.createElement(tag);
  if(css)e.style.cssText=css;
  if(txt!==undefined)e.textContent=txt;
  return e;
}

async function lookOf(p,item){
  const g=p.gender;
  if(!item)return getHead(g,p.head);
  const f=(item.img&&(item.img[g]||item.img.m))||'';
  if(!f)return null;
  let i=HEADS[g].findIndex(h=>h.f===f);
  if(i<0){
    HEADS[g].push({f});
    i=HEADS[g].length-1;
  }
  return getHead(g,i);
}

const findItem=id=>ITEMS.find(it=>it.id===id)||null;
const ownedItems=()=>{
  const w=getWallet();
  return ITEMS.filter(it=>w.items&&w.items[it.id]===true);
};

export async function wornLook(p){
  if(!p||!p.wear)return null;
  const it=findItem(p.wear);
  const w=getWallet();
  if(!it||!(w.items&&w.items[it.id]===true))return null;
  const look=await lookOf(p,it);
  return look&&look.cut?look:null;
}

export async function applyWorn(p){
  const look=await wornLook(p);
  if(look&&window.game&&window.game.setSkin)window.game.setSkin(look.cut);
}

function fitDraw(cv,cut){
  const S=cv.width;
  const g=cv.getContext('2d');
  g.clearRect(0,0,S,S);
  if(!cut)return;
  const k=Math.min(S/cut.width,S/cut.height);
  const w=cut.width*k,h=cut.height*k;
  g.drawImage(cut,(S-w)/2,S-h,w,h);
}

let opened=false;

export function openInventory(p,onLook){
  if(opened)return;
  opened=true;

  const o=el('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:64;background:radial-gradient(ellipse at 30% 30%,#17235a 0%,#0a0f26 60%,#04060f 100%);padding:calc(env(safe-area-inset-top,0px) + 12px) 12px calc(env(safe-area-inset-bottom,0px) + 12px);box-sizing:border-box;display:flex;flex-direction:column;gap:10px;font-family:sans-serif;color:#fff');
  const head=el('div','display:flex;align-items:center;justify-content:space-between');
  head.appendChild(el('div','font:700 24px sans-serif',tr('inv')));
  const x=el('button','width:46px;height:46px;border-radius:14px;border:1px solid rgba(110,185,255,0.6);background:rgba(30,45,110,0.7);display:flex;align-items:center;justify-content:center;padding:0');
  x.innerHTML=SVG_X;
  head.appendChild(x);
  o.appendChild(head);

  const row=el('div','flex:1;min-height:0;display:flex;gap:12px');
  o.appendChild(row);

  const left=el('div','flex:0 0 42%;min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px;border-radius:18px;background:rgba(14,22,60,0.75);border:1px solid rgba(110,185,255,0.35);box-sizing:border-box');
  left.appendChild(el('div','font:600 14px sans-serif;color:#9fb0e8',tr('now')));
  const pvWrap=el('div','flex:1;min-height:0;width:100%;display:flex;align-items:flex-end;justify-content:center');
  const pv=document.createElement('canvas');
  pv.style.cssText='max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 0 14px rgba(110,185,255,0.45))';
  pv.width=10;pv.height=10;
  pvWrap.appendChild(pv);
  left.appendChild(pvWrap);
  const pvName=el('div','font:700 16px sans-serif;text-align:center');
  left.appendChild(pvName);
  row.appendChild(left);

  const right=el('div','flex:1;min-width:0;display:flex;flex-direction:column;gap:10px');
  const grid=el('div','flex:1;min-height:0;overflow-y:auto;touch-action:pan-y;display:grid;grid-template-columns:repeat(2,1fr);gap:10px;align-content:start;padding:2px');
  right.appendChild(grid);
  const msg=el('div','font:600 13px sans-serif;color:#ff9a9a;min-height:16px;text-align:center');
  const btn=el('button','padding:15px;border-radius:14px;border:0;font:700 18px sans-serif;color:#0a0f1e;background:#66b3ff');
  const delBtn=el('button','padding:12px;border-radius:14px;border:1px solid rgba(255,110,110,0.8);font:700 15px sans-serif;color:#ff9a9a;background:rgba(80,20,30,0.45);display:none');
  right.appendChild(msg);
  right.appendChild(btn);
  right.appendChild(delBtn);
  row.appendChild(right);

  let sel=null,busy=false,armed=false;
  const cells=[];

  function nameOfSel(item){return item?nameOf(item):tr('start')}
  const wornItem=()=>p.wear?findItem(p.wear):null;
  const startSel=()=>sel===null&&!p.noStart;

  async function showWorn(){
    const it=wornItem();
    const look=await lookOf(p,it)||await lookOf(p,null);
    if(look&&look.cut){
      pv.width=look.cut.width;
      pv.height=look.cut.height;
      const g=pv.getContext('2d');
      g.clearRect(0,0,pv.width,pv.height);
      g.drawImage(look.cut,0,0);
    }
    pvName.textContent=nameOfSel(it);
  }

  function refresh(){
    const wi=wornItem();
    cells.forEach(c=>{
      const isSel=c.item===sel&&c.real;
      const isWorn=c.real&&c.item===wi;
      c.box.style.borderColor=isSel?'#66b3ff':'rgba(110,185,255,0.3)';
      c.box.style.boxShadow=isSel?'0 0 12px rgba(102,179,255,0.8)':'none';
      if(c.badge)c.badge.style.display=isWorn?'flex':'none';
    });
    if(sel===wi){
      btn.textContent=tr('worn');
      btn.disabled=true;
      btn.style.opacity='0.6';
    }else{
      btn.textContent=tr('wear');
      btn.disabled=false;
      btn.style.opacity='1';
    }
    delBtn.style.display=(sel||startSel())?'block':'none';
    delBtn.textContent=armed?(sel?tr('delc'):tr('delcs')):'\uD83D\uDDD1 '+tr('del');
    delBtn.disabled=busy;
  }

  function buildCells(){
    grid.innerHTML='';
    cells.length=0;
    const base=p.noStart?[]:[{item:null,real:true}];
    const list=base.concat(ownedItems().map(it=>({item:it,real:true})));
    const total=Math.max(8,Math.ceil(list.length/2)*2);
    for(let i=0;i<total;i++){
      const d=list[i]||{item:null,real:false};
      const box=el('div','position:relative;aspect-ratio:1/1;border-radius:14px;border:1px solid rgba(110,185,255,0.3);background:rgba(20,30,80,0.7);overflow:hidden;display:flex;align-items:flex-end;justify-content:center');
      const c={item:d.item,real:d.real,box,badge:null};
      if(d.real){
        const cv=document.createElement('canvas');
        cv.width=cv.height=200;
        cv.style.cssText='width:100%;height:100%;display:block';
        box.appendChild(cv);
        lookOf(p,d.item).then(look=>{if(look&&look.cut)fitDraw(cv,look.cut)});
        const lab=el('div','position:absolute;left:0;right:0;bottom:0;padding:3px 4px;background:rgba(5,8,25,0.78);font:600 12px sans-serif;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis',nameOfSel(d.item));
        box.appendChild(lab);
        const b=el('div','position:absolute;top:5px;right:5px;width:22px;height:22px;border-radius:50%;background:#2fb36a;display:none;align-items:center;justify-content:center;font:700 14px sans-serif','\u2713');
        box.appendChild(b);
        c.badge=b;
        box.onclick=()=>{
          if(busy)return;
          sel=d.item;
          armed=false;
          msg.textContent='';
          refresh();
        };
      }else{
        box.style.borderStyle='dashed';
        box.style.opacity='0.45';
      }
      cells.push(c);
      grid.appendChild(box);
    }
  }

  btn.onclick=async()=>{
    if(busy||sel===wornItem())return;
    busy=true;
    btn.disabled=true;
    msg.textContent='';
    const look=await lookOf(p,sel);
    if(!look||!look.cut){
      busy=false;
      refresh();
      msg.textContent=tr('fail');
      return;
    }
    if(window.game&&window.game.setSkin)window.game.setSkin(look.cut);
    if(onLook)onLook(look);
    p.wear=sel?sel.id:'';
    await showWorn();
    refresh();
    try{
      await saveProfile({wear:p.wear});
    }catch(e){
      msg.textContent=tr('fail');
    }
    busy=false;
    refresh();
  };

  delBtn.onclick=async()=>{
    if(busy)return;
    if(!sel&&!startSel())return;
    if(!sel&&!ownedItems().length){
      armed=false;
      msg.textContent=tr('needOne');
      refresh();
      return;
    }
    if(!armed){
      armed=true;
      refresh();
      setTimeout(()=>{if(armed&&!busy){armed=false;refresh()}},4000);
      return;
    }
    armed=false;
    busy=true;
    msg.textContent='';
    refresh();
    if(!sel){
      const first=ownedItems()[0];
      p.noStart=true;
      try{
        await saveProfile({noStart:true});
      }catch(e){
        p.noStart=false;
        busy=false;
        msg.textContent=tr('delfail');
        buildCells();
        refresh();
        return;
      }
      if(wornItem()===null&&first){
        const look=await lookOf(p,first);
        if(look&&look.cut){
          if(window.game&&window.game.setSkin)window.game.setSkin(look.cut);
          if(onLook)onLook(look);
          p.wear=first.id;
          try{
            await saveProfile({wear:p.wear});
          }catch(e){
            msg.textContent=tr('fail');
          }
        }
      }
      sel=wornItem();
      buildCells();
      await showWorn();
      busy=false;
      refresh();
      return;
    }
    const it=sel;
    const wasWorn=wornItem()===it;
    const r=await removeItem(it.id);
    if(!r.ok){
      busy=false;
      msg.textContent=tr('delfail');
      refresh();
      return;
    }
    if(wasWorn){
      const look=await lookOf(p,null);
      if(look&&look.cut){
        if(window.game&&window.game.setSkin)window.game.setSkin(look.cut);
        if(onLook)onLook(look);
      }
      p.wear='';
      try{
        await saveProfile({wear:''});
      }catch(e){
        msg.textContent=tr('fail');
      }
    }
    if(p.noStart&&!ownedItems().length){
      p.noStart=false;
      try{
        await saveProfile({noStart:false});
      }catch(e){}
    }
    sel=wornItem();
    buildCells();
    await showWorn();
    busy=false;
    refresh();
  };

  function close(){
    if(o.parentNode)o.parentNode.removeChild(o);
    opened=false;
  }
  x.onclick=close;

  sel=wornItem();
  buildCells();
  document.body.appendChild(o);
  showWorn();
  refresh();
}
