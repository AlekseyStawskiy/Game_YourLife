const V=window.__v||'0';
const {getUI}=await import('./i18n.js?v='+V);
const {JOBS}=await import('./jobs.js?v='+V);
const {getWallet,getJobLevel,jobShifts,payTiers,JOB_MAX,JOB_STEP}=await import('./economy.js?v='+V);
const {doSignOut}=await import('./auth.js?v='+V);
const {clockText,weatherIcon}=await import('./gametime.js?v='+V);
const {buildShop}=await import('./shop.js?v='+V);

const L={
  ru:{work:'Работа',bank:'Банк',settings:'Настройки',shop:'Магазин',mail:'Почта',soon:'Скоро',hint:'Чтобы начать смену, откройте карту 🌍 и выберите работу.',balance:'Баланс',total:'Всего смен',byjob:'По работам',shifts:'Смен: {n}',lvl:'Уровень',pay:'Награда за смену: до {n} $',next:'До следующего уровня: {n}',max:'Максимальный уровень',nick:'Ник',mailf:'Почта',profile:'Открыть профиль',logout:'Выйти из аккаунта',off:'Выключить',back:'Назад'},
  en:{work:'Jobs',bank:'Bank',settings:'Settings',shop:'Shop',mail:'Mail',soon:'Soon',hint:'To start a shift, open the map 🌍 and pick a job.',balance:'Balance',total:'Total shifts',byjob:'By job',shifts:'Shifts: {n}',lvl:'Level',pay:'Shift reward: up to ${n}',next:'Next level in: {n}',max:'Max level',nick:'Nickname',mailf:'Email',profile:'Open profile',logout:'Log out',off:'Shut down',back:'Back'},
  uk:{work:'Робота',bank:'Банк',settings:'Налаштування',shop:'Магазин',mail:'Пошта',soon:'Скоро',hint:'Щоб почати зміну, відкрий карту 🌍 і обери роботу.',balance:'Баланс',total:'Усього змін',byjob:'За роботами',shifts:'Змін: {n}',lvl:'Рівень',pay:'Нагорода за зміну: до {n} $',next:'До наступного рівня: {n}',max:'Максимальний рівень',nick:'Нік',mailf:'Пошта',profile:'Відкрити профіль',logout:'Вийти з акаунта',off:'Вимкнути',back:'Назад'},
  de:{work:'Arbeit',bank:'Bank',settings:'Einstellungen',shop:'Shop',mail:'Post',soon:'Bald',hint:'Um eine Schicht zu starten, öffne die Karte 🌍 und wähle einen Job.',balance:'Kontostand',total:'Schichten gesamt',byjob:'Nach Job',shifts:'Schichten: {n}',lvl:'Level',pay:'Belohnung pro Schicht: bis {n} $',next:'Nächstes Level in: {n}',max:'Maximales Level',nick:'Spitzname',mailf:'E-Mail',profile:'Profil öffnen',logout:'Abmelden',off:'Herunterfahren',back:'Zurück'},
  es:{work:'Trabajo',bank:'Banco',settings:'Ajustes',shop:'Tienda',mail:'Correo',soon:'Pronto',hint:'Para empezar un turno, abre el mapa 🌍 y elige un trabajo.',balance:'Saldo',total:'Turnos totales',byjob:'Por trabajo',shifts:'Turnos: {n}',lvl:'Nivel',pay:'Recompensa por turno: hasta {n} $',next:'Siguiente nivel en: {n}',max:'Nivel máximo',nick:'Apodo',mailf:'Correo',profile:'Abrir perfil',logout:'Cerrar sesión',off:'Apagar',back:'Atrás'}
};
const tr=k=>{
  const d=L[getUI()]||L.en;
  return d[k]!==undefined?d[k]:L.en[k];
};
const JN={restaurant:{ru:'Официант',en:'Waiter',uk:'Офіціант',de:'Kellner',es:'Camarero'},garden:{ru:'Садовник',en:'Gardener',uk:'Садівник',de:'Gärtner',es:'Jardinero'}};
const jobName=id=>{
  const d=JN[id]||{};
  return d[getUI()]||d.en||id;
};

const SVG_POWER='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v8"/><path d="M6.3 6.6a8.2 8.2 0 1 0 11.4 0"/></svg>';
const SVG_BACK='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';

function el(tag,css,txt){
  const e=document.createElement(tag);
  if(css)e.style.cssText=css;
  if(txt!==undefined)e.textContent=txt;
  return e;
}

let opened=false;

export function openDesktop(ctx){
  if(opened)return;
  opened=true;
  const o=el('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:66;background:#02040a;padding:calc(env(safe-area-inset-top,0px) + 10px) 10px calc(env(safe-area-inset-bottom,0px) + 10px);box-sizing:border-box;font-family:sans-serif;color:#fff');
  const screen=el('div','position:relative;width:100%;height:100%;border:10px solid #15181f;border-radius:22px;box-sizing:border-box;overflow:hidden;background:radial-gradient(circle at 30% 18%,#2f46a0,#171d46 55%,#090c1e);box-shadow:0 0 40px rgba(80,140,255,0.35)');
  o.appendChild(screen);

  const grid=el('div','display:grid;grid-template-columns:repeat(3,1fr);gap:22px 10px;padding:26px 18px;align-content:start');
  screen.appendChild(grid);

  const bar=el('div','position:absolute;left:0;right:0;bottom:0;height:62px;background:rgba(8,12,32,0.92);border-top:1px solid rgba(110,185,255,0.35);display:flex;align-items:center;justify-content:space-between;padding:0 14px');
  const brand=el('div','font:700 14px sans-serif;color:#9fc8ff','💻 Your OS');
  const clock=el('div','font:700 16px sans-serif');
  const off=el('button','width:46px;height:46px;border-radius:15px;border:1px solid rgba(255,140,140,0.75);background:linear-gradient(145deg,#e0484f,#8a1f2e);box-shadow:0 0 14px rgba(255,80,90,0.55),inset 0 1px 0 rgba(255,255,255,0.35);display:flex;align-items:center;justify-content:center;padding:0');
  off.innerHTML=SVG_POWER;
  bar.appendChild(brand);bar.appendChild(clock);bar.appendChild(off);
  screen.appendChild(bar);

  const tickClock=()=>{
    clock.textContent=weatherIcon()+' '+clockText();
  };
  tickClock();
  const iv=setInterval(tickClock,15000);

  function close(){
    clearInterval(iv);
    if(o.parentNode)o.parentNode.removeChild(o);
    opened=false;
    if(ctx.onClose)ctx.onClose();
  }
  off.onclick=close;

  function windowFor(title,build){
    const w=el('div','position:absolute;left:0;right:0;top:0;bottom:62px;background:#10142e;display:flex;flex-direction:column');
    const head=el('div','display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid rgba(110,185,255,0.3);background:#171c42');
    const back=el('button','width:40px;height:40px;border-radius:12px;border:1px solid rgba(110,185,255,0.55);background:rgba(40,60,140,0.5);display:flex;align-items:center;justify-content:center;padding:0');
    back.innerHTML=SVG_BACK;
    head.appendChild(back);
    head.appendChild(el('div','font:700 18px sans-serif',title));
    const body=el('div','flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:12px');
    w.appendChild(head);w.appendChild(body);
    screen.appendChild(w);
    back.onclick=()=>{if(w.parentNode)w.parentNode.removeChild(w)};
    build(body,()=>{if(w.parentNode)w.parentNode.removeChild(w)});
  }

  const card=css=>el('div','padding:14px;border-radius:14px;background:rgba(30,38,90,0.85);border:1px solid rgba(110,185,255,0.35);display:flex;flex-direction:column;gap:6px;'+(css||''));

  function appWork(body){
    body.appendChild(el('div','font:500 13px sans-serif;color:#9fb0e8;line-height:1.4',tr('hint')));
    JOBS.forEach(j=>{
      const n=jobShifts(j.id),lvl=getJobLevel(j.id);
      const c=card();
      c.appendChild(el('div','font:700 17px sans-serif',j.icon+' '+jobName(j.id)));
      c.appendChild(el('div','font:600 14px sans-serif;color:#cfd8ff',tr('lvl')+' '+lvl+'/'+JOB_MAX+' · '+tr('shifts').replace('{n}',n)));
      const inLvl=lvl>=JOB_MAX?JOB_STEP:n-(lvl-1)*JOB_STEP;
      const bar2=el('div','height:8px;border-radius:4px;background:rgba(255,255,255,0.15);overflow:hidden');
      bar2.appendChild(el('div','height:100%;width:'+Math.min(100,inLvl/JOB_STEP*100)+'%;background:linear-gradient(90deg,#3e8bff,#66e0a0)'));
      c.appendChild(bar2);
      c.appendChild(el('div','font:500 13px sans-serif;color:#8c97c9',tr('pay').replace('{n}',payTiers(j.id,lvl)[0])));
      c.appendChild(el('div','font:500 12px sans-serif;color:#7fd39a',lvl>=JOB_MAX?tr('max'):tr('next').replace('{n}',JOB_STEP*lvl-n)));
      body.appendChild(c);
    });
  }

  function appBank(body){
    const w=getWallet();
    const c=card('align-items:center');
    c.appendChild(el('div','font:500 14px sans-serif;color:#9fb0e8',tr('balance')));
    c.appendChild(el('div','font:700 38px sans-serif;color:#ffd166','💵 '+w.usd));
    c.appendChild(el('div','font:500 13px sans-serif;color:#cfd8ff',tr('total')+': '+(w.shifts|0)));
    body.appendChild(c);
    body.appendChild(el('div','font:700 15px sans-serif;color:#cfd8ff',tr('byjob')));
    JOBS.forEach(j=>{
      const n=jobShifts(j.id);
      const r=card();
      r.appendChild(el('div','font:700 15px sans-serif',j.icon+' '+jobName(j.id)));
      r.appendChild(el('div','font:500 13px sans-serif;color:#8c97c9',tr('shifts').replace('{n}',n)+' · '+tr('lvl')+' '+getJobLevel(j.id)));
      body.appendChild(r);
    });
  }

  function appShop(body){
    buildShop(body);
  }

  function appSettings(body){
    const c=card();
    c.appendChild(el('div','font:500 13px sans-serif;color:#9fb0e8',tr('nick')));
    c.appendChild(el('div','font:700 17px sans-serif',ctx.name||''));
    c.appendChild(el('div','font:500 13px sans-serif;color:#9fb0e8;margin-top:6px',tr('mailf')));
    c.appendChild(el('div','font:600 15px sans-serif;word-break:break-all',ctx.email||''));
    body.appendChild(c);
    const pr=el('button','padding:13px;border-radius:12px;border:0;background:#66b3ff;color:#0a0f1e;font:700 16px sans-serif',tr('profile'));
    pr.onclick=()=>{close();if(ctx.onProfile)ctx.onProfile()};
    const lo=el('button','padding:13px;border-radius:12px;border:1px solid rgba(255,120,120,0.6);background:rgba(120,30,30,0.4);color:#fff;font:700 16px sans-serif',tr('logout'));
    lo.onclick=()=>{doSignOut()};
    body.appendChild(pr);
    body.appendChild(lo);
  }

  const APPS=[
    {id:'work',icon:'💼',c:'#3e8bff',build:appWork},
    {id:'bank',icon:'🏦',c:'#2fb36a',build:appBank},
    {id:'settings',icon:'⚙️',c:'#7a86a8',build:appSettings},
    {id:'shop',icon:'🛒',c:'#e0883a',build:appShop},
    {id:'mail',icon:'📬',c:'#b05ad9',soon:true}
  ];

  APPS.forEach(a=>{
    const b=el('button','display:flex;flex-direction:column;align-items:center;gap:7px;background:transparent;border:0;color:#fff;padding:0;position:relative');
    const tile=el('div','width:64px;height:64px;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:32px;background:linear-gradient(145deg,'+a.c+',#1b2250);box-shadow:0 4px 10px rgba(0,0,0,0.45);'+(a.soon?'opacity:0.55':''),a.icon);
    b.appendChild(tile);
    b.appendChild(el('div','font:600 13px sans-serif;text-shadow:0 1px 4px #000',tr(a.id)));
    if(a.soon)b.appendChild(el('div','position:absolute;top:-4px;right:6px;padding:1px 6px;border-radius:8px;background:#222a5a;border:1px solid rgba(110,185,255,0.5);font:700 10px sans-serif',tr('soon')));
    b.onclick=()=>{
      if(a.soon)return;
      windowFor(tr(a.id),a.build);
    };
    grid.appendChild(b);
  });

  document.body.appendChild(o);
}
