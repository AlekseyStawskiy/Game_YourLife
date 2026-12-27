import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendEmailVerification} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,doc,getDoc,setDoc} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const V=window.__v||'0';
const {firebaseConfig}=await import('./firebase-config.js?v='+V);
const {t}=await import('./i18n.js?v='+V);
const {$}=await import('./util.js?v='+V);

const app=initializeApp(firebaseConfig);
const auth=getAuth(app);
const db=getFirestore(app);

let curUser=null;
export const setCurrent=u=>{curUser=u};
export const getDb=()=>db;
export const getUid=()=>curUser?curUser.uid:null;

const ERRK={
  'auth/invalid-email':'e_email','auth/missing-password':'e_fill','auth/weak-password':'e_weak',
  'auth/email-already-in-use':'e_used','auth/invalid-credential':'e_creds','auth/user-not-found':'e_creds',
  'auth/wrong-password':'e_creds','auth/too-many-requests':'e_many','auth/network-request-failed':'e_net',
  'auth/operation-not-allowed':'e_off'
};

export function waitUser(){
  return new Promise(res=>{
    const off=onAuthStateChanged(auth,u=>{off();res(u)});
  });
}

function mk(tag,css,txt){
  const e=document.createElement(tag);
  e.style.cssText=css;
  if(txt!==undefined)e.textContent=txt;
  return e;
}

export function requireVerified(user){
  return new Promise(res=>{
    const o=mk('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:90;display:flex;align-items:center;justify-content:center;background:#070b1e;font-family:sans-serif;color:#fff;padding:20px;box-sizing:border-box');
    const c=mk('div','width:100%;max-width:360px;background:#12183a;border:1px solid rgba(110,185,255,0.4);border-radius:18px;padding:22px;display:flex;flex-direction:column;gap:12px;text-align:center');
    const h=mk('div','font:700 22px sans-serif',t('verify_title'));
    const msg=mk('div','font:500 15px sans-serif;color:#cfd8ff;line-height:1.4',t('verify_sent').replace('{e}',user.email||''));
    const er=mk('div','font:500 14px sans-serif;color:#ff8a8a;min-height:18px');
    const mkBtn=(txt,main)=>mk('button','padding:13px;border-radius:12px;font:700 16px sans-serif;border:'+(main?'0':'1px solid rgba(110,185,255,0.5)')+';background:'+(main?'#66b3ff':'transparent')+';color:'+(main?'#0a0f1e':'#fff'),txt);
    const chk=mkBtn(t('verify_check'),true);
    const resend=mkBtn(t('verify_resend'),false);
    const out=mkBtn(t('logout'),false);
    c.appendChild(h);c.appendChild(msg);c.appendChild(er);c.appendChild(chk);c.appendChild(resend);c.appendChild(out);
    o.appendChild(c);
    document.body.appendChild(o);

    let left=0,iv=null;
    const cool=n=>{
      left=n;
      resend.disabled=true;
      resend.style.opacity='0.6';
      resend.textContent=t('verify_wait').replace('{n}',left);
      clearInterval(iv);
      iv=setInterval(()=>{
        left--;
        if(left<=0){
          clearInterval(iv);
          resend.disabled=false;
          resend.style.opacity='1';
          resend.textContent=t('verify_resend');
        }else resend.textContent=t('verify_wait').replace('{n}',left);
      },1000);
    };
    const send=async()=>{
      er.textContent='';
      try{
        await sendEmailVerification(user);
        cool(60);
      }catch(e){
        er.textContent=ERRK[e.code]?t(ERRK[e.code]):(t('e_gen')+': '+(e.code||e.message));
        cool(30);
      }
    };
    resend.onclick=send;
    chk.onclick=async()=>{
      er.textContent='';
      chk.disabled=true;
      try{
        await user.reload();
        if(user.emailVerified){
          await user.getIdToken(true);
          clearInterval(iv);
          o.remove();
          res(user);
          return;
        }
        er.textContent=t('verify_not');
      }catch(e){
        er.textContent=ERRK[e.code]?t(ERRK[e.code]):(t('e_gen')+': '+(e.code||e.message));
      }
      chk.disabled=false;
    };
    out.onclick=()=>{doSignOut()};
    send();
  });
}

export function showAuth(){
  return new Promise(res=>{
    const box=$('auth');
    box.style.display='flex';
    const em=$('email'),pw=$('pass'),er=$('aerr');
    const run=async fn=>{
      er.textContent='';
      const e=em.value.trim().toLowerCase(),p=pw.value;
      if(!e||!p){er.textContent=t('e_fill');return}
      try{
        const c=await fn(auth,e,p);
        box.style.display='none';
        const u=c.user.emailVerified?c.user:await requireVerified(c.user);
        res(u);
      }catch(x){er.textContent=ERRK[x.code]?t(ERRK[x.code]):(t('e_gen')+': '+(x.code||x.message))}
    };
    $('login').onclick=()=>run(signInWithEmailAndPassword);
    $('signup').onclick=()=>run(createUserWithEmailAndPassword);
  });
}

export async function doSignOut(){
  await signOut(auth);
  location.reload();
}

export async function loadProfile(user){
  const s=await getDoc(doc(db,'users',user.uid));
  return s.exists()?s.data():null;
}

export async function saveProfile(patch){
  if(!curUser)return;
  try{await setDoc(doc(db,'users',curUser.uid),patch,{merge:true})}catch(e){}
}

export async function writeProfile(uid,data){
  await setDoc(doc(db,'users',uid),data,{merge:true});
}
