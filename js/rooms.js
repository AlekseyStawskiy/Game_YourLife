const V=window.__v||'0';
const {buildHome}=await import('./room-home.js?v='+V);
const {buildRestaurant}=await import('./room-restaurant.js?v='+V);
const {buildGarden}=await import('./room-garden.js?v='+V);

export const buildAll=()=>[buildHome(),buildRestaurant(),buildGarden()];
