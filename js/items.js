const M='Фото загрузка/Одежда/Мужская/';
const F='Фото загрузка/Одежда/Женская/';
const nm=n=>({ru:'Одежда № '+n,en:'Outfit #'+n,uk:'Одяг № '+n,de:'Outfit Nr. '+n,es:'Atuendo n.º '+n});

export const ITEMS=[
  {id:'clothes_1',type:'clothes',name:nm(1),img:{m:M+'3c2ef4a8eab7bf986b05b5120be01419.png',f:F+'d9de25532520b6b3d6cebe23b45dcbf2.png'}},
  {id:'clothes_2',type:'clothes',name:nm(2),img:{m:M+'e3ba8b703b4352e1af25ccabec48045b.png',f:F+'de7b0ffddcba3e5c213a44055918859f.png'}},
  {id:'clothes_3',type:'clothes',name:nm(3),img:{m:M+'67e97b964cc787587d14c62941754127.png',f:F+'3ac15fc82f75704087076d95ab79afe8.png'}},
  {id:'clothes_4',type:'clothes',name:nm(4),img:{m:M+'9f5f0c683f5a43322ac6ecefa082daba.png',f:F+'39a0cd302c4fd2839a36e715c1362360.png'}},
  {id:'clothes_5',type:'clothes',name:nm(5),img:{m:M+'b7f9fdd7b67525cc31d90f31756ad569.png',f:F+'d0f2429de1f62dbf68b7e7ef48bbae71.png'}},
  {id:'admin_1',type:'secret',name:{ru:'Админ',en:'Admin',uk:'Адмін',de:'Admin',es:'Admin'},img:{m:M+'c9d014e63f03bd148ce55d2938fc1c98.png'}}
];
