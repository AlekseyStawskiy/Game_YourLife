const V=window.__v||'0';
const {LMAP}=await import('./languages.js?v='+V);
const {$}=await import('./util.js?v='+V);

export const IDX={ru:0,en:1,uk:2,de:3,es:4};
let UI='ru';
const TR={};
const TRK='yl_tr2_';
export const getUI=()=>UI;

export const store={
  get(){try{return localStorage.getItem('yl_ui')}catch(e){return null}},
  set(v){try{localStorage.setItem('yl_ui',v)}catch(e){}}
};

export function initUI(){
  const s=store.get();
  if(s&&LMAP[s]){UI=s;return}
  const n=(navigator.language||'en').slice(0,2).toLowerCase();
  UI=LMAP[n]?n:'en';
}

export const DICT={
  lg:'Вход в аккаунт…|Signing in…|Вхід в акаунт…|Anmeldung…|Iniciando sesión…',
  lh:'Загрузка героя…|Loading hero…|Завантаження героя…|Held wird geladen…|Cargando héroe…',
  rd:'Готово|Done|Готово|Fertig|Listo',
  profile:'Профиль|Profile|Профіль|Profil|Perfil',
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
  s_lang:'Найди язык…|Find a language…|Знайди мову…|Sprache suchen…|Busca un idioma…',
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

export const t=k=>{
  const v=DICT[k];
  if(!v)return k;
  const a=v.split('|');
  if(IDX[UI]!==undefined)return a[IDX[UI]]||a[0];
  const tr=TR[UI];
  return (tr&&tr[k])||a[1]||a[0];
};

async function gtr(text,code){
  const tl={zh:'zh-CN',nb:'no',nn:'no',he:'iw'}[code]||code;
  const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl='+tl+'&dt=t&q='+encodeURIComponent(text));
  const j=await r.json();
  return j[0].map(x=>x[0]).join('');
}

export async function loadTr(code){
  if(IDX[code]!==undefined||TR[code])return;
  try{
    const c=localStorage.getItem(TRK+code);
    if(c){TR[code]=JSON.parse(c);return}
  }catch(e){}
  const keys=Object.keys(DICT),out={};
  for(let i=0;i<keys.length;i+=8){
    await Promise.all(keys.slice(i,i+8).map(async k=>{
      try{out[k]=await gtr(DICT[k].split('|')[1],code)}catch(e){}
    }));
  }
  TR[code]=out;
  if(Object.keys(out).length>keys.length*0.8){
    try{localStorage.setItem(TRK+code,JSON.stringify(out))}catch(e){}
  }
}

export function applyStatic(){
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
  s('#hudcap',t('profile'));
  s('#lb_birth',t('birth'));
  s('#lb_country',t('country'));
  s('#lb_ui',t('ui_lang'));
  const ci=$('cinp');
  if(ci)ci.placeholder=t('s_country');
  const ui=$('uinp');
  if(ui)ui.placeholder=t('s_lang');
}

export async function setUI(code){
  UI=code;
  store.set(code);
  applyStatic();
  if(IDX[code]===undefined&&!TR[code]){
    await loadTr(code);
    if(UI===code)applyStatic();
  }
}
