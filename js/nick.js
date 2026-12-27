import {doc,getDoc,writeBatch} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const V=window.__v||'0';
const {getDb,getUid}=await import('./auth.js?v='+V);

const CONF={
  'а':'a','в':'b','е':'e','ё':'e','к':'k','м':'m','н':'h','о':'o','р':'p','с':'c','т':'t','у':'y','х':'x',
  'і':'i','ј':'j','ѕ':'s','ı':'i','0':'o','1':'l'
};

export function nickKey(name){
  let s=String(name||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  s=[...s].map(c=>CONF[c]||c).join('');
  return s.replace(/[\s_.\-]+/g,'');
}

const RESERVED=new Set([
  'admin','administrator','moderator','mod','support','system','yourlife','gm','owner','staff','official',
  'админ','администратор','модератор','поддержка','система','владелец'
].map(nickKey));

export function nickFormatError(name){
  if(!/^[\p{L}\p{N}][\p{L}\p{N} _.\-]*$/u.test(name))return 'e_nick_chars';
  const k=nickKey(name);
  if([...k].length<2)return 'e_nick';
  if(RESERVED.has(k))return 'e_nick_reserved';
  return null;
}

export async function nickFree(name){
  const s=await getDoc(doc(getDb(),'nicknames',nickKey(name)));
  if(!s.exists())return true;
  return s.data().uid===getUid();
}

export async function claimNick(user,p){
  const db=getDb();
  const key=nickKey(p.name);
  const ref=doc(db,'nicknames',key);
  const s=await getDoc(ref);
  if(s.exists()&&s.data().uid!==user.uid)return {ok:false,reason:'taken'};
  const data=JSON.parse(JSON.stringify(p));
  data.uid=user.uid;
  data.email=(user.email||'').toLowerCase();
  data.nickKey=key;
  if(s.exists())data.name=s.data().display;
  const b=writeBatch(db);
  if(!s.exists())b.set(ref,{uid:user.uid,display:data.name});
  b.set(doc(db,'users',user.uid),data,{merge:true});
  try{
    await b.commit();
  }catch(e){
    const again=await getDoc(ref).catch(()=>null);
    if(again&&again.exists()&&again.data().uid!==user.uid)return {ok:false,reason:'taken'};
    throw e;
  }
  return {ok:true,key,name:data.name};
}
