const V=window.__v||'0';
const {buildHome}=await import('./room-home.js?v='+V);
const {buildNeonLoft}=await import('./room-neon.js?v='+V);
const {buildCrimsonDen}=await import('./room-crimson.js?v='+V);
const {buildDarkStudio}=await import('./room-dark-studio.js?v='+V);
const {buildRestaurant}=await import('./room-restaurant.js?v='+V);
const {buildGarden}=await import('./room-garden.js?v='+V);
const {buildCasino}=await import('./room-casino.js?v='+V);
const {makeCheckpoint}=await import('./checkpoint.js?v='+V);
const {attachSky}=await import('./sky.js?v='+V);
const {attachCasinoMusic}=await import('./casino-music.js?v='+V);

function withCp(h,cp){
  h.checkpoint=cp;
  const cpTick=makeCheckpoint(h.root,cp,'💻');
  const own=h.tick;
  h.tick=(...a)=>{
    if(typeof cpTick==='function')cpTick(...a);
    if(typeof own==='function')own(...a);
  };
  return h;
}

function home(){
  const h=buildHome();
  const cp={x:-0.75,z:-2.35};
  h.checkpoint=cp;
  const cpTick=makeCheckpoint(h.root,cp,'💻');
  const sky=attachSky(h);
  h.tick=(...a)=>{
    if(typeof cpTick==='function')cpTick(...a);
    sky();
  };
  return h;
}

const neon=()=>withCp(buildNeonLoft(),{x:-1.2,z:-1.5});
const crimson=()=>withCp(buildCrimsonDen(),{x:0.2,z:-2.2});
const studio=()=>withCp(buildDarkStudio(),{x:-0.13,z:-0.39});

export const buildAll=()=>[home(),neon(),crimson(),studio(),buildRestaurant(),buildGarden(),attachCasinoMusic(buildCasino())];
