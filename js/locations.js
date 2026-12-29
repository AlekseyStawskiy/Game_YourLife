const V=window.__v||'0';
const {getWallet}=await import('./economy.js?v='+V);

export const SIZES=['small','medium','large'];

export const HOMES=[
  {id:'standard_home',loc:'home',name:'Standard Home',isDefault:true,price:0},
  {id:'neon_loft',loc:'neon_loft',name:'Neon Loft',size:'small',price:2500,icon:'🌆',img:'Фото загрузка/26ac0952e0eeed39ca94641ab217731b.jpg'},
  {id:'crimson_den',loc:'crimson_den',name:'Crimson Den',size:'small',price:3500,icon:'🟥',img:'Фото загрузка/1fe655b5b93c3c248a594f8f55dbf8fc.jpg',desc:{
    ru:'Тёмная геймерская берлога с красной неоновой подсветкой: мощный ПК, большой монитор, кровать и уютные полки.',
    en:'A dark gaming den with red neon accents: a powerful PC, a big monitor, a bed and cozy shelves.',
    uk:'Темна геймерська кімната з червоним неоном: потужний ПК, великий монітор, ліжко та затишні полиці.',
    de:'Eine dunkle Gaming-Höhle mit roten Neonakzenten: leistungsstarker PC, großer Monitor, Bett und gemütliche Regale.',
    es:'Una guarida gamer oscura con neón rojo: PC potente, monitor grande, cama y estantes acogedores.'
  }},
  {id:'dark_studio',loc:'dark_studio',name:'Dark Studio',size:'medium',price:50000,icon:'🛋️',img:'Фото загрузка/dd18731472d4e28b48301745b11f33a6.jpg',desc:{
    ru:'Тёмная студия на двоих: тёмный паркет, кухня с духовкой, кровать и кожаный диван, обеденный стол и ванная с душем.',
    en:'A dark studio for two: dark wood floors, a kitchen with an oven, a bed and leather sofa, a dining table and a bathroom with a shower.',
    uk:'Темна студія на двох: темний паркет, кухня з духовкою, ліжко та шкіряний диван, обідній стіл та ванна з душем.',
    de:'Ein dunkles Studio für zwei: dunkles Parkett, Küche mit Backofen, Bett und Ledersofa, Esstisch und Bad mit Dusche.',
    es:'Un estudio oscuro para dos: parqué oscuro, cocina con horno, cama y sofá de cuero, mesa de comedor y baño con ducha.'
  }}
];

export const sizeOf=h=>(h&&SIZES.indexOf(h.size)>=0)?h.size:'small';

export function homesOf(){
  const w=getWallet();
  const own=(w&&w.homes)||{};
  return HOMES.filter(h=>h.isDefault||own[h.id]===true);
}
