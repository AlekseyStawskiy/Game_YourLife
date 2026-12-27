const V=window.__v||'0';
const {getUid}=await import('./auth.js?v='+V);

const SB_URL='https://hjxmgesnhnrtzxhxyshe.supabase.co';
const SB_KEY='sb_publishable_'+'BPGk7qmourugUzWD8LL7oQ_P7CraCbV';
const PUBLIC=['restaurant','garden','casino'];

let sb=null,ch=null,hb=0,tok=0,curLoc=null,lastSend=0,myName='';
const known=new Set();
const okPt=p=>Array.isArray(p)&&isFinite(p[0])&&isFinite(p[1])&&Math.abs(p[0])<30&&Math.abs(p[1])<30;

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
  const c=ch;
  ch=null;
  curLoc=null;
  if(c&&sb){
    try{await sb.removeChannel(c)}catch(e){}
  }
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
  });
  known.forEach(k=>{if(!now.has(k))g.remoteDel(k)});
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
    try{
      const r=channel.track({name:myName,x:Number(p[0].toFixed(2)),z:Number(p[1].toFixed(2))});
      if(r&&r.catch)r.catch(()=>{});
    }catch(e){}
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
        track();
        clearInterval(hb);
        hb=setInterval(track,10000);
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
