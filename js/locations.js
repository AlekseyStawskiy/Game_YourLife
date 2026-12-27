export const HOMES=[
  {id:'standard_home',name:'Standard Home',isDefault:true,price:0}
];

export function homesOf(p){
  const owned=new Set(['standard_home'].concat((p&&p.homes)||[]));
  return HOMES.filter(h=>owned.has(h.id));
}
