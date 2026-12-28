const SB_URL='https://hjxmgesnhnrtzxhxyshe.supabase.co';
const SB_KEY='sb_publishable_'+'BPGk7qmourugUzWD8LL7oQ_P7CraCbV';
const PUBLIC=['restaurant','garden','casino'];
const LIMIT=60;

let sb=null;
async function client(){
  if(sb)return sb;
  const m=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  sb=m.createClient(SB_URL,SB_KEY,{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    realtime:{params:{eventsPerSecond:2}}
  });
  return sb;
}

function watch(locs,cb){
  let off=false;
  const list=[];
  client().then(c=>{
    if(off)return;
    locs.forEach(id=>{
      if(PUBLIC.indexOf(id)<0)return;
      const key='w'+Math.random().toString(36).slice(2,12);
      const chn=c.channel('loc:'+id,{config:{presence:{key}}});
      const upd=()=>{
        const st=chn.presenceState();
        const u=new Set();
        Object.keys(st).forEach(k=>u.add(k.split('_')[0]));
        cb(id,Math.min(u.size,LIMIT));
      };
      chn.on('presence',{event:'sync'},upd).subscribe();
      list.push(chn);
    });
  }).catch(()=>{});
  return ()=>{
    off=true;
    list.forEach(ch=>{
      try{
        const r=sb.removeChannel(ch);
        if(r&&r.catch)r.catch(()=>{});
      }catch(e){}
    });
  };
}

export function liveCounts(card,items){
  const badges={};
  const full={};
  items.forEach(it=>{
    const b=document.createElement('span');
    b.textContent='\uD83D\uDC65 \u2026/'+LIMIT;
    b.style.cssText='position:absolute;right:12px;bottom:7px;padding:2px 8px;border-radius:10px;background:rgba(8,14,44,0.85);border:1px solid rgba(127,211,154,0.7);color:#7fd39a;font:700 12px sans-serif;pointer-events:none';
    it.el.style.position='relative';
    it.el.style.paddingBottom='32px';
    it.el.appendChild(b);
    badges[it.loc]=b;
    it.el.addEventListener('click',e=>{
      if(full[it.loc]){
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },true);
  });
  const stop=watch(items.map(i=>i.loc),(id,n)=>{
    const b=badges[id];
    if(!b)return;
    const f=n>=LIMIT;
    full[id]=f;
    b.textContent='\uD83D\uDC65 '+n+'/'+LIMIT+(f?' \uD83D\uDD12':'');
    b.style.color=f?'#ff8a8a':'#7fd39a';
    b.style.borderColor=f?'rgba(255,120,120,0.8)':'rgba(127,211,154,0.7)';
    const el=items.find(i=>i.loc===id);
    if(el)el.el.style.opacity=f?'0.6':'1';
  });
  const iv=setInterval(()=>{
    if(!card.isConnected){
      clearInterval(iv);
      stop();
    }
  },1000);
}
