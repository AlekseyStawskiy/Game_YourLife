const V=window.__v||'0';
const {snd}=await import('./casino-sound.js?v='+V);

const RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const SUITS=['♠','♥','♦','♣'];
const CHIPS=[50,100,500,1000,5000,10000,100000,1000000];
const CCOL={50:'#2a6bd0',100:'#2a8a5a',500:'#7a2ad0',1000:'#c01818',5000:'#e0901a',10000:'#d02a8a',100000:'#c9a227',1000000:'#111111'};
const MAXB=1000000;
let sty=false;
function style(){
  if(sty)return;
  sty=true;
  const s=document.createElement('style');
  s.textContent='@keyframes bjDeal{0%{transform:translate(110px,-140px) rotate(35deg) scale(0.6);opacity:0}100%{transform:none;opacity:1}}@keyframes bjPop{0%{transform:translateY(-24px) scale(1.15);opacity:0.4}100%{transform:none;opacity:1}}';
  document.head.appendChild(s);
}

const val=n=>{
  const r=n%13;
  return r===0?11:(r>=10?10:r+1);
};
function calc(cards){
  let t=0,a=0;
  cards.forEach(n=>{
    t+=val(n);
    if(n%13===0)a++;
  });
  while(t>21&&a>0){
    t-=10;
    a--;
  }
  return {t,soft:a>0&&t<=21,low:t-(a>0?10:0)};
}
const shortAmt=n=>n>=1000000?(n/1000000)+'M':(n>=1000?(n/1000)+'k':String(n));

const CARD='width:54px;height:78px;border-radius:7px;flex:none;position:relative;box-shadow:0 3px 8px rgba(0,0,0,0.55);box-sizing:border-box;animation:bjDeal 0.38s ease-out;';

function setFace(e,n){
  const r=RANKS[n%13],s=SUITS[Math.floor(n/13)];
  const red=(s==='♥'||s==='♦');
  const col=red?'#c01818':'#161616';
  const face=n%13>=10;
  const center=face
    ?'<div style="position:absolute;left:0;top:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1"><span style="font:700 28px Georgia,serif">'+r+'</span><span style="font-size:15px">'+s+'</span></div>'
    :'<div style="position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;font-size:32px">'+s+'</div>';
  const corner=pos=>'<div style="position:absolute;'+pos+';font:800 13px/1.05 sans-serif;text-align:center">'+r+'<br>'+s+'</div>';
  e.style.background='linear-gradient(#ffffff,#efe9da)';
  e.style.border='0';
  e.style.color=col;
  e.innerHTML=corner('left:4px;top:3px')+corner('right:4px;bottom:3px;transform:rotate(180deg)')+center;
}
function setBack(e){
  e.style.background='repeating-linear-gradient(45deg,#7a1a2a 0px,#7a1a2a 6px,#5a0f1c 6px,#5a0f1c 12px)';
  e.style.border='3px solid #ffffff';
  e.innerHTML='<div style="position:absolute;left:3px;top:3px;right:3px;bottom:3px;border:1px solid rgba(255,215,120,0.8);border-radius:4px"></div>';
}

export function makeBlackjack(c,H){
  style();
  const {el,tr,fmt,delay,MAIN,BTN,showErr,getChips,lang}=H;
  const ru=lang==='ru';
  const SP={
    welcome:ru?'Добро пожаловать. Делайте ставки.':'Welcome. Place your bets.',
    started:ru?'Игра начата.':'Game started.',
    bj:ru?'Блэкджек!':'Blackjack!',
    code:ru?'ru-RU':'en-US'
  };
  const WELCOME=ru?'Добро пожаловать! Делайте ставки':'Welcome! Place your bets';
  const PLACE=ru?'Выберите фишки для ставки':'Pick chips to bet';
  const NEED=ru?'Сделайте ставку от $50':'Place a bet from $50';
  const WAIT=ru?'Соединяюсь…':'Connecting…';

  const callT=p=>Promise.race([c.call(p),delay(12000).then(()=>null)]);

  c.body.style.gap='8px';
  let st=null,phase='bet',busy=false,needReset=false;
  let pile=[],lastPile=[];
  const shown={d:[],p:[]};
  const dh={row:null,els:[],hidden:null};
  const ph={row:null,els:[],hidden:null};

  const chipFace=(v,s)=>el('div','width:'+s+'px;height:'+s+'px;border-radius:50%;border:'+(s>44?4:3)+'px dashed rgba(255,255,255,0.92);box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:'+CCOL[v]+';color:'+(v===100000?'#2a1a00':'#fff')+';font:800 '+(s>40?12:11)+'px sans-serif;box-shadow:0 3px 5px rgba(0,0,0,0.6),inset 0 0 0 2px rgba(0,0,0,0.25);flex:none',shortAmt(v));

  const table=el('div','position:relative;width:100%;max-width:400px;box-sizing:border-box;padding:8px 10px 12px;border-radius:22px 22px 120px 120px/22px 22px 70px 70px;background:radial-gradient(ellipse at 50% 35%,#21985a 0%,#157040 55%,#0b4626 100%);box-shadow:0 0 0 4px #4a2a10,0 0 0 7px #8a5a2a,0 0 0 9px #d9a93a,0 12px 24px rgba(0,0,0,0.65),inset 0 0 50px rgba(0,0,0,0.45);display:flex;flex-direction:column;align-items:center;gap:2px;flex:none');
  const PILL='font:800 20px sans-serif;padding:4px 14px;border-radius:16px;background:rgba(0,0,0,0.6);box-shadow:0 2px 6px rgba(0,0,0,0.6);white-space:nowrap;';
  const dVal=el('div',PILL+'color:#ffb0b0;border:2px solid #ff6a6a;visibility:hidden');
  const pVal=el('div',PILL+'color:#ffe27a;border:2px solid #ffd24a;visibility:hidden');
  const dScore=el('div','display:flex;justify-content:center;align-items:center;width:100%;min-height:36px;box-sizing:border-box');
  dScore.appendChild(dVal);
  const pScore=el('div','display:flex;justify-content:center;align-items:center;width:100%;min-height:36px;box-sizing:border-box');
  pScore.appendChild(pVal);
  const shoe=el('div','position:absolute;right:12px;top:6px;width:42px;height:50px');
  [[0,0],[3,-3],[6,-6]].forEach(p=>{
    shoe.appendChild(el('div','position:absolute;left:'+p[0]+'px;top:'+(8+p[1])+'px;width:32px;height:42px;border-radius:5px;border:2px solid #fff;box-sizing:border-box;background:repeating-linear-gradient(45deg,#7a1a2a 0px,#7a1a2a 5px,#5a0f1c 5px,#5a0f1c 10px);box-shadow:0 2px 4px rgba(0,0,0,0.5)'));
  });
  const dRow=el('div','display:flex;justify-content:center;align-items:center;min-height:82px;width:100%;padding-left:22px;box-sizing:border-box');
  const arc=el('div','width:100%;height:44px;pointer-events:none');
  arc.innerHTML='<svg viewBox="0 0 400 50" width="100%" height="100%"><defs><path id="bjarc" d="M30,8 Q200,52 370,8"/></defs><text fill="#f3d27a" font-family="Georgia,serif" font-size="22" font-weight="800" letter-spacing="7" text-anchor="middle"><textPath href="#bjarc" startOffset="50%">BLACKJACK</textPath></text><text x="200" y="46" fill="rgba(255,235,170,0.75)" font-family="Georgia,serif" font-size="13" letter-spacing="8" text-anchor="middle">♠ ♥ ♦ ♣</text></svg>';
  const pRow=el('div','display:flex;justify-content:center;align-items:center;min-height:82px;width:100%;padding-left:22px;box-sizing:border-box');
  const circle=el('div','position:relative;width:100%;height:68px;margin-top:2px');
  const ring=el('div','position:absolute;left:50%;top:2px;margin-left:-32px;width:64px;height:64px;border-radius:50%;border:3px dashed rgba(243,210,122,0.8);box-sizing:border-box');
  circle.appendChild(ring);
  const pileBox=el('div','position:absolute;left:0;top:0;width:100%;height:68px;display:flex;justify-content:center;align-items:flex-end;gap:3px;padding-bottom:2px;box-sizing:border-box');
  circle.appendChild(pileBox);
  const betLab=el('div','font:800 15px sans-serif;color:#ffd24a;text-shadow:0 1px 3px #000;min-height:18px;text-align:center');
  dh.row=dRow;
  ph.row=pRow;
  table.appendChild(dScore);
  table.appendChild(shoe);
  table.appendChild(dRow);
  table.appendChild(arc);
  table.appendChild(pRow);
  table.appendChild(pScore);
  table.appendChild(circle);
  table.appendChild(betLab);

  const total=()=>pile.reduce((s,v)=>s+v,0);
  const setLab=n=>{
    betLab.textContent=n>0?(tr('bet')+': $'+fmt(n)):PLACE;
  };
  const drawPile=(animLast)=>{
    pileBox.innerHTML='';
    ring.style.display=pile.length?'none':'block';
    const lastV=pile.length?pile[pile.length-1]:0;
    CHIPS.forEach(v=>{
      const n=pile.filter(x=>x===v).length;
      if(!n)return;
      const vis=Math.min(n,9);
      const stack=el('div','position:relative;flex:none;width:38px;height:'+(38+(vis-1)*3)+'px');
      for(let k=0;k<vis;k++){
        const f=chipFace(v,38);
        f.style.position='absolute';
        f.style.left='0';
        f.style.bottom=(k*3)+'px';
        if(animLast&&v===lastV&&k===vis-1)f.style.animation='bjPop 0.2s ease-out';
        stack.appendChild(f);
      }
      if(n>9){
        stack.appendChild(el('div','position:absolute;right:-4px;top:-8px;padding:0 4px;border-radius:8px;background:#000;color:#ffd24a;font:800 11px sans-serif;border:1px solid #ffd24a','×'+n));
      }
      pileBox.appendChild(stack);
    });
  };
  const syncBet=(animLast)=>{
    c.bet=total();
    drawPile(animLast);
    setLab(c.bet);
  };

  const vals=()=>{
    if(!shown.d.length&&!shown.p.length){
      dVal.textContent='';
      pVal.textContent='';
    }else{
      const d=calc(shown.d),p=calc(shown.p);
      dVal.textContent=shown.d.length?(tr('dealer')+': '+d.t):'';
      pVal.textContent=shown.p.length?(tr('you')+': '+((p.soft&&p.t<21&&!(st&&st.done))?(p.low+' / '+p.t):p.t)):'';
    }
    dVal.style.visibility=dVal.textContent?'visible':'hidden';
    pVal.style.visibility=pVal.textContent?'visible':'hidden';
  };

  const addCard=async(h,key,n,down)=>{
    const e=el('div',CARD);
    if(h.els.length>0)e.style.marginLeft='-22px';
    if(down)setBack(e);
    else{
      setFace(e,n);
      shown[key].push(n);
    }
    h.row.appendChild(e);
    h.els.push(e);
    snd.card();
    vals();
    await delay(300);
    return e;
  };
  const flipCard=async(e,n)=>{
    snd.flip();
    e.style.animation='none';
    e.style.transition='transform 0.12s';
    e.style.transform='scaleX(0)';
    await delay(130);
    setFace(e,n);
    e.style.transform='scaleX(1)';
    await delay(150);
  };
  const clearTable=()=>{
    dRow.innerHTML='';
    pRow.innerHTML='';
    dh.els=[];
    ph.els=[];
    dh.hidden=null;
    shown.d=[];
    shown.p=[];
    vals();
  };

  const syncCards=async r=>{
    while(ph.els.length<r.player.length)await addCard(ph,'p',r.player[ph.els.length],false);
    if(r.done){
      if(dh.hidden&&r.dealer[1]!==undefined){
        await flipCard(dh.hidden,r.dealer[1]);
        shown.d.push(r.dealer[1]);
        dh.hidden=null;
        vals();
        await delay(300);
      }
      while(dh.els.length<r.dealer.length){
        await delay(250);
        await addCard(dh,'d',r.dealer[dh.els.length],false);
      }
    }
  };
  const dealInitial=async r=>{
    await addCard(ph,'p',r.player[0],false);
    await addCard(dh,'d',r.dealer[0],false);
    await addCard(ph,'p',r.player[1],false);
    dh.hidden=await addCard(dh,'d',null,true);
  };

  const out=el('div','font:700 18px sans-serif;min-height:24px;text-align:center;color:#ffd24a;flex:none',WELCOME);

  const resetRound=()=>{
    if(!needReset)return;
    needReset=false;
    pile=[];
    clearTable();
    st=null;
    phase='bet';
    out.textContent='';
    syncBet(false);
  };

  const tray=el('div','width:100%;max-width:400px;box-sizing:border-box;padding:6px 4px;border-radius:14px;background:linear-gradient(#3a2412,#24150a);border:2px solid #8a5a2a;box-shadow:inset 0 2px 8px rgba(0,0,0,0.6);display:flex;flex-wrap:nowrap;gap:4px;justify-content:center;flex:none');
  const addChip=v=>{
    if(busy||c.locked||phase==='play')return;
    resetRound();
    const t=total();
    if(t+v>MAXB){
      out.style.color='#ff9a9a';
      out.textContent=tr('betrange');
      return;
    }
    if(t+v>getChips()){
      out.style.color='#ff9a9a';
      out.textContent=tr('nochips');
      return;
    }
    out.textContent='';
    snd.unlock();
    snd.chip();
    pile.push(v);
    syncBet(true);
  };
  CHIPS.forEach(v=>{
    const b=chipFace(v,38);
    b.style.cursor='pointer';
    b.onclick=()=>addChip(v);
    tray.appendChild(b);
  });
  const SB=BTN+';flex:1;padding:8px 4px;font:700 13px sans-serif';
  const acts=el('div','display:flex;gap:8px;width:100%;max-width:400px;flex:none');
  const bUndo=el('button',SB,tr('undo'));
  const bClr=el('button',SB,tr('clr'));
  const bRep=el('button',SB,tr('rep'));
  bUndo.onclick=()=>{
    if(busy||c.locked)return;
    resetRound();
    if(!pile.length)return;
    pile.pop();
    syncBet(false);
  };
  bClr.onclick=()=>{
    if(busy||c.locked)return;
    resetRound();
    if(!pile.length)return;
    pile=[];
    syncBet(false);
  };
  bRep.onclick=()=>{
    if(busy||c.locked||!lastPile.length)return;
    const t=lastPile.reduce((s,v)=>s+v,0);
    if(t>getChips()){
      out.style.color='#ff9a9a';
      out.textContent=tr('nochips');
      return;
    }
    needReset=true;
    resetRound();
    out.textContent='';
    snd.chip();
    pile=lastPile.slice();
    syncBet(true);
  };
  acts.appendChild(bUndo);
  acts.appendChild(bClr);
  acts.appendChild(bRep);

  const btns=el('div','display:flex;gap:8px;width:100%;max-width:420px;justify-content:center;flex:none');

  const renderBtns=()=>{
    btns.innerHTML='';
    const hide=busy||phase==='play';
    tray.style.display=hide?'none':'flex';
    acts.style.display=hide?'none':'flex';
    if(busy)return;
    if(phase==='play'){
      const h=el('button',BTN+';flex:1',tr('hit'));
      h.onclick=()=>act('bj_hit');
      const s=el('button',BTN+';flex:1',tr('stand'));
      s.onclick=()=>act('bj_stand');
      btns.appendChild(h);
      btns.appendChild(s);
      if(st&&st.player.length===2&&getChips()>=st.bet){
        const d=el('button',BTN+';flex:1',tr('dbl'));
        d.onclick=()=>act('bj_double');
        btns.appendChild(d);
      }
    }else{
      const b=el('button',MAIN+';padding:12px',tr('deal'));
      b.onclick=deal;
      btns.appendChild(b);
    }
  };

  const outcome=r=>{
    const net=Math.max(0,(Number(r.pay)||0)-(Number(r.bet)||0));
    const wl=tr('win')+': $'+fmt(net);
    if(r.outcome==='bj'){
      out.style.color='#7dff8a';
      out.textContent=tr('bj')+' · '+wl;
      snd.blackjack();
      snd.say(SP.bj,SP.code);
    }else if(r.outcome==='win'){
      out.style.color='#7dff8a';
      out.textContent=wl;
      snd.win(net>=r.bet*3?2:1);
    }else if(r.outcome==='push'){
      out.style.color='#ffd24a';
      out.textContent=tr('push')+' · '+wl;
      snd.push();
    }else if(r.outcome==='bust'){
      out.style.color='#ff9a9a';
      out.textContent=tr('bust')+' · '+wl;
      snd.lose();
    }else{
      out.style.color='#ff9a9a';
      out.textContent=wl;
      snd.lose();
    }
  };

  const handle=async r=>{
    st=r;
    setLab(r.bet);
    await syncCards(r);
    c.apply(r);
    if(r.done){
      phase='done';
      c.locked=false;
      needReset=true;
      outcome(r);
    }else phase='play';
    busy=false;
    vals();
    renderBtns();
  };
  const act=async game=>{
    if(busy)return;
    busy=true;
    renderBtns();
    out.style.color='#ffd24a';
    out.textContent=WAIT;
    const r=await callT({game});
    out.textContent='';
    if(!r||!r.ok){
      busy=false;
      showErr(out,r);
      if(r&&r.error==='nosession'){
        phase='bet';
        c.locked=false;
        needReset=false;
        clearTable();
        pile=[];
        syncBet(false);
      }
      renderBtns();
      return;
    }
    await handle(r);
  };
  const deal=async()=>{
    if(busy||c.locked)return;
    snd.unlock();
    resetRound();
    out.textContent='';
    if(total()<50){
      out.style.color='#ffd24a';
      out.textContent=NEED;
      return;
    }
    if(!c.can()){
      out.style.color='#ff9a9a';
      out.textContent=tr('nochips');
      return;
    }
    busy=true;
    c.locked=true;
    lastPile=pile.slice();
    renderBtns();
    snd.chip();
    clearTable();
    st=null;
    out.style.color='#ffd24a';
    out.textContent=WAIT;
    const rs=await Promise.all([callT({game:'bj_deal',bet:c.bet}),delay(350)]);
    const r=rs[0];
    out.textContent='';
    if(!r||!r.ok){
      busy=false;
      c.locked=false;
      showErr(out,r);
      renderBtns();
      return;
    }
    snd.say(SP.started,SP.code);
    st=r;
    setLab(r.bet);
    await dealInitial(r);
    await handle(r);
  };

  c.bet=0;
  c.onUpd.push(()=>{
    if(phase!=='play'&&!busy)setLab(c.bet);
  });
  c.closing.push(()=>{
    snd.stopSay();
    if(phase==='play')c.call({game:'bj_stand'});
  });

  c.body.appendChild(table);
  c.body.appendChild(out);
  c.body.appendChild(tray);
  c.body.appendChild(acts);
  c.body.appendChild(btns);
  syncBet(false);
  renderBtns();
  setTimeout(()=>{
    snd.unlock();
    snd.say(SP.welcome,SP.code);
  },450);
}
