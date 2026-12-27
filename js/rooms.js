const V=window.__v||'0';
const {buildHome}=await import('./room-home.js?v='+V);
const {buildNeonLoft}=await import('./room-neon.js?v='+V);
const {buildRestaurant}=await import('./room-restaurant.js?v='+V);
const {buildGarden}=await import('./room-garden.js?v='+V);
const {makeCheckpoint}=await import('./checkpoint.js?v='+V);
const {attachSky}=await import('./sky.js?v='+V);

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

function neon(){
  const h=buildNeonLoft();
  const cp={x:-1.2,z:-1.5};
  h.checkpoint=cp;
  const cpTick=makeCheckpoint(h.root,cp,'💻');
  const pulse=h.tick;
  h.tick=(...a)=>{
    if(typeof cpTick==='function')cpTick(...a);
    pulse(...a);
  };
  return h;
}

export const buildAll=()=>[home(),neon(),buildRestaurant(),buildGarden()];
