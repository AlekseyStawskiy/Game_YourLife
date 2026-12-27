import * as THREE from 'three';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,doc,getDoc,setDoc} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {firebaseConfig} from './firebase-config.js?v=5';

const tg=window.Telegram&&window.Telegram.WebApp;
if(tg){try{tg.ready();tg.expand()}catch(e){}}
const $=id=>document.getElementById(id);
const P=(a,t)=>{if(window.__p)window.__p(a,t)};

const app=initializeApp(firebaseConfig);
const auth=getAuth(app);
const db=getFirestore(app);

const COLORS=['#e5484d','#f5a524','#46a758','#3e8bff','#8e4ec6','#e9e9f0'];

const ERR={
  'auth/invalid-email':'Неверный адрес почты',
  'auth/missing-password':'Введите пароль',
  'auth/weak-password':'Пароль минимум 6 символов',
  'auth/email-already-in-use':'Эта почта уже зарегистрирована',
  'auth/invalid-credential':'Неверная почта или пароль',
  'auth/user-not-found':'Неверная почта или пароль',
  'auth/wrong-password':'Неверная почта или пароль',
  'auth/too-many-requests':'Слишком много попыток, подождите',
  'auth/network-request-failed':'Нет связи с сервером',
  'auth/operation-not-allowed':'Вход по почте не включён в Firebase'
};

function waitUser(){
  return new Promise(res=>{
    const off=onAuthStateChanged(auth,u=>{off();res(u)});
  });
}

function showAuth(){
  return new Promise(res=>{
    const box=$('auth');
    box.style.display='flex';
    const em=$('email'),pw=$('pass'),er=$('aerr');
    const run=async fn=>{
      er.textContent='';
      const e=em.value.trim(),p=pw.value;
      if(!e||!p){er.textContent='Введите почту и пароль';return}
      try{
        const c=await fn(auth,e,p);
        box.style.display='none';
        res(c.user);
      }catch(x){er.textContent=ERR[x.code]||('Ошибка: '+(x.code||x.message))}
    };
    $('login').onclick=()=>run(signInWithEmailAndPassword);
    $('signup').onclick=()=>run(createUserWithEmailAndPassword);
  });
}

function makeCharacter(p){
  const g=new THREE.Group();
  const m=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.8});
  const add=(w,h,d,c,x,y,z)=>{
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m(c));
    b.position.set(x,y,z);b.castShadow=true;b.receiveShadow=true;g.add(b);return b;
  };
  const f=p.gender==='f';
  add(0.22,0.6,0.22,0x23294d,-0.14,0.3,0);
  add(0.22,0.6,0.22,0x23294d,0.14,0.3,0);
  add(0.62,0.8,0.36,p.color,0,0.95,0);
  if(f)add(0.7,0.35,0.42,p.color,0,0.62,0);
  add(0.16,0.7,0.16,p.color,-0.4,0.95,0);
  add(0.16,0.7,0.16,p.color,0.4,0.95,0);
  add(0.42,0.42,0.42,0xf1c9a5,0,1.6,0);
  add(0.46,0.16,0.46,f?0x5a3418:0x2b1c10,0,1.84,-0.02);
  if(f)add(0.46,0.5,0.14,0x5a3418,0,1.58,-0.22);
  g.position.set(0.2,0,1.6);
  return g;
}

function hideLoader(){
  const l=$('loader');
  l.classList.add('hide');
  setTimeout(()=>{l.style.display='none'},700);
}

function showRegistration(){
  return new Promise(res=>{
    const box=$('reg');
    box.style.display='flex';
    const u=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user;
    const nick=$('nick');
    if(u&&u.first_name)nick.value=u.first_name.slice(0,16);
    let gender='m',color=COLORS[3];
    const gb=[...document.querySelectorAll('[data-g]')];
    gb.forEach(b=>b.onclick=()=>{
      gender=b.dataset.g;
      gb.forEach(x=>x.classList.toggle('on',x===b));
    });
    const sw=$('swatches');
    sw.innerHTML='';
    COLORS.forEach(c=>{
      const d=document.createElement('div');
      d.className='sw'+(c===color?' on':'');
      d.style.background=c;
      d.onclick=()=>{
        color=c;
        [...sw.children].forEach(x=>x.classList.remove('on'));
        d.classList.add('on');
      };
      sw.appendChild(d);
    });
    $('go').onclick=()=>{
      const name=nick.value.trim();
      if(name.length<2||name.length>16){$('err').textContent='Ник от 2 до 16 символов';return}
      box.style.display='none';
      res({name,gender,color:parseInt(color.slice(1),16),created:Date.now()});
    };
  });
}

export async function boot(scene){
  const t0=Date.now();
  let user=null,p=null,fail=null;
  P(60,'Вход в аккаунт…');
  try{
    user=await waitUser();
    P(85,'Загрузка героя…');
    if(user){
      const s=await getDoc(doc(db,'users',user.uid));
      if(s.exists())p=s.data();
    }
  }catch(e){fail=e}
  P(100,'Готово');
  const wait=Math.max(700,2200-(Date.now()-t0));
  await new Promise(r=>setTimeout(r,wait));
  hideLoader();
  if(fail){throw fail}
  if(!user)user=await showAuth();
  if(!p){
    p=await showRegistration();
    await setDoc(doc(db,'users',user.uid),p);
  }
  scene.add(makeCharacter(p));
  const hud=$('hud');
  hud.innerHTML='';
  const n=document.createElement('span');
  n.textContent=p.name;
  const b=document.createElement('button');
  b.textContent='Выйти';
  b.onclick=async()=>{await signOut(auth);location.reload()};
  hud.appendChild(n);hud.appendChild(b);
  hud.style.display='flex';
}
