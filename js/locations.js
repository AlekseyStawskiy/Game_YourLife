const V=window.__v||'0';
const {getWallet}=await import('./economy.js?v='+V);

export const HOMES=[
  {id:'standard_home',loc:'home',name:'Standard Home',isDefault:true,price:0},
  {id:'neon_loft',loc:'neon_loft',name:'Neon Loft',price:2500,icon:'🌆',img:'Фото загрузка/4175.jpg'}
];

export function homesOf(){
  const w=getWallet();
  const own=(w&&w.homes)||{};
  return HOMES.filter(h=>h.isDefault||own[h.id]===true);
}
