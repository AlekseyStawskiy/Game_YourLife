const V=window.__v||'0';
const {loadLists,getHead,buildCharacter,avatarURL}=await import('./character.js?v='+V);
const {t,getUI,initUI,setUI,applyStatic,loadTr,IDX}=await import('./i18n.js?v='+V);
const {$}=await import('./util.js?v='+V);
const {LMAP}=await import('./languages.js?v='+V);
const {waitUser,showAuth,loadProfile,writeProfile,setCurrent}=await import('./auth.js?v='+V);
const {showRegistration,createHero,SPOT,PROFILE_V}=await import('./registration.js?v='+V);
const {openProfile}=await import('./profile.js?v='+V);

const P=(a,txt)=>{if(window.__p)window.__p(a,txt)};

function hideLoader(){
  const l=$('loader');
  l.classList.add('hide');
  setTimeout(()=>{l.style.display='none'},500);
}

export async function boot(scene){
  const t0=Date.now();
  initUI();
  applyStatic();
  if(IDX[getUI()]===undefined)loadTr(getUI()).then(()=>applyStatic());
  let user=null,p=null,fail=null;
  P(60,t('lg'));
  try{
    user=await waitUser();
    P(85,t('lh'));
    if(user)p=await loadProfile(user);
  }catch(e){fail=e}
  P(100,t('rd'));
  const wait=Math.max(700,2200-(Date.now()-t0));
  await new Promise(r=>setTimeout(r,wait));
  hideLoader();
  if(fail){throw fail}
  if(!user){
    user=await showAuth();
    p=await loadProfile(user);
  }
  setCurrent(user);
  if(p&&p.ui&&LMAP[p.ui])await setUI(p.ui);
  const hasHero=!!(p&&p.v>=3&&p.gender);
  const hasNew=!!(p&&p.v===PROFILE_V&&p.birth&&p.country&&p.ui&&LMAP[p.ui]);
  if(!hasHero){
    p=await createHero(scene,p);
  }else if(!hasNew){
    const r=await showRegistration(p,{noGender:true});
    p.name=r.name;p.birth=r.birth;p.country=r.country;p.ui=r.ui;p.v=PROFILE_V;
  }
  await setUI(p.ui||getUI());
  if(!hasHero||!hasNew||p.uid!==user.uid||p.email!==(user.email||'')){
    p.uid=user.uid;
    p.email=user.email||'';
    await writeProfile(user.uid,p);
  }
  await loadLists();
  const hero=await buildCharacter(p.gender,p.head,p.outfit);
  hero.position.copy(SPOT).setY(0.06);
  scene.add(hero);
  const H=await getHead(p.gender,p.head);
  const avatar=avatarURL(H);
  const hud=$('hud');
  hud.innerHTML='';
  if(avatar){
    const im=document.createElement('img');
    im.src=avatar;
    im.style.cursor='pointer';
    im.onclick=()=>openProfile(p,H);
    hud.appendChild(im);
  }else{
    const ph=document.createElement('div');
    ph.textContent=(p.name||'?').slice(0,1).toUpperCase();
    ph.style.cssText='width:46px;height:46px;border-radius:50%;background:#2a3070;color:#fff;font:700 22px sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer';
    ph.onclick=()=>openProfile(p,H);
    hud.appendChild(ph);
  }
  const n=document.createElement('span');
  n.textContent=p.name;
  n.style.display='none';
  hud.appendChild(n);
  hud.style.display='flex';
}
