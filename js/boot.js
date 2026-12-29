const V=window.__v||'0';
const {loadLists,getHead,buildCharacter,avatarURL}=await import('./character.js?v='+V);
const {t,getUI,initUI,setUI,applyStatic,loadTr,IDX}=await import('./i18n.js?v='+V);
const {$}=await import('./util.js?v='+V);
const {LMAP}=await import('./languages.js?v='+V);
const {waitUser,showAuth,requireVerified,loadProfile,writeProfile,setCurrent}=await import('./auth.js?v='+V);
const {showRegistration,createHero,SPOT,PROFILE_V}=await import('./registration.js?v='+V);
const {claimNick,nickKey}=await import('./nick.js?v='+V);
const {openProfile}=await import('./profile.js?v='+V);
const {showLobby,hideLobby}=await import('./lobby.js?v='+V);
const {ensureWallet,getWallet,onWallet}=await import('./economy.js?v='+V);
const {buildHud,setWallet,setAvatar}=await import('./hud.js?v='+V);
const {openJobs}=await import('./jobs.js?v='+V);
const {openShiftMenu}=await import('./shift.js?v='+V);
const {openGardenMenu}=await import('./garden-shift.js?v='+V);
const {openDesktop}=await import('./desktop.js?v='+V);
const {openInventory,applyWorn,wornLook}=await import('./inventory.js?v='+V);
const {openFun}=await import('./entertainment.js?v='+V);
const {openCasino}=await import('./casino-games.js?v='+V);
const {openFriends,publishProfile,countFriends}=await import('./friends.js?v='+V);
const {openMessages,startMessages}=await import('./messages.js?v='+V);
const {openNotifications,startNotifications}=await import('./notifications.js?v='+V);
const {HOMES}=await import('./locations.js?v='+V);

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

const fieldsOk=p=>!!(p&&p.v===PROFILE_V&&p.gender&&p.birth&&p.country&&p.ui&&LMAP[p.ui]);
const isReady=p=>fieldsOk(p)&&!!p.nickKey&&p.nickKey===nickKey(p.name||'');

const AWAY={garden:[-0.8,2.0],home:[0.0,0.2],neon_loft:[0.2,0.6],crimson_den:[0.8,0.8],dark_studio:[0.8,2.0],casino:[0,5.4]};
const HOME_LOCS=HOMES.map(h=>h.loc);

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
    if(user){
      try{
        await user.reload();
        await user.getIdToken(true);
      }catch(e){}
    }
    if(user&&!user.emailVerified){
      hideLoader();
      user=await requireVerified(user);
    }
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
  const hasFields=fieldsOk(p);
  if(!hasHero){
    showScene(true);
    p=await createHero(scene,p);
    showScene(false);
  }else if(!hasFields){
    const r=await showRegistration(p,{noGender:true});
    p.name=r.name;p.birth=r.birth;p.country=r.country;p.ui=r.ui;p.v=PROFILE_V;
  }
  await setUI(p.ui||getUI());
  const email=(user.email||'').toLowerCase();
  const must=!hasHero||!hasFields||!p.nickKey||p.nickKey!==nickKey(p.name||'');
  if(must){
    p.uid=user.uid;
    p.email=email;
    while(true){
      const r=await claimNick(user,p);
      if(r.ok){p.nickKey=r.key;p.name=r.name;break}
      const x=await showRegistration(p,{noGender:true,err:t('e_nick_taken')});
      p.name=x.name;p.birth=x.birth;p.country=x.country;p.ui=x.ui;
    }
  }else if(p.uid!==user.uid||p.email!==email){
    p.uid=user.uid;
    p.email=email;
    await writeProfile(user.uid,p);
  }
  await loadLists();
  const hero=await buildCharacter(p.gender,p.head,p.outfit);
  hero.position.copy(SPOT).setY(0.06);
  scene.add(hero);
  let H=await getHead(p.gender,p.head);

  await ensureWallet();
  setWallet(getWallet());

  const wl=await wornLook(p);
  if(wl)H=wl;
  const avatar=avatarURL(H);

  publishProfile(p).catch(()=>{});
  window.__me=p;

  const showOwn=async()=>{
    let n=null;
    try{n=await countFriends()}catch(e){}
    openProfile(p,H,{friends:n,onFriends:()=>openFriends(p)});
  };

  if(window.game){
    window.game.gender=p.gender;
    window.game.onHeroReady=()=>applyWorn(p);
    window.game.onCheckpoint=(loc,cpId)=>{
      const away=()=>{
        if(!window.game)return;
        if(window.game.stepOff&&window.game.stepOff(cpId))return;
        const a=AWAY[loc]||[2.2,0.4];
        window.game.walkTo(a[0],a[1]);
      };
      if(loc==='restaurant')openShiftMenu(away);
      else if(loc==='garden')openGardenMenu(away);
      else if(loc==='casino')openCasino(cpId,away);
      else if(HOME_LOCS.indexOf(loc)>=0)openDesktop({name:p.name,email:user.email||'',onProfile:showOwn,onClose:away});
    };
  }

  const openLobby=()=>showLobby(p,{
    onEnter:h=>goTo((h&&h.loc)||'home'),
    onWork:()=>openJobs(j=>goTo(j.loc)),
    onFun:()=>openFun(f=>goTo(f.loc))
  });
  window.__lobby=openLobby;
  const onLook=l=>{
    if(!l||!l.cut)return;
    H=l;
    setAvatar(avatarURL(l));
  };
  buildHud({p,avatar,onProfile:showOwn,onMap:openLobby,onInv:()=>openInventory(p,onLook),onFriends:()=>openFriends(p),onMessages:()=>openMessages(p),onNotif:()=>openNotifications(p)});
  startMessages(p);
  startNotifications(p);
  openLobby();
  if(held)hideLoader();
}
