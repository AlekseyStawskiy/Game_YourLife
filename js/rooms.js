const V=window.__v||'0';
const {buildHome}=await import('./room-home.js?v='+V);
const {buildRestaurant}=await import('./room-restaurant.js?v='+V);
const {buildGarden}=await import('./room-garden.js?v='+V);
const {makeCheckpoint}=await import('./checkpoint.js?v='+V);

function home(){
  const h=buildHome();
  const cp={x:-1.7,z:-1.2};
  h.checkpoint=cp;
  h.tick=makeCheckpoint(h.root,cp,'💻');
  return h;
}

export const buildAll=()=>[home(),buildRestaurant(),buildGarden()];
