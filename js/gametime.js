const OFF=3*3600000;

export function msk(){
  const now=Date.now()+OFF;
  const d=new Date(now);
  const h=d.getUTCHours(),m=d.getUTCMinutes();
  return {h,m,min:h*60+m+d.getUTCSeconds()/60,day:Math.floor(now/86400000),mon:d.getUTCMonth()};
}

export function weather(){
  const t=msk();
  const blk=Math.floor(t.min/180);
  let x=((t.day*8+blk+1)*2654435761)%4294967296;
  x=((x^(x>>>13))>>>0);
  x=((x*1103515245+12345)>>>0)%1000;
  const r=x/1000;
  const winter=t.mon<=1||t.mon>=10;
  if(r<0.4)return 'clear';
  if(r<0.65)return 'cloudy';
  return winter?'snow':'rain';
}

export function isDay(min){
  return min>=360&&min<1140;
}

export function weatherIcon(){
  const t=msk(),w=weather();
  if(w==='rain')return '🌧️';
  if(w==='snow')return '❄️';
  if(w==='cloudy')return '☁️';
  return isDay(t.min)?'☀️':'🌙';
}

export function clockText(){
  const t=msk();
  return String(t.h).padStart(2,'0')+':'+String(t.m).padStart(2,'0');
}
