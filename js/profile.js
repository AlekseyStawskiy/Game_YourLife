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

const PROFILE_V=5;
let curUser=null;

const UIL=[['ru','🇷🇺','Русский'],['en','🇬🇧','English'],['uk','🇺🇦','Українська'],['de','🇩🇪','Deutsch'],['es','🇪🇸','Español']];
const IDX={ru:0,en:1,uk:2,de:3,es:4};
let UI='ru';
const store={
  get(){try{return localStorage.getItem('yl_ui')}catch(e){return null}},
  set(v){try{localStorage.setItem('yl_ui',v)}catch(e){}}
};
function initUI(){
  const s=store.get();
  if(s&&IDX[s]!==undefined){UI=s;return}
  const n=(navigator.language||'en').slice(0,2).toLowerCase();
  UI=IDX[n]!==undefined?n:'en';
}

const DICT={
  lg:'Вход в аккаунт…|Signing in…|Вхід в акаунт…|Anmeldung…|Iniciando sesión…',
  lh:'Загрузка героя…|Loading hero…|Завантаження героя…|Held wird geladen…|Cargando héroe…',
  rd:'Готово|Done|Готово|Fertig|Listo',
  login_t:'Вход|Sign in|Вхід|Anmelden|Iniciar sesión',
  email:'Почта|Email|Пошта|E-Mail|Correo',
  pass:'Пароль|Password|Пароль|Passwort|Contraseña',
  login:'Войти|Sign in|Увійти|Anmelden|Entrar',
  signup:'Создать аккаунт|Create account|Створити акаунт|Konto erstellen|Crear cuenta',
  e_fill:'Введите почту и пароль|Enter email and password|Введіть пошту і пароль|E-Mail und Passwort eingeben|Introduce correo y contraseña',
  e_email:'Неверный адрес почты|Invalid email address|Невірна адреса пошти|Ungültige E-Mail-Adresse|Correo no válido',
  e_weak:'Пароль минимум 6 символов|Password must be at least 6 characters|Пароль мінімум 6 символів|Passwort mindestens 6 Zeichen|Contraseña de al menos 6 caracteres',
  e_used:'Эта почта уже зарегистрирована. Нажмите «Войти»|This email is already registered. Tap "Sign in"|Ця пошта вже зареєстрована. Натисніть «Увійти»|Diese E-Mail ist bereits registriert. Tippe auf „Anmelden“|Este correo ya está registrado. Pulsa «Entrar»',
  e_creds:'Неверная почта или пароль|Wrong email or password|Невірна пошта або пароль|Falsche E-Mail oder falsches Passwort|Correo o contraseña incorrectos',
  e_many:'Слишком много попыток, подождите|Too many attempts, please wait|Забагато спроб, зачекайте|Zu viele Versuche, bitte warten|Demasiados intentos, espera',
  e_net:'Нет связи с сервером|No connection to the server|Немає зв’язку з сервером|Keine Verbindung zum Server|Sin conexión con el servidor',
  e_off:'Вход по почте не включён в Firebase|Email sign-in is not enabled in Firebase|Вхід за поштою не ввімкнено у Firebase|E-Mail-Anmeldung ist in Firebase nicht aktiviert|El acceso por correo no está activado en Firebase',
  e_gen:'Ошибка|Error|Помилка|Fehler|Error',
  reg_t:'Создай героя|Create your hero|Створи героя|Erstelle deinen Helden|Crea tu héroe',
  nick:'Ник|Nickname|Нік|Spitzname|Apodo',
  gender:'Пол|Gender|Стать|Geschlecht|Género',
  male:'Мужчина|Male|Чоловік|Männlich|Hombre',
  female:'Женщина|Female|Жінка|Weiblich|Mujer',
  birth:'Дата рождения|Date of birth|Дата народження|Geburtsdatum|Fecha de nacimiento',
  country:'Страна|Country|Країна|Land|País',
  ui_lang:'Язык игры|Game language|Мова гри|Spielsprache|Idioma del juego',
  s_country:'Найди свою страну…|Find your country…|Знайди свою країну…|Land suchen…|Busca tu país…',
  next:'Далее|Next|Далі|Weiter|Siguiente',
  start:'Начать|Start|Почати|Starten|Empezar',
  back:'Назад|Back|Назад|Zurück|Atrás',
  e_nick:'Ник от 2 до 16 символов|Nickname: 2 to 16 characters|Нік від 2 до 16 символів|Spitzname: 2 bis 16 Zeichen|Apodo: de 2 a 16 caracteres',
  e_birth:'Укажи дату рождения (от 10 лет)|Enter your date of birth (10+ years)|Вкажи дату народження (від 10 років)|Gib dein Geburtsdatum an (ab 10 Jahren)|Indica tu fecha de nacimiento (desde 10 años)',
  e_country:'Выбери страну из списка|Pick a country from the list|Обери країну зі списку|Wähle ein Land aus der Liste|Elige un país de la lista',
  t_hero:'Выбери персонажа|Choose your character|Обери персонажа|Wähle deinen Charakter|Elige tu personaje',
  t_hero1:'Твой персонаж|Your character|Твій персонаж|Dein Charakter|Tu personaje',
  t_outfit:'Выбери одежду|Choose an outfit|Обери одяг|Wähle ein Outfit|Elige un atuendo',
  age:'Возраст|Age|Вік|Alter|Edad',
  settings:'Настройки|Settings|Налаштування|Einstellungen|Ajustes',
  chg_lang:'Сменить язык приложения|Change app language|Змінити мову застосунку|App-Sprache ändern|Cambiar idioma de la app',
  logout:'Выйти|Log out|Вийти|Abmelden|Salir',
  save:'Сохранить|Save|Зберегти|Speichern|Guardar',
  bday:'С днём рождения!|Happy birthday!|З днем народження!|Alles Gute zum Geburtstag!|¡Feliz cumpleaños!',
  chg_birth:'Изменить дату рождения|Change date of birth|Змінити дату народження|Geburtsdatum ändern|Cambiar fecha de nacimiento',
  chg_country:'Изменить страну|Change country|Змінити країну|Land ändern|Cambiar país'
};
const t=k=>{const v=DICT[k];if(!v)return k;const a=v.split('|');return a[IDX[UI]]||a[0]};

const ERRK={
  'auth/invalid-email':'e_email','auth/missing-password':'e_fill','auth/weak-password':'e_weak',
  'auth/email-already-in-use':'e_used','auth/invalid-credential':'e_creds','auth/user-not-found':'e_creds',
  'auth/wrong-password':'e_creds','auth/too-many-requests':'e_many','auth/network-request-failed':'e_net',
  'auth/operation-not-allowed':'e_off'
};

const CN='AF:Афганистан|AL:Албания|DZ:Алжир|AD:Андорра|AO:Ангола|AG:Антигуа и Барбуда|AR:Аргентина|AM:Армения|AU:Австралия|AT:Австрия|AZ:Азербайджан|BS:Багамы|BH:Бахрейн|BD:Бангладеш|BB:Барбадос|BY:Беларусь|BE:Бельгия|BZ:Белиз|BJ:Бенин|BT:Бутан|BO:Боливия|BA:Босния и Герцеговина|BW:Ботсвана|BR:Бразилия|BN:Бруней|BG:Болгария|BF:Буркина-Фасо|BI:Бурунди|CV:Кабо-Верде|KH:Камбоджа|CM:Камерун|CA:Канада|CF:ЦАР|TD:Чад|CL:Чили|CN:Китай|CO:Колумбия|KM:Коморы|CG:Конго|CD:ДР Конго|CR:Коста-Рика|CI:Кот-д’Ивуар|HR:Хорватия|CU:Куба|CY:Кипр|CZ:Чехия|DK:Дания|DJ:Джибути|DM:Доминика|DO:Доминиканская Республика|EC:Эквадор|EG:Египет|SV:Сальвадор|GQ:Экваториальная Гвинея|ER:Эритрея|EE:Эстония|SZ:Эсватини|ET:Эфиопия|FJ:Фиджи|FI:Финляндия|FR:Франция|GA:Габон|GM:Гамбия|GE:Грузия|DE:Германия|GH:Гана|GR:Греция|GD:Гренада|GT:Гватемала|GN:Гвинея|GW:Гвинея-Бисау|GY:Гайана|HT:Гаити|HN:Гондурас|HU:Венгрия|IS:Исландия|IN:Индия|ID:Индонезия|IR:Иран|IQ:Ирак|IE:Ирландия|IL:Израиль|IT:Италия|JM:Ямайка|JP:Япония|JO:Иордания|KZ:Казахстан|KE:Кения|KI:Кирибати|KP:КНДР|KR:Южная Корея|KW:Кувейт|KG:Киргизия|LA:Лаос|LV:Латвия|LB:Ливан|LS:Лесото|LR:Либерия|LY:Ливия|LI:Лихтенштейн|LT:Литва|LU:Люксембург|MG:Мадагаскар|MW:Малави|MY:Малайзия|MV:Мальдивы|ML:Мали|MT:Мальта|MH:Маршалловы Острова|MR:Мавритания|MU:Маврикий|MX:Мексика|FM:Микронезия|MD:Молдова|MC:Монако|MN:Монголия|ME:Черногория|MA:Марокко|MZ:Мозамбик|MM:Мьянма|NA:Намибия|NR:Науру|NP:Непал|NL:Нидерланды|NZ:Новая Зеландия|NI:Никарагуа|NE:Нигер|NG:Нигерия|MK:Северная Македония|NO:Норвегия|OM:Оман|PK:Пакистан|PW:Палау|PA:Панама|PG:Папуа — Новая Гвинея|PY:Парагвай|PE:Перу|PH:Филиппины|PL:Польша|PT:Португалия|QA:Катар|RO:Румыния|RU:Россия|RW:Руанда|KN:Сент-Китс и Невис|LC:Сент-Люсия|VC:Сент-Винсент и Гренадины|WS:Самоа|SM:Сан-Марино|ST:Сан-Томе и Принсипи|SA:Саудовская Аравия|SN:Сенегал|RS:Сербия|SC:Сейшелы|SL:Сьерра-Леоне|SG:Сингапур|SK:Словакия|SI:Словения|SB:Соломоновы Острова|SO:Сомали|ZA:ЮАР|SS:Южный Судан|ES:Испания|LK:Шри-Ланка|SD:Судан|SR:Суринам|SE:Швеция|CH:Швейцария|SY:Сирия|TJ:Таджикистан|TZ:Танзания|TH:Таиланд|TL:Восточный Тимор|TG:Того|TO:Тонга|TT:Тринидад и Тобаго|TN:Тунис|TR:Турция|TM:Туркменистан|TV:Тувалу|UG:Уганда|UA:Украина|AE:ОАЭ|GB:Великобритания|US:США|UY:Уругвай|UZ:Узбекистан|VU:Вануату|VA:Ватикан|VE:Венесуэла|VN:Вьетнам|YE:Йемен|ZM:Замбия|ZW:Зимбабве|TW:Тайвань|PS:Палестина|XK:Косово|HK:Гонконг|MO:Макао|PR:Пуэрто-Рико|GL:Гренландия';
const CPOP=['RU','UA','BY','KZ','UZ','AZ','AM','GE','US','GB','DE','FR','ES','IT','TR','PL','CN','JP','KR','IN'];
const flagOf=cc=>cc?String.fromCodePoint(...[...cc].map(c=>127397+c.charCodeAt(0))):'🌍';
const norm=s=>(s||'').toLowerCase().replace(/ё/g,'е');
let CC=null,CK='';
function countries(){
  if(CC&&CK===UI)return CC;
  let en=null,dn=null;
  try{en=new Intl.DisplayNames(['en'],{type:'region'})}catch(e){}
  if(UI!=='en'&&UI!=='ru'){try{dn=new Intl.DisplayNames([UI],{type:'region'})}catch(e){}}
  CC=CN.split('|').map(s=>{
    const i=s.indexOf(':'),code=s.slice(0,i),ru=s.slice(i+1);
    let e='',n='';
    try{if(en)e=en.of(code)||''}catch(x){}
    if(UI==='ru')n=ru;
    else if(UI==='en')n=e;
    else{try{if(dn)n=dn.of(code)||''}catch(x){}if(!n||n===code)n=e}
    if(!n||n===code)n=ru;
    return {code,name:n,flag:flagOf(code),key:norm(n+' '+ru+' '+e+' '+code)};
  });
  CC.sort((x,y)=>{
    const i=CPOP.indexOf(x.code),j=CPOP.indexOf(y.code);
    if(i>=0||j>=0){if(i<0)return 1;if(j<0)return -1;return i-j}
    return x.name.localeCompare(y.name,UI);
  });
  CK=UI;
  return CC;
}
const countryBy=c=>countries().find(x=>x.code===c)||null;

const pad=n=>String(n).padStart(2,'0');
const isoOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const DRE=/^(\d{4})-(\d{2})-(\d{2})$/;
function maxBirth(){const d=new Date();d.setFullYear(d.getFullYear()-10);return isoOf(d)}
function calcAge(b){
  const m=DRE.exec(b||'');
  if(!m)return null;
  const d=new Date();
  let a=d.getFullYear()-(+m[1]);
  const mm=d.getMonth()+1;
  if(mm<+m[2]||(mm===+m[2]&&d.getDate()<+m[3]))a--;
  return a;
}
function isBday(b){
  const m=DRE.exec(b||'');
  if(!m)return false;
  const d=new Date();
  return d.getMonth()+1===+m[2]&&d.getDate()===+m[3];
}
function fmtDate(b){
  const m=DRE.exec(b||'');
  return m?m[3]+'.'+m[2]+'.'+m[1]:'';
}
function validBirth(b){
  if(!DRE.test(b||''))return false;
  const a=calcAge(b);
  return a!==null&&a>=10&&a<=120;
}

function applyStatic(){
  document.documentElement.lang=UI;
  const s=(sel,txt)=>{const e=document.querySelector(sel);if(e)e.textContent=txt};
  s('#auth h2',t('login_t'));
  const al=document.querySelectorAll('#auth label');
  if(al[0])al[0].textContent=t('email');
  if(al[1])al[1].textContent=t('pass');
  s('#login',t('login'));
  s('#signup',t('signup'));
  s('#reg h2',t('reg_t'));
  const rl=document.querySelectorAll('#reg label');
  if(rl[0])rl[0].textContent=t('nick');
  if(rl[1])rl[1].textContent=t('gender');
  s('[data-g="m"]',t('male'));
  s('[data-g="f"]',t('female'));
  s('#go',t('next'));
  s('#pback',t('back'));
  s('#lb_birth',t('birth'));
  s('#lb_country',t('country'));
  s('#lb_ui',t('ui_lang'));
  const ci=$('cinp');
  if(ci)ci.placeholder=t('s_country');
}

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

function hideLoader(){
  const l=$('loader');
  l.classList.add('hide');
  setTimeout(()=>{l.style.display='none'},500);
}

const INP='width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #2c3670;background:#0a0f1e;color:#fff;font-size:16px;-webkit-user-select:text;user-select:text';
const LST='display:none;max-height:170px;overflow-y:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;margin-top:6px;border-radius:10px;background:#0a0f1e;border:1px solid #2c3670';
const ITM='padding:10px 12px;font-size:15px;border-bottom:1px solid #1c2450;color:#fff';

function mountCountry(input,list,onPick,onType,always){
  const render=q=>{
    const n=norm(q.trim());
    const items=countries().filter(c=>!n||c.key.indexOf(n)>=0);
    list.innerHTML='';
    items.forEach(c=>{
      const d=document.createElement('div');
      d.style.cssText=ITM;
      d.textContent=c.flag+'  '+c.name;
      d.onclick=()=>{onPick(c);if(!always)list.style.display='none'};
      list.appendChild(d);
    });
    list.style.display=items.length?'block':'none';
  };
  input.onfocus=()=>{if(!always)input.select();render(always?input.value:'')};
  input.oninput=()=>{if(onType)onType();render(input.value)};
  if(always)render('');
}

function ensureRegFields(){
  if($('birth'))return;
  const err=$('err'),par=err.parentNode;
  const lab=id=>{const l=document.createElement('label');l.id=id;par.insertBefore(l,err)};
  lab('lb_birth');
  const b=document.createElement('input');
  b.id='birth';b.type='date';b.min='1900-01-01';b.max=maxBirth();
  b.style.cssText=INP+';color-scheme:dark;min-height:46px';
  par.insertBefore(b,err);
  lab('lb_country');
  const c=document.createElement('input');
  c.id='cinp';c.type='text';c.autocomplete='off';
  c.style.cssText=INP;
  par.insertBefore(c,err);
  const l=document.createElement('div');
  l.id='clist';l.style.cssText=LST;
  par.insertBefore(l,err);
  lab('lb_ui');
  const r=document.createElement('div');
  r.id='uirow';r.className='row';r.style.flexWrap='wrap';
  par.insertBefore(r,err);
}

function showRegistration(prev,opts){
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
    const rl=document.querySelectorAll('#reg label');
    const hideG=!!(opts&&opts.noGender);
    if(rl[1])rl[1].style.display=hideG?'none':'block';
    gb[0].parentNode.style.display=hideG?'none':'flex';
    const birth=$('birth'),cinp=$('cinp'),clist=$('clist'),row=$('uirow');
    birth.value=(prev&&prev.birth)||'';
    let cc=(prev&&prev.country)||null;
    let ui=(prev&&prev.ui&&IDX[prev.ui]!==undefined)?prev.ui:UI;
    UI=ui;
    const showC=()=>{const c=cc?countryBy(cc):null;cinp.value=c?c.flag+' '+c.name:''};
    const chips=()=>{
      row.innerHTML='';
      UIL.forEach(l=>{
        const bt=document.createElement('button');
        bt.textContent=l[1]+' '+l[2];
        bt.style.flex='1 1 42%';
        bt.className=l[0]===ui?'on':'';
        bt.onclick=()=>{
          ui=l[0];UI=ui;
          applyStatic();
          chips();
          showC();
        };
        row.appendChild(bt);
      });
    };
    applyStatic();
    chips();
    showC();
    mountCountry(cinp,clist,c=>{cc=c.code;cinp.value=c.flag+' '+c.name;cinp.blur()},()=>{cc=null},false);
    $('go').textContent=t('next');
    $('go').onclick=()=>{
      const name=nick.value.trim();
      const er=$('err');
      if(name.length<2||name.length>16){er.textContent=t('e_nick');return}
      if(!validBirth(birth.value)){er.textContent=t('e_birth');return}
      if(!cc){er.textContent=t('e_country');return}
      er.textContent='';
      box.style.display='none';
      clist.style.display='none';
      store.set(ui);
      res({name,gender,birth:birth.value,country:cc,ui});
    };
  });
}

function pick(title,count,makeCard,initial,onChange,last){
  return new Promise(res=>{
    $('pick').style.display='flex';
    $('ptitle').textContent=title;
    $('pnext').textContent=last?t('start'):t('next');
    $('pback').textContent=t('back');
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
  let birth=prev&&prev.birth||'',country=prev&&prev.country||null,ui=prev&&prev.ui||UI;
  let head=-1,outfit=-1;
  let step=0;
  let cur=null,token=0;
  const show=async()=>{
    const tk=++token;
    const g=await buildCharacter(gender,head,outfit);
    if(tk!==token)return;
    if(cur)scene.remove(cur);
    cur=g;
    g.position.copy(SPOT).setY(0.06);
    scene.add(g);
  };
  while(true){
    if(step===0){
      const r=await showRegistration(name?{name,gender,birth,country,ui}:prev);
      name=r.name;birth=r.birth;country=r.country;ui=r.ui;
      if(r.gender!==gender){head=-1;outfit=-1}
      gender=r.gender;
      head=HEADS[gender].length?0:-1;
      outfit=OUTFITS[gender].length?0:-1;
      step=1;
    }else if(step===1){
      if(window.game)window.game.focus(FOCUS,4.2);
      const nh=HEADS[gender].length;
      const lastStep=OUTFITS[gender].length===0;
      const r=await pick(nh?t('t_hero'):t('t_hero1'),nh,(i,d)=>{
        getHead(gender,i).then(H=>{
          if(H.cv){const c=document.createElement('canvas');c.width=H.cv.width;c.height=H.cv.height;c.getContext('2d').drawImage(H.cv,0,0);d.appendChild(c)}
        });
      },head,i=>{head=i;show()},lastStep);
      if(r.back){if(window.game)window.game.focus(null);if(cur){scene.remove(cur);cur=null}step=0}else{head=r.sel;if(lastStep)break;step=2}
    }else{
      const r=await pick(t('t_outfit'),OUTFITS[gender].length,(i,d)=>{},outfit,i=>{outfit=i;show()},true);
      if(r.back){step=1}else{outfit=r.sel;break}
    }
  }
  token++;
  if(cur)scene.remove(cur);
  if(window.game)window.game.focus(null);
  return {name,gender,birth,country,ui,head,outfit,v:PROFILE_V,created:(prev&&prev.created)||Date.now()};
}

async function loadProfile(user){
  const s=await getDoc(doc(db,'users',user.uid));
  return s.exists()?s.data():null;
}

async function saveProfile(patch){
  if(!curUser)return;
  try{await setDoc(doc(db,'users',curUser.uid),patch,{merge:true})}catch(e){}
}

const BTN='padding:13px 16px;border-radius:12px;border:1px solid #2c3670;background:#1c2a5a;color:#fff;font:600 16px sans-serif;text-align:left';

function sheet(title){
  const o=document.createElement('div');
  o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:70;background:rgba(4,6,20,0.82);display:flex;align-items:center;justify-content:center';
  const card=document.createElement('div');
  card.style.cssText='width:86%;max-width:340px;max-height:80%;overflow-y:auto;touch-action:pan-y;background:#151b3a;border-radius:16px;padding:20px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;color:#fff;font-family:sans-serif';
  const h=document.createElement('div');
  h.textContent=title;
  h.style.cssText='font:700 18px sans-serif;text-align:center';
  card.appendChild(h);
  o.appendChild(card);
  const close=()=>{if(o.parentNode)o.parentNode.removeChild(o)};
  o.addEventListener('click',e=>{if(e.target===o)close()});
  document.body.appendChild(o);
  return {card,close};
}

let profEl=null;
function closeProfile(){if(profEl&&profEl.parentNode)profEl.parentNode.removeChild(profEl);profEl=null}

function openProfile(p,H){
  closeProfile();
  const reopen=()=>openProfile(p,H);
  const o=document.createElement('div');
  profEl=o;
  o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;background:rgba(6,9,28,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:sans-serif';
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
  info.style.cssText='display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:2px';

  const bd=isBday(p.birth);
  const pill=(glow,fn)=>{
    const b=document.createElement('div');
    const col=glow?'255,200,80':'110,185,255';
    b.style.cssText='display:flex;align-items:center;gap:10px;padding:8px 18px;border-radius:22px;border:1px solid rgba('+col+',0.95);background:rgba(20,30,80,0.7);box-shadow:0 0 16px rgba('+col+',0.45);cursor:pointer';
    b.onclick=fn;
    return b;
  };
  const span=(txt,css)=>{const s=document.createElement('span');s.textContent=txt;s.style.cssText=css;return s};
  const TXT='color:#fff;font:600 17px sans-serif';
  const EDIT='color:#8c97c9;font:400 15px sans-serif';

  if(p.birth){
    const b=pill(bd,()=>{
      const sh=sheet(t('chg_birth'));
      const inp=document.createElement('input');
      inp.type='date';inp.min='1900-01-01';inp.max=maxBirth();inp.value=p.birth;
      inp.style.cssText=INP+';color-scheme:dark;min-height:46px';
      const er=document.createElement('div');
      er.style.cssText='color:#ff7a7a;font-size:13px;text-align:center;min-height:16px';
      const sv=document.createElement('button');
      sv.textContent=t('save');
      sv.style.cssText='padding:13px;border:0;border-radius:12px;background:#66b3ff;color:#0a0f1e;font:700 16px sans-serif';
      sv.onclick=async()=>{
        if(!validBirth(inp.value)){er.textContent=t('e_birth');return}
        p.birth=inp.value;
        await saveProfile({birth:p.birth});
        sh.close();
        reopen();
      };
      sh.card.appendChild(inp);
      sh.card.appendChild(er);
      sh.card.appendChild(sv);
    });
    if(bd)b.appendChild(span('🎂','font-size:26px;line-height:1'));
    b.appendChild(span(t('birth')+': '+fmtDate(p.birth),TXT));
    b.appendChild(span('\u270E',EDIT));
    info.appendChild(b);
    if(bd){
      info.appendChild(span('🎉 '+t('bday')+' 🎉','color:#ffd166;font:700 18px sans-serif;text-shadow:0 0 12px rgba(255,200,80,0.8)'));
    }
    const ag=calcAge(p.birth);
    if(ag!==null)info.appendChild(span(t('age')+': '+ag,'color:#cfd8ff;font:500 17px sans-serif'));
  }
  const C=p.country?countryBy(p.country):null;
  if(C){
    const b=pill(false,()=>{
      const sh=sheet(t('chg_country'));
      const inp=document.createElement('input');
      inp.type='text';inp.autocomplete='off';inp.placeholder=t('s_country');
      inp.style.cssText=INP;
      const lst=document.createElement('div');
      lst.style.cssText=LST+';max-height:260px';
      sh.card.appendChild(inp);
      sh.card.appendChild(lst);
      mountCountry(inp,lst,async cc=>{
        p.country=cc.code;
        await saveProfile({country:cc.code});
        sh.close();
        reopen();
      },null,true);
    });
    b.appendChild(span(C.flag,'font-size:30px;line-height:1;filter:drop-shadow(0 0 8px rgba(110,185,255,0.95))'));
    b.appendChild(span(C.name,TXT));
    b.appendChild(span('\u270E',EDIT));
    info.appendChild(b);
  }

  const gear=document.createElement('button');
  gear.textContent='\u2699\uFE0F';
  gear.style.cssText='position:absolute;bottom:34px;left:50%;margin-left:-28px;width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,0.25);background:rgba(20,26,64,0.9);color:#fff;font-size:26px;padding:0';
  gear.onclick=()=>{
    const sh=sheet(t('settings'));
    const bl=document.createElement('button');
    bl.textContent='🌐  '+t('chg_lang');
    bl.style.cssText=BTN;
    bl.onclick=()=>{
      sh.close();
      const s2=sheet(t('chg_lang'));
      UIL.forEach(l=>{
        const b=document.createElement('button');
        b.textContent=l[1]+'  '+l[2]+(l[0]===UI?'  \u2713':'');
        b.style.cssText=BTN+(l[0]===UI?';border-color:#66b3ff':'');
        b.onclick=async()=>{
          UI=l[0];
          store.set(UI);
          p.ui=UI;
          applyStatic();
          await saveProfile({ui:UI});
          s2.close();
          reopen();
        };
        s2.card.appendChild(b);
      });
    };
    const lo=document.createElement('button');
    lo.textContent='🚪  '+t('logout');
    lo.style.cssText=BTN;
    lo.onclick=async()=>{await signOut(auth);location.reload()};
    sh.card.appendChild(bl);
    sh.card.appendChild(lo);
  };

  x.onclick=closeProfile;
  o.addEventListener('click',e=>{if(e.target===o)closeProfile()});
  o.appendChild(x);
  o.appendChild(c);
  o.appendChild(nm);
  o.appendChild(info);
  o.appendChild(gear);
  document.body.appendChild(o);
}

export async function boot(scene){
  const t0=Date.now();
  initUI();
  applyStatic();
  let user=null,p=null,fail=null;
  P(60,t('lg'));
  try{
    user=await waitUser();
    P(85,t('lh'));
    if(user)p=await loadProfile(user);
  }catch(e){fail=e}
  P(100,t('rd'));
  const wait=Math.max(700,2200-(Date.now()-t0));
  await new Promise(r=>setTimeout(r,wait));
  hideLoader();
  if(fail){throw fail}
  if(!user){
    user=await showAuth();
    p=await loadProfile(user);
  }
  curUser=user;
  if(p&&p.ui&&IDX[p.ui]!==undefined){UI=p.ui;store.set(UI);applyStatic()}
  const hasHero=!!(p&&p.v>=3&&p.gender);
  const hasNew=!!(p&&p.v===PROFILE_V&&p.birth&&p.country&&p.ui);
  if(!hasHero){
    p=await createHero(scene,p);
  }else if(!hasNew){
    const r=await showRegistration(p,{noGender:true});
    p.name=r.name;p.birth=r.birth;p.country=r.country;p.ui=r.ui;p.v=PROFILE_V;
  }
  UI=p.ui||UI;
  store.set(UI);
  applyStatic();
  if(!hasHero||!hasNew||p.uid!==user.uid||p.email!==(user.email||'')){
    p.uid=user.uid;
    p.email=user.email||'';
    await setDoc(doc(db,'users',user.uid),p,{merge:true});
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
