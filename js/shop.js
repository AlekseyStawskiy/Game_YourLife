const V=window.__v||'0';
const {getUI}=await import('./i18n.js?v='+V);
const {HOMES}=await import('./locations.js?v='+V);
const {getWallet,buyRoom,priceOf,loadCatalog}=await import('./economy.js?v='+V);

const L={
  ru:{rooms:'Комнаты',clothes:'Одежда',items:'Предметы',soon:'Скоро здесь появятся товары',buy:'Купить',confirm:'Нажмите ещё раз для покупки',owned:'Куплено ✓',poor:'Не хватает {n} $',na:'Пока недоступно',fail:'Покупка не прошла. Проверьте правила Firestore и каталог catalog/rooms.',ok:'Куплено! Дом появился на карте 🌍 рядом со Standard Home.',d_neon_loft:'Неоновая игровая комната: три монитора, лава-лампы, уютная кровать и пульсирующая подсветка.'},
  en:{rooms:'Rooms',clothes:'Clothes',items:'Items',soon:'Products will appear here soon',buy:'Buy',confirm:'Tap again to buy',owned:'Owned ✓',poor:'Need {n} $ more',na:'Not available yet',fail:'Purchase failed. Check the Firestore rules and the catalog/rooms document.',ok:'Purchased! The home is now on the map 🌍 next to Standard Home.',d_neon_loft:'A neon gaming room: three monitors, lava lamps, a cozy bed and pulsing light strips.'},
  uk:{rooms:'Кімнати',clothes:'Одяг',items:'Предмети',soon:'Товари з’являться тут незабаром',buy:'Купити',confirm:'Натисни ще раз для покупки',owned:'Куплено ✓',poor:'Бракує {n} $',na:'Поки недоступно',fail:'Покупка не пройшла. Перевір правила Firestore і каталог catalog/rooms.',ok:'Куплено! Дім з’явився на карті 🌍 поруч із Standard Home.',d_neon_loft:'Неонова ігрова кімната: три монітори, лава-лампи, затишне ліжко та пульсуюче підсвічування.'},
  de:{rooms:'Räume',clothes:'Kleidung',items:'Gegenstände',soon:'Bald gibt es hier Produkte',buy:'Kaufen',confirm:'Zum Kaufen erneut tippen',owned:'Gekauft ✓',poor:'Es fehlen {n} $',na:'Noch nicht verfügbar',fail:'Kauf fehlgeschlagen. Prüfe die Firestore-Regeln und catalog/rooms.',ok:'Gekauft! Das Haus ist jetzt auf der Karte 🌍 neben Standard Home.',d_neon_loft:'Ein Neon-Gaming-Raum: drei Monitore, Lavalampen, ein gemütliches Bett und pulsierende Lichtbänder.'},
  es:{rooms:'Habitaciones',clothes:'Ropa',items:'Objetos',soon:'Pronto habrá productos aquí',buy:'Comprar',confirm:'Toca otra vez para comprar',owned:'Comprado ✓',poor:'Faltan {n} $',na:'Aún no disponible',fail:'La compra falló. Revisa las reglas de Firestore y catalog/rooms.',ok:'¡Comprado! La casa ya está en el mapa 🌍 junto a Standard Home.',d_neon_loft:'Una sala gamer de neón: tres monitores, lámparas de lava, una cama acogedora y luces pulsantes.'}
};
const tr=k=>{
  const d=L[getUI()]||L.en;
  return d[k]!==undefined?d[k]:L.en[k];
};
const descOf=h=>(h.desc&&(h.desc[getUI()]||h.desc.en))||tr('d_'+h.id)||'';
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');

function el(tag,css,txt){
  const e=document.createElement(tag);
  if(css)e.style.cssText=css;
  if(txt!==undefined)e.textContent=txt;
  return e;
}

export function buildShop(body){
  let tab='rooms';
  const bal=el('div','font:700 22px sans-serif;color:#ffd166');
  const tabs=el('div','display:flex;gap:8px');
  const box=el('div','display:flex;flex-direction:column;gap:12px');
  body.appendChild(bal);
  body.appendChild(tabs);
  body.appendChild(box);

  const card=()=>el('div','padding:14px;border-radius:14px;background:rgba(30,38,90,0.85);border:1px solid rgba(110,185,255,0.35);display:flex;flex-direction:column;gap:8px');

  function rooms(){
    HOMES.filter(h=>!h.isDefault).forEach(h=>{
      const price=priceOf(h.id);
      const c=card();
      if(h.img){
        const im=document.createElement('img');
        im.alt=h.name;
        im.src=encodeURI(h.img)+'?v='+V;
        im.style.cssText='display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(110,185,255,0.45);background:#0a0f1e';
        im.onerror=()=>{if(im.parentNode)im.parentNode.removeChild(im)};
        c.appendChild(im);
      }
      c.appendChild(el('div','font:700 19px sans-serif',(h.icon||'🏠')+' '+h.name));
      c.appendChild(el('div','font:500 13px sans-serif;color:#9fb0e8;line-height:1.4',descOf(h)));
      if(price!==null)c.appendChild(el('div','font:700 18px sans-serif;color:#ffd166','💵 '+fmt(price)));
      const msg=el('div','font:600 13px sans-serif;color:#ff9a9a');
      const owned=()=>{const w=getWallet();return !!(w.homes&&w.homes[h.id]===true)};
      const btn=el('button','padding:13px;border-radius:12px;border:0;font:700 16px sans-serif;color:#0a0f1e;background:#66b3ff');
      let armed=false,busy=false;
      const label=()=>{
        if(owned()){btn.textContent=tr('owned');btn.disabled=true;btn.style.background='#4a8a60';btn.style.color='#fff'}
        else if(price===null){btn.textContent=tr('na');btn.disabled=true;btn.style.background='#3a4170';btn.style.color='#9fb0e8'}
        else{btn.textContent=tr('buy')+' · '+fmt(price)+' $'}
      };
      label();
      btn.onclick=async()=>{
        if(owned()||busy||price===null)return;
        const w=getWallet();
        if(w.usd<price){
          msg.style.color='#ff9a9a';
          msg.textContent=tr('poor').replace('{n}',fmt(price-w.usd));
          return;
        }
        if(!armed){
          armed=true;
          msg.textContent='';
          btn.textContent=tr('confirm');
          setTimeout(()=>{if(!busy&&armed){armed=false;label()}},4000);
          return;
        }
        busy=true;
        btn.disabled=true;
        const r=await buyRoom(h.id);
        busy=false;
        armed=false;
        if(r.ok){
          renderBal();
          btn.disabled=false;
          label();
          msg.style.color='#7fd39a';
          msg.textContent=tr('ok');
        }else{
          btn.disabled=false;
          label();
          msg.style.color='#ff9a9a';
          msg.textContent=tr('fail');
        }
      };
      c.appendChild(msg);
      c.appendChild(btn);
      box.appendChild(c);
    });
  }

  function renderBal(){
    bal.textContent='💵 '+fmt(getWallet().usd);
  }

  function renderTabs(){
    tabs.innerHTML='';
    [['rooms','🏠'],['clothes','👕'],['items','🎒']].forEach(x=>{
      const on=tab===x[0];
      const b=el('button','flex:1;padding:10px 4px;border-radius:12px;font:700 13px sans-serif;color:#fff;border:1px solid rgba(110,185,255,'+(on?'0.95':'0.35')+');background:'+(on?'rgba(70,110,230,0.65)':'rgba(30,38,90,0.6)'),x[1]+' '+tr(x[0]));
      b.onclick=()=>{tab=x[0];render()};
      tabs.appendChild(b);
    });
  }

  function render(){
    renderBal();
    renderTabs();
    box.innerHTML='';
    if(tab==='rooms')rooms();
    else{
      const c=card();
      c.style.alignItems='center';
      c.appendChild(el('div','font:500 14px sans-serif;color:#9fb0e8;text-align:center',tr('soon')));
      box.appendChild(c);
    }
  }
  render();
  loadCatalog().then(()=>{if(body.isConnected&&tab==='rooms')render()});
}
