const V=window.__v||'0';
const {getUI}=await import('./i18n.js?v='+V);
const {getWallet,ensureWallet}=await import('./economy.js?v='+V);
const {casinoCall,MINBET,MAXBET}=await import('./casino-server.js?v='+V);

const L={
  ru:{bet:'Ставка',spin:'Крутить',roll:'Бросить',deal:'Раздать',hit:'Ещё',stand:'Хватит',dbl:'Удвоить',win:'Выигрыш',lose:'Не повезло',push:'Ничья',nochips:'Не хватает $',note:'Игра на ваши игровые $. Ставка от $50 до $1 000 000. Результат определяет сервер.',err:'Нет связи с сервером, ставка не принята. Попробуйте ещё раз',betrange:'Ставка от $50 до $1 000 000',pair:'пара = ставка назад',red:'Красное',black:'Чёрное',even:'Чёт',odd:'Нечёт',pickbet:'Выберите ставку на столе',less:'Меньше 7',seven:'Ровно 7',more:'Больше 7',bj:'Блэкджек!',bust:'Перебор',dealer:'Дилер',you:'Вы',spinwheel:'Крутить колесо',g_slots:'Слоты',g_blackjack:'Блэкджек',g_roulette:'Рулетка',g_dice:'Кости',g_wheel:'Колесо фортуны',pickside:'Выберите исход',undo:'Отмена',clr:'Очистить',rep:'Повторить',tot:'Всего',place:'Ставьте фишки на стол',noter:'Игра на ваши игровые $. На каждую позицию от $50 до $1 000 000, позиций сколько угодно. Результат определяет сервер.',fsLeft:'Осталось',fsTotal:'Бонус',fsEnd:'Бонус завершён',bonus:'БОНУС!',fs10:'10 бесплатных вращений',x2:'все выигрыши ×2',retrig:'+5 вращений!',sinfo:'Поле 4×3, 5 линий. 3 или 4 одинаковых символа подряд слева направо. Множитель ставки: 3 / 4 в ряд. 👑 три и больше в любом месте = бонус.'},
  en:{bet:'Bet',spin:'Spin',roll:'Roll',deal:'Deal',hit:'Hit',stand:'Stand',dbl:'Double',win:'You win',lose:'No luck',push:'Push',nochips:'Not enough $',note:'Playing with your in-game $. Bet from $50 to $1,000,000. The server decides the result.',err:'No connection to the server, bet not accepted. Try again',betrange:'Bet from $50 to $1,000,000',pair:'pair = bet back',red:'Red',black:'Black',even:'Even',odd:'Odd',pickbet:'Pick a bet on the table',less:'Under 7',seven:'Exactly 7',more:'Over 7',bj:'Blackjack!',bust:'Bust',dealer:'Dealer',you:'You',spinwheel:'Spin the wheel',g_slots:'Slots',g_blackjack:'Blackjack',g_roulette:'Roulette',g_dice:'Dice',g_wheel:'Wheel of Fortune',pickside:'Pick an outcome',undo:'Undo',clr:'Clear',rep:'Repeat',tot:'Total',place:'Place chips on the table',noter:'Playing with your in-game $. $50 to $1,000,000 on each spot, any number of spots. The server decides the result.',fsLeft:'Left',fsTotal:'Bonus',fsEnd:'Bonus complete',bonus:'BONUS!',fs10:'10 free spins',x2:'all wins x2',retrig:'+5 spins!',sinfo:'4x3 grid, 5 lines. 3 or 4 matching symbols in a row from the left. Bet multiplier: 3 / 4 in a row. 3 or more 👑 anywhere = bonus.'}
};
const tr=k=>{
  const d=L[getUI()]||L.en;
  return d[k]!==undefined?d[k]:L.en[k];
};

const getChips=()=>getWallet().usd;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=n=>Math.floor(Math.random()*n);
const fmt=n=>{
  const s=String(Math.trunc(n));
  let o='';
  for(let i=0;i<s.length;i++){
    if(i&&(s.length-i)%3===0)o+=' ';
    o+=s[i];
  }
  return o;
};

function el(tag,css,txt){
  const e=document.createElement(tag);
  if(css)e.style.cssText=css;
  if(txt!==undefined)e.textContent=txt;
  return e;
}

const BTN='padding:11px 15px;border-radius:12px;border:1px solid rgba(255,120,220,0.7);background:rgba(60,20,90,0.85);color:#fff;font:700 15px sans-serif';
const MAIN='padding:15px;border-radius:14px;border:0;background:linear-gradient(#ffd24a,#e0901a);color:#2a1200;font:800 18px sans-serif;width:100%;max-width:420px';

function errTxt(r){
  const e=r&&r.error;
  if(e==='poor')return tr('nochips');
  if(e==='bet')return tr('betrange');
  return tr('err');
}
function showErr(out,r){
  out.style.color='#ff9a9a';
  out.textContent=errTxt(r);
}
function showRes(out,pay,b){
  if(pay>b){out.style.color='#7dff8a';out.textContent=tr('win')+': +$'+fmt(pay-b)}
  else if(pay===b){out.style.color='#ffd24a';out.textContent=tr('push')}
  else{out.style.color='#ff9a9a';out.textContent=tr('lose')}
}

function betBar(c){
  const wrap=el('div','display:flex;flex-direction:column;gap:8px;align-items:center;width:100%;max-width:420px');
  const lab=el('div','font:700 18px sans-serif;color:#ffd24a');
  const inp=document.createElement('input');
  inp.type='number';
  inp.inputMode='numeric';
  inp.style.cssText='width:100%;max-width:240px;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid rgba(255,210,74,0.7);background:rgba(0,0,0,0.4);color:#fff;font:700 16px sans-serif;text-align:center';
  const row=el('div','display:flex;gap:8px;flex-wrap:wrap;justify-content:center');
  const lim=()=>Math.max(MINBET,Math.min(getChips(),MAXBET));
  const clamp=v=>Math.max(MINBET,Math.min(lim(),Math.floor(Number(v)||MINBET)));
  const show=()=>{
    c.bet=clamp(c.bet);
    lab.textContent=tr('bet')+': $'+fmt(c.bet);
    if(document.activeElement!==inp)inp.value=String(c.bet);
  };
  inp.onchange=()=>{
    if(c.locked){show();return}
    c.bet=clamp(inp.value);
    show();
  };
  const add=(txt,fn)=>{
    const b=el('button',BTN+';padding:9px 12px',txt);
    b.onclick=()=>{
      if(c.locked)return;
      c.bet=clamp(fn(c.bet));
      show();
    };
    row.appendChild(b);
  };
  add('50',()=>50);
  add('100',()=>100);
  add('1k',()=>1000);
  add('10k',()=>10000);
  add('100k',()=>100000);
  add('½',v=>Math.floor(v/2));
  add('×2',v=>v*2);
  add('MAX',()=>MAXBET);
  wrap.appendChild(lab);
  wrap.appendChild(inp);
  wrap.appendChild(row);
  c.onUpd.push(show);
  show();
  return wrap;
}

const SYM=['🍒','🍋','🔔','⭐','💎','7️⃣','👑'];
const SLINES=[[0,0,0,0],[1,1,1,1],[2,2,2,2],[0,1,1,0],[2,1,1,2]];
let slSty=false;
function slStyle(){
  if(slSty)return;
  slSty=true;
  const s=document.createElement('style');
  s.textContent='@keyframes slBulb{0%,100%{opacity:1}50%{opacity:0.25}}@keyframes slGlow{0%,100%{box-shadow:0 0 10px 2px #ffd24a}50%{box-shadow:0 0 22px 7px #ff9a2a}}@keyframes slPop{0%{transform:scale(0.6);opacity:0}100%{transform:scale(1);opacity:1}}';
  document.head.appendChild(s);
}

function gSlots(c){
  slStyle();
  c.body.style.gap='10px';
  const head=el('div','display:flex;align-items:center;justify-content:center;gap:10px');
  head.appendChild(el('span','font-size:26px','👑'));
  head.appendChild(el('span','font:900 25px Georgia,serif;letter-spacing:2px;background:linear-gradient(#fffbe0,#ffd24a 55%,#d08a18);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 8px rgba(255,180,60,0.85))','ROYAL SLOTS'));
  head.appendChild(el('span','font-size:26px','👑'));
  const bar=el('div','font:800 15px sans-serif;color:#ffd24a;text-align:center;min-height:20px');
  const wrap=el('div','position:relative;width:100%;max-width:380px');
  const frame=el('div','position:relative;padding:16px 12px;border-radius:20px;background:linear-gradient(#4a1470,#1a0630);border:3px solid #ffd24a;box-shadow:0 0 28px rgba(255,210,74,0.55),inset 0 0 22px rgba(0,0,0,0.6)');
  const bulbRow=top=>{
    const r=el('div','position:absolute;left:16px;right:16px;'+(top?'top:-7px':'bottom:-7px')+';display:flex;justify-content:space-between');
    for(let i=0;i<13;i++){
      r.appendChild(el('span','width:9px;height:9px;border-radius:50%;background:#fff3b8;box-shadow:0 0 8px #ffd24a;animation:slBulb 1.2s infinite;animation-delay:'+(i%2?0.6:0)+'s'));
    }
    return r;
  };
  frame.appendChild(bulbRow(true));
  frame.appendChild(bulbRow(false));
  const grid=el('div','display:grid;grid-template-columns:repeat(4,1fr);gap:7px');
  const cells=[[],[],[],[]];
  for(let r=0;r<3;r++){
    for(let col=0;col<4;col++){
      const d=el('div','height:72px;border-radius:12px;background:#fff8e0;display:flex;align-items:center;justify-content:center;font-size:42px',SYM[rnd(6)]);
      cells[col][r]=d;
      grid.appendChild(d);
    }
  }
  frame.appendChild(grid);
  wrap.appendChild(frame);
  const ov=el('div','position:absolute;left:0;top:0;right:0;bottom:0;border-radius:20px;display:none;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:rgba(10,2,24,0.86);z-index:3;text-align:center;padding:10px;box-sizing:border-box');
  wrap.appendChild(ov);
  const showOv=(icon,t1,t2,t3)=>{
    ov.innerHTML='';
    ov.appendChild(el('div','font-size:54px;animation:slPop 0.5s',icon));
    ov.appendChild(el('div','font:900 26px Georgia,serif;color:#ffd24a;text-shadow:0 0 14px #ff9a2a',t1));
    if(t2)ov.appendChild(el('div','font:700 18px sans-serif;color:#fff',t2));
    if(t3)ov.appendChild(el('div','font:600 14px sans-serif;color:#7dff8a',t3));
    ov.style.display='flex';
  };
  const hideOv=()=>{ov.style.display='none'};
  const out=el('div','font:700 20px sans-serif;min-height:28px;text-align:center');
  const info=el('div','font:500 11px sans-serif;color:#b9a8e8;text-align:center;line-height:1.5;max-width:380px',tr('sinfo')+' 🍒 ×1.25 / ×3.75 · 🍋 ×2.1 / ×6.25 · 🔔 ×3.1 / ×10.4 · ⭐ ×5.2 / ×17.6 · 💎 ×10.4 / ×36 · 7️⃣ ×21 / ×104');
  const go=el('button',MAIN,tr('spin'));

  const setCell=(col,r,s)=>{cells[col][r].textContent=SYM[s]};
  const clearWin=()=>{
    cells.forEach(cl=>cl.forEach(d=>{
      d.style.animation='none';
      d.style.background='#fff8e0';
    }));
  };
  const showWins=wins=>{
    wins.forEach(w=>{
      const L=SLINES[w.line];
      for(let k=0;k<w.k;k++){
        const d=cells[k][L[k]];
        d.style.background='#fff3b0';
        d.style.animation='slGlow 0.7s infinite';
      }
    });
  };
  const markCrowns=g=>{
    for(let col=0;col<4;col++){
      for(let r=0;r<3;r++){
        if(g[col][r]===6){
          cells[col][r].style.background='#ffe58a';
          cells[col][r].style.animation='slGlow 0.5s infinite';
        }
      }
    }
  };
  const reels=()=>{
    const done=[false,false,false,false];
    const iv=setInterval(()=>{
      for(let col=0;col<4;col++){
        if(done[col])continue;
        for(let r=0;r<3;r++)setCell(col,r,rnd(7));
      }
    },65);
    return {
      stop:async(g,fast)=>{
        for(let col=0;col<4;col++){
          await delay(fast?150:320);
          for(let r=0;r<3;r++)setCell(col,r,g[col][r]);
          done[col]=true;
        }
        clearInterval(iv);
      },
      kill:()=>clearInterval(iv)
    };
  };

  const bonus=async(d,b)=>{
    clearWin();
    showOv('👑',tr('bonus'),tr('fs10'),tr('x2'));
    await delay(2400);
    hideOv();
    let left=10,total=0;
    for(let i=0;i<d.free.length;i++){
      const f=d.free[i];
      left--;
      bar.textContent='🎁 '+tr('fsLeft')+': '+left+' · '+tr('fsTotal')+': $'+fmt(total);
      clearWin();
      out.textContent='';
      const rl=reels();
      await delay(500);
      await rl.stop(f.grid,true);
      showWins(f.wins);
      const amt=Math.floor(b*f.w);
      total+=amt;
      if(amt>0){out.style.color='#7dff8a';out.textContent='+$'+fmt(amt)}
      if(f.n>=3){
        left+=5;
        markCrowns(f.grid);
        out.style.color='#ffd24a';
        out.textContent=tr('retrig');
      }
      bar.textContent='🎁 '+tr('fsLeft')+': '+left+' · '+tr('fsTotal')+': $'+fmt(total);
      await delay(f.wins.length||f.n>=3?1200:550);
    }
    const sum=Math.floor(b*(d.scat+d.free.reduce((s,f)=>s+f.w,0)));
    showOv('🏆',tr('fsEnd'),'+$'+fmt(sum));
    await delay(2600);
    hideOv();
    bar.textContent='';
    clearWin();
  };

  go.onclick=async()=>{
    if(c.locked)return;
    if(!c.can()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    const b=c.bet;
    c.locked=true;
    go.disabled=true;
    out.textContent='';
    bar.textContent='';
    clearWin();
    const rl=reels();
    const rs=await Promise.all([c.call({game:'slots',bet:b}),delay(800)]);
    const r=rs[0];
    if(!r||!r.ok){
      rl.kill();
      showErr(out,r);
      c.locked=false;
      go.disabled=false;
      return;
    }
    const d=r.result;
    await rl.stop(d.grid,false);
    showWins(d.wins);
    if(d.w>0){out.style.color='#7dff8a';out.textContent='+$'+fmt(Math.floor(b*d.w))}
    if(d.crowns>=3){
      await delay(600);
      clearWin();
      markCrowns(d.grid);
      await delay(1100);
      await bonus(d,b);
    }else if(d.wins.length)await delay(500);
    c.apply(r);
    showRes(out,r.pay,b);
    c.locked=false;
    go.disabled=false;
  };
  c.body.appendChild(head);
  c.body.appendChild(bar);
  c.body.appendChild(wrap);
  c.body.appendChild(out);
  c.body.appendChild(betBar(c));
  c.body.appendChild(go);
  c.body.appendChild(info);
}

function gRoulette(c){
  const ORD=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
  const NP=ORD.length,SEG=360/NP;
  const RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
  const colorOf=n=>n===0?'#1a9a4a':(RED.indexOf(n)>=0?'#c01818':'#161616');
  const wins=(k,n)=>{
    if(k.charAt(0)==='n')return Number(k.slice(1))===n;
    if(k==='red')return RED.indexOf(n)>=0;
    if(k==='black')return n>0&&RED.indexOf(n)<0;
    if(k==='even')return n>0&&n%2===0;
    if(k==='odd')return n%2===1;
    if(k==='low')return n>=1&&n<=18;
    if(k==='high')return n>=19;
    if(k==='d1')return n>=1&&n<=12;
    if(k==='d2')return n>=13&&n<=24;
    return n>=25;
  };
  const sh=n=>n>=1000000?(+(n/1000000).toFixed(2))+'M':(n>=1000?(+(n/1000).toFixed(2))+'k':String(n));
  const norm=d=>((d%360)+360)%360;
  const frame=()=>new Promise(r=>requestAnimationFrame(r));
  c.note.textContent=tr('noter');
  c.body.style.gap='8px';

  const dpr=Math.min(2,window.devicePixelRatio||1);
  const S=Math.max(150,Math.min(230,window.innerHeight-570,window.innerWidth-60));
  const PX=Math.round(S*dpr),R=PX/2;
  const rad=d=>(d-90)*Math.PI/180;
  const wc=document.createElement('canvas');
  wc.width=wc.height=PX;
  const wg=wc.getContext('2d');
  wg.beginPath();
  wg.arc(R,R,R-1,0,Math.PI*2);
  wg.fillStyle='#6b3a16';
  wg.fill();
  wg.lineWidth=Math.max(1,dpr*1.5);
  wg.strokeStyle='#ffd24a';
  wg.stroke();
  wg.beginPath();
  wg.arc(R,R,R*0.92,0,Math.PI*2);
  wg.fillStyle='#2a1608';
  wg.fill();
  for(let i=0;i<NP;i++){
    const a0=rad((i-0.5)*SEG),a1=rad((i+0.5)*SEG);
    wg.beginPath();
    wg.arc(R,R,R*0.86,a0,a1);
    wg.arc(R,R,R*0.52,a1,a0,true);
    wg.closePath();
    wg.fillStyle=colorOf(ORD[i]);
    wg.fill();
    wg.lineWidth=Math.max(1,dpr);
    wg.strokeStyle='#d9a93a';
    wg.stroke();
    const am=rad(i*SEG);
    wg.save();
    wg.translate(R+Math.cos(am)*R*0.77,R+Math.sin(am)*R*0.77);
    wg.rotate(am+Math.PI/2);
    wg.fillStyle='#fff';
    wg.font='700 '+Math.round(R*0.1)+'px sans-serif';
    wg.textAlign='center';
    wg.textBaseline='middle';
    wg.fillText(String(ORD[i]),0,0);
    wg.restore();
  }
  const hg=wg.createRadialGradient(R,R,R*0.05,R,R,R*0.5);
  hg.addColorStop(0,'#ffe9a0');
  hg.addColorStop(1,'#a0701a');
  wg.beginPath();
  wg.arc(R,R,R*0.5,0,Math.PI*2);
  wg.fillStyle=hg;
  wg.fill();
  wg.lineWidth=Math.max(1,dpr*1.5);
  wg.strokeStyle='#ffd24a';
  wg.stroke();

  const cv=document.createElement('canvas');
  cv.width=cv.height=PX;
  cv.style.cssText='width:'+S+'px;height:'+S+'px;flex:none';
  const g=cv.getContext('2d');
  let W=0,B=0,BR=R*0.96,shown=null,idle=false;
  const draw=()=>{
    g.clearRect(0,0,PX,PX);
    g.save();
    g.translate(R,R);
    g.rotate(W*Math.PI/180);
    g.drawImage(wc,-R,-R);
    g.restore();
    if(shown!==null){
      g.beginPath();
      g.arc(R,R,R*0.3,0,Math.PI*2);
      g.fillStyle=colorOf(shown);
      g.fill();
      g.lineWidth=Math.max(2,dpr*2);
      g.strokeStyle='#ffd24a';
      g.stroke();
      g.fillStyle='#fff';
      g.font='800 '+Math.round(R*0.3)+'px sans-serif';
      g.textAlign='center';
      g.textBaseline='middle';
      g.fillText(String(shown),R,R+R*0.01);
    }
    const a=B*Math.PI/180;
    const x=R+Math.sin(a)*BR,y=R-Math.cos(a)*BR,rb=R*0.05;
    const bg=g.createRadialGradient(x-rb*0.3,y-rb*0.3,rb*0.1,x,y,rb);
    bg.addColorStop(0,'#ffffff');
    bg.addColorStop(1,'#b5b5b5');
    g.beginPath();
    g.arc(x,y,rb,0,Math.PI*2);
    g.fillStyle=bg;
    g.fill();
  };
  const idleLoop=async()=>{
    let t0=performance.now();
    while(idle){
      await frame();
      const t=performance.now(),dt=(t-t0)/1000;
      t0=t;
      W=norm(W+300*dt);
      B=norm(B-520*dt);
      BR=R*0.96;
      draw();
    }
  };
  const settle=async n=>{
    const P=ORD.indexOf(n)*SEG;
    const d=norm(norm(B-W)-P);
    const K=5,T=6000,W0=W,t0=performance.now();
    for(;;){
      await frame();
      const u=Math.min(1,(performance.now()-t0)/T);
      const e=1-Math.pow(1-u,3);
      W=norm(W0+1080*e);
      B=W+P+(d+360*K)*(1-e);
      const k=Math.max(0,Math.min(1,(u-0.62)/0.38));
      BR=R*(0.96-0.28*k*k*(3-2*k));
      draw();
      if(u>=1)break;
    }
    B=norm(W+P);
  };

  const bets={};
  let hist=[],last=null,chip=100;
  const total=()=>Object.keys(bets).reduce((s,k)=>s+bets[k],0);
  const out=el('div','font:700 18px sans-serif;min-height:24px;text-align:center');
  const totLab=el('div','font:700 14px sans-serif;color:#ffd24a;text-align:center');
  const cells={};
  const tbl=el('div','display:grid;grid-template-columns:repeat(13,1fr);gap:3px;width:100%;max-width:420px;box-sizing:border-box;padding:6px;border-radius:12px;background:radial-gradient(#1f9a52,#0f5a2c);border:2px solid #d9a93a');
  const refresh=()=>{
    Object.keys(cells).forEach(k=>{
      const cl=cells[k],a=bets[k]||0;
      if(a>0){
        if(!cl.badge){
          cl.badge=el('span','position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);min-width:18px;height:18px;padding:0 3px;box-sizing:border-box;border-radius:9px;background:#ffd24a;color:#2a1200;font:800 9px/18px sans-serif;text-align:center;pointer-events:none;box-shadow:0 1px 3px rgba(0,0,0,0.6)');
          cl.el.appendChild(cl.badge);
        }
        cl.badge.textContent=sh(a);
      }else if(cl.badge){
        cl.el.removeChild(cl.badge);
        cl.badge=null;
      }
    });
    totLab.textContent=tr('tot')+': $'+fmt(total());
  };
  const mark=n=>Object.keys(cells).forEach(k=>{
    const s=cells[k].el.style;
    s.outline=(n!==null&&wins(k,n))?'3px solid '+(k==='n'+n?'#ffd24a':'#7dff8a'):'none';
    s.outlineOffset='-2px';
  });
  const addBet=key=>{
    if(c.locked)return;
    mark(null);
    const cur=bets[key]||0;
    const nx=Math.min(MAXBET,cur+chip);
    const inc=nx-cur;
    if(inc<=0)return;
    if(total()+inc>getChips()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    out.textContent='';
    hist.push([key,cur]);
    bets[key]=nx;
    refresh();
  };
  const mk=(key,label,bg,css)=>{
    const b=el('button','position:relative;padding:0;margin:0;min-width:0;height:34px;border-radius:5px;border:1px solid rgba(255,255,255,0.4);color:#fff;font:700 12px sans-serif;background:'+bg+';'+(css||''),label);
    b.onclick=()=>addBet(key);
    cells[key]={el:b,badge:null};
    tbl.appendChild(b);
  };
  mk('n0','0',colorOf(0),'grid-column:1;grid-row:1 / span 3;height:auto');
  for(let row=0;row<3;row++){
    for(let col=0;col<12;col++){
      const n=col*3+(3-row);
      mk('n'+n,String(n),colorOf(n),'grid-column:'+(col+2)+';grid-row:'+(row+1));
    }
  }
  mk('d1','1–12','rgba(0,0,0,0.3)','grid-column:2 / span 4;grid-row:4;height:30px');
  mk('d2','13–24','rgba(0,0,0,0.3)','grid-column:6 / span 4;grid-row:4;height:30px');
  mk('d3','25–36','rgba(0,0,0,0.3)','grid-column:10 / span 4;grid-row:4;height:30px');
  const OUT=[['low','1–18','rgba(0,0,0,0.3)'],['even',tr('even'),'rgba(0,0,0,0.3)'],['red',tr('red'),'#a01414'],['black',tr('black'),'#151515'],['odd',tr('odd'),'rgba(0,0,0,0.3)'],['high','19–36','rgba(0,0,0,0.3)']];
  OUT.forEach((o,i)=>mk(o[0],o[1],o[2],'grid-column:'+(2+i*2)+' / span 2;grid-row:5;height:30px;font:700 11px sans-serif'));

  const CH=[50,100,1000,10000,100000,1000000];
  const CC=['#2a6bd0','#2a8a5a','#c01818','#7a2ad0','#e0901a','#111111'];
  const chipRow=el('div','display:flex;gap:6px;justify-content:center;align-items:center');
  const chipBtns=CH.map((v,i)=>{
    const b=el('button','width:42px;height:42px;border-radius:50%;padding:0;border:3px dashed rgba(255,255,255,0.85);color:#fff;font:800 11px sans-serif;background:'+CC[i],sh(v));
    b.onclick=()=>{chip=v;selChip()};
    chipRow.appendChild(b);
    return b;
  });
  const selChip=()=>chipBtns.forEach((b,i)=>{b.style.boxShadow=chip===CH[i]?'0 0 0 3px #ffd24a':'none'});
  selChip();

  const AB=BTN+';flex:1;padding:9px 4px;font:700 13px sans-serif';
  const acts=el('div','display:flex;gap:8px;width:100%;max-width:420px');
  const bUndo=el('button',AB,tr('undo'));
  const bClr=el('button',AB,tr('clr'));
  const bRep=el('button',AB,tr('rep'));
  bUndo.onclick=()=>{
    if(c.locked||!hist.length)return;
    mark(null);
    const h=hist.pop();
    if(h[1]>0)bets[h[0]]=h[1];else delete bets[h[0]];
    refresh();
  };
  bClr.onclick=()=>{
    if(c.locked)return;
    mark(null);
    Object.keys(bets).forEach(k=>{delete bets[k]});
    hist=[];
    refresh();
  };
  bRep.onclick=()=>{
    if(c.locked||!last)return;
    mark(null);
    const t=Object.keys(last).reduce((s,k)=>s+last[k],0);
    if(t>getChips()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    out.textContent='';
    Object.keys(bets).forEach(k=>{delete bets[k]});
    Object.keys(last).forEach(k=>{bets[k]=last[k]});
    hist=[];
    refresh();
  };
  acts.appendChild(bUndo);
  acts.appendChild(bClr);
  acts.appendChild(bRep);

  const go=el('button',MAIN+';padding:12px',tr('spin'));
  go.onclick=async()=>{
    if(c.locked)return;
    const snap=Object.assign({},bets);
    const keys=Object.keys(snap);
    const tot=total();
    if(!keys.length){out.style.color='#ffd24a';out.textContent=tr('place');return}
    if(tot>getChips()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    c.locked=true;
    go.disabled=true;
    out.textContent='';
    shown=null;
    mark(null);
    idle=true;
    const loop=idleLoop();
    const rs=await Promise.all([c.call({game:'roulette_multi',bets:snap}),delay(900)]);
    idle=false;
    await loop;
    const r=rs[0];
    if(!r||!r.ok){
      showErr(out,r);
      c.locked=false;
      go.disabled=false;
      return;
    }
    const n=r.result.n;
    await settle(n);
    shown=n;
    draw();
    last=snap;
    keys.forEach(k=>{delete bets[k]});
    hist=[];
    c.apply(r);
    refresh();
    mark(n);
    showRes(out,r.pay,tot);
    out.textContent=n+' · '+out.textContent;
    c.locked=false;
    go.disabled=false;
  };

  c.body.appendChild(cv);
  c.body.appendChild(out);
  c.body.appendChild(tbl);
  c.body.appendChild(totLab);
  c.body.appendChild(chipRow);
  c.body.appendChild(acts);
  c.body.appendChild(go);
  refresh();
  draw();
}

function gBlackjack(c){
  const RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const SUITS=['♠','♥','♦','♣'];
  let st=null,phase='bet';
  const card=(n,hide)=>{
    const r=RANKS[n%13],s=SUITS[Math.floor(n/13)];
    const css='width:54px;height:78px;border-radius:8px;display:flex;align-items:center;justify-content:center;font:700 22px sans-serif;border:1px solid #333;'+(hide?'background:repeating-linear-gradient(45deg,#7a1a2a,#7a1a2a 6px,#5a0f1c 6px,#5a0f1c 12px);color:transparent':'background:#fff;color:'+((s==='♥'||s==='♦')?'#c01818':'#111'));
    return el('div',css,hide?'?':r+s);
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
  let busy=false;
  const render=()=>{
    dRow.innerHTML='';
    pRow.innerHTML='';
    if(st){
      st.dealer.forEach(x=>dRow.appendChild(card(x,false)));
      if(!st.done)dRow.appendChild(card(0,true));
      st.player.forEach(x=>pRow.appendChild(card(x,false)));
    }
    dVal.textContent=st?(tr('dealer')+': '+st.dv):'';
    pVal.textContent=st?(tr('you')+': '+st.pv):'';
    btns.innerHTML='';
    if(phase==='play'){
      const h=el('button',BTN+';flex:1',tr('hit'));
      h.onclick=()=>act('bj_hit');
      const s=el('button',BTN+';flex:1',tr('stand'));
      s.onclick=()=>act('bj_stand');
      btns.appendChild(h);
      btns.appendChild(s);
      if(st.player.length===2&&getChips()>=st.bet){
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
  const handle=r=>{
    st=r;
    c.apply(r);
    if(r.done){
      phase='done';
      c.locked=false;
      const net=r.pay-r.bet;
      if(r.outcome==='bj'){out.style.color='#7dff8a';out.textContent=tr('bj')+' +$'+fmt(net)}
      else if(r.outcome==='win'){out.style.color='#7dff8a';out.textContent=tr('win')+': +$'+fmt(net)}
      else if(r.outcome==='push'){out.style.color='#ffd24a';out.textContent=tr('push')}
      else if(r.outcome==='bust'){out.style.color='#ff9a9a';out.textContent=tr('bust')}
      else{out.style.color='#ff9a9a';out.textContent=tr('lose')}
    }else phase='play';
    render();
  };
  const act=async game=>{
    if(busy)return;
    busy=true;
    const r=await c.call({game});
    busy=false;
    if(!r||!r.ok){
      showErr(out,r);
      if(r&&r.error==='nosession'){phase='bet';c.locked=false;render()}
      return;
    }
    handle(r);
  };
  const deal=async()=>{
    if(busy||c.locked)return;
    out.textContent='';
    if(!c.can()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    busy=true;
    c.locked=true;
    const r=await c.call({game:'bj_deal',bet:c.bet});
    busy=false;
    if(!r||!r.ok){
      c.locked=false;
      showErr(out,r);
      return;
    }
    handle(r);
  };
  c.closing.push(()=>{
    if(phase==='play')casinoCall({game:'bj_stand'});
  });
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
  const OPT=[['less',tr('less'),2.2],['seven',tr('seven'),5],['more',tr('more'),2.2]];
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
  go.onclick=async()=>{
    if(c.locked)return;
    if(!side){out.style.color='#ffd24a';out.textContent=tr('pickside');return}
    if(!c.can()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    const b=c.bet,o=side;
    c.locked=true;
    go.disabled=true;
    out.textContent='';
    const iv=setInterval(()=>{dd.forEach(d=>{d.textContent=F[rnd(6)]})},80);
    const rs=await Promise.all([c.call({game:'dice',bet:b,choice:o[0]}),delay(1300)]);
    const r=rs[0];
    clearInterval(iv);
    if(!r||!r.ok){
      showErr(out,r);
      c.locked=false;
      go.disabled=false;
      return;
    }
    dd[0].textContent=F[r.result.dice[0]];
    dd[1].textContent=F[r.result.dice[1]];
    sum.textContent=String(r.result.sum);
    c.apply(r);
    showRes(out,r.pay,b);
    c.locked=false;
    go.disabled=false;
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
  go.onclick=async()=>{
    if(c.locked)return;
    if(!c.can()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    const b=c.bet;
    c.locked=true;
    go.disabled=true;
    out.textContent='';
    const r=await c.call({game:'wheel',bet:b});
    if(!r||!r.ok){
      showErr(out,r);
      c.locked=false;
      go.disabled=false;
      return;
    }
    const idx=r.result.idx;
    const A=(360-(idx+0.5)*SEG)%360;
    R=R+360*4+(((A-(R%360))%360)+360)%360;
    cv.style.transform='rotate('+R+'deg)';
    await delay(4200);
    c.apply(r);
    showRes(out,r.pay,b);
    c.locked=false;
    go.disabled=false;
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
  const note=el('div','font:500 11px sans-serif;color:#9a86c8;text-align:center',tr('note'));
  o.appendChild(note);
  const c={
    body,
    note,
    bet:MINBET,
    locked:false,
    onUpd:[],
    closing:[],
    chips:getChips,
    can(){
      return c.bet>=MINBET&&c.bet<=MAXBET&&c.bet<=getChips();
    },
    call(p){
      return casinoCall(p);
    },
    apply(r){
      if(r&&r.ok&&typeof r.usd==='number')getWallet().usd=r.usd;
      c.upd();
    },
    upd(){
      chipsEl.textContent='💵 '+fmt(getChips());
      c.onUpd.forEach(f=>f());
    }
  };
  const close=()=>{
    c.closing.forEach(f=>f());
    if(o.parentNode)o.parentNode.removeChild(o);
    opened=false;
    ensureWallet();
    if(onClose)onClose();
  };
  x.onclick=close;
  GAMES[id](c);
  c.upd();
  document.body.appendChild(o);
}
