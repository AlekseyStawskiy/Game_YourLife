export const $=id=>document.getElementById(id);
export const flagOf=cc=>cc?String.fromCodePoint(...[...cc].map(c=>127397+c.charCodeAt(0))):'🌍';
export const norm=s=>(s||'').toLowerCase().replace(/ё/g,'е');

const pad=n=>String(n).padStart(2,'0');
const isoOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const DRE=/^(\d{4})-(\d{2})-(\d{2})$/;
export function maxBirth(){const d=new Date();d.setFullYear(d.getFullYear()-10);return isoOf(d)}
export function calcAge(b){
  const m=DRE.exec(b||'');
  if(!m)return null;
  const d=new Date();
  let a=d.getFullYear()-(+m[1]);
  const mm=d.getMonth()+1;
  if(mm<+m[2]||(mm===+m[2]&&d.getDate()<+m[3]))a--;
  return a;
}
export function isBday(b){
  const m=DRE.exec(b||'');
  if(!m)return false;
  const d=new Date();
  return d.getMonth()+1===+m[2]&&d.getDate()===+m[3];
}
export function fmtDate(b){
  const m=DRE.exec(b||'');
  return m?m[3]+'.'+m[2]+'.'+m[1]:'';
}
export function validBirth(b){
  if(!DRE.test(b||''))return false;
  const a=calcAge(b);
  return a!==null&&a>=10&&a<=120;
}

export const INP='width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #2c3670;background:#0a0f1e;color:#fff;font-size:16px;-webkit-user-select:text;user-select:text';
export const LST='display:none;max-height:170px;overflow-y:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;margin-top:6px;border-radius:10px;background:#0a0f1e;border:1px solid #2c3670';
export const ITM='padding:10px 12px;font-size:15px;border-bottom:1px solid #1c2450;color:#fff';
export const BTN='padding:13px 16px;border-radius:12px;border:1px solid #2c3670;background:#1c2a5a;color:#fff;font:600 16px sans-serif;text-align:left';

export function mountPicker(input,list,getItems,onPick,onType,always){
  const render=q=>{
    const n=norm(q.trim());
    const items=getItems().filter(c=>!n||c.key.indexOf(n)>=0);
    list.innerHTML='';
    items.forEach(c=>{
      const d=document.createElement('div');
      d.style.cssText=ITM;
      d.textContent=c.flag+'  '+c.name;
      d.onclick=()=>{onPick(c);if(!always)list.style.display='none'};
      list.appendChild(d);
    });
    list.style.display=items.length?'block':'none';
  };
  input.onfocus=()=>{if(!always)input.select();render(always?input.value:'')};
  input.oninput=()=>{if(onType)onType();render(input.value)};
  if(always)render('');
}

export function sheet(title){
  const o=document.createElement('div');
  o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:70;background:rgba(4,6,20,0.82);display:flex;align-items:center;justify-content:center';
  const card=document.createElement('div');
  card.style.cssText='width:86%;max-width:340px;max-height:80%;overflow-y:auto;touch-action:pan-y;background:#151b3a;border-radius:16px;padding:20px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;color:#fff;font-family:sans-serif';
  const h=document.createElement('div');
  h.textContent=title;
  h.style.cssText='font:700 18px sans-serif;text-align:center';
  card.appendChild(h);
  o.appendChild(card);
  const close=()=>{if(o.parentNode)o.parentNode.removeChild(o)};
  o.addEventListener('click',e=>{if(e.target===o)close()});
  document.body.appendChild(o);
  return {card,close};
}
