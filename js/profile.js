const V=window.__v||'0';
const {t,getUI,setUI}=await import('./i18n.js?v='+V);
const {INP,LST,BTN,maxBirth,validBirth,calcAge,isBday,fmtDate,mountPicker,sheet}=await import('./util.js?v='+V);
const {countries,countryBy}=await import('./countries.js?v='+V);
const {langs}=await import('./languages.js?v='+V);
const {saveProfile,doSignOut}=await import('./auth.js?v='+V);

const FR_T={ru:'Друзья',en:'Friends',uk:'Друзі'};
const ADD_T={ru:'Добавить в друзья',en:'Add friend',uk:'Додати в друзі'};
const ISF_T={ru:'В друзьях ✓',en:'Friends ✓',uk:'У друзях ✓'};

let profEl=null;
export function closeProfile(){
  if(profEl&&profEl.parentNode)profEl.parentNode.removeChild(profEl);
  profEl=null;
}

export function openProfile(p,H,opts){
  const O=opts||{};
  closeProfile();
  const reopen=()=>openProfile(p,H,O);
  const o=document.createElement('div');
  profEl=o;
  o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;background:rgba(6,9,28,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:sans-serif';
  const x=document.createElement('button');
  x.textContent='\u2715';
  x.style.cssText='position:absolute;top:16px;right:16px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,0.25);background:rgba(20,26,64,0.85);color:#fff;font-size:20px;padding:0';
  const c=document.createElement('canvas');
  c.width=c.height=360;
  c.style.cssText='width:190px;height:190px;border-radius:50%;border:3px solid rgba(110,185,255,0.9);box-shadow:0 0 28px rgba(110,185,255,0.55);background:#1c2040';
  const g=c.getContext('2d');
  g.fillStyle='#1c2040';
  g.fillRect(0,0,360,360);
  if(H&&H.cut){
    const sw=H.cut.width,sh=Math.min(H.cut.height,H.cut.width);
    g.drawImage(H.cut,0,0,sw,sh,0,0,360,360*sh/sw);
  }
  const nm=document.createElement('div');
  nm.textContent=p.name;
  nm.style.cssText='color:#fff;font:700 28px sans-serif;text-align:center;padding:0 20px;word-break:break-word';
  const info=document.createElement('div');
  info.style.cssText='display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:2px';

  const bd=isBday(p.birth);
  const pill=(glow,fn)=>{
    const b=document.createElement('div');
    const col=glow?'255,200,80':'110,185,255';
    b.style.cssText='display:flex;align-items:center;gap:10px;padding:8px 18px;border-radius:22px;border:1px solid rgba('+col+',0.95);background:rgba(20,30,80,0.7);box-shadow:0 0 16px rgba('+col+',0.45);cursor:pointer';
    b.onclick=fn;
    return b;
  };
  const span=(txt,css)=>{const s=document.createElement('span');s.textContent=txt;s.style.cssText=css;return s};
  const TXT='color:#fff;font:600 17px sans-serif';
  const EDIT='color:#8c97c9;font:400 15px sans-serif';

  if(p.birth){
    const b=pill(bd,()=>{
      const sh=sheet(t('chg_birth'));
      const inp=document.createElement('input');
      inp.type='date';inp.min='1900-01-01';inp.max=maxBirth();inp.value=p.birth;
      inp.style.cssText=INP+';color-scheme:dark;min-height:46px';
      const er=document.createElement('div');
      er.style.cssText='color:#ff7a7a;font-size:13px;text-align:center;min-height:16px';
      const sv=document.createElement('button');
      sv.textContent=t('save');
      sv.style.cssText='padding:13px;border:0;border-radius:12px;background:#66b3ff;color:#0a0f1e;font:700 16px sans-serif';
      sv.onclick=async()=>{
        if(!validBirth(inp.value)){er.textContent=t('e_birth');return}
        p.birth=inp.value;
        await saveProfile({birth:p.birth});
        sh.close();
        reopen();
      };
      sh.card.appendChild(inp);
      sh.card.appendChild(er);
      sh.card.appendChild(sv);
    });
    if(bd)b.appendChild(span('🎂','font-size:26px;line-height:1'));
    b.appendChild(span(t('birth')+': '+fmtDate(p.birth),TXT));
    b.appendChild(span('\u270E',EDIT));
    info.appendChild(b);
    if(bd){
      info.appendChild(span('🎉 '+t('bday')+' 🎉','color:#ffd166;font:700 18px sans-serif;text-shadow:0 0 12px rgba(255,200,80,0.8)'));
    }
    const ag=calcAge(p.birth);
    if(ag!==null)info.appendChild(span(t('age')+': '+ag,'color:#cfd8ff;font:500 17px sans-serif'));
  }

  const C=p.country?countryBy(getUI(),p.country):null;
  if(C){
    const onC=()=>{
      const sh=sheet(t('chg_country'));
      const inp=document.createElement('input');
      inp.type='text';inp.autocomplete='off';inp.placeholder=t('s_country');
      inp.style.cssText=INP;
      const lst=document.createElement('div');
      lst.style.cssText=LST+';max-height:260px';
      sh.card.appendChild(inp);
      sh.card.appendChild(lst);
      mountPicker(inp,lst,()=>countries(getUI()),async cc=>{
        p.country=cc.code;
        await saveProfile({country:cc.code});
        sh.close();
        reopen();
      },null,true);
    };
    const b=pill(false,O.other?null:onC);
    if(O.other)b.style.cursor='default';
    b.appendChild(span(C.flag,'font-size:30px;line-height:1;filter:drop-shadow(0 0 8px rgba(110,185,255,0.95))'));
    b.appendChild(span(C.name,TXT));
    if(!O.other)b.appendChild(span('\u270E',EDIT));
    info.appendChild(b);
  }

  const lg=getUI();
  if(!O.other&&O.onFriends){
    const fb=pill(false,O.onFriends);
    fb.appendChild(span('👥',"font-size:24px;line-height:1"));
    fb.appendChild(span((FR_T[lg]||FR_T.en)+': '+(O.friends===null||O.friends===undefined?'-':O.friends),TXT));
    info.appendChild(fb);
  }
  if(O.other&&O.onAdd){
    const ab=document.createElement('button');
    const done=txt=>{
      ab.textContent=txt||ISF_T[lg]||ISF_T.en;
      ab.disabled=true;
      ab.style.background='rgba(110,185,255,0.25)';
      ab.style.color='#cfd8ff';
    };
    ab.textContent=ADD_T[lg]||ADD_T.en;
    ab.style.cssText='padding:13px 26px;border:0;border-radius:14px;background:#66b3ff;color:#0a0f1e;font:700 17px sans-serif';
    if(O.isFriend)done();
    else if(O.pending)done(O.doneText);
    ab.onclick=async()=>{
      ab.disabled=true;
      try{
        await O.onAdd();
        O.pending=true;
        done(O.doneText);
      }catch(e){
        ab.disabled=false;
      }
    };
    info.appendChild(ab);
  }

  const gear=document.createElement('button');
  gear.textContent='\u2699\uFE0F';
  gear.style.cssText='position:absolute;bottom:34px;left:50%;margin-left:-28px;width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,0.25);background:rgba(20,26,64,0.9);color:#fff;font-size:26px;padding:0';
  gear.onclick=()=>{
    const sh=sheet(t('settings'));
    const bl=document.createElement('button');
    bl.textContent='🌐  '+t('chg_lang');
    bl.style.cssText=BTN;
    bl.onclick=()=>{
      sh.close();
      const s2=sheet(t('chg_lang'));
      const inp=document.createElement('input');
      inp.type='text';inp.autocomplete='off';inp.placeholder=t('s_lang');
      inp.style.cssText=INP;
      const lst=document.createElement('div');
      lst.style.cssText=LST+';max-height:300px';
      s2.card.appendChild(inp);
      s2.card.appendChild(lst);
      mountPicker(inp,lst,()=>langs(getUI()),async l=>{
        s2.card.style.opacity='0.6';
        p.ui=l.code;
        await setUI(l.code);
        await saveProfile({ui:l.code});
        s2.close();
        reopen();
      },null,true);
    };
    const lo=document.createElement('button');
    lo.textContent='🚪  '+t('logout');
    lo.style.cssText=BTN;
    lo.onclick=doSignOut;
    sh.card.appendChild(bl);
    sh.card.appendChild(lo);
  };

  x.onclick=closeProfile;
  o.addEventListener('click',e=>{if(e.target===o)closeProfile()});
  o.appendChild(x);
  o.appendChild(c);
  o.appendChild(nm);
  o.appendChild(info);
  if(!O.other)o.appendChild(gear);
  document.body.appendChild(o);
}

export async function boot(scene){
  const m=await import('./boot.js?v='+V);
  return m.boot(scene);
}
