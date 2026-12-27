const V=window.__v||'0';
const {getUid}=await import('./auth.js?v='+V);
const {HEADS,getHead}=await import('./character.js?v='+V);
const {ITEMS}=await import('./items.js?v='+V);
const {getWallet}=await import('./economy.js?v='+V);
const {getUI}=await import('./i18n.js?v='+V);

const SB_URL='https://hjxmgesnhnrtzxhxyshe.supabase.co';
const SB_KEY='sb_publishable_'+'BPGk7qmourugUzWD8LL7oQ_P7CraCbV';
const PUBLIC=['restaurant','garden','casino'];
const PH={ru:'Сообщение в чат',uk:'Повідомлення в чат',en:'Chat message',de:'Chat-Nachricht',es:'Mensaje al chat'};

let sb=null,ch=null,hb=0,tok=0,curLoc=null,lastSend=0,lastChat=0,myName='',lastLook='',ui=null,vis=0;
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

function chatUI(){
  if(ui)return ui;
  const wrap=document.createElement('div');
  wrap.style.cssText='position:fixed;left:92px;right:10px;top:calc(env(safe-area-inset-top,0px) + 62px);z-index:19;display:none;flex-direction:column;gap:6px;font-family:sans-serif;pointer-events:none';
  const list=document.createElement('div');
  list.style.cssText='display:flex;flex-direction:column;gap:4px;align-items:flex-start;pointer-events:none';
  const row=document.createElement('div');
  row.style.cssText='display:flex;gap:6px;pointer-events:auto';
  const inp=document.createElement('input');
  inp.type='text';
  inp.maxLength=120;
  inp.autocomplete='off';
  inp.placeholder=PH[getUI()]||PH.en;
  inp.style.cssText='flex:1;min-width:0;padding:8px 12px;border-radius:14px;border:1px solid rgba(110,185,255,0.6);background:rgba(10,16,48,0.8);color:#fff;font:500 15px sans-serif';
  const btn=document.createElement('button');
  btn.textContent='\u2192';
  btn.style.cssText='width:42px;border-radius:14px;border:0;background:#66b3ff;color:#0a0f1e;font:800 20px sans-serif;padding:0';
  row.appendChild(inp);
  row.appendChild(btn);
  wrap.appendChild(list);
  wrap.appendChild(row);
  document.body.appendChild(wrap);
  btn.onclick=sendChat;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')sendChat()});
  ui={wrap,list,inp,btn};
  return ui;
}

async function addMsg(name,g,f,text,key){
  const u=chatUI();
  const row=document.createElement('div');
  row.style.cssText='display:flex;align-items:flex-start;gap:7px;padding:5px 10px 5px 6px;border-radius:14px;background:rgba(8,14,44,0.74);border:1px solid rgba(110,185,255,0.35);max-width:100%;box-sizing:border-box;transition:opacity 0.5s';
  const ic=document.createElement('canvas');
  ic.width=ic.height=56;
  ic.style.cssText='width:28px;height:28px;border-radius:50%;border:2px solid rgba(110,185,255,0.85);background:#1c2040;flex:none;box-sizing:border-box';
  const col=document.createElement('div');
  col.style.cssText='min-width:0;display:flex;flex-direction:column;gap:1px';
  const nk=document.createElement('div');
  nk.textContent=name;
  nk.style.cssText='font:700 12px sans-serif;color:'+nickColor(String(key||name));
  const tx=document.createElement('div');
  tx.textContent=text;
  tx.style.cssText='font:500 14px sans-serif;color:#fff;word-break:break-word;text-shadow:0 1px 3px #000';
  col.appendChild(nk);
  col.appendChild(tx);
  row.appendChild(ic);
  row.appendChild(col);
  u.list.appendChild(row);
  while(u.list.children.length>7)u.list.removeChild(u.list.firstChild);
  setTimeout(()=>{
    row.style.opacity='0';
    setTimeout(()=>{if(row.parentNode)row.parentNode.removeChild(row)},600);
  },25000);
  const H=await headFor(g,f);
  if(H&&H.cut){
    const c=ic.getContext('2d');
    c.fillStyle='#1c2040';
    c.fillRect(0,0,56,56);
    const sw=H.cut.width,sh=Math.min(H.cut.height,H.cut.width);
    c.drawImage(H.cut,0,0,sw,sh,0,0,56,56*sh/sw);
  }else{
    const c=ic.getContext('2d');
    c.fillStyle='#1c2040';
    c.fillRect(0,0,56,56);
    c.fillStyle='#fff';
    c.font='700 30px sans-serif';
    c.textAlign='center';
    c.textBaseline='middle';
    c.fillText(String(name).slice(0,1).toUpperCase(),28,30);
  }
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
  const uid=getUid();
  try{
    const r=ch.send({type:'broadcast',event:'chat',payload:{u:uid,n:myName,g:lk.g||'',f:lk.f||'',t:text}});
    if(r&&r.catch)r.catch(()=>{});
  }catch(e){}
  addMsg(myName,lk.g,lk.f,text,uid);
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

function sync(channel,uid){
  const g=window.game;
  if(!g||!g.remoteSet)return;
  const st=channel.presenceState();
  const now=new Set();
  Object.keys(st).forEach(k=>{
    if(k===uid)return;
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
      g.remoteDel(k);
      looks.delete(k);
    }
  });
  known.clear();
  now.forEach(k=>known.add(k));
}

async function join(id){
  const t=++tok;
  await leave();
  if(t!==tok||PUBLIC.indexOf(id)<0)return;
  const uid=getUid(),g=window.game;
  if(!uid||!g||!g.remoteSet)return;
  let c;
  try{c=await client()}catch(e){return}
  if(t!==tok)return;
  curLoc=id;
  chatUI();
  const channel=c.channel('loc:'+id,{config:{presence:{key:uid},broadcast:{self:false}}});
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
    .on('presence',{event:'sync'},()=>sync(channel,uid))
    .on('broadcast',{event:'mv'},m=>{
      const d=m&&m.payload;
      if(!d||d.u===uid||typeof d.u!=='string'||!Array.isArray(d.p))return;
      const pts=d.p.slice(0,16).filter(okPt);
      if(pts.length)g.remoteMove(d.u,pts);
    })
    .on('broadcast',{event:'chat'},m=>{
      const d=m&&m.payload;
      if(!d||d.u===uid||typeof d.u!=='string'||typeof d.t!=='string')return;
      const tx=d.t.trim().slice(0,120);
      if(!tx)return;
      addMsg(String(d.n||'?').slice(0,24),d.g,d.f,tx,d.u);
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
      const r=ch.send({type:'broadcast',event:'mv',payload:{u:getUid(),p:p.map(q=>[Number(q[0].toFixed(2)),Number(q[1].toFixed(2))])}});
      if(r&&r.catch)r.catch(()=>{});
    }catch(e){}
  };
  clearInterval(vis);
  vis=setInterval(()=>{
    if(!ui)return;
    const show=!!curLoc&&!document.getElementById('lobby-hint');
    ui.wrap.style.display=show?'flex':'none';
  },600);
  window.addEventListener('pagehide',()=>{leave()});
  const loc=g.getLocation&&g.getLocation();
  if(loc)join(loc);
}
