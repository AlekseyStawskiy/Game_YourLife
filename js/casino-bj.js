const V=window.__v||'0';
const {snd}=await import('./casino-sound.js?v='+V);

const RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const SUITS=['♠','♥','♦','♣'];
let sty=false;
function style(){
  if(sty)return;
  sty=true;
  const s=document.createElement('style');
  s.textContent='@keyframes bjDeal{0%{transform:translate(120px,-160px) rotate(35deg) scale(0.6);opacity:0}100%{transform:none;opacity:1}}@keyframes bjPop{0%{transform:scale(0.7);opacity:0}100%{transform:scale(1);opacity:1}}';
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

const CARD='width:62px;height:90px;border-radius:8px;flex:none;position:relative;box-shadow:0 3px 8px rgba(0,0,0,0.55);box-sizing:border-box;animation:bjDeal 0.38s ease-out;';

function setFace(e,n){
  const r=RANKS[n%13],s=SUITS[Math.floor(n/13)];
  const red=(s==='♥'||s==='♦');
  const col=red?'#c01818':'#161616';
  const face=n%13>=10;
  const center=face
    ?'<div style="position:absolute;left:0;top:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1"><span style="font:700 34px Georgia,serif">'+r+'</span><span style="font-size:18px">'+s+'</span></div>'
    :'<div style="position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;font-size:38px">'+s+'</div>';
  const corner=pos=>'<div style="position:absolute;'+pos+';font:800 15px/1.05 sans-serif;text-align:center">'+r+'<br>'+s+'</div>';
  e.style.background='linear-gradient(#ffffff,#efe9da)';
  e.style.border='0';
  e.style.color=col;
  e.innerHTML=corner('left:5px;top:3px')+corner('right:5px;bottom:3px;transform:rotate(180deg)')+center;
}
function setBack(e){
  e.style.background='repeating-linear-gradient(45deg,#7a1a2a 0px,#7a1a2a 6px,#5a0f1c 6px,#5a0f1c 12px)';
  e.style.border='3px solid #ffffff';
  e.innerHTML='<div style="position:absolute;left:4px;top:4px;right:4px;bottom:4px;border:1px solid rgba(255,215,120,0.8);border-radius:5px"></div>';
}

export function makeBlackjack(c,H){
  style();
  const {el,tr,fmt,delay,MAIN,BTN,betBar,showErr,getChips,lang}=H;
  const ru=lang==='ru';
  const SP={
    welcome:ru?'Добро пожаловать. Делайте ставки.':'Welcome. Place your bets.',
    started:ru?'Игра начата.':'Game started.',
    bj:ru?'Блэкджек!':'Blackjack!',
    code:ru?'ru-RU':'en-US'
  };
  const WELCOME=ru?'Добро пожаловать! Делайте ставки':'Welcome! Place your bets';

  let st=null,phase='bet',busy=false;
  const shown={d:[],p:[]};
  const dh={row:null,els:[],hidden:null};
  const ph={row:null,els:[],hidden:null};

  const table=el('div','position:relative;width:100%;max-width:400px;box-sizing:border-box;padding:12px 10px 20px;border-radius:22px 22px 140px 140px/22px 22px 90px 90px;background:radial-gradient(ellipse at 50% 35%,#21985a 0%,#157040 55%,#0b4626 100%);box-shadow:0 0 0 5px #4a2a10,0 0 0 8px #8a5a2a,0 0 0 10px #d9a93a,0 16px 30px rgba(0,0,0,0.65),inset 0 0 50px rgba(0,0,0,0.45);display:flex;flex-direction:column;align-items:center;gap:6px');
  const top=el('div','width:100%;display:flex;justify-content:space-between;align-items:center');
  const dVal=el('div','font:700 14px sans-serif;color:#fff;text-shadow:0 1px 3px #000');
  const shoe=el('div','position:relative;width:46px;height:58px');
  [[0,0],[3,-3],[6,-6]].forEach((p,i)=>{
    const s=el('div','position:absolute;left:'+p[0]+'px;top:'+(6+p[1])+'px;width:36px;height:50px;border-radius:5px;border:2px solid #fff;box-sizing:border-box;background:repeating-linear-gradient(45deg,#7a1a2a 0px,#7a1a2a 5px,#5a0f1c 5px,#5a0f1c 10px);box-shadow:0 2px 4px rgba(0,0,0,0.5)');
    shoe.appendChild(s);
  });
  top.appendChild(dVal);
  top.appendChild(shoe);
  const dRow=el('div','display:flex;justify-content:center;align-items:center;min-height:94px;width:100%;padding-left:30px;box-sizing:border-box');
  const arc=el('div','width:100%;height:56px;pointer-events:none');
  arc.innerHTML='<svg viewBox="0 0 400 70" width="100%" height="100%"><defs><path id="bjarc" d="M30,12 Q200,78 370,12"/></defs><text fill="#f3d27a" font-family="Georgia,serif" font-size="24" font-weight="800" letter-spacing="7" text-anchor="middle"><textPath href="#bjarc" startOffset="50%">BLACKJACK</textPath></text><text x="200" y="64" fill="rgba(255,235,170,0.75)" font-family="Georgia,serif" font-size="15" letter-spacing="8" text-anchor="middle">♠ ♥ ♦ ♣</text></svg>';
  const pRow=el('div','display:flex;justify-content:center;align-items:center;min-height:94px;width:100%;padding-left:30px;box-sizing:border-box');
  const pVal=el('div','font:700 14px sans-serif;color:#fff;text-shadow:0 1px 3px #000;min-height:18px');
  const circle=el('div','width:74px;height:74px;border-radius:50%;border:3px dashed rgba(243,210,122,0.8);display:flex;align-items:center;justify-content:center;margin-top:2px');
  const chip=el('div','width:50px;height:50px;border-radius:50%;border:4px dashed rgba(255,255,255,0.9);background:#c01818;color:#fff;font:800 12px sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 6px rgba(0,0,0,0.6),0 -3px 0 -1px #8a1010,0 -6px 0 -2px #c01818');
  circle.appendChild(chip);
  dh.row=dRow;
  ph.row=pRow;
  table.appendChild(top);
  table.appendChild(dRow);
  table.appendChild(arc);
  table.appendChild(pRow);
  table.appendChild(pVal);
  table.appendChild(circle);

  const sh=n=>n>=1000000?(+(n/1000000).toFixed(2))+'M':(n>=1000?(+(n/1000).toFixed(2))+'k':String(n));
  const setChip=n=>{
    chip.textContent=sh(n);
    chip.style.background=n>=1000000?'#111111':(n>=100000?'#e0901a':(n>=10000?'#7a2ad0':(n>=1000?'#c01818':(n>=100?'#2a8a5a':'#2a6bd0'))));
  };

  const vals=()=>{
    if(!shown.d.length&&!shown.p.length){
      dVal.textContent='';
      pVal.textContent='';
      return;
    }
    const d=calc(shown.d),p=calc(shown.p);
    dVal.textContent=shown.d.length?(tr('dealer')+': '+d.t):'';
    pVal.textContent=shown.p.length?(tr('you')+': '+((p.soft&&p.t<21&&!(st&&st.done))?(p.low+' / '+p.t):p.t)):'';
  };

  const addCard=async(h,key,n,down)=>{
    const e=el('div',CARD);
    if(h.els.length>0)e.style.marginLeft='-30px';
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

  const sync=async r=>{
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

  const out=el('div','font:700 20px sans-serif;min-height:28px;text-align:center;color:#ffd24a',WELCOME);
  const btns=el('div','display:flex;gap:8px;width:100%;max-width:420px;justify-content:center');

  const renderBtns=()=>{
    btns.innerHTML='';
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
      const b=el('button',MAIN,tr('deal'));
      b.onclick=deal;
      btns.appendChild(b);
    }
  };

  const outcome=r=>{
    const net=r.pay-r.bet;
    if(r.outcome==='bj'){
      out.style.color='#7dff8a';
      out.textContent=tr('bj')+' +$'+fmt(net);
      snd.blackjack();
      snd.say(SP.bj,SP.code);
    }else if(r.outcome==='win'){
      out.style.color='#7dff8a';
      out.textContent=tr('win')+': +$'+fmt(net);
      snd.win(net>=r.bet*3?2:1);
    }else if(r.outcome==='push'){
      out.style.color='#ffd24a';
      out.textContent=tr('push');
      snd.push();
    }else if(r.outcome==='bust'){
      out.style.color='#ff9a9a';
      out.textContent=tr('bust');
      snd.lose();
    }else{
      out.style.color='#ff9a9a';
      out.textContent=tr('lose');
      snd.lose();
    }
  };

  const handle=async r=>{
    st=r;
    setChip(r.bet);
    await sync(r);
    c.apply(r);
    if(r.done){
      phase='done';
      c.locked=false;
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
    const r=await c.call({game});
    if(!r||!r.ok){
      busy=false;
      showErr(out,r);
      if(r&&r.error==='nosession'){
        phase='bet';
        c.locked=false;
        clearTable();
      }
      renderBtns();
      return;
    }
    await handle(r);
  };
  const deal=async()=>{
    if(busy||c.locked)return;
    snd.unlock();
    out.textContent='';
    if(!c.can()){
      out.style.color='#ff9a9a';
      out.textContent=tr('nochips');
      return;
    }
    busy=true;
    c.locked=true;
    renderBtns();
    snd.chip();
    setChip(c.bet);
    clearTable();
    st=null;
    const rs=await Promise.all([c.call({game:'bj_deal',bet:c.bet}),delay(350)]);
    const r=rs[0];
    if(!r||!r.ok){
      busy=false;
      c.locked=false;
      showErr(out,r);
      renderBtns();
      return;
    }
    snd.say(SP.started,SP.code);
    st=r;
    setChip(r.bet);
    await dealInitial(r);
    await handle(r);
  };

  c.betSound=()=>{
    snd.unlock();
    snd.chip();
    setChip(c.bet);
  };
  c.onUpd.push(()=>{
    if(phase!=='play'&&!busy)setChip(c.bet);
  });
  c.closing.push(()=>{
    snd.stopSay();
    if(phase==='play')c.call({game:'bj_stand'});
  });

  c.body.appendChild(table);
  c.body.appendChild(out);
  c.body.appendChild(betBar(c));
  c.body.appendChild(btns);
  setChip(c.bet);
  renderBtns();
  setTimeout(()=>{
    snd.unlock();
    snd.say(SP.welcome,SP.code);
  },450);
}
