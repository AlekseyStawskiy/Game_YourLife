const V=window.__v||'0';
const {getUid}=await import('./auth.js?v='+V);
const {HEADS,getHead}=await import('./character.js?v='+V);
const {ITEMS}=await import('./items.js?v='+V);
const {getWallet}=await import('./economy.js?v='+V);
const {getUI}=await import('./i18n.js?v='+V);

const SB_URL='https://hjxmgesnhnrtzxhxyshe.supabase.co';
const SB_KEY='sb_publishable_'+'BPGk7qmourugUzWD8LL7oQ_P7CraCbV';
const PUBLIC=['restaurant','garden','casino'];
const HOUSES=['home','neon_loft','crimson_den'];
const PH={ru:'Сообщение в чат',uk:'Повідомлення в чат',en:'Chat message',de:'Chat-Nachricht',es:'Mensaje al chat'};

const BUBBLE='<path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H10l-4.5 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/>';
const SVG_A='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">';
const ICON_OPEN=SVG_A+BUBBLE+'<circle cx="8" cy="10.5" r="1.1" fill="#fff"/><circle cx="12" cy="10.5" r="1.1" fill="#fff"/><circle cx="16" cy="10.5" r="1.1" fill="#fff"/></svg>';
const ICON_CLOSE=SVG_A+BUBBLE+'<path d="M9.3 7.8l5.4 5.4M14.7 7.8l-5.4 5.4"/></svg>';

let sb=null,ch=null,hb=0,tok=0,curLoc=null,lastSend=0,lastChat=0,myName='',lastLook='',ui=null,vis=0,SID='';
const known=new Set();
const looks=new Map();
const okPt=p=>Array.isArray(p)&&isFinite(p[0])&&isFinite(p[1])&&Math.abs(p[0])<30&&Math.abs(p[1])<30;
const okF=f=>typeof f==='string'&&f.length>3&&f.length<200&&!/\.\.|:|^\/|\\/.test(f)&&/\.(jpe?g|png|webp)$/i.test(f);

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

function setCol(v,nosave){
  if(!ui)return;
  ui.col=!!v;
  if(!nosave){try{localStorage.setItem('yl_chat_col',v?'1':'0')}catch(e){}}
  ui.list.classList.toggle('col',ui.col);
  ui.inp.style.display=ui.col?'none':'';
  ui.btn.style.display=ui.col?'none':'';
  ui.tg.innerHTML=ui.col?ICON_OPEN:ICON_CLOSE;
  ui.row.style.justifyContent=ui.col?'flex-end':'flex-start';
  const w=ui.wrap.style;
  if(ui.col){
    w.background='transparent';
    w.border='1px solid transparent';
    w.boxShadow='none';
    w.backdropFilter='none';
    w.webkitBackdropFilter='none';
    w.padding='0';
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
    w.top='calc(env(safe-area-inset-top,0px) + 62px)';
    w.zIndex='19';
    ui.list.style.maxHeight='';
    setCol(ui.prev,true);
  }
}

function chatUI(){
  if(ui)return ui;
  const st=document.createElement('style');
  st.textContent='#yl-chatlist::-webkit-scrollbar{width:6px}#yl-chatlist::-webkit-scrollbar-thumb{background:rgba(110,185,255,0.7);border-radius:3px}#yl-chatlist::-webkit-scrollbar-track{background:rgba(8,14,44,0.4);border-radius:3px}#yl-chatlist.col{max-height:none!important;overflow:hidden!important}#yl-chatlist.col>div:not(:last-child){display:none!important}';
  document.head.appendChild(st);
  const wrap=document.createElement('div');
  wrap.style.cssText='position:fixed;left:92px;right:10px;top:calc(env(safe-area-inset-top,0px) + 62px);z-index:19;display:none;flex-direction:column;gap:6px;font-family:sans-serif;pointer-events:none;box-sizing:border-box;border-radius:20px';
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
  const tg=document.createElement('button');
  tg.style.cssText='width:44px;height:44px;flex:none;border-radius:50%;border:1px solid rgba(110,185,255,0.7);background:rgba(10,16,48,0.82);padding:0;display:flex;align-items:center;justify-content:center;box-shadow:0 0 10px rgba(110,185,255,0.3)';
  row.appendChild(inp);
  row.appendChild(btn);
  row.appendChild(tg);
  wrap.appendChild(list);
  wrap.appendChild(row);
  document.body.appendChild(wrap);
  btn.onclick=sendChat;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')sendChat()});
  ui={wrap,list,inp,btn,tg,row,col:false,sh:false,prev:false};
  tg.onclick=()=>setCol(!ui.col);
  let c=false;
  try{c=localStorage.getItem('yl_chat_col')==='1'}catch(e){}
  setCol(c);
  return ui;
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
  if(near||mine)u.list.scrollTop=u.list.scrollHeight;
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
  if(ui)ui.list.innerHTML='';
  const c=ch;
  ch=null;
  curLoc=null;
  if(c&&sb){
    try{await sb.removeChannel(c)}catch(e){}
  }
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
  if(!g||!g.remoteSet)return;
  const st=channel.presenceState();
  const now=new Set();
  Object.keys(st).forEach(k=>{
    if(k===SID)return;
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
  let c;
  try{c=await client()}catch(e){return}
  if(t!==tok)return;
  curLoc=id;
  chatUI();
  const name=house?'house:'+uid+':'+id:'loc:'+id;
  const channel=c.channel(name,{config:{presence:{key:SID},broadcast:{self:false}}});
  const track=()=>{
    const p=(g.getPos&&g.getPos())||[0,0];
    const lk=myLook()||{};
    try{
      const r=channel.track({name:myName,x:Number(p[0].toFixed(2)),z:Number(p[1].toFixed(2)),g:lk.g||'',f:lk.f||''});
      if(r&&r.catch)r.catch(()=>{});
    }catch(e){}
  };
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
        track();
        clearInterval(hb);
        let n=0;
        hb=setInterval(()=>{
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

export function startOnline(){
  const g=window.game;
  if(!g)return;
  const nm=document.querySelector('#hud span');
  myName=String((nm&&nm.textContent)||'?').slice(0,24);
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
    const sh=shiftOn();
    setShiftMode(sh);
    const typing=document.activeElement===ui.inp;
    const show=typing||(!!curLoc&&(sh||!document.getElementById('lobby-hint')));
    ui.wrap.style.display=show?'flex':'none';
  },400);
  window.addEventListener('pagehide',()=>{leave()});
  const loc=g.getLocation&&g.getLocation();
  if(loc)join(loc);
}
