const V=window.__v||'0';
const {getUI}=await import('./i18n.js?v='+V);
const {getWallet,casinoApply,casinoNetToday,CASINO_CAP,CASINO_MAXBET}=await import('./economy.js?v='+V);

const L={
  ru:{chips:'Баланс',bet:'Ставка',spin:'Крутить',roll:'Бросить',deal:'Раздать',hit:'Ещё',stand:'Хватит',dbl:'Удвоить',win:'Выигрыш',lose:'Не повезло',push:'Ничья',nochips:'Не хватает $',note:'Игра на ваши игровые $. Макс. ставка $1 000. Чистый выигрыш не более +$5 000 в сутки (UTC).',limit:'Дневной лимит выигрыша достигнут',pair:'пара = ставка назад',red:'Красное',black:'Чёрное',even:'Чёт',odd:'Нечёт',pickbet:'Выберите ставку на столе',less:'Меньше 7',seven:'Ровно 7',more:'Больше 7',bj:'Блэкджек!',bust:'Перебор',dealer:'Дилер',you:'Вы',spinwheel:'Крутить колесо',g_slots:'Слоты',g_blackjack:'Блэкджек',g_roulette:'Рулетка',g_dice:'Кости',g_wheel:'Колесо фортуны',pickside:'Выберите исход'},
  en:{chips:'Balance',bet:'Bet',spin:'Spin',roll:'Roll',deal:'Deal',hit:'Hit',stand:'Stand',dbl:'Double',win:'You win',lose:'No luck',push:'Push',nochips:'Not enough $',note:'Playing with your in-game $. Max bet $1,000. Net winnings capped at +$5,000 per day (UTC).',limit:'Daily winnings limit reached',pair:'pair = bet back',red:'Red',black:'Black',even:'Even',odd:'Odd',pickbet:'Pick a bet on the table',less:'Under 7',seven:'Exactly 7',more:'Over 7',bj:'Blackjack!',bust:'Bust',dealer:'Dealer',you:'You',spinwheel:'Spin the wheel',g_slots:'Slots',g_blackjack:'Blackjack',g_roulette:'Roulette',g_dice:'Dice',g_wheel:'Wheel of Fortune',pickside:'Pick an outcome'}
};
const tr=k=>{
  const d=L[getUI()]||L.en;
  return d[k]!==undefined?d[k]:L.en[k];
};

const getChips=()=>getWallet().usd;

function el(tag,css,txt){
  const e=document.createElement(tag);
  if(css)e.style.cssText=css;
  if(txt!==undefined)e.textContent=txt;
  return e;
}

const BTN='padding:11px 15px;border-radius:12px;border:1px solid rgba(255,120,220,0.7);background:rgba(60,20,90,0.85);color:#fff;font:700 15px sans-serif';
const MAIN='padding:15px;border-radius:14px;border:0;background:linear-gradient(#ffd24a,#e0901a);color:#2a1200;font:800 18px sans-serif;width:100%;max-width:420px';
const rnd=n=>Math.floor(Math.random()*n);
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');

function betBar(c){
  const wrap=el('div','display:flex;flex-direction:column;gap:8px;align-items:center;width:100%;max-width:420px');
  const lab=el('div','font:700 18px sans-serif;color:#ffd24a');
  const row=el('div','display:flex;gap:8px;flex-wrap:wrap;justify-content:center');
  const lim=Math.max(1,Math.min(c.chips(),CASINO_MAXBET));
  const show=()=>{
    const m=Math.max(1,Math.min(c.chips(),CASINO_MAXBET));
    if(c.bet>m)c.bet=m;
    lab.textContent=tr('bet')+': $'+fmt(c.bet);
  };
  const add=(txt,fn)=>{
    const b=el('button',BTN+';padding:9px 12px',txt);
    b.onclick=()=>{
      if(c.locked)return;
      const m=Math.max(1,Math.min(c.chips(),CASINO_MAXBET));
      c.bet=Math.max(1,Math.min(m,fn(c.bet)));
      show();
    };
    row.appendChild(b);
  };
  add('10',()=>10);
  add('50',()=>50);
  add('100',()=>100);
  add('500',()=>500);
  add('½',v=>Math.floor(v/2));
  add('×2',v=>v*2);
  add('MAX',()=>CASINO_MAXBET);
  wrap.appendChild(lab);
  wrap.appendChild(row);
  c.onUpd.push(show);
  show();
  return wrap;
}

function gSlots(c){
  const SYM=[['🍒',30,5],['🍋',25,8],['🔔',20,12],['⭐',12,25],['💎',8,60],['7️⃣',5,150]];
  const pick=()=>{
    let r=Math.random()*100;
    for(let i=0;i<SYM.length;i++){
      r-=SYM[i][1];
      if(r<0)return SYM[i];
    }
    return SYM[0];
  };
  const box=el('div','display:flex;gap:10px;padding:16px;border-radius:18px;background:linear-gradient(#3a0f5a,#1a0630);border:2px solid #ffd24a;box-shadow:0 0 24px rgba(255,210,74,0.5)');
  const cells=[0,1,2].map(()=>{
    const d=el('div','width:84px;height:104px;border-radius:12px;background:#fff8e0;display:flex;align-items:center;justify-content:center;font-size:56px',pick()[0]);
    box.appendChild(d);
    return d;
  });
  const out=el('div','font:700 20px sans-serif;min-height:28px;text-align:center');
  const tbl=el('div','font:500 12px sans-serif;color:#b9a8e8;text-align:center;line-height:1.6;max-width:360px','3× 🍒 ×5 · 🍋 ×8 · 🔔 ×12 · ⭐ ×25 · 💎 ×60 · 7️⃣ ×150 · '+tr('pair'));
  const go=el('button',MAIN,tr('spin'));
  go.onclick=()=>{
    if(c.locked)return;
    if(!c.take()){
      out.style.color='#ff9a9a';
      out.textContent=tr('nochips');
      return;
    }
    const b=c.bet;
    c.locked=true;
    go.disabled=true;
    out.textContent='';
    const res=[pick(),pick(),pick()];
    const done=[false,false,false];
    const iv=setInterval(()=>{
      cells.forEach((d,i)=>{if(!done[i])d.textContent=pick()[0]});
    },70);
    const end=()=>{
      clearInterval(iv);
      let mult=0;
      if(res[0][0]===res[1][0]&&res[1][0]===res[2][0])mult=res[0][2];
      else if(res[0][0]===res[1][0]||res[0][0]===res[2][0]||res[1][0]===res[2][0])mult=1;
      const pay=b*mult;
      const got=c.give(pay);
      if(mult>1){out.style.color='#7dff8a';out.textContent=tr('win')+': +$'+fmt(got-b)+(got<pay?' ('+tr('limit')+')':'')}
      else if(mult===1){out.style.color='#ffd24a';out.textContent=tr('push')}
      else{out.style.color='#ff9a9a';out.textContent=tr('lose')}
      c.locked=false;
      go.disabled=false;
    };
    [700,1100,1500].forEach((ms,i)=>setTimeout(()=>{
      cells[i].textContent=res[i][0];
      done[i]=true;
      if(i===2)end();
    },ms));
  };
  c.body.appendChild(box);
  c.body.appendChild(out);
  c.body.appendChild(betBar(c));
  c.body.appendChild(go);
  c.body.appendChild(tbl);
}

function gRoulette(c){
  const RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
  const colorOf=n=>n===0?'#1a9a4a':(RED.indexOf(n)>=0?'#c01818':'#111');
  const OPTS=[
    ['red',tr('red'),2,n=>RED.indexOf(n)>=0],
    ['black',tr('black'),2,n=>n>0&&RED.indexOf(n)<0],
    ['even',tr('even'),2,n=>n>0&&n%2===0],
    ['odd',tr('odd'),2,n=>n%2===1],
    ['low','1–18',2,n=>n>=1&&n<=18],
    ['high','19–36',2,n=>n>=19],
    ['d1','1–12',3,n=>n>=1&&n<=12],
    ['d2','13–24',3,n=>n>=13&&n<=24],
    ['d3','25–36',3,n=>n>=25]
  ];
  let sel=null;
  const btns=[];
  const ball=el('div','width:120px;height:120px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 48px sans-serif;color:#fff;background:#1a9a4a;border:4px solid #ffd24a;box-shadow:0 0 24px rgba(255,210,74,0.5)','0');
  const out=el('div','font:700 20px sans-serif;min-height:28px;text-align:center');
  const info=el('div','font:600 14px sans-serif;color:#b9a8e8;text-align:center',tr('pickbet'));
  const mark=()=>btns.forEach(b=>{
    b.el.style.outline=b.sel===sel?'3px solid #ffd24a':'none';
  });
  const pickSel=(s,label)=>{
    if(c.locked)return;
    sel=s;
    info.textContent=label+' · ×'+s.mult;
    mark();
  };
  const grid=el('div','display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%;max-width:420px');
  OPTS.forEach(o=>{
    const s={mult:o[2],test:o[3]};
    const b=el('button',BTN+(o[0]==='red'?';background:#a01414':(o[0]==='black'?';background:#151515':'')),o[1]);
    b.onclick=()=>pickSel(s,o[1]);
    btns.push({el:b,sel:s});
    grid.appendChild(b);
  });
  const nums=el('div','display:grid;grid-template-columns:repeat(9,1fr);gap:4px;width:100%;max-width:420px');
  for(let n=0;n<=36;n++){
    const s={mult:36,test:m=>m===n};
    const b=el('button','padding:8px 0;border-radius:8px;border:1px solid rgba(255,255,255,0.3);background:'+colorOf(n)+';color:#fff;font:700 13px sans-serif',String(n));
    b.onclick=()=>pickSel(s,String(n));
    btns.push({el:b,sel:s});
    nums.appendChild(b);
  }
  const go=el('button',MAIN,tr('spin'));
  go.onclick=()=>{
    if(c.locked)return;
    if(!sel){out.style.color='#ffd24a';out.textContent=tr('pickbet');return}
    if(!c.take()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    const b=c.bet;
    const s=sel;
    c.locked=true;
    go.disabled=true;
    out.textContent='';
    const n=rnd(37);
    const iv=setInterval(()=>{
      const k=rnd(37);
      ball.textContent=String(k);
      ball.style.background=colorOf(k);
    },70);
    setTimeout(()=>{
      clearInterval(iv);
      ball.textContent=String(n);
      ball.style.background=colorOf(n);
      if(s.test(n)){
        const pay=b*s.mult;
        const got=c.give(pay);
        out.style.color='#7dff8a';
        out.textContent=tr('win')+': +$'+fmt(got-b)+(got<pay?' ('+tr('limit')+')':'');
      }else{
        out.style.color='#ff9a9a';
        out.textContent=tr('lose');
      }
      c.locked=false;
      go.disabled=false;
    },2200);
  };
  c.body.appendChild(ball);
  c.body.appendChild(out);
  c.body.appendChild(info);
  c.body.appendChild(grid);
  c.body.appendChild(nums);
  c.body.appendChild(betBar(c));
  c.body.appendChild(go);
}

function gBlackjack(c){
  const RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const SUITS=['♠','♥','♦','♣'];
  let deck=[],P=[],D=[],phase='bet',bet=0;
  const mk=()=>{
    const d=[];
    SUITS.forEach(s=>RANKS.forEach(r=>d.push({r,s})));
    for(let i=d.length-1;i>0;i--){
      const j=rnd(i+1);
      const t=d[i];d[i]=d[j];d[j]=t;
    }
    return d;
  };
  const draw=()=>{
    if(!deck.length)deck=mk();
    return deck.pop();
  };
  const val=h=>{
    let t=0,a=0;
    h.forEach(x=>{
      if(x.r==='A'){a++;t+=11}
      else if(x.r==='K'||x.r==='Q'||x.r==='J'||x.r==='10')t+=10;
      else t+=parseInt(x.r,10);
    });
    while(t>21&&a>0){t-=10;a--}
    return t;
  };
  const card=(x,hide)=>{
    const css='width:54px;height:78px;border-radius:8px;display:flex;align-items:center;justify-content:center;font:700 22px sans-serif;border:1px solid #333;'+(hide?'background:repeating-linear-gradient(45deg,#7a1a2a,#7a1a2a 6px,#5a0f1c 6px,#5a0f1c 12px);color:transparent':'background:#fff;color:'+((x.s==='♥'||x.s==='♦')?'#c01818':'#111'));
    return el('div',css,hide?'?':x.r+x.s);
  };
  const felt=el('div','width:100%;max-width:420px;box-sizing:border-box;padding:14px;border-radius:18px;background:radial-gradient(#1f9a52,#0f5a2c);border:3px solid #d9a93a;display:flex;flex-direction:column;gap:10px;align-items:center');
  const dVal=el('div','font:700 14px sans-serif;color:#fff');
  const dRow=el('div','display:flex;gap:6px;flex-wrap:wrap;justify-content:center;min-height:78px');
  const pRow=el('div','display:flex;gap:6px;flex-wrap:wrap;justify-content:center;min-height:78px');
  const pVal=el('div','font:700 14px sans-serif;color:#fff');
  felt.appendChild(dVal);
  felt.appendChild(dRow);
  felt.appendChild(pRow);
  felt.appendChild(pVal);
  const out=el('div','font:700 20px sans-serif;min-height:28px;text-align:center');
  const btns=el('div','display:flex;gap:8px;width:100%;max-width:420px;justify-content:center');
  let hit,stand,dbl,deal;
  const render=()=>{
    dRow.innerHTML='';
    pRow.innerHTML='';
    D.forEach((x,i)=>dRow.appendChild(card(x,phase==='play'&&i===1)));
    P.forEach(x=>pRow.appendChild(card(x,false)));
    dVal.textContent=D.length?(tr('dealer')+': '+(phase==='play'?val([D[0]]):val(D))):'';
    pVal.textContent=P.length?(tr('you')+': '+val(P)):'';
    btns.innerHTML='';
    if(phase==='play'){
      const h=el('button',BTN+';flex:1',tr('hit'));
      h.onclick=hit;
      const s=el('button',BTN+';flex:1',tr('stand'));
      s.onclick=stand;
      btns.appendChild(h);
      btns.appendChild(s);
      if(P.length===2&&c.chips()>=bet){
        const d=el('button',BTN+';flex:1',tr('dbl'));
        d.onclick=dbl;
        btns.appendChild(d);
      }
    }else{
      const b=el('button',MAIN,tr('deal'));
      b.onclick=deal;
      btns.appendChild(b);
    }
  };
  const finish=kind=>{
    phase='done';
    c.locked=false;
    if(kind==='bj'){const g=c.give(Math.floor(bet*2.5));out.style.color='#7dff8a';out.textContent=tr('bj')+' +$'+fmt(g-bet)}
    else if(kind==='win'){const g=c.give(bet*2);out.style.color='#7dff8a';out.textContent=tr('win')+': +$'+fmt(g-bet)+(g<bet*2?' ('+tr('limit')+')':'')}
    else if(kind==='push'){c.give(bet);out.style.color='#ffd24a';out.textContent=tr('push')}
    else if(kind==='bust'){out.style.color='#ff9a9a';out.textContent=tr('bust')}
    else{out.style.color='#ff9a9a';out.textContent=tr('lose')}
    render();
  };
  stand=()=>{
    phase='dealer';
    while(val(D)<17)D.push(draw());
    const pv=val(P),dv=val(D);
    if(dv>21||pv>dv)finish('win');
    else if(pv===dv)finish('push');
    else finish('lose');
  };
  hit=()=>{
    P.push(draw());
    const v=val(P);
    if(v>21)finish('bust');
    else if(v===21)stand();
    else render();
  };
  dbl=()=>{
    if(!c.take(bet))return;
    bet*=2;
    P.push(draw());
    if(val(P)>21)finish('bust');
    else stand();
  };
  deal=()=>{
    out.textContent='';
    if(!c.take()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    bet=c.bet;
    c.locked=true;
    deck=mk();
    P=[draw(),draw()];
    D=[draw(),draw()];
    phase='play';
    if(val(P)===21){
      phase='dealer';
      if(val(D)===21)finish('push');
      else finish('bj');
    }else render();
  };
  c.body.appendChild(felt);
  c.body.appendChild(out);
  c.body.appendChild(betBar(c));
  c.body.appendChild(btns);
  render();
}

function gDice(c){
  const F=['⚀','⚁','⚂','⚃','⚄','⚅'];
  let side=null;
  const row=el('div','display:flex;gap:16px');
  const dd=[0,1].map(()=>{
    const d=el('div','width:96px;height:96px;border-radius:16px;background:#fff;color:#111;display:flex;align-items:center;justify-content:center;font-size:76px;box-shadow:0 0 20px rgba(255,255,255,0.3)',F[rnd(6)]);
    row.appendChild(d);
    return d;
  });
  const sum=el('div','font:800 30px sans-serif;color:#ffd24a','');
  const out=el('div','font:700 20px sans-serif;min-height:28px;text-align:center');
  const OPT=[['less',tr('less'),2.2,s=>s<7],['seven',tr('seven'),5,s=>s===7],['more',tr('more'),2.2,s=>s>7]];
  const sides=el('div','display:flex;gap:8px;width:100%;max-width:420px');
  const sb=[];
  OPT.forEach(o=>{
    const b=el('button',BTN+';flex:1',o[1]+' ×'+o[2]);
    b.onclick=()=>{
      if(c.locked)return;
      side=o;
      sb.forEach(x=>{x.style.outline='none'});
      b.style.outline='3px solid #ffd24a';
    };
    sb.push(b);
    sides.appendChild(b);
  });
  const go=el('button',MAIN,tr('roll'));
  go.onclick=()=>{
    if(c.locked)return;
    if(!side){out.style.color='#ffd24a';out.textContent=tr('pickside');return}
    if(!c.take()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    const b=c.bet,o=side;
    c.locked=true;
    go.disabled=true;
    out.textContent='';
    const r=[rnd(6),rnd(6)];
    const iv=setInterval(()=>{dd.forEach(d=>{d.textContent=F[rnd(6)]})},80);
    setTimeout(()=>{
      clearInterval(iv);
      dd[0].textContent=F[r[0]];
      dd[1].textContent=F[r[1]];
      const s=r[0]+r[1]+2;
      sum.textContent=String(s);
      if(o[3](s)){
        const pay=Math.floor(b*o[2]);
        const got=c.give(pay);
        out.style.color='#7dff8a';
        out.textContent=tr('win')+': +$'+fmt(got-b)+(got<pay?' ('+tr('limit')+')':'');
      }else{
        out.style.color='#ff9a9a';
        out.textContent=tr('lose');
      }
      c.locked=false;
      go.disabled=false;
    },1500);
  };
  c.body.appendChild(row);
  c.body.appendChild(sum);
  c.body.appendChild(out);
  c.body.appendChild(sides);
  c.body.appendChild(betBar(c));
  c.body.appendChild(go);
}

function gWheel(c){
  const M=[0,1,0,2,0,3,0,1,0,2,0,5,0,1,0,0];
  const N=M.length,SEG=360/N;
  const COL={0:'#2a2540',1:'#2a8a5a',2:'#2a6bd0',3:'#a040d0',5:'#e0a020'};
  const S=300;
  const cv=document.createElement('canvas');
  cv.width=cv.height=S;
  const g=cv.getContext('2d');
  for(let i=0;i<N;i++){
    const a0=(i*SEG-90)*Math.PI/180,a1=((i+1)*SEG-90)*Math.PI/180;
    g.beginPath();
    g.moveTo(S/2,S/2);
    g.arc(S/2,S/2,S/2-4,a0,a1);
    g.closePath();
    g.fillStyle=COL[M[i]];
    g.fill();
    g.strokeStyle='#ffd24a';
    g.lineWidth=2;
    g.stroke();
    const am=(a0+a1)/2;
    g.save();
    g.translate(S/2+Math.cos(am)*S*0.37,S/2+Math.sin(am)*S*0.37);
    g.rotate(am+Math.PI/2);
    g.fillStyle='#fff';
    g.font='700 20px sans-serif';
    g.textAlign='center';
    g.textBaseline='middle';
    g.fillText(M[i]?'×'+M[i]:'✕',0,0);
    g.restore();
  }
  cv.style.cssText='width:280px;height:280px;border-radius:50%;border:4px solid #ffd24a;box-shadow:0 0 24px rgba(255,210,74,0.5);transition:transform 4s cubic-bezier(0.15,0.7,0.1,1)';
  const holder=el('div','position:relative;display:flex;justify-content:center');
  const ptr=el('div','position:absolute;top:-14px;left:50%;margin-left:-14px;font-size:28px;color:#ff3fd0;z-index:2;text-shadow:0 0 8px #ff3fd0','▼');
  holder.appendChild(cv);
  holder.appendChild(ptr);
  const out=el('div','font:700 20px sans-serif;min-height:28px;text-align:center');
  const go=el('button',MAIN,tr('spinwheel'));
  let R=0;
  go.onclick=()=>{
    if(c.locked)return;
    if(!c.take()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    const b=c.bet;
    c.locked=true;
    go.disabled=true;
    out.textContent='';
    const idx=rnd(N);
    const A=(360-(idx+0.5)*SEG)%360;
    R=R+360*4+(((A-(R%360))%360)+360)%360;
    cv.style.transform='rotate('+R+'deg)';
    setTimeout(()=>{
      const m=M[idx];
      if(m>0){
        const pay=b*m;
        const got=c.give(pay);
        if(m>1){out.style.color='#7dff8a';out.textContent=tr('win')+': +$'+fmt(got-b)+(got<pay?' ('+tr('limit')+')':'')}
        else{out.style.color='#ffd24a';out.textContent=tr('push')}
      }else{
        out.style.color='#ff9a9a';
        out.textContent=tr('lose');
      }
      c.locked=false;
      go.disabled=false;
    },4200);
  };
  c.body.appendChild(holder);
  c.body.appendChild(out);
  c.body.appendChild(betBar(c));
  c.body.appendChild(go);
}

const GAMES={slots:gSlots,blackjack:gBlackjack,roulette:gRoulette,dice:gDice,wheel:gWheel};
let opened=false;

export function openCasino(id,onClose){
  if(!GAMES[id]){
    if(onClose)onClose();
    return;
  }
  if(opened)return;
  opened=true;
  const o=el('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:66;background:radial-gradient(ellipse at 50% 20%,#4a1470 0%,#1a0630 60%,#08020f 100%);padding:calc(env(safe-area-inset-top,0px) + 12px) 14px calc(env(safe-area-inset-bottom,0px) + 12px);box-sizing:border-box;display:flex;flex-direction:column;gap:12px;font-family:sans-serif;color:#fff');
  const head=el('div','display:flex;align-items:center;justify-content:space-between;gap:10px');
  head.appendChild(el('div','font:800 22px sans-serif;color:#ffd24a',tr('g_'+id)));
  const chipsEl=el('div','font:700 17px sans-serif;padding:7px 12px;border-radius:14px;background:rgba(0,0,0,0.45);border:1px solid rgba(255,210,74,0.7)');
  const x=el('button','width:44px;height:44px;border-radius:14px;border:1px solid rgba(255,120,220,0.7);background:rgba(60,20,90,0.85);color:#fff;font-size:20px;padding:0','✕');
  head.appendChild(chipsEl);
  head.appendChild(x);
  o.appendChild(head);
  const body=el('div','flex:1;min-height:0;overflow-y:auto;touch-action:pan-y;display:flex;flex-direction:column;gap:14px;align-items:center;padding-bottom:10px');
  o.appendChild(body);
  const note=el('div','font:500 11px sans-serif;color:#9a86c8;text-align:center');
  o.appendChild(note);
  const c={
    body,
    bet:10,
    locked:false,
    onUpd:[],
    chips:getChips,
    upd(){
      chipsEl.textContent='💵 '+fmt(getChips());
      note.textContent=tr('note')+' ('+fmt(casinoNetToday())+' / '+fmt(CASINO_CAP)+')';
      c.onUpd.forEach(f=>f());
    },
    take(n){
      const a=n||c.bet;
      if(a<1||a>getChips()||a>CASINO_MAXBET*2)return false;
      const r=casinoApply(-a);
      c.upd();
      return r!==0;
    },
    give(n){
      const r=n>0?casinoApply(n):0;
      c.upd();
      return r;
    }
  };
  const close=()=>{
    if(o.parentNode)o.parentNode.removeChild(o);
    opened=false;
    if(onClose)onClose();
  };
  x.onclick=close;
  GAMES[id](c);
  c.upd();
  document.body.appendChild(o);
}
