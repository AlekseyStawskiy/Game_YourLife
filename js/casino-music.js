const {snd}=await import('./casino-sound.js?v='+(window.__v||'0'));

export function attachCasinoMusic(room){
  const own=room.tick;
  let audio=null, active=false, wasMuted=false;
  function play(){
    if(!active||!room.root.visible||snd.muted||!audio.paused)return;
    audio.play().catch(()=>{});
  }
  function watch(){
    if(!room.root.visible){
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
    if(!active){
      if(!audio){
        audio=new Audio();
        audio.preload='none';
        audio.src=new URL('../Загрузка музыки/blesksound-casino-572803.mp3',import.meta.url).href;
        audio.loop=true;
        audio.volume=0.35;
        audio.defaultPlaybackRate=0.96;
        audio.playbackRate=0.96;
        audio.preservesPitch=true;
      }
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
