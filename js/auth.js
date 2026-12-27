import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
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
        res(c.user);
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
