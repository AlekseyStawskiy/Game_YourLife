export const $=id=>document.getElementById(id);
export const flagOf=cc=>cc?String.fromCodePoint(...[...cc].map(c=>127397+c.charCodeAt(0))):'🌍';
export const norm=s=>(s||'').toLowerCase().replace(/ё/g,'е');

export const pad=n=>String(n).padStart(2,'0');
export const isoOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const DRE=/^(\d{4})-(\d{2})-(\d{2})$/;

export function maxBirth(){
  const d=new Date();
  d.setFullYear(d.getFullYear()-10);
  return isoOf(d);
}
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
