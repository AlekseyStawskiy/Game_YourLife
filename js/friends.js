import {doc,getDoc,getDocs,setDoc,collection,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const V=window.__v||'0';
const {getDb,getUid}=await import('./auth.js?v='+V);
const {nickKey,nickFormatError}=await import('./nick.js?v='+V);
const {getUI}=await import('./i18n.js?v='+V);
const {getHead,avatarURL}=await import('./character.js?v='+V);
const {countryBy}=await import('./countries.js?v='+V);
const {openProfile}=await import('./profile.js?v='+V);

const TX={
  ru:{title:'Друзья',empty:'Друзей пока нет',ph:'Добавить по нику',find:'Найти',nf:'Игрок не найден',self:'Это вы',add:'Добавить в друзья',isf:'В друзьях ✓',sent:'Запрос отправлен ✓',prof:'Профиль',err:'Нет связи, попробуйте ещё раз',perm:'Нет доступа: правила базы ещё не обновлены',list:'Ваши друзья'},
  en:{title:'Friends',empty:'No friends yet',ph:'Add by nickname',find:'Find',nf:'Player not found',self:'This is you',add:'Add friend',isf:'Friends ✓',sent:'Request sent ✓',prof:'Profile',err:'No connection, try again',perm:'No access: database rules are not updated yet',list:'Your friends'}
};
const tx=k=>{
  const l=getUI();
  const d=TX[l]||(l==='uk'?TX.ru:TX.en);
  return d[k];
};

const mk=(tag,css,txt)=>{
  const e=document.createElement(tag);
  if(css)e.style.cssText=css;
  if(txt!==undefined)e.textContent=txt;
  return e;
};
const errKey=e=>(e&&e.code==='permission-denied')?'perm':'err';

export async function publishProfile(p){
  const uid=getUid();
  if(!uid||!p)return false;
  const d={name:p.name,nickKey:p.nickKey||nickKey(p.name||''),country:p.country||'',gender:p.gender||'',head:p.head,outfit:p.outfit};
  try{
    await setDoc(doc(getDb(),'publicProfiles',uid),JSON.parse(JSON.stringify(d)));
    return true;
  }catch(e){
    return false;
  }
}

export async function countFriends(){
  const uid=getUid();
  if(!uid)return 0;
  const s=await getDocs(collection(getDb(),'friends',uid,'list'));
  return s.size;
}

async function listFriends(){
  const uid=getUid();
  const s=await getDocs(collection(getDb(),'friends',uid,'list'));
  const out=[];
  s.forEach(d=>out.push({uid:d.id,name:(d.data()&&d.data().name)||'?'}));
  out.sort((a,b)=>String(a.name).localeCompare(String(b.name)));
  return out;
}

async function isFriend(fuid){
  const s=await getDoc(doc(getDb(),'friends',getUid(),'list',fuid));
  return s.exists();
}

async function isPending(fuid){
  const s=await getDoc(doc(getDb(),'friendRequests',fuid,'list',getUid()));
  return s.exists();
}

async function sendRequest(fuid){
  const me=window.__me;
  await setDoc(doc(getDb(),'friendRequests',fuid,'list',getUid()),{name:(me&&me.name)||'?',at:serverTimestamp()});
}

async function findByNick(raw){
  const name=String(raw||'').trim();
  if(!name||nickFormatError(name))return {error:'nf'};
  const s=await getDoc(doc(getDb(),'nicknames',nickKey(name)));
  if(!s.exists())return {error:'nf'};
  const uid=s.data().uid;
  const ps=await getDoc(doc(getDb(),'publicProfiles',uid));
  if(!ps.exists())return {error:'nf'};
  return {uid,pub:ps.data()};
}

async function avatarOf(pub){
  try{
    const H=await getHead(pub.gender,pub.head);
    return {H,url:avatarURL(H)};
  }catch(e){
    return null;
  }
}

async function showPlayer(uid,pub,afterAdd){
  const a=await avatarOf(pub);
  let fr=false,pd=false;
  try{fr=await isFriend(uid)}catch(e){}
  if(!fr){
    try{pd=await isPending(uid)}catch(e){}
  }
  openProfile(pub,a?a.H:null,{other:true,isFriend:fr,pending:pd,doneText:tx('sent'),onAdd:async()=>{
    await sendRequest(uid);
    if(afterAdd)afterAdd();
  }});
}

const face=(url,size)=>{
  const i=mk('div','width:'+size+'px;height:'+size+'px;border-radius:50%;border:2px solid rgba(110,185,255,0.8);background:#1c2040;overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;color:#cfd8ff;font:700 18px sans-serif');
  if(url){
    const im=document.createElement('img');
    im.src=url;
    im.alt='';
    im.style.cssText='width:100%;height:100%;object-fit:cover';
    i.appendChild(im);
  }
  return i;
};

let ov=null;
export function closeFriends(){
  if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);
  ov=null;
}

export async function openFriends(p){
  closeFriends();
  const me=getUid();
  const o=mk('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:55;background:rgba(6,9,28,0.97);display:flex;flex-direction:column;font-family:sans-serif;color:#fff;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px calc(env(safe-area-inset-bottom,0px) + 14px);box-sizing:border-box;gap:12px');
  ov=o;
  const head=mk('div','display:flex;align-items:center;justify-content:space-between');
  head.appendChild(mk('div','font:800 24px sans-serif',tx('title')));
  const x=mk('button','width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,0.25);background:rgba(20,26,64,0.85);color:#fff;font-size:20px;padding:0','\u2715');
  x.onclick=closeFriends;
  head.appendChild(x);
  o.appendChild(head);

  const row=mk('div','display:flex;gap:8px');
  const inp=document.createElement('input');
  inp.type='text';
  inp.autocomplete='off';
  inp.placeholder=tx('ph');
  inp.style.cssText='flex:1;min-width:0;padding:12px;border-radius:12px;border:1px solid rgba(110,185,255,0.6);background:rgba(20,26,64,0.9);color:#fff;font:600 16px sans-serif';
  const go=mk('button','padding:12px 16px;border-radius:12px;border:0;background:#66b3ff;color:#0a0f1e;font:700 16px sans-serif',tx('find'));
  row.appendChild(inp);
  row.appendChild(go);
  o.appendChild(row);

  const res=mk('div','display:flex;flex-direction:column;gap:8px;min-height:0');
  o.appendChild(res);
  o.appendChild(mk('div','font:700 15px sans-serif;color:#8c97c9',tx('list')));
  const lst=mk('div','flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:8px');
  o.appendChild(lst);

  const msg=t=>{
    res.innerHTML='';
    res.appendChild(mk('div','color:#ff9a9a;font:600 15px sans-serif;text-align:center;padding:6px',t));
  };

  const refresh=async()=>{
    let items=[];
    try{
      items=await listFriends();
    }catch(e){
      lst.innerHTML='';
      lst.appendChild(mk('div','color:#ff9a9a;font:600 15px sans-serif;text-align:center;padding:14px',tx(errKey(e))));
      return;
    }
    lst.innerHTML='';
    if(!items.length){
      lst.appendChild(mk('div','color:#8c97c9;font:600 17px sans-serif;text-align:center;padding:26px',tx('empty')));
      return;
    }
    items.forEach(f=>{
      const r=mk('div','display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;border:1px solid rgba(110,185,255,0.45);background:rgba(20,30,80,0.6);cursor:pointer');
      const av=face(null,44);
      av.textContent=String(f.name).slice(0,1).toUpperCase();
      r.appendChild(av);
      r.appendChild(mk('div','font:700 17px sans-serif;flex:1;min-width:0;word-break:break-word',f.name));
      r.onclick=async()=>{
        try{
          const ps=await getDoc(doc(getDb(),'publicProfiles',f.uid));
          if(ps.exists())showPlayer(f.uid,ps.data(),refresh);
        }catch(e){}
      };
      lst.appendChild(r);
      getDoc(doc(getDb(),'publicProfiles',f.uid)).then(async ps=>{
        if(!ps.exists())return;
        const a=await avatarOf(ps.data());
        if(a&&a.url&&av.parentNode){
          av.textContent='';
          const im=document.createElement('img');
          im.src=a.url;
          im.alt='';
          im.style.cssText='width:100%;height:100%;object-fit:cover';
          av.appendChild(im);
        }
      }).catch(()=>{});
    });
  };

  const showResult=async r=>{
    res.innerHTML='';
    const pub=r.pub;
    const card=mk('div','display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;border:1px solid rgba(255,200,80,0.8);background:rgba(20,30,80,0.8)');
    const av=face(null,56);
    av.textContent=String(pub.name||'?').slice(0,1).toUpperCase();
    card.appendChild(av);
    const mid=mk('div','flex:1;min-width:0;display:flex;flex-direction:column;gap:3px');
    mid.appendChild(mk('div','font:700 18px sans-serif;word-break:break-word',pub.name));
    const C=pub.country?countryBy(getUI(),pub.country):null;
    if(C)mid.appendChild(mk('div','font:500 14px sans-serif;color:#cfd8ff',C.flag+' '+C.name));
    card.appendChild(mid);
    const col=mk('div','display:flex;flex-direction:column;gap:6px');
    const bp=mk('button','padding:8px 12px;border-radius:10px;border:1px solid rgba(110,185,255,0.7);background:transparent;color:#fff;font:600 14px sans-serif',tx('prof'));
    bp.onclick=()=>showPlayer(r.uid,pub,()=>{refresh();showResult(r)});
    col.appendChild(bp);
    if(r.uid===me){
      col.appendChild(mk('div','color:#8c97c9;font:600 13px sans-serif;text-align:center',tx('self')));
    }else{
      let fr=false,pd=false;
      try{fr=await isFriend(r.uid)}catch(e){}
      if(!fr){
        try{pd=await isPending(r.uid)}catch(e){}
      }
      const dis=fr||pd;
      const ba=mk('button','padding:8px 12px;border-radius:10px;border:0;background:'+(dis?'rgba(110,185,255,0.25)':'#66b3ff')+';color:'+(dis?'#cfd8ff':'#0a0f1e')+';font:700 14px sans-serif',fr?tx('isf'):(pd?tx('sent'):tx('add')));
      ba.disabled=dis;
      ba.onclick=async()=>{
        ba.disabled=true;
        try{
          await sendRequest(r.uid);
          ba.textContent=tx('sent');
          ba.style.background='rgba(110,185,255,0.25)';
          ba.style.color='#cfd8ff';
        }catch(e){
          ba.disabled=false;
          msg(tx(errKey(e)));
        }
      };
      col.appendChild(ba);
    }
    card.appendChild(col);
    res.appendChild(card);
    avatarOf(pub).then(a=>{
      if(a&&a.url&&av.parentNode){
        av.textContent='';
        const im=document.createElement('img');
        im.src=a.url;
        im.alt='';
        im.style.cssText='width:100%;height:100%;object-fit:cover';
        av.appendChild(im);
      }
    });
  };

  let busy=false;
  const search=async()=>{
    if(busy)return;
    busy=true;
    res.innerHTML='';
    try{
      const r=await findByNick(inp.value);
      if(r.error)msg(tx(r.error));
      else await showResult(r);
    }catch(e){
      msg(tx(errKey(e)));
    }
    busy=false;
  };
  go.onclick=search;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')search()});

  document.body.appendChild(o);
  refresh();
}
