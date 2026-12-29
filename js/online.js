import {doc,getDoc,getDocs,collection} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const V=window.__v||'0';
const {getUid,getDb}=await import('./auth.js?v='+V);
const {HEADS,getHead}=await import('./character.js?v='+V);
const {ITEMS}=await import('./items.js?v='+V);
const {getWallet}=await import('./economy.js?v='+V);
const {getUI}=await import('./i18n.js?v='+V);
const {sheet,BTN}=await import('./util.js?v='+V);
const {hideLobby}=await import('./lobby.js?v='+V);
const {closeFriends}=await import('./friends.js?v='+V);
const {HOMES}=await import('./locations.js?v='+V);

const SB_URL='https://hjxmgesnhnrtzxhxyshe.supabase.co';
const SB_KEY='sb_publishable_'+'BPGk7qmourugUzWD8LL7oQ_P7CraCbV';
const PUBLIC=['restaurant','garden','casino'];
const HOUSES=HOMES.map(h=>h.loc);
const CHAT_TOP='calc(env(safe-area-inset-top,0px) + 14px)';
const LIMIT=60;
const PH={ru:'Сообщение в чат',uk:'Повідомлення в чат',en:'Chat message',de:'Chat-Nachricht',es:'Mensaje al chat'};
const TX={
  ru:{inv_btn:'Пригласить',inv_title:'Пригласить друга',inv_none:'Друзей пока нет',inv_go:'Позвать',inv_sent:'Приглашение отправлено ✓',inv_off:'Друг не в игре',inv_err:'Не удалось отправить',inv_noloc:'Сначала зайдите в локацию или дом',inv_guest:'В дом приглашает только хозяин',from_h:'{n} приглашает вас в свой дом',from_l:'{n} зовёт вас: {l}',acc:'Принять',dec:'Отклонить',host_left:'Хозяин вышел из дома',full:'Комната заполнена (60/60)',sys_join:'{n} присоединился к локации',sys_left:'{n} вышел из локации',restaurant:'Ресторан',garden:'Сад',casino:'Казино'},
  uk:{inv_btn:'Запросити',inv_title:'Запросити друга',inv_none:'Друзів поки немає',inv_go:'Покликати',inv_sent:'Запрошення надіслано ✓',inv_off:'Друг не в грі',inv_err:'Не вдалося надіслати',inv_noloc:'Спочатку зайдіть у локацію або дім',inv_guest:'У дім запрошує лише господар',from_h:'{n} запрошує вас у свій дім',from_l:'{n} кличе вас: {l}',acc:'Прийняти',dec:'Відхилити',host_left:'Господар вийшов з дому',full:'Кімната заповнена (60/60)',sys_join:'{n} приєднався до локації',sys_left:'{n} вийшов з локації',restaurant:'Ресторан',garden:'Сад',casino:'Казино'},
  en:{inv_btn:'Invite',inv_title:'Invite a friend',inv_none:'No friends yet',inv_go:'Invite',inv_sent:'Invitation sent ✓',inv_off:'Friend is not in the game',inv_err:'Could not send',inv_noloc:'Enter a location or home first',inv_guest:'Only the host can invite to a home',from_h:'{n} invites you to their home',from_l:'{n} invites you: {l}',acc:'Accept',dec:'Decline',host_left:'The host left the home',full:'Room is full (60/60)',sys_join:'{n} joined the location',sys_left:'{n} left the location',restaurant:'Restaurant',garden:'Garden',casino:'Casino'}
};
const T=k=>{
  const d=TX[getUI()]||TX.en;
  return d[k]||TX.en[k]||k;
};

const BUBBLE='<path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H10l-4.5 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/>';
const SVG_A='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">';
const ICON_OPEN=SVG_A+BUBBLE+'<circle cx="8" cy="10.5" r="1.1" fill="#fff"/><circle cx="12" cy="10.5" r="1.1" fill="#fff"/><circle cx="16" cy="10.5" r="1.1" fill="#fff"/></svg>';
const ICON_CLOSE=SVG_A+BUBBLE+'<path d="M9.3 7.8l5.4 5.4M14.7 7.8l-5.4 5.4"/></svg>';
const ICON_INV='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M19 8v6M16 11h6"/></svg>';
const PPL='\uD83D\uDC65 ';

let sb=null,ch=null,hb=0,tok=0,curLoc=null,lastSend=0,lastChat=0,myName='',lastLook='',ui=null,vis=0,SID='';
let pendingGuest=null,isGuest=false,hostSeen=false,hostTok='',kicking=false,lastInv=0,invEl=null,trackNow=null;
let parked=false,synced=false,accts=new Map();
const pendLeft=new Map();
const known=new Set();
const looks=new Map();
const okPt=p=>Array.isArray(p)&&isFinite(p[0])&&isFinite(p[1])&&Math.abs(p[0])<30&&Math.abs(p[1])<30;
const okF=f=>typeof f==='string'&&f.length>3&&f.length<200&&!/\.\.|:|^\/|\\/.test(f)&&/\.(jpe?g|png|webp)$/i.test(f);
const randHex=()=>{
  const a=new Uint8Array(16);
  crypto.getRandomValues(a);
  return Array.from(a).map(x=>x.toString(16).padStart(2,'0')).join('');
};

function myLook(){
  const p=window.__me;
  if(!p||(p.gender!=='m'&&p.gender!=='f'))return null;
  const g=p.gender;
  let f='';
  try{
    const it=p.wear?ITEMS.find(x=>x.id===p.wear):null;
    const w=getWallet();
    if(it&&w&&w.items&&w.items[it.id]===true)f=(it.img&&(it.img[g]||it.img.m))||'';
  }catch(e){}
  if(!f){
    const h=HEADS[g]&&HEADS[g][p.head];
    f=h?h.f:'';
  }
  return f?{g,f}:null;
}

async function headFor(g,f){
  if(g!=='m'&&g!=='f')return null;
  if(!okF(f))return null;
  let i=HEADS[g].findIndex(h=>h.f===f);
  if(i<0){
    if(HEADS[g].length>200)return null;
    HEADS[g].push({f});
    i=HEADS[g].length-1;
  }
  try{return await getHead(g,i)}catch(e){return null}
}

function nickColor(s){
  let h=0;
  for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
  return 'hsl('+(h%360)+',75%,72%)';
}

function toast(txt){
  const d=document.createElement('div');
  d.textContent=txt;
  d.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 70px);transform:translateX(-50%);z-index:90;padding:10px 16px;border-radius:16px;background:rgba(8,14,44,0.92);border:1px solid rgba(110,185,255,0.7);color:#fff;font:600 15px sans-serif;max-width:80%;text-align:center';
  document.body.appendChild(d);
  setTimeout(()=>{if(d.parentNode)d.parentNode.removeChild(d)},3500);
}

function refreshCol(){
  if(!ui)return;
  const k=ui.list.children;
  for(let i=0;i<k.length;i++)k[i].classList.remove('show');
  for(let i=k.length-1;i>=0;i--){
    if(k[i].dataset.sys==='1'&&k[i].dataset.old==='1')continue;
    k[i].classList.add('show');
    break;
  }
}

function setCol(v,nosave){
  if(!ui)return;
  ui.col=!!v;
  if(!nosave){try{localStorage.setItem('yl_chat_col',v?'1':'0')}catch(e){}}
  ui.list.classList.toggle('col',ui.col);
  ui.row.style.display=ui.col?'none':'flex';
  ui.inv.style.display=ui.col?'none':'flex';
  ui.tools.style.justifyContent=ui.col?'flex-end':'space-between';
  ui.tg.innerHTML=ui.col?ICON_OPEN:ICON_CLOSE;
  const w=ui.wrap.style;
  if(ui.col){
    w.background='transparent';
    w.border='1px solid transparent';
    w.boxShadow='none';
    w.backdropFilter='none';
    w.webkitBackdropFilter='none';
    w.padding='0';
    refreshCol();
  }else{
    w.background='rgba(10,16,48,0.28)';
    w.border='1px solid rgba(110,185,255,0.55)';
    w.boxShadow='inset 0 0 18px rgba(110,185,255,0.12),0 0 14px rgba(110,185,255,0.18)';
    w.backdropFilter='blur(3px)';
    w.webkitBackdropFilter='blur(3px)';
    w.padding='8px';
    ui.list.scrollTop=ui.list.scrollHeight;
  }
}

function shiftOn(){
  if(curLoc!=='restaurant')return false;
  const k=document.body.children;
  for(let i=0;i<k.length;i++){
    const s=k[i].style;
    if(s&&s.position==='fixed'&&s.zIndex==='65')return true;
  }
  return false;
}

function setShiftMode(on){
  if(!ui||ui.sh===on)return;
  ui.sh=on;
  const w=ui.wrap.style;
  if(on){
    w.left='12px';
    w.right='136px';
    w.top='calc(env(safe-area-inset-top,0px) + 112px)';
    w.zIndex='66';
    ui.list.style.maxHeight='140px';
    ui.prev=ui.col;
    setCol(true,true);
  }else{
    w.left='92px';
    w.right='10px';
    w.top=CHAT_TOP;
    w.zIndex='19';
    ui.list.style.maxHeight='';
    setCol(ui.prev,true);
  }
}

function chatUI(){
  if(ui)return ui;
  const st=document.createElement('style');
  st.textContent='#yl-chatlist::-webkit-scrollbar{width:6px}#yl-chatlist::-webkit-scrollbar-thumb{background:rgba(110,185,255,0.7);border-radius:3px}#yl-chatlist::-webkit-scrollbar-track{background:rgba(8,14,44,0.4);border-radius:3px}#yl-chatlist.col{max-height:none!important;overflow:hidden!important}#yl-chatlist.col>div{display:none!important}#yl-chatlist.col>div.show{display:flex!important}';
  document.head.appendChild(st);
  const wrap=document.createElement('div');
  wrap.style.cssText='position:fixed;left:92px;right:10px;top:'+CHAT_TOP+';z-index:19;display:none;flex-direction:column;gap:6px;font-family:sans-serif;pointer-events:none;box-sizing:border-box;border-radius:20px';
  ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click','keydown','keyup','keypress'].forEach(ev=>{
    wrap.addEventListener(ev,e=>e.stopPropagation());
  });
  const list=document.createElement('div');
  list.id='yl-chatlist';
  list.style.cssText='display:flex;flex-direction:column;gap:4px;align-items:flex-start;max-height:230px;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;padding-right:4px;pointer-events:auto';
  const row=document.createElement('div');
  row.style.cssText='display:flex;gap:6px;pointer-events:auto;align-items:center';
  const inp=document.createElement('input');
  inp.type='text';
  inp.maxLength=120;
  inp.autocomplete='off';
  inp.enterKeyHint='send';
  inp.placeholder=PH[getUI()]||PH.en;
  inp.style.cssText='flex:1;min-width:0;padding:8px 12px;border-radius:14px;border:1px solid rgba(110,185,255,0.6);background:rgba(10,16,48,0.8);color:#fff;font:500 15px sans-serif';
  const btn=document.createElement('button');
  btn.textContent='\u2192';
  btn.style.cssText='width:42px;height:42px;border-radius:14px;border:0;background:#66b3ff;color:#0a0f1e;font:800 20px sans-serif;padding:0;flex:none';
  row.appendChild(inp);
  row.appendChild(btn);
  const tools=document.createElement('div');
  tools.style.cssText='display:flex;gap:6px;pointer-events:auto;align-items:center;justify-content:space-between';
  const inv=document.createElement('button');
  inv.innerHTML=ICON_INV+'<span>'+T('inv_btn')+'</span>';
  inv.style.cssText='height:40px;padding:0 14px;border-radius:20px;border:1px solid rgba(110,185,255,0.7);background:rgba(10,16,48,0.82);color:#fff;font:600 14px sans-serif;display:flex;align-items:center;gap:6px;flex:none';
  const cnt=document.createElement('div');
  cnt.textContent=PPL+'\u2026';
  cnt.style.cssText='height:34px;padding:0 12px;border-radius:17px;border:1px solid rgba(127,211,154,0.7);background:rgba(10,16,48,0.82);color:#7fd39a;font:700 14px sans-serif;display:flex;align-items:center;flex:none;white-space:nowrap';
  const tg=document.createElement('button');
  tg.style.cssText='width:44px;height:44px;flex:none;border-radius:50%;border:1px solid rgba(110,185,255,0.7);background:rgba(10,16,48,0.82);padding:0;display:flex;align-items:center;justify-content:center;box-shadow:0 0 10px rgba(110,185,255,0.3)';
  tools.appendChild(inv);
  tools.appendChild(cnt);
  tools.appendChild(tg);
  wrap.appendChild(list);
  wrap.appendChild(row);
  wrap.appendChild(tools);
  document.body.appendChild(wrap);
  btn.onclick=sendChat;
  inv.onclick=openInvite;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')sendChat()});
  ui={wrap,list,inp,btn,tg,row,tools,inv,cnt,col:false,sh:false,prev:false};
  tg.onclick=()=>setCol(!ui.col);
  let c=false;
  try{c=localStorage.getItem('yl_chat_col')==='1'}catch(e){}
  setCol(c);
  return ui;
}

function setCount(n){
  if(!ui||!ui.cnt)return;
  const pub=PUBLIC.indexOf(curLoc)>=0;
  ui.cnt.textContent=PPL+(pub?Math.min(n,LIMIT)+'/'+LIMIT:n);
}

function rowFor(m){
  const row=document.createElement('div');
  row.style.cssText='display:flex;align-items:flex-start;gap:7px;padding:5px 10px 5px 6px;border-radius:14px;background:rgba(8,14,44,0.78);border:1px solid rgba(110,185,255,0.35);max-width:100%;box-sizing:border-box;flex:none';
  const ic=document.createElement('canvas');
  ic.width=ic.height=56;
  ic.style.cssText='width:28px;height:28px;border-radius:50%;border:2px solid rgba(110,185,255,0.85);background:#1c2040;flex:none;box-sizing:border-box';
  const col=document.createElement('div');
  col.style.cssText='min-width:0;display:flex;flex-direction:column;gap:1px';
  const nk=document.createElement('div');
  nk.textContent=m.n;
  nk.style.cssText='font:700 12px sans-serif;color:'+nickColor(String(m.n));
  const tx=document.createElement('div');
  tx.textContent=m.t;
  tx.style.cssText='font:500 14px sans-serif;color:#fff;word-break:break-word;text-shadow:0 1px 3px #000';
  col.appendChild(nk);
  col.appendChild(tx);
  row.appendChild(ic);
  row.appendChild(col);
  headFor(m.g,m.f).then(H=>{
    const c=ic.getContext('2d');
    c.fillStyle='#1c2040';
    c.fillRect(0,0,56,56);
    if(H&&H.cut){
      const sw=H.cut.width,sh=Math.min(H.cut.height,H.cut.width);
      c.drawImage(H.cut,0,0,sw,sh,0,0,56,56*sh/sw);
    }else{
      c.fillStyle='#fff';
      c.font='700 30px sans-serif';
      c.textAlign='center';
      c.textBaseline='middle';
      c.fillText(String(m.n).slice(0,1).toUpperCase(),28,30);
    }
  });
  return row;
}

function addMsg(name,g,f,text,mine){
  const u=chatUI();
  const m={n:name,g:g||'',f:f||'',t:text};
  const near=u.list.scrollHeight-u.list.scrollTop-u.list.clientHeight<60;
  u.list.appendChild(rowFor(m));
  refreshCol();
  if(near||mine)u.list.scrollTop=u.list.scrollHeight;
}

function addSys(text){
  const u=chatUI();
  const near=u.list.scrollHeight-u.list.scrollTop-u.list.clientHeight<60;
  const d=document.createElement('div');
  d.textContent=text;
  d.dataset.sys='1';
  d.style.cssText='padding:4px 10px;border-radius:12px;background:rgba(8,14,44,0.62);border:1px solid rgba(160,175,230,0.3);color:#bcc8f2;font:600 12px sans-serif;max-width:100%;box-sizing:border-box;word-break:break-word;flex:none;text-shadow:0 1px 3px #000';
  u.list.appendChild(d);
  refreshCol();
  setTimeout(()=>{
    d.dataset.old='1';
    refreshCol();
  },6000);
  if(near)u.list.scrollTop=u.list.scrollHeight;
}

function sendChat(){
  if(!ui||!ch||!curLoc)return;
  const text=ui.inp.value.trim().slice(0,120);
  if(!text)return;
  const n=Date.now();
  if(n-lastChat<1200)return;
  lastChat=n;
  ui.inp.value='';
  const lk=myLook()||{};
  try{
    const r=ch.send({type:'broadcast',event:'chat',payload:{u:SID,n:myName,g:lk.g||'',f:lk.f||'',t:text}});
    if(r&&r.catch)r.catch(()=>{});
  }catch(e){}
  addMsg(myName,lk.g,lk.f,text,true);
}

async function client(){
  if(sb)return sb;
  const m=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  sb=m.createClient(SB_URL,SB_KEY,{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    realtime:{params:{eventsPerSecond:10}}
  });
  return sb;
}

async function leave(){
  clearInterval(hb);
  hb=0;
  const g=window.game;
  if(g&&g.remoteClear)g.remoteClear();
  known.clear();
  looks.clear();
  pendLeft.forEach(t=>clearTimeout(t));
  pendLeft.clear();
  if(ui){
    ui.list.innerHTML='';
    ui.cnt.textContent=PPL+'\u2026';
  }
  const c=ch;
  ch=null;
  curLoc=null;
  isGuest=false;
  hostSeen=false;
  hostTok='';
  trackNow=null;
  parked=false;
  synced=false;
  accts=new Map();
  if(c&&sb){
    try{await sb.removeChannel(c)}catch(e){}
  }
}

function kick(key){
  if(kicking)return;
  kicking=true;
  leave().then(()=>{
    kicking=false;
    toast(T(key||'host_left'));
    if(window.__lobby)window.__lobby();
  });
}

async function applyLook(id,g,f){
  if(g!=='m'&&g!=='f')return;
  if(!okF(f))return;
  const key=g+'|'+f;
  if(looks.get(id)===key)return;
  looks.set(id,key);
  const H=await headFor(g,f);
  const w=window.game;
  if(H&&H.cut&&w&&w.remoteSkin&&looks.get(id)===key)w.remoteSkin(id,H.cut);
}

function sync(channel){
  const g=window.game;
  const st=channel.presenceState();
  const me=getUid();
  if(isGuest&&!kicking){
    const hs=Object.keys(st).some(k=>{
      const m=(st[k]&&st[k][0])||{};
      return m.r==='h';
    });
    if(hs)hostSeen=true;
    else if(hostSeen){
      kick();
      return;
    }
  }
  const best=new Map();
  const cur=new Map();
  Object.keys(st).forEach(k=>{
    const m=(st[k]&&st[k][0])||{};
    const u=k.split('_')[0];
    const tt=Number(m.t)||0;
    if(!best.has(u)||tt<best.get(u))best.set(u,tt);
    if(!cur.has(u))cur.set(u,String(m.name||'?').slice(0,24));
  });
  if(!kicking&&PUBLIC.indexOf(curLoc)>=0){
    if(me&&best.has(me)){
      const arr=Array.from(best.entries()).sort((a,b)=>a[1]-b[1]||(a[0]<b[0]?-1:1));
      const rank=arr.findIndex(e=>e[0]===me);
      if(rank>=LIMIT){
        kick('full');
        return;
      }
    }
  }
  setCount(cur.size);
  if(synced){
    cur.forEach((nm,u)=>{
      if(accts.has(u)||u===me)return;
      if(pendLeft.has(u)){
        clearTimeout(pendLeft.get(u));
        pendLeft.delete(u);
      }else{
        addSys(T('sys_join').replace('{n}',nm));
      }
    });
    accts.forEach((nm,u)=>{
      if(cur.has(u)||u===me||pendLeft.has(u))return;
      const tm=setTimeout(()=>{
        pendLeft.delete(u);
        if(!accts.has(u))addSys(T('sys_left').replace('{n}',nm));
      },4000);
      pendLeft.set(u,tm);
    });
  }
  synced=true;
  accts=cur;
  if(!g||!g.remoteSet)return;
  const now=new Set();
  Object.keys(st).forEach(k=>{
    if(k===SID||(me&&k.indexOf(me+'_')===0))return;
    const m=(st[k]&&st[k][0])||{};
    const nm=String(m.name||'?').slice(0,24);
    const x=Math.max(-30,Math.min(30,Number(m.x)||0));
    const z=Math.max(-30,Math.min(30,Number(m.z)||0));
    now.add(k);
    g.remoteSet(k,nm,x,z);
    applyLook(k,m.g,m.f);
  });
  known.forEach(k=>{
    if(!now.has(k)){
      if(g.remoteDel)g.remoteDel(k);
      looks.delete(k);
    }
  });
  known.clear();
  now.forEach(k=>known.add(k));
}

async function join(id){
  const t=++tok;
  await leave();
  const house=HOUSES.indexOf(id)>=0;
  if(t!==tok||(!house&&PUBLIC.indexOf(id)<0))return;
  const uid=getUid(),g=window.game;
  if(!uid||!g)return;
  if(!SID)SID=uid+'_'+Math.random().toString(36).slice(2,6);
  let roomKey='';
  if(house){
    if(pendingGuest&&pendingGuest.loc===id&&Date.now()-pendingGuest.ts<20000){
      isGuest=true;
      roomKey=pendingGuest.tok;
    }else{
      isGuest=false;
      hostTok=randHex();
      roomKey=hostTok;
    }
    pendingGuest=null;
  }
  hostSeen=false;
  const role=house?(isGuest?'g':'h'):'';
  let c;
  try{c=await client()}catch(e){return}
  if(t!==tok)return;
  curLoc=id;
  chatUI();
  const joinT=Date.now();
  let said=false;
  const name=house?'house:'+roomKey:'loc:'+id;
  const channel=c.channel(name,{config:{presence:{key:SID},broadcast:{self:false}}});
  const track=()=>{
    const p=(g.getPos&&g.getPos())||[0,0];
    const lk=myLook()||{};
    try{
      const r=channel.track({name:myName,x:Number(p[0].toFixed(2)),z:Number(p[1].toFixed(2)),g:lk.g||'',f:lk.f||'',r:role,t:joinT});
      if(r&&r.catch)r.catch(()=>{});
    }catch(e){}
  };
  trackNow=track;
  const lookKey=()=>{
    const lk=myLook();
    return lk?lk.g+'|'+lk.f:'';
  };
  channel
    .on('presence',{event:'sync'},()=>sync(channel))
    .on('broadcast',{event:'mv'},m=>{
      const d=m&&m.payload;
      if(!d||d.u===SID||typeof d.u!=='string'||!Array.isArray(d.p)||!g.remoteMove)return;
      const pts=d.p.slice(0,16).filter(okPt);
      if(pts.length)g.remoteMove(d.u,pts);
    })
    .on('broadcast',{event:'chat'},m=>{
      const d=m&&m.payload;
      if(!d||d.u===SID||typeof d.u!=='string'||typeof d.t!=='string')return;
      const tx=d.t.trim().slice(0,120);
      if(!tx)return;
      addMsg(String(d.n||'?').slice(0,24),d.g,d.f,tx,false);
    })
    .subscribe(s=>{
      if(s==='SUBSCRIBED'&&t===tok){
        lastLook=lookKey();
        if(!parked)track();
        if(!said){
          said=true;
          addSys(T('sys_join').replace('{n}',myName));
        }
        if(isGuest){
          setTimeout(()=>{
            if(isGuest&&ch===channel&&!hostSeen)kick();
          },4000);
        }
        clearInterval(hb);
        let n=0;
        hb=setInterval(()=>{
          if(document.hidden||parked)return;
          n++;
          const k=lookKey();
          if(k!==lastLook||n%5===0){
            lastLook=k;
            track();
          }
        },2000);
      }
    });
  ch=channel;
}

async function sendInvite(fuid){
  if(!curLoc)return 'noloc';
  const house=HOUSES.indexOf(curLoc)>=0;
  if(house&&(isGuest||!hostTok))return 'guest';
  const payload={k:house?'h':'l',from:getUid(),loc:curLoc,ts:Date.now()};
  if(house)payload.tok=hostTok;
  let c;
  try{c=await client()}catch(e){return 'err'}
  const channel=c.channel('inbox:'+fuid,{config:{presence:{key:'s'+Math.random().toString(36).slice(2,8)},broadcast:{self:false}}});
  channel.on('presence',{event:'sync'},()=>{});
  const drop=async()=>{try{await sb.removeChannel(channel)}catch(e){}};
  const ok=await new Promise(res=>{
    let done=false;
    const to=setTimeout(()=>{if(!done){done=true;res(false)}},6000);
    channel.subscribe(s=>{
      if(done)return;
      if(s==='SUBSCRIBED'){done=true;clearTimeout(to);res(true)}
      else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT'||s==='CLOSED'){done=true;clearTimeout(to);res(false)}
    });
  });
  if(!ok){await drop();return 'err'}
  await new Promise(r=>setTimeout(r,900));
  const online=Object.keys(channel.presenceState()).length>0;
  if(!online){await drop();return 'offline'}
  try{
    await channel.send({type:'broadcast',event:'inv',payload});
  }catch(e){
    await drop();
    return 'err';
  }
  await drop();
  return 'ok';
}

async function openInvite(){
  const sh=sheet(T('inv_title'));
  const st=document.createElement('div');
  st.style.cssText='color:#cfd8ff;font:600 14px sans-serif;text-align:center;min-height:18px';
  sh.card.appendChild(st);
  const items=[];
  try{
    const s=await getDocs(collection(getDb(),'friends',getUid(),'list'));
    s.forEach(d=>items.push({uid:d.id,name:String((d.data()&&d.data().name)||'?').slice(0,24)}));
  }catch(e){
    st.textContent=T('inv_err');
    return;
  }
  if(!items.length){
    st.textContent=T('inv_none');
    return;
  }
  items.sort((a,b)=>a.name.localeCompare(b.name));
  const MSG={ok:'inv_sent',offline:'inv_off',err:'inv_err',noloc:'inv_noloc',guest:'inv_guest'};
  items.forEach(f=>{
    const b=document.createElement('button');
    b.style.cssText=BTN+';display:flex;justify-content:space-between;align-items:center;gap:10px';
    const n=document.createElement('span');
    n.textContent=f.name;
    n.style.cssText='font:700 16px sans-serif;color:#fff;min-width:0;word-break:break-word';
    const a=document.createElement('span');
    a.textContent=T('inv_go');
    a.style.cssText='font:600 14px sans-serif;color:#66b3ff;flex:none';
    b.appendChild(n);
    b.appendChild(a);
    b.onclick=async()=>{
      b.disabled=true;
      st.textContent='\u2026';
      const r=await sendInvite(f.uid);
      st.textContent=T(MSG[r]||'inv_err');
      b.disabled=false;
    };
    sh.card.appendChild(b);
  });
}

function closeInv(){
  if(invEl&&invEl.parentNode)invEl.parentNode.removeChild(invEl);
  invEl=null;
}

function acceptInvite(inv){
  if(shiftOn())return;
  try{closeFriends()}catch(e){}
  try{
    const a=document.getElementById('app');
    if(a)a.style.visibility='visible';
    hideLobby();
  }catch(e){}
  const g=window.game;
  if(!g)return;
  if(inv.k==='h')pendingGuest={loc:inv.loc,tok:inv.tok,ts:Date.now()};
  else if(curLoc===inv.loc)return;
  g.setLocation(inv.loc);
  g.focus(null);
}

function showInvite(inv){
  closeInv();
  const d=document.createElement('div');
  d.style.cssText='position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 70px);z-index:90;padding:14px;border-radius:18px;background:rgba(8,14,44,0.96);border:1px solid rgba(255,200,80,0.85);box-shadow:0 0 18px rgba(255,200,80,0.35);color:#fff;font-family:sans-serif;display:flex;flex-direction:column;gap:10px';
  const tx=document.createElement('div');
  tx.style.cssText='font:700 16px sans-serif;text-align:center;word-break:break-word';
  tx.textContent=inv.k==='h'?T('from_h').replace('{n}',inv.n):T('from_l').replace('{n}',inv.n).replace('{l}',T(inv.loc));
  const row=document.createElement('div');
  row.style.cssText='display:flex;gap:8px';
  const ok=document.createElement('button');
  ok.textContent=T('acc');
  ok.style.cssText='flex:1;padding:12px;border:0;border-radius:12px;background:#66b3ff;color:#0a0f1e;font:700 16px sans-serif';
  const no=document.createElement('button');
  no.textContent=T('dec');
  no.style.cssText='flex:1;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,0.3);background:transparent;color:#fff;font:600 16px sans-serif';
  ok.onclick=()=>{closeInv();acceptInvite(inv)};
  no.onclick=closeInv;
  row.appendChild(ok);
  row.appendChild(no);
  d.appendChild(tx);
  d.appendChild(row);
  document.body.appendChild(d);
  invEl=d;
  setTimeout(()=>{if(invEl===d)closeInv()},300000);
}

async function onInvite(d){
  if(!d||typeof d.from!=='string'||d.from===getUid())return;
  if(d.k==='h'){
    if(HOUSES.indexOf(d.loc)<0||typeof d.tok!=='string'||!/^[0-9a-f]{32}$/.test(d.tok))return;
  }else if(d.k==='l'){
    if(PUBLIC.indexOf(d.loc)<0)return;
  }else return;
  const n=Date.now();
  if(n-lastInv<2000)return;
  lastInv=n;
  let name='';
  try{
    const s=await getDoc(doc(getDb(),'friends',getUid(),'list',d.from));
    if(!s.exists())return;
    name=String((s.data()&&s.data().name)||'?').slice(0,24);
  }catch(e){return}
  showInvite({k:d.k,loc:d.loc,tok:d.tok,n:name});
}

async function startInbox(){
  const uid=getUid();
  if(!uid)return;
  let c;
  try{c=await client()}catch(e){return}
  const channel=c.channel('inbox:'+uid,{config:{presence:{key:SID||uid},broadcast:{self:false}}});
  channel
    .on('broadcast',{event:'inv'},m=>{onInvite(m&&m.payload)})
    .subscribe(s=>{
      if(s==='SUBSCRIBED'){
        try{
          const r=channel.track({u:uid});
          if(r&&r.catch)r.catch(()=>{});
        }catch(e){}
      }
    });
}

export function startOnline(){
  const g=window.game;
  if(!g)return;
  const nm=document.querySelector('#hud span');
  myName=String((nm&&nm.textContent)||'?').slice(0,24);
  const me=getUid();
  if(me&&!SID)SID=me+'_'+Math.random().toString(36).slice(2,6);
  g.onLocation=id=>{join(id)};
  g.onMove=pts=>{
    if(!ch||!curLoc)return;
    const n=Date.now();
    if(n-lastSend<120)return;
    lastSend=n;
    let p=pts;
    if(p.length>16){
      const k=Math.ceil(p.length/15);
      p=p.filter((_,i)=>i%k===0||i===p.length-1);
    }
    try{
      const r=ch.send({type:'broadcast',event:'mv',payload:{u:SID,p:p.map(q=>[Number(q[0].toFixed(2)),Number(q[1].toFixed(2))])}});
      if(r&&r.catch)r.catch(()=>{});
    }catch(e){}
  };
  clearInterval(vis);
  vis=setInterval(()=>{
    if(!ui)return;
    const lob=!!document.getElementById('lobby-hint');
    if(ch&&curLoc&&PUBLIC.indexOf(curLoc)>=0){
      if(lob&&!parked){
        parked=true;
        try{
          const r=ch.untrack();
          if(r&&r.catch)r.catch(()=>{});
        }catch(e){}
      }else if(!lob&&parked){
        parked=false;
        if(trackNow){
          trackNow();
          addSys(T('sys_join').replace('{n}',myName));
        }
      }
    }
    const sh=shiftOn();
    setShiftMode(sh);
    const typing=document.activeElement===ui.inp;
    const show=typing||(!!curLoc&&(sh||!lob));
    ui.wrap.style.display=show?'flex':'none';
  },400);
  window.addEventListener('pagehide',()=>{leave()});
  document.addEventListener('visibilitychange',()=>{
    if(!ch)return;
    if(document.hidden){
      try{
        const r=ch.untrack();
        if(r&&r.catch)r.catch(()=>{});
      }catch(e){}
    }else if(trackNow&&!parked){
      trackNow();
    }
  });
  startInbox();
  const loc=g.getLocation&&g.getLocation();
  if(loc)join(loc);
}
