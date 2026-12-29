import {doc,getDoc,getDocs,collection,setDoc,updateDoc,deleteDoc,writeBatch,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const V=window.__v||'0';
const {getDb,getUid}=await import('./auth.js?v='+V);

export const LEVEL_STEP=10;
export const MAX_LEVEL=5;
export const levelFor=n=>Math.min(MAX_LEVEL,1+Math.floor(n/LEVEL_STEP));

export const JOB_STEP=5;
export const JOB_MAX=10;
export const jobLevel=n=>Math.min(JOB_MAX,1+Math.floor((n|0)/JOB_STEP));

const UNITS={restaurant:[20,14,8],garden:[30,21,12]};
export function payTiers(job,lvl){
  const u=UNITS[job]||UNITS.restaurant;
  return u.map(x=>x*(4+lvl));
}

let wallet={usd:0,stars:0,level:1,shifts:0,jobs:{},homes:{},items:{},casinoDay:0,casinoNet:0};
const subs=[];
export const getWallet=()=>wallet;
export const onWallet=fn=>{subs.push(fn)};
const set=w=>{wallet=w;subs.forEach(f=>f(wallet))};

export const jobShifts=job=>((wallet.jobs&&wallet.jobs[job])|0);
export const getJobLevel=job=>jobLevel(jobShifts(job));
export function shiftsToNext(job){
  const n=jobShifts(job),l=jobLevel(n);
  return l>=JOB_MAX?0:l*JOB_STEP-n;
}

let catalog=null,itemCat=null;
export const priceOf=id=>(catalog&&typeof catalog[id]==='number')?catalog[id]:null;
export const itemPriceOf=id=>(itemCat&&typeof itemCat[id]==='number')?itemCat[id]:null;
export async function loadCatalog(){
  const db=getDb();
  try{
    const s=await getDoc(doc(db,'catalog','rooms'));
    catalog=s.exists()?s.data():{};
  }catch(e){
    catalog={};
  }
  try{
    const s2=await getDoc(doc(db,'fashion','clothes'));
    itemCat=s2.exists()?s2.data():{};
  }catch(e){
    itemCat={};
  }
  return catalog;
}

async function loadSub(uid,name){
  const out={};
  try{
    const s=await getDocs(collection(getDb(),'wallets',uid,name));
    s.forEach(d=>{out[d.id]=true});
  }catch(e){}
  return out;
}

export async function ensureWallet(){
  const uid=getUid();
  if(!uid)return false;
  try{
    const ref=doc(getDb(),'wallets',uid);
    const s=await getDoc(ref);
    if(s.exists()){
      const d=s.data();
      const homes=await loadSub(uid,'homes');
      const items=await loadSub(uid,'items');
      set({usd:d.usd|0,stars:d.stars|0,level:(d.level|0)||1,shifts:d.shifts|0,jobs:d.jobs||{},homes,items,casinoDay:d.casinoDay|0,casinoNet:d.casinoNet|0});
    }else{
      await setDoc(ref,{usd:0,shifts:0,level:1});
      set({usd:0,stars:0,level:1,shifts:0,jobs:{},homes:{},items:{},casinoDay:0,casinoNet:0});
    }
    loadCatalog();
    return true;
  }catch(e){
    return false;
  }
}

async function purchase(id,price,sub,field,key){
  const uid=getUid();
  if(!uid)return {ok:false,error:'auth'};
  if(price===null)return {ok:false,error:'na'};
  if(wallet[key]&&wallet[key][id]===true)return {ok:false,error:'owned'};
  if(wallet.usd<price)return {ok:false,error:'poor'};
  const db=getDb();
  try{
    const b=writeBatch(db);
    b.update(doc(db,'wallets',uid),{usd:wallet.usd-price,[field]:id});
    b.set(doc(db,'wallets',uid,sub,id),{owned:true});
    await b.commit();
    const next=Object.assign({},wallet,{usd:wallet.usd-price,[key]:Object.assign({},wallet[key]||{},{[id]:true})});
    set(next);
    return {ok:true,wallet:next};
  }catch(e){
    return {ok:false,error:e};
  }
}

export const buyRoom=id=>purchase(id,priceOf(id),'homes','lastBuy','homes');
export const buyItem=id=>purchase(id,itemPriceOf(id),'items','lastBuyItem','items');

export async function removeItem(id){
  const uid=getUid();
  if(!uid)return {ok:false,error:'auth'};
  try{
    await deleteDoc(doc(getDb(),'wallets',uid,'items',id));
    const items=Object.assign({},wallet.items||{});
    delete items[id];
    set(Object.assign({},wallet,{items}));
    return {ok:true};
  }catch(e){
    return {ok:false,error:e};
  }
}

export const CASINO_CAP=5000;
export const CASINO_MAXBET=1000;
const dayNow=()=>Math.floor(Date.now()/86400000);
export const casinoNetToday=()=>wallet.casinoDay===dayNow()?(wallet.casinoNet|0):0;
let cq=Promise.resolve();

export function casinoApply(delta){
  delta=Math.trunc(delta);
  if(!delta)return 0;
  const uid=getUid();
  if(!uid)return 0;
  if(delta<0&&wallet.usd+delta<0)return 0;
  const net0=casinoNetToday();
  if(delta>0){
    const room=CASINO_CAP-net0;
    if(room<=0)return 0;
    if(delta>room)delta=room;
  }
  const d=dayNow(),net=net0+delta,usd=wallet.usd+delta;
  set(Object.assign({},wallet,{usd,casinoDay:d,casinoNet:net}));
  cq=cq.then(()=>updateDoc(doc(getDb(),'wallets',uid),{usd,casinoDay:d,casinoNet:net})).catch(()=>ensureWallet());
  return delta;
}

let localStart=0,curJob='restaurant';

export async function startShift(job){
  await setDoc(doc(getDb(),'shifts',getUid()),{job,active:true,startedAt:serverTimestamp()});
  localStart=Date.now();
  curJob=job;
}

export async function finishShift(){
  const db=getDb(),uid=getUid();
  const el=Date.now()-localStart;
  const lvl=getJobLevel(curJob);
  const tiers=payTiers(curJob,lvl);
  let i=el<175000?0:(el<295000?1:2);
  let lastErr=null;
  for(;i<3;i++){
    const n=jobShifts(curJob)+1;
    const next=Object.assign({},wallet,{usd:wallet.usd+tiers[i],shifts:wallet.shifts+1,jobs:Object.assign({},wallet.jobs,{[curJob]:n})});
    try{
      const b=writeBatch(db);
      b.update(doc(db,'shifts',uid),{active:false,endedAt:serverTimestamp()});
      b.update(doc(db,'wallets',uid),{usd:next.usd,shifts:next.shifts,['jobs.'+curJob]:n});
      await b.commit();
      set(next);
      return {ok:true,pay:tiers[i],wallet:next,jobUp:jobLevel(n)>lvl,jobLevel:jobLevel(n)};
    }catch(e){
      lastErr=e;
      if(e.code!=='permission-denied')break;
    }
  }
  return {ok:false,error:lastErr};
}
