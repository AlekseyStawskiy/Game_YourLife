import {doc,getDoc,getDocs,setDoc,addDoc,collection,query,where,orderBy,limit,onSnapshot,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const V=window.__v||'0';
const {getDb,getUid}=await import('./auth.js?v='+V);
const {nickKey,nickFormatError}=await import('./nick.js?v='+V);
const {getUI}=await import('./i18n.js?v='+V);

const TX={
  ru:{title:'Сообщения',ph:'Написать по нику',go:'Написать',chats:'Диалоги',friends:'Друзья',nochats:'Диалогов пока нет',nofr:'Друзей пока нет',nf:'Игрок не найден',self:'Нельзя написать самому себе',msg:'Сообщение',send:'→',first:'Напишите первое сообщение',you:'Вы: ',err:'Нет связи, попробуйте ещё раз',perm:'Нет доступа: правила базы не обновлены'},
  en:{title:'Messages',ph:'Message by nickname',go:'Write',chats:'Chats',friends:'Friends',nochats:'No chats yet',nofr:'No friends yet',nf:'Player not found',self:"You can't message yourself",msg:'Message',send:'→',first:'Write the first message',you:'You: ',err:'No connection, try again',perm:'No access: database rules are not updated'}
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
const chatIdOf=(a,b)=>a<b?a+'_'+b:b+'_'+a;

let myName='',unsub=null,firstSnap=true,openChatId=null,onInbox=null;
const chats=new Map();

const rk=id=>'yl_read_'+getUid()+'_'+id;
const getRead=id=>{
  try{return Number(localStorage.getItem(rk(id))||0)}catch(e){return 0}
};
const setRead=id=>{
  const c=chats.get(id);
  const ms=(c&&c.ms)||Date.now();
  try{localStorage.setItem(rk(id),String(ms))}catch(e){}
};
const unreadOf=c=>c.from&&c.from!==getUid()&&c.ms>getRead(c.id);

function updateBadge(){
  const host=document.getElementById('hudmsg');
  if(!host)return;
  let n=0;
  chats.forEach(c=>{if(unreadOf(c))n++});
  let b=document.getElementById('hudmsgb');
  if(!b){
    b=mk('div','position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:10px;background:#ff3b4a;color:#fff;font:800 12px/20px sans-serif;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,0.6);pointer-events:none');
    b.id='hudmsgb';
    host.style.position='relative';
    host.appendChild(b);
  }
  b.textContent=String(n);
  b.style.display=n>0?'block':'none';
}

function toast(c){
  const t=mk('div','position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:80;padding:12px 14px;border-radius:14px;background:rgba(20,30,80,0.96);border:1px solid rgba(110,185,255,0.8);color:#fff;font:600 15px sans-serif;box-shadow:0 6px 18px rgba(0,0,0,0.55);cursor:pointer;word-break:break-word');
  t.textContent='💬 '+c.name+': '+c.text;
  t.onclick=()=>{
    if(t.parentNode)t.parentNode.removeChild(t);
    openChat(c.other,c.name);
  };
  document.body.appendChild(t);
  setTimeout(()=>{if(t.parentNode)t.parentNode.removeChild(t)},3800);
}

export function startMessages(p){
  if(p)myName=p.name||myName;
  const me=getUid();
  if(!me||unsub)return;
  const q=query(collection(getDb(),'chats'),where('members','array-contains',me));
  unsub=onSnapshot(q,snap=>{
    snap.docChanges().forEach(ch=>{
      if(ch.type==='removed'){chats.delete(ch.doc.id);return}
      const d=ch.doc.data();
      const ms=(d.lastAt&&d.lastAt.toMillis)?d.lastAt.toMillis():Date.now();
      const other=(d.members||[]).find(x=>x!==me);
      const c={id:ch.doc.id,other,name:(d.names&&d.names[other])||'?',text:d.lastText||'',from:d.lastFrom,ms};
      chats.set(c.id,c);
      if(c.id===openChatId)setRead(c.id);
      else if(!firstSnap&&!snap.metadata.fromCache&&c.from&&c.from!==me&&c.text)toast(c);
    });
    firstSnap=false;
    updateBadge();
    if(onInbox)onInbox();
  },()=>{});
}

async function findByNick(raw){
  const name=String(raw||'').trim();
  if(!name||nickFormatError(name))return null;
  const s=await getDoc(doc(getDb(),'nicknames',nickKey(name)));
  if(!s.exists())return null;
  return {uid:s.data().uid,name:s.data().display};
}

function openChat(ou,on){
  const me=getUid();
  const db=getDb();
  const id=chatIdOf(me,ou);
  openChatId=id;
  const o=mk('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:56;background:rgba(6,9,28,0.99);display:flex;flex-direction:column;font-family:sans-serif;color:#fff;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px calc(env(safe-area-inset-bottom,0px) + 12px);box-sizing:border-box;gap:10px');
  const head=mk('div','display:flex;align-items:center;gap:10px');
  const back=mk('button','width:44px;height:44px;border-radius:12px;border:1px solid rgba(110,185,255,0.55);background:rgba(40,60,140,0.5);color:#fff;font-size:22px;padding:0','\u2190');
  head.appendChild(back);
  head.appendChild(mk('div','font:800 20px sans-serif;flex:1;min-width:0;word-break:break-word',on));
  o.appendChild(head);
  const list=mk('div','flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:4px 2px');
  o.appendChild(list);
  const row=mk('div','display:flex;gap:8px');
  const inp=document.createElement('input');
  inp.type='text';
  inp.maxLength=500;
  inp.autocomplete='off';
  inp.placeholder=tx('msg');
  inp.style.cssText='flex:1;min-width:0;padding:13px;border-radius:14px;border:1px solid rgba(110,185,255,0.6);background:rgba(20,26,64,0.9);color:#fff;font:500 16px sans-serif';
  const sb=mk('button','width:52px;border-radius:14px;border:0;background:#66b3ff;color:#0a0f1e;font:800 22px sans-serif;padding:0',tx('send'));
  row.appendChild(inp);
  row.appendChild(sb);
  o.appendChild(row);
  const note=mk('div','font:600 13px sans-serif;color:#ff9a9a;text-align:center;min-height:16px');
  o.appendChild(note);

  const render=docs=>{
    list.innerHTML='';
    if(!docs.length){
      list.appendChild(mk('div','color:#8c97c9;font:600 16px sans-serif;text-align:center;padding:24px',tx('first')));
      return;
    }
    docs.forEach(d=>{
      const mine=d.from===me;
      const b=mk('div','max-width:78%;padding:9px 13px;border-radius:16px;font:500 16px sans-serif;word-break:break-word;white-space:pre-wrap;align-self:'+(mine?'flex-end':'flex-start')+';background:'+(mine?'#66b3ff':'rgba(40,60,140,0.75)')+';color:'+(mine?'#0a0f1e':'#fff'),d.text);
      list.appendChild(b);
    });
    list.scrollTop=list.scrollHeight;
  };
  const q=query(collection(db,'chats',id,'messages'),orderBy('at','desc'),limit(60));
  const un=onSnapshot(q,snap=>{
    const arr=[];
    snap.forEach(x=>arr.push(x.data()));
    arr.reverse();
    render(arr);
    setRead(id);
    updateBadge();
  },e=>{
    note.textContent=tx(errKey(e));
    render([]);
  });

  let sending=false,lastSend=0;
  const send=async()=>{
    const text=inp.value.trim().slice(0,500);
    if(!text||sending)return;
    if(Date.now()-lastSend<700)return;
    sending=true;
    lastSend=Date.now();
    inp.value='';
    note.textContent='';
    try{
      const members=[me,ou].sort();
      const names={};
      names[me]=myName||'?';
      names[ou]=on;
      await setDoc(doc(db,'chats',id),{members,names,lastText:text.slice(0,200),lastFrom:me,lastAt:serverTimestamp()});
      await addDoc(collection(db,'chats',id,'messages'),{from:me,text,at:serverTimestamp()});
    }catch(e){
      note.textContent=tx(errKey(e));
      inp.value=text;
    }
    sending=false;
  };
  sb.onclick=send;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')send()});
  back.onclick=()=>{
    un();
    openChatId=null;
    if(o.parentNode)o.parentNode.removeChild(o);
    updateBadge();
    if(onInbox)onInbox();
  };
  document.body.appendChild(o);
  setRead(id);
  updateBadge();
  setTimeout(()=>inp.focus(),50);
}

let ovM=null;
export function closeMessages(){
  if(ovM&&ovM.parentNode)ovM.parentNode.removeChild(ovM);
  ovM=null;
  onInbox=null;
}

export async function openMessages(p){
  if(p)myName=p.name||myName;
  startMessages(p);
  closeMessages();
  const me=getUid();
  const o=mk('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:55;background:rgba(6,9,28,0.97);display:flex;flex-direction:column;font-family:sans-serif;color:#fff;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px calc(env(safe-area-inset-bottom,0px) + 14px);box-sizing:border-box;gap:12px');
  ovM=o;
  const head=mk('div','display:flex;align-items:center;justify-content:space-between');
  head.appendChild(mk('div','font:800 24px sans-serif',tx('title')));
  const x=mk('button','width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,0.25);background:rgba(20,26,64,0.85);color:#fff;font-size:20px;padding:0','\u2715');
  x.onclick=closeMessages;
  head.appendChild(x);
  o.appendChild(head);

  const row=mk('div','display:flex;gap:8px');
  const inp=document.createElement('input');
  inp.type='text';
  inp.autocomplete='off';
  inp.placeholder=tx('ph');
  inp.style.cssText='flex:1;min-width:0;padding:12px;border-radius:12px;border:1px solid rgba(110,185,255,0.6);background:rgba(20,26,64,0.9);color:#fff;font:600 16px sans-serif';
  const go=mk('button','padding:12px 16px;border-radius:12px;border:0;background:#66b3ff;color:#0a0f1e;font:700 16px sans-serif',tx('go'));
  row.appendChild(inp);
  row.appendChild(go);
  o.appendChild(row);
  const note=mk('div','font:600 14px sans-serif;color:#ff9a9a;text-align:center;min-height:16px');
  o.appendChild(note);

  const body=mk('div','flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:8px');
  o.appendChild(body);
  const secT=t=>mk('div','font:700 15px sans-serif;color:#8c97c9;margin-top:6px',t);
  const rowOf=(name,sub,dot,fn)=>{
    const r=mk('div','display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;border:1px solid rgba(110,185,255,0.45);background:rgba(20,30,80,0.6);cursor:pointer');
    const av=mk('div','width:42px;height:42px;border-radius:50%;border:2px solid rgba(110,185,255,0.8);background:#1c2040;display:flex;align-items:center;justify-content:center;font:700 18px sans-serif;flex:none',String(name).slice(0,1).toUpperCase());
    const mid=mk('div','flex:1;min-width:0;display:flex;flex-direction:column;gap:2px');
    mid.appendChild(mk('div','font:700 17px sans-serif;word-break:break-word',name));
    if(sub)mid.appendChild(mk('div','font:500 14px sans-serif;color:#9fb0e8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis',sub));
    r.appendChild(av);
    r.appendChild(mid);
    if(dot)r.appendChild(mk('div','width:12px;height:12px;border-radius:50%;background:#ff3b4a;flex:none'));
    r.onclick=fn;
    return r;
  };

  let friends=null;
  const renderAll=()=>{
    body.innerHTML='';
    body.appendChild(secT(tx('chats')));
    const arr=[...chats.values()].sort((a,b)=>b.ms-a.ms);
    if(!arr.length)body.appendChild(mk('div','color:#8c97c9;font:600 15px sans-serif;text-align:center;padding:10px',tx('nochats')));
    arr.forEach(c=>{
      const sub=(c.from===me?tx('you'):'')+c.text;
      body.appendChild(rowOf(c.name,sub,unreadOf(c),()=>openChat(c.other,c.name)));
    });
    body.appendChild(secT(tx('friends')));
    if(friends===null){
      body.appendChild(mk('div','color:#8c97c9;font:500 14px sans-serif;text-align:center;padding:8px','...'));
    }else if(!friends.length){
      body.appendChild(mk('div','color:#8c97c9;font:600 15px sans-serif;text-align:center;padding:10px',tx('nofr')));
    }else{
      friends.forEach(f=>body.appendChild(rowOf(f.name,'',false,()=>openChat(f.uid,f.name))));
    }
  };
  onInbox=renderAll;
  renderAll();

  let busy=false;
  const search=async()=>{
    if(busy)return;
    busy=true;
    note.textContent='';
    try{
      const r=await findByNick(inp.value);
      if(!r)note.textContent=tx('nf');
      else if(r.uid===me)note.textContent=tx('self');
      else{
        inp.value='';
        openChat(r.uid,r.name);
      }
    }catch(e){
      note.textContent=tx(errKey(e));
    }
    busy=false;
  };
  go.onclick=search;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')search()});

  document.body.appendChild(o);
  try{
    const s=await getDocs(collection(getDb(),'friends',me,'list'));
    const arr=[];
    s.forEach(d=>arr.push({uid:d.id,name:(d.data()&&d.data().name)||'?'}));
    arr.sort((a,b)=>String(a.name).localeCompare(String(b.name)));
    friends=arr;
  }catch(e){
    friends=[];
  }
  if(ovM===o)renderAll();
}
