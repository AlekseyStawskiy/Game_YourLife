import * as THREE from 'three';

const V=window.__v||'0';
const {HEADS,OUTFITS,loadLists,getHead,buildCharacter}=await import('./character.js?v='+V);
const {t,getUI,setUI,applyStatic,store}=await import('./i18n.js?v='+V);
const {$,INP,LST,maxBirth,validBirth,mountPicker}=await import('./util.js?v='+V);
const {countries,countryBy}=await import('./countries.js?v='+V);
const {langs,langBy,LMAP,C2L}=await import('./languages.js?v='+V);
const {nickFormatError,nickFree}=await import('./nick.js?v='+V);

const tg=window.Telegram&&window.Telegram.WebApp;
export const SPOT=new THREE.Vector3(0.2,1.1,1.6);
const FOCUS=new THREE.Vector3(0.2,0.2,1.6);
export const PROFILE_V=5;

function ensureRegFields(){
  if($('birth'))return;
  const err=$('err'),par=err.parentNode;
  const lab=id=>{const l=document.createElement('label');l.id=id;par.insertBefore(l,err)};
  const inp=(id,css)=>{
    const c=document.createElement('input');
    c.id=id;c.type='text';c.autocomplete='off';c.style.cssText=css||INP;
    par.insertBefore(c,err);
    return c;
  };
  const lst=id=>{
    const l=document.createElement('div');
    l.id=id;l.style.cssText=LST;
    par.insertBefore(l,err);
  };
  lab('lb_birth');
  const b=inp('birth',INP+';color-scheme:dark;min-height:46px');
  b.type='date';b.min='1900-01-01';b.max=maxBirth();
  lab('lb_country');
  inp('cinp');
  lst('clist');
  lab('lb_ui');
  inp('uinp');
  lst('ulist');
}

export function showRegistration(prev,opts){
  return new Promise(res=>{
    ensureRegFields();
    const box=$('reg');
    box.style.display='flex';
    const u=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user;
    const nick=$('nick');
    nick.value=(prev&&prev.name)||(u&&u.first_name?u.first_name.slice(0,16):'');
    $('err').textContent=(opts&&opts.err)||'';
    let gender=(prev&&prev.gender)||'m';
    const gb=[...document.querySelectorAll('[data-g]')];
    const sync=()=>gb.forEach(x=>x.classList.toggle('on',x.dataset.g===gender));
    gb.forEach(b=>b.onclick=()=>{gender=b.dataset.g;sync()});
    sync();
    const rl=document.querySelectorAll('#reg label');
    const hideG=!!(opts&&opts.noGender);
    if(rl[1])rl[1].style.display=hideG?'none':'block';
    gb[0].parentNode.style.display=hideG?'none':'flex';
    const birth=$('birth'),cinp=$('cinp'),clist=$('clist'),uinp=$('uinp'),ulist=$('ulist');
    birth.value=(prev&&prev.birth)||'';
    let cc=(prev&&prev.country)||null;
    let uiTouched=!!(prev&&prev.ui);
    let ui=(prev&&prev.ui&&LMAP[prev.ui])?prev.ui:getUI();
    const showC=()=>{const c=cc?countryBy(getUI(),cc):null;cinp.value=c?c.flag+' '+c.name:''};
    const showU=()=>{const l=langBy(getUI(),ui);uinp.value=l?l.flag+' '+l.name:''};
    const switchUI=code=>{
      ui=code;
      setUI(code).then(()=>{showC();showU()});
      showC();showU();
    };
    if(ui!==getUI())switchUI(ui);
    applyStatic();
    showC();
    showU();
    mountPicker(cinp,clist,()=>countries(getUI()),c=>{
      cc=c.code;
      showC();
      cinp.blur();
      const l=C2L[cc];
      if(!uiTouched&&l&&LMAP[l]&&l!==ui)switchUI(l);
    },()=>{cc=null},false);
    mountPicker(uinp,ulist,()=>langs(getUI()),l=>{
      uiTouched=true;
      switchUI(l.code);
      uinp.blur();
    },null,false);
    const go=$('go');
    go.textContent=t('next');
    go.onclick=async()=>{
      const name=nick.value.trim().replace(/\s+/g,' ');
      const er=$('err');
      if(name.length<2||name.length>16){er.textContent=t('e_nick');return}
      const fe=nickFormatError(name);
      if(fe){er.textContent=t(fe);return}
      if(!validBirth(birth.value)){er.textContent=t('e_birth');return}
      if(!cc){er.textContent=t('e_country');return}
      er.textContent='';
      go.disabled=true;
      try{
        const free=await nickFree(name);
        if(!free){er.textContent=t('e_nick_taken');go.disabled=false;return}
      }catch(e){
        er.textContent=t('e_gen')+': '+(e.code||e.message);
        go.disabled=false;
        return;
      }
      go.disabled=false;
      box.style.display='none';
      clist.style.display='none';
      ulist.style.display='none';
      store.set(ui);
      res({name,gender,birth:birth.value,country:cc,ui});
    };
  });
}

function pick(title,count,makeCard,initial,onChange,last){
  return new Promise(res=>{
    $('pick').style.display='flex';
    $('ptitle').textContent=title;
    $('pnext').textContent=last?t('start'):t('next');
    $('pback').textContent=t('back');
    const row=$('cards');
    row.innerHTML='';
    let sel=initial;
    for(let i=0;i<count;i++){
      const d=document.createElement('div');
      d.className='pc'+(i===sel?' on':'');
      makeCard(i,d);
      d.onclick=()=>{
        sel=i;
        [...row.children].forEach((x,j)=>x.classList.toggle('on',j===i));
        onChange(i);
      };
      row.appendChild(d);
    }
    onChange(sel);
    $('pnext').onclick=()=>{$('pick').style.display='none';res({back:false,sel})};
    $('pback').onclick=()=>{$('pick').style.display='none';res({back:true,sel})};
  });
}

export async function createHero(scene,prev){
  await loadLists();
  let name=prev&&prev.name,gender=prev&&prev.gender||'m';
  let birth=prev&&prev.birth||'',country=prev&&prev.country||null,ui=prev&&prev.ui||getUI();
  let head=-1,outfit=-1;
  let step=0;
  let cur=null,token=0;
  const show=async()=>{
    const tk=++token;
    const g=await buildCharacter(gender,head,outfit);
    if(tk!==token)return;
    if(cur)scene.remove(cur);
    cur=g;
    g.position.copy(SPOT).setY(0.06);
    scene.add(g);
  };
  while(true){
    if(step===0){
      const r=await showRegistration(name?{name,gender,birth,country,ui}:prev);
      name=r.name;birth=r.birth;country=r.country;ui=r.ui;
      if(r.gender!==gender){head=-1;outfit=-1}
      gender=r.gender;
      head=HEADS[gender].length?0:-1;
      outfit=OUTFITS[gender].length?0:-1;
      step=1;
    }else if(step===1){
      if(window.game)window.game.focus(FOCUS,4.2);
      const nh=HEADS[gender].length;
      const lastStep=OUTFITS[gender].length===0;
      const r=await pick(nh?t('t_hero'):t('t_hero1'),nh,(i,d)=>{
        getHead(gender,i).then(H=>{
          if(H.cv){const c=document.createElement('canvas');c.width=H.cv.width;c.height=H.cv.height;c.getContext('2d').drawImage(H.cv,0,0);d.appendChild(c)}
        });
      },head,i=>{head=i;show()},lastStep);
      if(r.back){if(window.game)window.game.focus(null);if(cur){scene.remove(cur);cur=null}step=0}else{head=r.sel;if(lastStep)break;step=2}
    }else{
      const r=await pick(t('t_outfit'),OUTFITS[gender].length,(i,d)=>{},outfit,i=>{outfit=i;show()},true);
      if(r.back){step=1}else{outfit=r.sel;break}
    }
  }
  token++;
  if(cur)scene.remove(cur);
  if(window.game)window.game.focus(null);
  return {name,gender,birth,country,ui,head,outfit,v:PROFILE_V,created:(prev&&prev.created)||Date.now()};
}
