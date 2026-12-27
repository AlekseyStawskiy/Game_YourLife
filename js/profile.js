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

const PROFILE_V=4;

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

const LC='aa:ET:афарский|ab:GE:абхазский|ae:IR:авестийский|af:ZA:африкаанс|ak:GH:акан|am:ET:амхарский|an:ES:арагонский|ar:SA:арабский|as:IN:ассамский|av:RU:аварский|ay:BO:аймара|az:AZ:азербайджанский|ba:RU:башкирский|be:BY:белорусский|bg:BG:болгарский|bh:IN:бихари|bi:VU:бислама|bm:ML:бамбара|bn:BD:бенгальский|bo:CN:тибетский|br:FR:бретонский|bs:BA:боснийский|ca:ES:каталанский|ce:RU:чеченский|ch:GU:чаморро|co:FR:корсиканский|cr:CA:кри|cs:CZ:чешский|cu:RU:церковнославянский|cv:RU:чувашский|cy:GB:валлийский|da:DK:датский|de:DE:немецкий|dv:MV:мальдивский|dz:BT:дзонг-кэ|ee:GH:эве|el:GR:греческий|en:GB:английский|eo::эсперанто|es:ES:испанский|et:EE:эстонский|eu:ES:баскский|fa:IR:персидский|ff:SN:фула|fi:FI:финский|fj:FJ:фиджийский|fo:FO:фарерский|fr:FR:французский|fy:NL:фризский|ga:IE:ирландский|gd:GB:шотландский гэльский|gl:ES:галисийский|gn:PY:гуарани|gu:IN:гуджарати|gv:IM:мэнский|ha:NG:хауса|he:IL:иврит|hi:IN:хинди|ho:PG:хири-моту|hr:HR:хорватский|ht:HT:гаитянский|hu:HU:венгерский|hy:AM:армянский|hz:NA:гереро|ia::интерлингва|id:ID:индонезийский|ie::интерлингве|ig:NG:игбо|ii:CN:носу|ik:US:инупиак|io::идо|is:IS:исландский|it:IT:итальянский|iu:CA:инуктитут|ja:JP:японский|jv:ID:яванский|ka:GE:грузинский|kg:CD:конго|ki:KE:кикуйю|kj:AO:кваньяма|kk:KZ:казахский|kl:GL:гренландский|km:KH:кхмерский|kn:IN:каннада|ko:KR:корейский|kr:NG:канури|ks:IN:кашмири|ku:IQ:курдский|kv:RU:коми|kw:GB:корнский|ky:KG:киргизский|la:VA:латинский|lb:LU:люксембургский|lg:UG:ганда|li:NL:лимбургский|ln:CD:лингала|lo:LA:лаосский|lt:LT:литовский|lu:CD:луба-катанга|lv:LV:латышский|mg:MG:малагасийский|mh:MH:маршалльский|mi:NZ:маори|mk:MK:македонский|ml:IN:малаялам|mn:MN:монгольский|mr:IN:маратхи|ms:MY:малайский|mt:MT:мальтийский|my:MM:бирманский|na:NR:науру|nb:NO:норвежский букмол|nd:ZW:северный ндебеле|ne:NP:непальский|ng:NA:ндонга|nl:NL:нидерландский|nn:NO:нюнорск|no:NO:норвежский|nr:ZA:южный ндебеле|nv:US:навахо|ny:MW:ньянджа|oc:FR:окситанский|oj:CA:оджибве|om:ET:оромо|or:IN:ория|os:RU:осетинский|pa:IN:панджаби|pi:IN:пали|pl:PL:польский|ps:AF:пушту|pt:PT:португальский|qu:PE:кечуа|rm:CH:романшский|rn:BI:рунди|ro:RO:румынский|ru:RU:русский|rw:RW:киньяруанда|sa:IN:санскрит|sc:IT:сардинский|sd:PK:синдхи|se:NO:северносаамский|sg:CF:санго|si:LK:сингальский|sk:SK:словацкий|sl:SI:словенский|sm:WS:самоанский|sn:ZW:шона|so:SO:сомалийский|sq:AL:албанский|sr:RS:сербский|ss:SZ:свази|st:LS:сесото|su:ID:сунданский|sv:SE:шведский|sw:TZ:суахили|ta:IN:тамильский|te:IN:телугу|tg:TJ:таджикский|th:TH:тайский|ti:ER:тигринья|tk:TM:туркменский|tl:PH:тагальский|tn:BW:тсвана|to:TO:тонганский|tr:TR:турецкий|ts:ZA:тсонга|tt:RU:татарский|tw:GH:тви|ty:PF:таитянский|ug:CN:уйгурский|uk:UA:украинский|ur:PK:урду|uz:UZ:узбекский|ve:ZA:венда|vi:VN:вьетнамский|vo::волапюк|wa:BE:валлонский|wo:SN:волоф|xh:ZA:коса|yi:IL:идиш|yo:NG:йоруба|za:CN:чжуанский|zh:CN:китайский|zu:ZA:зулу';
const POP=['ru','en','uk','be','kk','uz','az','hy','ka','de','fr','es','it','pt','pl','tr','ar','zh','ja','ko','hi'];
const flagOf=cc=>cc?String.fromCodePoint(...[...cc].map(c=>127397+c.charCodeAt(0))):'🌍';
const norm=s=>(s||'').toLowerCase().replace(/ё/g,'е');
let LANGS=null;
function langs(){
  if(LANGS)return LANGS;
  let en=null;
  try{en=new Intl.DisplayNames(['en'],{type:'language'})}catch(e){}
  LANGS=LC.split('|').map(s=>{
    const a=s.split(':'),code=a[0],cc=a[1]||'';
    const name=a[2].charAt(0).toUpperCase()+a[2].slice(1);
    let e='';
    try{if(en)e=en.of(code)||''}catch(x){}
    return {code,cc,name,flag:flagOf(cc),key:norm(name+' '+e+' '+code)};
  });
  LANGS.sort((x,y)=>{
    const i=POP.indexOf(x.code),j=POP.indexOf(y.code);
    if(i>=0||j>=0){if(i<0)return 1;if(j<0)return -1;return i-j}
    return x.name.localeCompare(y.name,'ru');
  });
  return LANGS;
}
const langByCode=c=>langs().find(l=>l.code===c)||null;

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

function ensureRegFields(){
  if($('age'))return;
  const err=$('err');
  const par=err.parentNode;
  const mk=t=>{const l=document.createElement('label');l.textContent=t;return l};
  const age=document.createElement('input');
  age.id='age';age.type='number';age.inputMode='numeric';age.min='10';age.max='99';age.placeholder='Например, 25';
  const lang=document.createElement('input');
  lang.id='lang';lang.type='text';lang.placeholder='Найди свой язык…';lang.autocomplete='off';
  const list=document.createElement('div');
  list.id='llist';
  par.insertBefore(mk('Возраст'),err);
  par.insertBefore(age,err);
  par.insertBefore(mk('Язык'),err);
  par.insertBefore(lang,err);
  par.insertBefore(list,err);
}

function showRegistration(prev){
  return new Promise(res=>{
    ensureRegFields();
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
    const age=$('age'),lang=$('lang'),list=$('llist');
    age.value=(prev&&prev.age)||'';
    let code=(prev&&prev.lang)||null;
    const cur=code?langByCode(code):null;
    lang.value=cur?cur.flag+' '+cur.name:'';
    const render=q=>{
      const n=norm(q.trim());
      const items=langs().filter(l=>!n||l.key.indexOf(n)>=0);
      list.innerHTML='';
      items.forEach(l=>{
        const d=document.createElement('div');
        d.textContent=l.flag+'  '+l.name;
        d.onclick=()=>{
          code=l.code;
          lang.value=l.flag+' '+l.name;
          list.style.display='none';
          lang.blur();
        };
        list.appendChild(d);
      });
      list.style.display=items.length?'block':'none';
    };
    lang.onfocus=()=>{lang.select();render('')};
    lang.oninput=()=>{code=null;render(lang.value)};
    $('go').onclick=()=>{
      const name=nick.value.trim();
      const a=parseInt(age.value,10);
      if(name.length<2||name.length>16){$('err').textContent='Ник от 2 до 16 символов';return}
      if(!(a>=10&&a<=99)){$('err').textContent='Возраст от 10 до 99';return}
      if(!code){$('err').textContent='Выбери язык из списка';return}
      $('err').textContent='';
      box.style.display='none';
      list.style.display='none';
      res({name,gender,age:a,lang:code});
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
  let age=prev&&prev.age||null,lang=prev&&prev.lang||null;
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
      const r=await showRegistration(name?{name,gender,age,lang}:prev);
      name=r.name;
      age=r.age;
      lang=r.lang;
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
  return {name,gender,age,lang,head,outfit,v:PROFILE_V,created:(prev&&prev.created)||Date.now()};
}

async function loadProfile(user){
  const s=await getDoc(doc(db,'users',user.uid));
  return s.exists()?s.data():null;
}

function openProfile(p,H){
  const o=document.createElement('div');
  o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;background:rgba(6,9,28,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px';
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
  const info=document.createElement('div');
  info.style.cssText='display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:4px';
  if(p.age){
    const a=document.createElement('div');
    a.textContent='Возраст: '+p.age;
    a.style.cssText='color:#cfd8ff;font:500 18px sans-serif';
    info.appendChild(a);
  }
  const L=p.lang?langByCode(p.lang):null;
  if(L){
    const b=document.createElement('div');
    b.style.cssText='display:flex;align-items:center;gap:10px;padding:8px 18px;border-radius:22px;border:1px solid rgba(110,185,255,0.9);background:rgba(20,30,80,0.7);box-shadow:0 0 16px rgba(110,185,255,0.45)';
    const f=document.createElement('span');
    f.textContent=L.flag;
    f.style.cssText='font-size:30px;line-height:1;filter:drop-shadow(0 0 8px rgba(110,185,255,0.95))';
    const t=document.createElement('span');
    t.textContent=L.name;
    t.style.cssText='color:#fff;font:600 18px sans-serif';
    b.appendChild(f);
    b.appendChild(t);
    info.appendChild(b);
  }
  const lo=document.createElement('button');
  lo.textContent='Выйти';
  lo.style.cssText='margin-top:22px;padding:12px 34px;border-radius:14px;border:1px solid rgba(255,255,255,0.25);background:rgba(40,50,110,0.9);color:#fff;font:600 17px sans-serif';
  const close=()=>{if(o.parentNode)o.parentNode.removeChild(o)};
  x.onclick=close;
  o.addEventListener('click',e=>{if(e.target===o)close()});
  lo.onclick=async()=>{await signOut(auth);location.reload()};
  o.appendChild(x);
  o.appendChild(c);
  o.appendChild(nm);
  o.appendChild(info);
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
  const need=!p||p.v!==PROFILE_V;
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
