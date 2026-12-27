import * as THREE from 'three';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,doc,getDoc,setDoc} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const V=window.__v||'0';
const {firebaseConfig}=await import('./firebase-config.js?v='+V);
const {HEADS,OUTFITS,loadLists,getHead,buildCharacter,avatarURL}=await import('./character.js?v='+V);

const tg=window.Telegram&&window.Telegram.WebApp;
if(tg){try{tg.ready();tg.expand()}catch(e){}}
const $=id=>document.getElementById(id);
const P=(a,t)=>{if(window.__p)window.__p(a,t)};

const app=initializeApp(firebaseConfig);
const auth=getAuth(app);
const db=getFirestore(app);

const ERR={
  'auth/invalid-email':'Неверный адрес почты',
  'auth/missing-password':'Введите пароль',
  'auth/weak-password':'Пароль минимум 6 символов',
  'auth/email-already-in-use':'Эта почта уже зарегистрирована. Нажмите «Войти»',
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
      const e=em.value.trim().toLowerCase(),p=pw.value;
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

function hideLoader(){
  const l=$('loader');
  l.classList.add('hide');
  setTimeout(()=>{l.style.display='none'},500);
}

function showRegistration(prev){
  return new Promise(res=>{
    const box=$('reg');
    box.style.display='flex';
    const u=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user;
    const nick=$('nick');
    nick.value=(prev&&prev.name)||(u&&u.first_name?u.first_name.slice(0,16):'');
    let gender=(prev&&prev.gender)||'m';
    const gb=[...document.querySelectorAll('[data-g]')];
    const sync=()=>gb.forEach(x=>x.classList.toggle('on',x.dataset.g===gender));
    gb.forEach(b=>b.onclick=()=>{gender=b.dataset.g;sync()});
    sync();
    $('go').onclick=()=>{
      const name=nick.value.trim();
      if(name.length<2||name.length>16){$('err').textContent='Ник от 2 до 16 символов';return}
      box.style.display='none';
      res({name,gender});
    };
  });
}

function pick(title,count,makeCard,initial,onChange,last){
  return new Promise(res=>{
    $('pick').style.display='flex';
    $('ptitle').textContent=title;
    $('pnext').textContent=last?'Начать':'Далее';
    const row=$('cards');
    row.innerHTML='';
    let sel=initial;
    for(let i=0;i<count;i++){
      const d=document.createElement('div');
      d.className='pc'+(i===sel?' on':'');
      makeCard(i,d);
      d.onclick=()=>{
        sel=i;
        [...row.children].forEach((x,j)=>x.classList.toggle('on',j===i));
        onChange(i);
      };
      row.appendChild(d);
    }
    onChange(sel);
    $('pnext').onclick=()=>{$('pick').style.display='none';res({back:false,sel})};
    $('pback').onclick=()=>{$('pick').style.display='none';res({back:true,sel})};
  });
}

const SPOT=new THREE.Vector3(0.2,1.1,1.6);
const FOCUS=new THREE.Vector3(0.2,0.2,1.6);

async function createHero(scene,prev){
  await loadLists();
  let name=prev&&prev.name,gender=prev&&prev.gender||'m';
  let head=-1,outfit=-1;
  let step=0;
  let cur=null,token=0;
  const show=async()=>{
    const t=++token;
    const g=await buildCharacter(gender,head,outfit);
    if(t!==token)return;
    if(cur)scene.remove(cur);
    cur=g;
    g.position.copy(SPOT).setY(0.06);
    scene.add(g);
  };
  while(true){
    if(step===0){
      const r=await showRegistration(name?{name,gender}:prev);
      name=r.name;
      if(r.gender!==gender){head=-1;outfit=-1}
      gender=r.gender;
      head=HEADS[gender].length?0:-1;
      outfit=OUTFITS[gender].length?0:-1;
      step=1;
    }else if(step===1){
      if(window.game)window.game.focus(FOCUS,4.2);
      const nh=HEADS[gender].length;
      const lastStep=OUTFITS[gender].length===0;
      const r=await pick(nh?'Выбери персонажа':'Твой персонаж',nh,(i,d)=>{
        getHead(gender,i).then(H=>{
          if(H.cv){const c=document.createElement('canvas');c.width=H.cv.width;c.height=H.cv.height;c.getContext('2d').drawImage(H.cv,0,0);d.appendChild(c)}
        });
      },head,i=>{head=i;show()},lastStep);
      if(r.back){if(window.game)window.game.focus(null);if(cur){scene.remove(cur);cur=null}step=0}else{head=r.sel;if(lastStep)break;step=2}
    }else{
      const r=await pick('Выбери одежду',OUTFITS[gender].length,(i,d)=>{},outfit,i=>{outfit=i;show()},true);
      if(r.back){step=1}else{outfit=r.sel;break}
    }
  }
  token++;
  if(cur)scene.remove(cur);
  if(window.game)window.game.focus(null);
  return {name,gender,head,outfit,v:3,created:(prev&&prev.created)||Date.now()};
}

async function loadProfile(user){
  const s=await getDoc(doc(db,'users',user.uid));
  return s.exists()?s.data():null;
}

function openProfile(p,H){
  const o=document.createElement('div');
  o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;background:rgba(6,9,28,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px';
  const x=document.createElement('button');
  x.textContent='\u2715';
  x.style.cssText='position:absolute;top:16px;right:16px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,0.25);background:rgba(20,26,64,0.85);color:#fff;font-size:20px;padding:0';
  const c=document.createElement('canvas');
  c.width=c.height=360;
  c.style.cssText='width:190px;height:190px;border-radius:50%;border:3px solid rgba(110,185,255,0.9);box-shadow:0 0 28px rgba(110,185,255,0.55);background:#1c2040';
  const g=c.getContext('2d');
  g.fillStyle='#1c2040';
  g.fillRect(0,0,360,360);
  if(H&&H.cut){
    const sw=H.cut.width,sh=Math.min(H.cut.height,H.cut.width);
    g.drawImage(H.cut,0,0,sw,sh,0,0,360,360*sh/sw);
  }
  const nm=document.createElement('div');
  nm.textContent=p.name;
  nm.style.cssText='color:#fff;font:700 28px sans-serif;text-align:center;padding:0 20px;word-break:break-word';
  const lo=document.createElement('button');
  lo.textContent='\u0412\u044b\u0439\u0442\u0438';
  lo.style.cssText='margin-top:30px;padding:12px 34px;border-radius:14px;border:1px solid rgba(255,255,255,0.25);background:rgba(40,50,110,0.9);color:#fff;font:600 17px sans-serif';
  const close=()=>{if(o.parentNode)o.parentNode.removeChild(o)};
  x.onclick=close;
  o.addEventListener('click',e=>{if(e.target===o)close()});
  lo.onclick=async()=>{await signOut(auth);location.reload()};
  o.appendChild(x);
  o.appendChild(c);
  o.appendChild(nm);
  o.appendChild(lo);
  document.body.appendChild(o);
}

export async function boot(scene){
  const t0=Date.now();
  let user=null,p=null,fail=null;
  P(60,'Вход в аккаунт…');
  try{
    user=await waitUser();
    P(85,'Загрузка героя…');
    if(user)p=await loadProfile(user);
  }catch(e){fail=e}
  P(100,'Готово');
  const wait=Math.max(700,2200-(Date.now()-t0));
  await new Promise(r=>setTimeout(r,wait));
  hideLoader();
  if(fail){throw fail}
  if(!user){
    user=await showAuth();
    p=await loadProfile(user);
  }
  const need=!p||p.v!==3;
  if(need){
    p=await createHero(scene,p);
    p.uid=user.uid;
    p.email=user.email||'';
    await setDoc(doc(db,'users',user.uid),p,{merge:true});
  }else if(p.uid!==user.uid||p.email!==(user.email||'')){
    p.uid=user.uid;
    p.email=user.email||'';
    await setDoc(doc(db,'users',user.uid),{uid:p.uid,email:p.email},{merge:true});
  }
  await loadLists();
  const hero=await buildCharacter(p.gender,p.head,p.outfit);
  hero.position.copy(SPOT).setY(0.06);
  scene.add(hero);
  const H=await getHead(p.gender,p.head);
  const avatar=avatarURL(H);
  const hud=$('hud');
  hud.innerHTML='';
  if(avatar){
    const im=document.createElement('img');
    im.src=avatar;
    im.style.cursor='pointer';
    im.onclick=()=>openProfile(p,H);
    hud.appendChild(im);
  }else{
    const ph=document.createElement('div');
    ph.textContent=(p.name||'?').slice(0,1).toUpperCase();
    ph.style.cssText='width:46px;height:46px;border-radius:50%;background:#2a3070;color:#fff;font:700 22px sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer';
    ph.onclick=()=>openProfile(p,H);
    hud.appendChild(ph);
  }
  const n=document.createElement('span');
  n.textContent=p.name;
  n.style.display='none';
  hud.appendChild(n);
  hud.style.display='flex';
}
