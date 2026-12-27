import {getAuth} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

const URL_FN='https://hjxmgesnhnrtzxhxyshe.supabase.co/functions/v1/smooth-function';
export const MINBET=50;
export const MAXBET=1000000;

export async function casinoCall(body){
  const u=getAuth().currentUser;
  if(!u)return {ok:false,error:'auth'};
  try{
    const tok=await u.getIdToken();
    const r=await fetch(URL_FN,{method:'POST',headers:{'Authorization':'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify(body)});
    const d=await r.json().catch(()=>null);
    return d||{ok:false,error:'server'};
  }catch(e){
    return {ok:false,error:'net'};
  }
}
