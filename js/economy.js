import {doc,getDoc,setDoc,writeBatch,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const V=window.__v||'0';
const {getDb,getUid}=await import('./auth.js?v='+V);

export const LEVEL_STEP=10;
export const MAX_LEVEL=5;
export const levelFor=n=>Math.min(MAX_LEVEL,1+Math.floor(n/LEVEL_STEP));

const PAY={restaurant:[100,70,40],garden:[150,105,60]};

let wallet={usd:0,level:1,shifts:0};
const subs=[];
export const getWallet=()=>wallet;
export const onWallet=fn=>{subs.push(fn)};
const set=w=>{wallet=w;subs.forEach(f=>f(wallet))};

export async function ensureWallet(){
  const uid=getUid();
  if(!uid)return false;
  try{
    const ref=doc(getDb(),'wallets',uid);
    const s=await getDoc(ref);
    if(s.exists()){
      const d=s.data();
      set({usd:d.usd|0,level:(d.level|0)||1,shifts:d.shifts|0});
    }else{
      await setDoc(ref,{usd:0,shifts:0,level:1});
      set({usd:0,level:1,shifts:0});
    }
    return true;
  }catch(e){
    return false;
  }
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
  const tiers=PAY[curJob]||PAY.restaurant;
  let i=el<175000?0:(el<295000?1:2);
  let lastErr=null;
  for(;i<3;i++){
    const next={usd:wallet.usd+tiers[i],shifts:wallet.shifts+1,level:levelFor(wallet.shifts+1)};
    try{
      const b=writeBatch(db);
      b.update(doc(db,'shifts',uid),{active:false,endedAt:serverTimestamp()});
      b.update(doc(db,'wallets',uid),next);
      await b.commit();
      set(next);
      return {ok:true,pay:tiers[i],wallet:next};
    }catch(e){
      lastErr=e;
      if(e.code!=='permission-denied')break;
    }
  }
  return {ok:false,error:lastErr};
}
