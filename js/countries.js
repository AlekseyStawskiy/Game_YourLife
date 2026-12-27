const V=window.__v||'0';
const {flagOf,norm}=await import('./util.js?v='+V);

const CN='AF:Афганистан|AL:Албания|DZ:Алжир|AD:Андорра|AO:Ангола|AG:Антигуа и Барбуда|AR:Аргентина|AM:Армения|AU:Австралия|AT:Австрия|AZ:Азербайджан|BS:Багамы|BH:Бахрейн|BD:Бангладеш|BB:Барбадос|BY:Беларусь|BE:Бельгия|BZ:Белиз|BJ:Бенин|BT:Бутан|BO:Боливия|BA:Босния и Герцеговина|BW:Ботсвана|BR:Бразилия|BN:Бруней|BG:Болгария|BF:Буркина-Фасо|BI:Бурунди|CV:Кабо-Верде|KH:Камбоджа|CM:Камерун|CA:Канада|CF:ЦАР|TD:Чад|CL:Чили|CN:Китай|CO:Колумбия|KM:Коморы|CG:Конго|CD:ДР Конго|CR:Коста-Рика|CI:Кот-д’Ивуар|HR:Хорватия|CU:Куба|CY:Кипр|CZ:Чехия|DK:Дания|DJ:Джибути|DM:Доминика|DO:Доминиканская Республика|EC:Эквадор|EG:Египет|SV:Сальвадор|GQ:Экваториальная Гвинея|ER:Эритрея|EE:Эстония|SZ:Эсватини|ET:Эфиопия|FJ:Фиджи|FI:Финляндия|FR:Франция|GA:Габон|GM:Гамбия|GE:Грузия|DE:Германия|GH:Гана|GR:Греция|GD:Гренада|GT:Гватемала|GN:Гвинея|GW:Гвинея-Бисау|GY:Гайана|HT:Гаити|HN:Гондурас|HU:Венгрия|IS:Исландия|IN:Индия|ID:Индонезия|IR:Иран|IQ:Ирак|IE:Ирландия|IL:Израиль|IT:Италия|JM:Ямайка|JP:Япония|JO:Иордания|KZ:Казахстан|KE:Кения|KI:Кирибати|KP:КНДР|KR:Южная Корея|KW:Кувейт|KG:Киргизия|LA:Лаос|LV:Латвия|LB:Ливан|LS:Лесото|LR:Либерия|LY:Ливия|LI:Лихтенштейн|LT:Литва|LU:Люксембург|MG:Мадагаскар|MW:Малави|MY:Малайзия|MV:Мальдивы|ML:Мали|MT:Мальта|MH:Маршалловы Острова|MR:Мавритания|MU:Маврикий|MX:Мексика|FM:Микронезия|MD:Молдова|MC:Монако|MN:Монголия|ME:Черногория|MA:Марокко|MZ:Мозамбик|MM:Мьянма|NA:Намибия|NR:Науру|NP:Непал|NL:Нидерланды|NZ:Новая Зеландия|NI:Никарагуа|NE:Нигер|NG:Нигерия|MK:Северная Македония|NO:Норвегия|OM:Оман|PK:Пакистан|PW:Палау|PA:Панама|PG:Папуа — Новая Гвинея|PY:Парагвай|PE:Перу|PH:Филиппины|PL:Польша|PT:Португалия|QA:Катар|RO:Румыния|RU:Россия|RW:Руанда|KN:Сент-Китс и Невис|LC:Сент-Люсия|VC:Сент-Винсент и Гренадины|WS:Самоа|SM:Сан-Марино|ST:Сан-Томе и Принсипи|SA:Саудовская Аравия|SN:Сенегал|RS:Сербия|SC:Сейшелы|SL:Сьерра-Леоне|SG:Сингапур|SK:Словакия|SI:Словения|SB:Соломоновы Острова|SO:Сомали|ZA:ЮАР|SS:Южный Судан|ES:Испания|LK:Шри-Ланка|SD:Судан|SR:Суринам|SE:Швеция|CH:Швейцария|SY:Сирия|TJ:Таджикистан|TZ:Танзания|TH:Таиланд|TL:Восточный Тимор|TG:Того|TO:Тонга|TT:Тринидад и Тобаго|TN:Тунис|TR:Турция|TM:Туркменистан|TV:Тувалу|UG:Уганда|UA:Украина|AE:ОАЭ|GB:Великобритания|US:США|UY:Уругвай|UZ:Узбекистан|VU:Вануату|VA:Ватикан|VE:Венесуэла|VN:Вьетнам|YE:Йемен|ZM:Замбия|ZW:Зимбабве|TW:Тайвань|PS:Палестина|XK:Косово|HK:Гонконг|MO:Макао|PR:Пуэрто-Рико|GL:Гренландия';
const CPOP=['RU','UA','BY','KZ','UZ','AZ','AM','GE','US','GB','DE','FR','ES','IT','TR','PL','CN','JP','KR','IN'];

let CC=null,CK='';
export function countryList(ui){
  if(CC&&CK===ui)return CC;
  let en=null,dn=null;
  try{en=new Intl.DisplayNames(['en'],{type:'region'})}catch(e){}
  if(ui!=='en'&&ui!=='ru'){try{dn=new Intl.DisplayNames([ui],{type:'region'})}catch(e){}}
  CC=CN.split('|').map(s=>{
    const i=s.indexOf(':'),code=s.slice(0,i),ru=s.slice(i+1);
    let e='',n='';
    try{if(en)e=en.of(code)||''}catch(x){}
    if(ui==='ru')n=ru;
    else if(ui==='en')n=e;
    else{try{if(dn)n=dn.of(code)||''}catch(x){}if(!n||n===code)n=e}
    if(!n||n===code)n=ru;
    return {code,name:n,flag:flagOf(code),key:norm(n+' '+ru+' '+e+' '+code)};
  });
  CC.sort((x,y)=>{
    const i=CPOP.indexOf(x.code),j=CPOP.indexOf(y.code);
    if(i>=0||j>=0){if(i<0)return 1;if(j<0)return -1;return i-j}
    return x.name.localeCompare(y.name,ui);
  });
  CK=ui;
  return CC;
}
export const countryBy=(ui,code)=>countryList(ui).find(x=>x.code===code)||null;
