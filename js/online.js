const V=window.__v||'0';
const {getUid}=await import('./auth.js?v='+V);
const {HEADS,getHead}=await import('./character.js?v='+V);
const {ITEMS}=await import('./items.js?v='+V);
const {getWallet}=await import('./economy.js?v='+V);

const SB_URL='https://hjxmgesnhnrtzxhxyshe.supabase.co';
const SB_KEY='sb_publishable_'+'BPGk7qmourugUzWD8LL7oQ_P7CraCbV';
const PUBLIC=['restaurant','garden','casino'];

let sb=null,ch=null,hb=0,tok=0,curLoc=null,lastSend=0,myName='',lastLook='';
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
  let i=HEADS[g].findIndex(h=>h.f===f);
  if(i<0){
    if(HEADS[g].length>200)return;
    HEADS[g].push({f});
    i=HEADS[g].length-1;
  }
  let H=null;
  try{H=await getHead(g,i)}catch(e){}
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
  window.addEventListener('pagehide',()=>{leave()});
  const loc=g.getLocation&&g.getLocation();
  if(loc)join(loc);
}
