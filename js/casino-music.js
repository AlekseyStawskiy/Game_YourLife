const {snd}=await import('./casino-sound.js?v='+(window.__v||'0'));

const BASE=0.13,GAME=0.035;

function inGame(){
  const k=document.body.children;
  for(let i=0;i<k.length;i++){
    const s=k[i].style;
    if(s&&s.zIndex==='66'&&s.position==='fixed'&&s.gap==='12px')return true;
  }
  return false;
}

export function attachCasinoMusic(room){
  const own=room.tick;
  let audio=null,active=false,wasMuted=false;
  const away=()=>!room.root.visible||!!document.getElementById('lobby-hint');
  function play(){
    if(!active||away()||snd.muted||!audio.paused)return;
    audio.play().catch(()=>{});
  }
  function watch(){
    const gone=away();
    const target=gone?0:(inGame()?GAME:BASE);
    const v=audio.volume+(target-audio.volume)*0.12;
    audio.volume=Math.max(0,Math.min(1,Math.abs(target-v)<0.002?target:v));
    if(gone&&audio.volume<0.005){
      active=false;
      audio.pause();
      if(audio.readyState)audio.currentTime=0;
      document.removeEventListener('click',play);
      return;
    }
    const muted=snd.muted;
    if(muted!==wasMuted){
      wasMuted=muted;
      if(muted)audio.pause();
      else play();
    }
    requestAnimationFrame(watch);
  }
  room.tick=function(...args){
    if(!active&&!away()){
      if(!audio){
        audio=new Audio();
        audio.preload='none';
        audio.src=new URL('../Загрузка музыки/blesksound-casino-572803.mp3',import.meta.url).href;
        audio.loop=true;
        audio.defaultPlaybackRate=0.96;
        audio.playbackRate=0.96;
        audio.preservesPitch=true;
      }
      audio.volume=BASE;
      active=true;
      wasMuted=snd.muted;
      document.addEventListener('click',play);
      play();
      requestAnimationFrame(watch);
    }
    return own?.apply(this,args);
  };
  return room;
}
