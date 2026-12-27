const V=window.__v||'0';
const {loadLists,getHead,buildCharacter,avatarURL}=await import('./character.js?v='+V);
const {t,getUI,initUI,setUI,applyStatic,loadTr,IDX}=await import('./i18n.js?v='+V);
const {$}=await import('./util.js?v='+V);
const {LMAP}=await import('./languages.js?v='+V);
const {waitUser,showAuth,loadProfile,writeProfile,setCurrent}=await import('./auth.js?v='+V);
const {showRegistration,createHero,SPOT,PROFILE_V}=await import('./registration.js?v='+V);
const {openProfile}=await import('./profile.js?v='+V);
const {showLobby,hideLobby}=await import('./lobby.js?v='+V);
const {ensureWallet,getWallet,onWallet}=await import('./economy.js?v='+V);
const {buildHud,setWallet}=await import('./hud.js?v='+V);
const {openJobs}=await import('./jobs.js?v='+V);
const {openShiftMenu}=await import('./shift.js?v='+V);

const P=(a,txt)=>{if(window.__p)window.__p(a,txt)};

function hideLoader(){
  const l=$('loader');
  l.classList.add('hide');
  setTimeout(()=>{l.style.display='none'},500);
}

function showScene(v){
  const a=$('app');
  if(a)a.style.visibility=v?'visible':'hidden';
}

function goTo(loc){
  showScene(true);
  hideLobby();
  if(window.game){
    window.game.setLocation(loc);
    window.game.focus(null);
  }
}

const isReady=p=>!!(p&&p.v===PROFILE_V&&p.gender&&p.birth&&p.country&&p.ui&&LMAP[p.ui]);

export async function boot(scene){
  const t0=Date.now();
  showScene(false);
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
  if(fail){hideLoader();throw fail}
  let held=false;
  if(user&&isReady(p))held=true;
  else hideLoader();
  if(!user){
    user=await showAuth();
    p=await loadProfile(user);
  }
  setCurrent(user);
  onWallet(setWallet);
  if(p&&p.ui&&LMAP[p.ui])await setUI(p.ui);
  const hasHero=!!(p&&p.v>=3&&p.gender);
  const hasNew=isReady(p);
  if(!hasHero){
    showScene(true);
    p=await createHero(scene,p);
    showScene(false);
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

  await ensureWallet();
  setWallet(getWallet());

  if(window.game){
    window.game.onCheckpoint=loc=>{
      if(loc!=='restaurant')return;
      openShiftMenu(()=>{if(window.game)window.game.walkTo(2.2,0.4)});
    };
  }

  const openLobby=()=>showLobby(p,{
    onEnter:()=>goTo('home'),
    onWork:()=>openJobs(j=>goTo(j.loc))
  });
  buildHud({p,avatar,onProfile:()=>openProfile(p,H),onMap:openLobby});
  openLobby();
  if(held)hideLoader();
}
