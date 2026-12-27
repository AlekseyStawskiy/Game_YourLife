const V=window.__v||'0';
const {LMAP}=await import('./languages.js?v='+V);
const {$}=await import('./util.js?v='+V);
const {DICT}=await import('./dict.js?v='+V);

export {DICT};
export const IDX={ru:0,en:1,uk:2,de:3,es:4};
let UI='ru';
const TR={};
const TRK='yl_tr3_';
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
  let out={};
  try{
    const c=localStorage.getItem(TRK+code);
    if(c)out=JSON.parse(c);
  }catch(e){}
  const all=Object.keys(DICT);
  const miss=all.filter(k=>!out[k]);
  if(!miss.length){TR[code]=out;return}
  for(let i=0;i<miss.length;i+=8){
    await Promise.all(miss.slice(i,i+8).map(async k=>{
      try{out[k]=await gtr(DICT[k].split('|')[1],code)}catch(e){}
    }));
  }
  TR[code]=out;
  if(Object.keys(out).length>all.length*0.8){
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
  s('#hmapcap',t('map'));
  s('#lobby-title',t('lobby_title'));
  s('#lobby-hint',t('home_hint'));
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
