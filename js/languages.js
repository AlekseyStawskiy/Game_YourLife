const V=window.__v||'0';
const {flagOf,norm}=await import('./util.js?v='+V);

const LC='aa:ET:афарский|ab:GE:абхазский|ae:IR:авестийский|af:ZA:африкаанс|ak:GH:акан|am:ET:амхарский|an:ES:арагонский|ar:SA:арабский|as:IN:ассамский|av:RU:аварский|ay:BO:аймара|az:AZ:азербайджанский|ba:RU:башкирский|be:BY:белорусский|bg:BG:болгарский|bh:IN:бихари|bi:VU:бислама|bm:ML:бамбара|bn:BD:бенгальский|bo:CN:тибетский|br:FR:бретонский|bs:BA:боснийский|ca:ES:каталанский|ce:RU:чеченский|ch:GU:чаморро|co:FR:корсиканский|cr:CA:кри|cs:CZ:чешский|cu:RU:церковнославянский|cv:RU:чувашский|cy:GB:валлийский|da:DK:датский|de:DE:немецкий|dv:MV:мальдивский|dz:BT:дзонг-кэ|ee:GH:эве|el:GR:греческий|en:GB:английский|eo::эсперанто|es:ES:испанский|et:EE:эстонский|eu:ES:баскский|fa:IR:персидский|ff:SN:фула|fi:FI:финский|fj:FJ:фиджийский|fo:FO:фарерский|fr:FR:французский|fy:NL:фризский|ga:IE:ирландский|gd:GB:шотландский гэльский|gl:ES:галисийский|gn:PY:гуарани|gu:IN:гуджарати|gv:IM:мэнский|ha:NG:хауса|he:IL:иврит|hi:IN:хинди|ho:PG:хири-моту|hr:HR:хорватский|ht:HT:гаитянский|hu:HU:венгерский|hy:AM:армянский|hz:NA:гереро|ia::интерлингва|id:ID:индонезийский|ie::интерлингве|ig:NG:игбо|ii:CN:носу|ik:US:инупиак|io::идо|is:IS:исландский|it:IT:итальянский|iu:CA:инуктитут|ja:JP:японский|jv:ID:яванский|ka:GE:грузинский|kg:CD:конго|ki:KE:кикуйю|kj:AO:кваньяма|kk:KZ:казахский|kl:GL:гренландский|km:KH:кхмерский|kn:IN:каннада|ko:KR:корейский|kr:NG:канури|ks:IN:кашмири|ku:IQ:курдский|kv:RU:коми|kw:GB:корнский|ky:KG:киргизский|la:VA:латинский|lb:LU:люксембургский|lg:UG:ганда|li:NL:лимбургский|ln:CD:лингала|lo:LA:лаосский|lt:LT:литовский|lu:CD:луба-катанга|lv:LV:латышский|mg:MG:малагасийский|mh:MH:маршалльский|mi:NZ:маори|mk:MK:македонский|ml:IN:малаялам|mn:MN:монгольский|mr:IN:маратхи|ms:MY:малайский|mt:MT:мальтийский|my:MM:бирманский|na:NR:науру|nb:NO:норвежский букмол|nd:ZW:северный ндебеле|ne:NP:непальский|ng:NA:ндонга|nl:NL:нидерландский|nn:NO:нюнорск|no:NO:норвежский|nr:ZA:южный ндебеле|nv:US:навахо|ny:MW:ньянджа|oc:FR:окситанский|oj:CA:оджибве|om:ET:оромо|or:IN:ория|os:RU:осетинский|pa:IN:панджаби|pi:IN:пали|pl:PL:польский|ps:AF:пушту|pt:PT:португальский|qu:PE:кечуа|rm:CH:романшский|rn:BI:рунди|ro:RO:румынский|ru:RU:русский|rw:RW:киньяруанда|sa:IN:санскрит|sc:IT:сардинский|sd:PK:синдхи|se:NO:северносаамский|sg:CF:санго|si:LK:сингальский|sk:SK:словацкий|sl:SI:словенский|sm:WS:самоанский|sn:ZW:шона|so:SO:сомалийский|sq:AL:албанский|sr:RS:сербский|ss:SZ:свази|st:LS:сесото|su:ID:сунданский|sv:SE:шведский|sw:TZ:суахили|ta:IN:тамильский|te:IN:телугу|tg:TJ:таджикский|th:TH:тайский|ti:ER:тигринья|tk:TM:туркменский|tl:PH:тагальский|tn:BW:тсвана|to:TO:тонганский|tr:TR:турецкий|ts:ZA:тсонга|tt:RU:татарский|tw:GH:тви|ty:PF:таитянский|ug:CN:уйгурский|uk:UA:украинский|ur:PK:урду|uz:UZ:узбекский|ve:ZA:венда|vi:VN:вьетнамский|vo::волапюк|wa:BE:валлонский|wo:SN:волоф|xh:ZA:коса|yi:IL:идиш|yo:NG:йоруба|za:CN:чжуанский|zh:CN:китайский|zu:ZA:зулу';

export const POP=['ru','en','uk','be','kk','uz','az','hy','ka','de','fr','es','it','pt','pl','tr','ar','zh','ja','ko','hi'];
export const NAT={ru:'Русский',en:'English',uk:'Українська',de:'Deutsch',es:'Español'};
export const LMAP={};
export const C2L={};

LC.split('|').forEach(s=>{
  const a=s.split(':'),code=a[0],cc=a[1]||'';
  LMAP[code]={cc,ru:a[2]};
  if(cc&&(!C2L[cc]||(POP.indexOf(code)>=0&&POP.indexOf(C2L[cc])<0)))C2L[cc]=code;
});

'AU:en,AT:de,CH:de,LI:de,BE:fr,CA:en,US:en,NZ:en,IE:en,ZA:en,NG:en,IN:hi,ES:es,MX:es,AR:es,CO:es,CL:es,PE:es,VE:es,EC:es,UY:es,PY:es,BO:es,CU:es,DO:es,GT:es,HN:es,NI:es,PA:es,CR:es,SV:es,PR:es,BR:pt,AO:pt,MZ:pt,MC:fr,SN:fr,CD:fr,CI:fr,CM:fr,DZ:ar,EG:ar,MA:ar,TN:ar,LY:ar,SD:ar,IQ:ar,JO:ar,KW:ar,LB:ar,OM:ar,QA:ar,YE:ar,AE:ar,BH:ar,SY:ar,SA:ar,PK:ur,CN:zh,TW:zh,HK:zh,MO:zh,SG:en,ZW:en,GH:en,KE:en,UG:en,TZ:sw,LU:fr,CY:el,MT:mt,GB:en,RU:ru'
  .split(',').forEach(s=>{const a=s.split(':');C2L[a[0]]=a[1]});

let LL=null,LK='';
export function langList(ui){
  if(LL&&LK===ui)return LL;
  let en=null;
  try{en=new Intl.DisplayNames(['en'],{type:'language'})}catch(e){}
  LL=Object.keys(LMAP).map(code=>{
    const m=LMAP[code];
    const ru=m.ru.charAt(0).toUpperCase()+m.ru.slice(1);
    let e='';
    try{if(en)e=en.of(code)||''}catch(x){}
    if(e===code)e='';
    let name=NAT[code];
    if(!name)name=ui==='ru'?ru:(e||ru);
    return {code,name,flag:flagOf(m.cc),key:norm(name+' '+ru+' '+e+' '+code)};
  });
  LL.sort((x,y)=>{
    const i=POP.indexOf(x.code),j=POP.indexOf(y.code);
    if(i>=0||j>=0){if(i<0)return 1;if(j<0)return -1;return i-j}
    return x.name.localeCompare(y.name,ui);
  });
  LK=ui;
  return LL;
}
export const langBy=(ui,code)=>langList(ui).find(x=>x.code===code)||null;
