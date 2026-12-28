const V=window.__v||'0';
const {getUI}=await import('./i18n.js?v='+V);
const {HOMES,SIZES,sizeOf}=await import('./locations.js?v='+V);
const {ITEMS}=await import('./items.js?v='+V);
const {getWallet,buyRoom,buyItem,priceOf,itemPriceOf,loadCatalog}=await import('./economy.js?v='+V);

const L={
  ru:{rooms:'Комнаты',clothes:'Одежда',items:'Предметы',soon:'Скоро здесь появятся товары',soonRooms:'Скоро здесь появятся комнаты',sz_small:'Маленькие',sz_medium:'Средние',sz_large:'Большие',buy:'Купить',confirm:'Нажмите ещё раз для покупки',owned:'Куплено ✓',poor:'Не хватает {n} $',na:'Пока недоступно',fail:'Покупка не прошла. Проверьте правила Firestore и каталог цен.',ok:'Куплено! Дом появился на карте 🌍 рядом со Standard Home.',ok_item:'Куплено! Вещь лежит в инвентаре 🎒.',d_neon_loft:'Неоновая игровая комната: три монитора, лава-лампы, уютная кровать и пульсирующая подсветка.',d_clothes:'Одежда для вашего персонажа. После покупки откройте инвентарь и нажмите «Одеть».'},
  en:{rooms:'Rooms',clothes:'Clothes',items:'Items',soon:'Products will appear here soon',soonRooms:'Rooms will appear here soon',sz_small:'Small',sz_medium:'Medium',sz_large:'Large',buy:'Buy',confirm:'Tap again to buy',owned:'Owned ✓',poor:'Need {n} $ more',na:'Not available yet',fail:'Purchase failed. Check the Firestore rules and the price catalog.',ok:'Purchased! The home is now on the map 🌍 next to Standard Home.',ok_item:'Purchased! The item is in your inventory 🎒.',d_neon_loft:'A neon gaming room: three monitors, lava lamps, a cozy bed and pulsing light strips.',d_clothes:'An outfit for your character. After buying, open the inventory and tap Wear.'},
  uk:{rooms:'Кімнати',clothes:'Одяг',items:'Предмети',soon:'Товари з’являться тут незабаром',soonRooms:'Кімнати з’являться тут незабаром',sz_small:'Маленькі',sz_medium:'Середні',sz_large:'Великі',buy:'Купити',confirm:'Натисни ще раз для покупки',owned:'Куплено ✓',poor:'Бракує {n} $',na:'Поки недоступно',fail:'Покупка не пройшла. Перевір правила Firestore і каталог цін.',ok:'Куплено! Дім з’явився на карті 🌍 поряд із Standard Home.',ok_item:'Куплено! Реч у інвентарі 🎒.',d_neon_loft:'Неонова ігрова кімната: три монітори, лава-лампи, затишне ліжко та пульсуюче підсвічування.',d_clothes:'Одяг для вашого персонажа. Після покупки відкрийте інвентар і натисніть «Одягнути».'},
  de:{rooms:'Räume',clothes:'Kleidung',items:'Gegenstände',soon:'Bald gibt es hier Produkte',soonRooms:'Bald gibt es hier Räume',sz_small:'Klein',sz_medium:'Mittel',sz_large:'Groß',buy:'Kaufen',confirm:'Zum Kaufen erneut tippen',owned:'Gekauft ✓',poor:'Es fehlen {n} $',na:'Noch nicht verfügbar',fail:'Kauf fehlgeschlagen. Prüfe die Firestore-Regeln und den Preiskatalog.',ok:'Gekauft! Das Haus ist jetzt auf der Karte 🌍 neben Standard Home.',ok_item:'Gekauft! Der Gegenstand ist im Inventar 🎒.',d_neon_loft:'Ein Neon-Gaming-Raum: drei Monitore, Lavalampen, ein gemütliches Bett und pulsierende Lichtbänder.',d_clothes:'Ein Outfit für deine Figur. Nach dem Kauf Inventar öffnen und Anziehen tippen.'},
  es:{rooms:'Habitaciones',clothes:'Ropa',items:'Objetos',soon:'Pronto habrá productos aquí',soonRooms:'Pronto habrá habitaciones aquí',sz_small:'Pequeñas',sz_medium:'Medianas',sz_large:'Grandes',buy:'Comprar',confirm:'Toca otra vez para comprar',owned:'Comprado ✓',poor:'Faltan {n} $',na:'Aún no disponible',fail:'La compra falló. Revisa las reglas de Firestore y el catálogo de precios.',ok:'¡Comprado! La casa ya está en el mapa 🌍 junto a Standard Home.',ok_item:'¡Comprado! El objeto está en tu inventario 🎒.',d_neon_loft:'Una sala gamer de neón: tres monitores, lámparas de lava, una cama acogedora y luces pulsantes.',d_clothes:'Un atuendo para tu personaje. Tras comprar, abre el inventario y toca Vestir.'}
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
  let tab='rooms',rsize='small';
  const bal=el('div','font:700 22px sans-serif;color:#ffd166');
  const tabs=el('div','display:flex;gap:8px');
  const box=el('div','display:flex;flex-direction:column;gap:12px');
  body.appendChild(bal);
  body.appendChild(tabs);
  body.appendChild(box);

  const card=()=>el('div','padding:14px;border-radius:14px;background:rgba(30,38,90,0.85);border:1px solid rgba(110,185,255,0.35);display:flex;flex-direction:column;gap:8px');

  function product(o){
    const c=card();
    if(o.img){
      const im=document.createElement('img');
      im.alt=o.title;
      im.src=encodeURI(o.img)+'?v='+V;
      im.style.cssText=o.imgCss;
      im.onerror=()=>{if(im.parentNode)im.parentNode.removeChild(im)};
      c.appendChild(im);
    }
    c.appendChild(el('div','font:700 19px sans-serif',o.title));
    c.appendChild(el('div','font:500 13px sans-serif;color:#9fb0e8;line-height:1.4',o.desc));
    const price=o.price();
    if(price!==null)c.appendChild(el('div','font:700 18px sans-serif;color:#ffd166','💵 '+fmt(price)));
    const msg=el('div','font:600 13px sans-serif;color:#ff9a9a');
    const btn=el('button','padding:13px;border-radius:12px;border:0;font:700 16px sans-serif;color:#0a0f1e;background:#66b3ff');
    let armed=false,busy=false;
    const label=()=>{
      if(o.owned()){btn.textContent=tr('owned');btn.disabled=true;btn.style.background='#4a8a60';btn.style.color='#fff'}
      else if(price===null){btn.textContent=tr('na');btn.disabled=true;btn.style.background='#3a4170';btn.style.color='#9fb0e8'}
      else{btn.textContent=tr('buy')+' · '+fmt(price)+' $'}
    };
    label();
    btn.onclick=async()=>{
      if(o.owned()||busy||price===null)return;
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
      const r=await o.buy();
      busy=false;
      armed=false;
      btn.disabled=false;
      if(r.ok){
        renderBal();
        label();
        msg.style.color='#7fd39a';
        msg.textContent=tr(o.okKey);
      }else{
        label();
        msg.style.color='#ff9a9a';
        msg.textContent=tr('fail');
      }
    };
    c.appendChild(msg);
    c.appendChild(btn);
    box.appendChild(c);
  }

  function rooms(){
    const shop=HOMES.filter(h=>!h.isDefault);
    const sub=el('div','display:flex;gap:6px');
    SIZES.forEach(s=>{
      const n=shop.filter(h=>sizeOf(h)===s).length;
      const on=rsize===s;
      const b=el('button','flex:1;padding:9px 4px;border-radius:12px;font:700 13px sans-serif;color:#fff;border:1px solid rgba(255,200,80,'+(on?'0.95':'0.3')+');background:'+(on?'rgba(150,100,20,0.55)':'rgba(30,38,90,0.6)'),tr('sz_'+s)+' ('+n+')');
      b.onclick=()=>{rsize=s;render()};
      sub.appendChild(b);
    });
    box.appendChild(sub);
    const list=shop.filter(h=>sizeOf(h)===rsize);
    if(!list.length){
      const c=card();
      c.style.alignItems='center';
      c.appendChild(el('div','font:500 14px sans-serif;color:#9fb0e8;text-align:center',tr('soonRooms')));
      box.appendChild(c);
      return;
    }
    list.forEach(h=>{
      product({
        title:(h.icon||'🏠')+' '+h.name,
        desc:descOf(h),
        img:h.img,
        imgCss:'display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(110,185,255,0.45);background:#0a0f1e',
        price:()=>priceOf(h.id),
        owned:()=>{const w=getWallet();return !!(w.homes&&w.homes[h.id]===true)},
        buy:()=>buyRoom(h.id),
        okKey:'ok'
      });
    });
  }

  function clothes(){
    const g=(window.game&&window.game.gender)||'m';
    ITEMS.filter(it=>it.type==='clothes').forEach(it=>{
      product({
        title:'👕 '+((it.name&&(it.name[getUI()]||it.name.en))||it.id),
        desc:tr('d_clothes'),
        img:it.img&&(it.img[g]||it.img.m),
        imgCss:'display:block;width:100%;height:320px;object-fit:contain;border-radius:12px;border:1px solid rgba(110,185,255,0.45);background:radial-gradient(ellipse at 50% 40%,#1c2a66,#0a0f26)',
        price:()=>itemPriceOf(it.id),
        owned:()=>{const w=getWallet();return !!(w.items&&w.items[it.id]===true)},
        buy:()=>buyItem(it.id),
        okKey:'ok_item'
      });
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
    else if(tab==='clothes')clothes();
    else{
      const c=card();
      c.style.alignItems='center';
      c.appendChild(el('div','font:500 14px sans-serif;color:#9fb0e8;text-align:center',tr('soon')));
      box.appendChild(c);
    }
  }
  render();
  loadCatalog().then(()=>{if(body.isConnected&&(tab==='rooms'||tab==='clothes'))render()});
}
