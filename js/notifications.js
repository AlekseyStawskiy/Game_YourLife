import {doc,setDoc,deleteDoc,collection,onSnapshot,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const V=window.__v||'0';
const {getDb,getUid}=await import('./auth.js?v='+V);
const {getUI}=await import('./i18n.js?v='+V);

const TX={
  ru:{title:'Уведомления',empty:'Уведомлений пока нет',want:'хочет добавить вас в друзья',acc:'Принять',dec:'Отклонить',err:'Нет связи, попробуйте ещё раз',perm:'Нет доступа: правила базы не обновлены',done:'Вы теперь друзья ✓'},
  uk:{title:'Сповіщення',empty:'Сповіщень поки немає',want:'хоче додати вас у друзі',acc:'Прийняти',dec:'Відхилити',err:'Немає звʼязку, спробуйте ще раз',perm:'Немає доступу: правила бази не оновлені',done:'Ви тепер друзі ✓'},
  en:{title:'Notifications',empty:'No notifications yet',want:'wants to add you as a friend',acc:'Accept',dec:'Decline',err:'No connection, try again',perm:'No access: database rules are not updated',done:'You are now friends ✓'}
};
const tx=k=>{
  const d=TX[getUI()]||TX.en;
  return d[k]||TX.en[k];
};
const mk=(tag,css,txt)=>{
  const e=document.createElement(tag);
  if(css)e.style.cssText=css;
  if(txt!==undefined)e.textContent=txt;
  return e;
};
const errKey=e=>(e&&e.code==='permission-denied')?'perm':'err';

const reqs=new Map();
let unsub=null,first=true,myName='',ov=null,onChange=null;

function updateBadge(){
  const host=document.getElementById('hudnot');
  if(!host)return;
  let b=document.getElementById('hudnotb');
  if(!b){
    b=mk('div','position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:10px;background:#ff3b4a;color:#fff;font:800 12px/20px sans-serif;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,0.6);pointer-events:none');
    b.id='hudnotb';
    host.style.position='relative';
    host.appendChild(b);
  }
  b.textContent=String(reqs.size);
  b.style.display=reqs.size>0?'block':'none';
}

function toast(r){
  const t=mk('div','position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:80;padding:12px 14px;border-radius:14px;background:rgba(20,30,80,0.96);border:1px solid rgba(255,200,80,0.85);color:#fff;font:600 15px sans-serif;box-shadow:0 6px 18px rgba(0,0,0,0.55);cursor:pointer;word-break:break-word');
  t.textContent='🔔 '+r.name+' '+tx('want');
  t.onclick=()=>{
    if(t.parentNode)t.parentNode.removeChild(t);
    openNotifications();
  };
  document.body.appendChild(t);
  setTimeout(()=>{if(t.parentNode)t.parentNode.removeChild(t)},4500);
}

export function startNotifications(p){
  if(p)myName=p.name||myName;
  const me=getUid();
  if(!me||unsub)return;
  unsub=onSnapshot(collection(getDb(),'friendRequests',me,'list'),snap=>{
    snap.docChanges().forEach(ch=>{
      if(ch.type==='removed'){reqs.delete(ch.doc.id);return}
      const d=ch.doc.data()||{};
      const r={uid:ch.doc.id,name:String(d.name||'?').slice(0,24)};
      const isNew=!reqs.has(r.uid);
      reqs.set(r.uid,r);
      if(isNew&&!first&&!snap.metadata.fromCache)toast(r);
    });
    first=false;
    updateBadge();
    if(onChange)onChange();
  },()=>{});
  setInterval(updateBadge,3000);
}

export function closeNotifications(){
  if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);
  ov=null;
  onChange=null;
}

export function openNotifications(p){
  if(p)myName=p.name||myName;
  startNotifications(p);
  closeNotifications();
  const me=getUid();
  const o=mk('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:55;background:rgba(6,9,28,0.97);display:flex;flex-direction:column;font-family:sans-serif;color:#fff;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px calc(env(safe-area-inset-bottom,0px) + 14px);box-sizing:border-box;gap:12px');
  ov=o;
  const head=mk('div','display:flex;align-items:center;justify-content:space-between');
  head.appendChild(mk('div','font:800 24px sans-serif',tx('title')));
  const x=mk('button','width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,0.25);background:rgba(20,26,64,0.85);color:#fff;font-size:20px;padding:0','\u2715');
  x.onclick=closeNotifications;
  head.appendChild(x);
  o.appendChild(head);
  const note=mk('div','font:600 14px sans-serif;color:#ff9a9a;text-align:center;min-height:16px');
  o.appendChild(note);
  const body=mk('div','flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px');
  o.appendChild(body);

  const answer=async(r,yes,btns)=>{
    btns.forEach(b=>{b.disabled=true});
    note.textContent='';
    try{
      const db=getDb();
      if(yes){
        await setDoc(doc(db,'friends',me,'list',r.uid),{name:r.name,at:serverTimestamp()});
        await setDoc(doc(db,'friends',r.uid,'list',me),{name:myName||'?',at:serverTimestamp()});
      }
      await deleteDoc(doc(db,'friendRequests',me,'list',r.uid));
      reqs.delete(r.uid);
      updateBadge();
      render();
      if(yes)note.style.color='#9be59b',note.textContent=tx('done');
      else note.style.color='#ff9a9a';
    }catch(e){
      note.style.color='#ff9a9a';
      note.textContent=tx(errKey(e));
      btns.forEach(b=>{b.disabled=false});
    }
  };

  const render=()=>{
    body.innerHTML='';
    const arr=[...reqs.values()].sort((a,b)=>a.name.localeCompare(b.name));
    if(!arr.length){
      body.appendChild(mk('div','color:#8c97c9;font:600 17px sans-serif;text-align:center;padding:26px',tx('empty')));
      return;
    }
    arr.forEach(r=>{
      const card=mk('div','display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:16px;border:1px solid rgba(255,200,80,0.7);background:rgba(20,30,80,0.7)');
      const top=mk('div','display:flex;align-items:center;gap:12px');
      const av=mk('div','width:44px;height:44px;border-radius:50%;border:2px solid rgba(110,185,255,0.8);background:#1c2040;display:flex;align-items:center;justify-content:center;font:700 18px sans-serif;flex:none',String(r.name).slice(0,1).toUpperCase());
      const mid=mk('div','flex:1;min-width:0;display:flex;flex-direction:column;gap:2px');
      mid.appendChild(mk('div','font:700 17px sans-serif;word-break:break-word',r.name));
      mid.appendChild(mk('div','font:500 14px sans-serif;color:#9fb0e8',tx('want')));
      top.appendChild(av);
      top.appendChild(mid);
      const row=mk('div','display:flex;gap:8px');
      const ok=mk('button','flex:1;padding:12px;border:0;border-radius:12px;background:#66b3ff;color:#0a0f1e;font:700 16px sans-serif',tx('acc'));
      const no=mk('button','flex:1;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,0.3);background:transparent;color:#fff;font:600 16px sans-serif',tx('dec'));
      ok.onclick=()=>answer(r,true,[ok,no]);
      no.onclick=()=>answer(r,false,[ok,no]);
      row.appendChild(ok);
      row.appendChild(no);
      card.appendChild(top);
      card.appendChild(row);
      body.appendChild(card);
    });
  };
  onChange=render;
  render();
  document.body.appendChild(o);
}
