const V=window.__v||'0';
const {snd}=await import('./casino-sound.js?v='+V);

const SYM=['🍒','🍋','🔔','⭐','💎','7️⃣','👑'];
const SLINES=[[0,0,0,0],[1,1,1,1],[2,2,2,2],[0,1,1,0],[2,1,1,2]];
const CH=72,GAP=7,P=CH+GAP;
const BASE_BG='#fff8e0',CROWN_BG='#e0283c',CROWN_HI='#ff5266';
const baseOf=s=>s===6?CROWN_BG:BASE_BG;
let sty=false;
function style(){
  if(sty)return;
  sty=true;
  const s=document.createElement('style');
  s.textContent='@keyframes slBulb{0%,100%{opacity:1}50%{opacity:0.25}}@keyframes slGlow2{0%,100%{box-shadow:inset 0 0 8px 2px #ffd24a}50%{box-shadow:inset 0 0 18px 6px #ff9a2a}}@keyframes slPop{0%{transform:scale(0.6);opacity:0}100%{transform:scale(1);opacity:1}}';
  document.head.appendChild(s);
}

export function makeSlots(c,H){
  const {el,tr,fmt,delay,rnd,MAIN,betBar,showErr,showRes}=H;
  style();
  c.body.style.gap='10px';

  const makeReel=()=>{
    const win=el('div','position:relative;height:'+(3*CH+2*GAP)+'px;overflow:hidden;border-radius:12px;background:#2a0f48');
    const strip=el('div','position:absolute;left:0;right:0;top:0;will-change:transform');
    const items=[];
    for(let k=0;k<4;k++){
      const d=el('div','height:'+CH+'px;margin-bottom:'+GAP+'px;border-radius:12px;background:'+BASE_BG+';display:flex;align-items:center;justify-content:center;font-size:42px;box-sizing:border-box');
      items.push(d);
      strip.appendChild(d);
    }
    win.appendChild(strip);
    const syms=[rnd(6),rnd(6),rnd(6),rnd(6)];
    let o=0,mode='rest',raf=0,snap=false;
    const draw=()=>{
      for(let k=0;k<4;k++){
        items[k].textContent=SYM[syms[k]];
        if(items[k].dataset.hl!=='1')items[k].style.background=baseOf(syms[k]);
      }
      strip.style.transform='translateY('+(o-P)+'px)';
    };
    const spin=()=>{
      mode='spin';
      snap=false;
      strip.style.transition='none';
      strip.style.filter='blur(1.2px)';
      let last=performance.now();
      const loop=t=>{
        if(mode!=='spin')return;
        const dt=Math.min(0.05,(t-last)/1000);
        last=t;
        o+=2300*dt;
        while(o>=P){
          o-=P;
          syms.unshift(rnd(7));
          syms.pop();
        }
        draw();
        raf=requestAnimationFrame(loop);
      };
      raf=requestAnimationFrame(loop);
    };
    const bounce=()=>{
      strip.style.transition='transform 0.08s ease-out';
      strip.style.transform='translateY('+(-P+8)+'px)';
      setTimeout(()=>{
        strip.style.transition='transform 0.12s ease-in-out';
        strip.style.transform='translateY('+(-P)+'px)';
        setTimeout(()=>{strip.style.transition='none'},140);
      },80);
    };
    const stop=(fin,T)=>new Promise(res=>{
      mode='stop';
      strip.style.transition='none';
      const q=[rnd(7),rnd(7),fin[2],fin[1],fin[0],rnd(6)];
      const S=q.length;
      const o0=o,D=S*P-o0,t0=performance.now();
      let sh=0;
      const loop=t=>{
        const u=snap?1:Math.min(1,(t-t0)/T);
        const tot=o0+D*(1-Math.pow(1-u,3));
        const want=u>=1?S:Math.min(S,Math.floor(tot/P));
        while(sh<want){
          syms.unshift(q[sh]);
          syms.pop();
          sh++;
        }
        o=u>=1?0:tot-sh*P;
        draw();
        if(u<1){raf=requestAnimationFrame(loop);return}
        mode='rest';
        strip.style.filter='none';
        bounce();
        res();
      };
      raf=requestAnimationFrame(loop);
    });
    const abort=()=>{
      mode='rest';
      cancelAnimationFrame(raf);
      strip.style.filter='none';
    };
    draw();
    return {win,spin,stop,abort,snapNow:()=>{snap=true},cell:r=>items[r+1],symAt:r=>syms[r+1],redraw:draw};
  };

  const head=el('div','display:flex;align-items:center;justify-content:center;gap:10px;position:relative;width:100%;max-width:380px');
  head.appendChild(el('span','font-size:26px','👑'));
  head.appendChild(el('span','font:900 25px Georgia,serif;letter-spacing:2px;background:linear-gradient(#fffbe0,#ffd24a 55%,#d08a18);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 8px rgba(255,180,60,0.85))','ROYAL SLOTS'));
  head.appendChild(el('span','font-size:26px','👑'));
  const mute=el('button','position:absolute;right:0;top:50%;margin-top:-18px;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,210,74,0.7);background:rgba(0,0,0,0.4);color:#fff;font-size:18px;padding:0',snd.muted?'🔇':'🔊');
  mute.onclick=()=>{
    snd.unlock();
    mute.textContent=snd.toggle()?'🔇':'🔊';
  };
  head.appendChild(mute);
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
  const grid=el('div','display:grid;grid-template-columns:repeat(4,1fr);gap:'+GAP+'px');
  const reels=[];
  for(let col=0;col<4;col++){
    const r=makeReel();
    reels.push(r);
    grid.appendChild(r.win);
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
  const bgi0=go.style.backgroundImage,col0=go.style.color;
  const stopTxt=tr('spin')==='Крутить'?'СТОП':'STOP';
  const setBtn=on=>{
    go.textContent=on?stopTxt:tr('spin');
    go.style.backgroundImage=on?'linear-gradient(#ff7a7a,#c01818)':bgi0;
    go.style.color=on?'#fff':col0;
  };

  let busy=false,quick=false,wakers=[];
  const waitQ=ms=>{
    if(quick)return delay(Math.min(ms,200));
    return new Promise(res=>{
      const done=()=>{clearTimeout(t);res()};
      const t=setTimeout(done,ms);
      wakers.push(done);
    });
  };
  const pressStop=()=>{
    if(quick)return;
    quick=true;
    const w=wakers;
    wakers=[];
    w.forEach(f=>f());
    reels.forEach(r=>r.snapNow());
  };

  const clearWin=()=>{
    reels.forEach(r=>{
      for(let k=0;k<3;k++){
        const d=r.cell(k);
        d.style.animation='none';
        d.style.border='0';
        d.dataset.hl='0';
        d.style.background=baseOf(r.symAt(k));
      }
    });
  };
  const hl=(d,bg)=>{
    d.dataset.hl='1';
    d.style.background=bg;
    d.style.border='2px solid #ffd24a';
    d.style.animation='slGlow2 0.7s infinite';
  };
  const showWins=wins=>{
    wins.forEach(w=>{
      const L=SLINES[w.line];
      for(let k=0;k<w.k;k++){
        const cell=reels[k].cell(L[k]);
        hl(cell,reels[k].symAt(L[k])===6?CROWN_HI:'#fff3b0');
      }
    });
  };
  const markCrowns=g=>{
    for(let col=0;col<4;col++){
      for(let r=0;r<3;r++){
        if(g[col][r]===6)hl(reels[col].cell(r),CROWN_HI);
      }
    }
  };

  let sp=null;
  const stopTicks=()=>{
    if(sp){
      sp.end();
      sp=null;
    }
  };
  const startSpin=()=>{
    reels.forEach(r=>r.spin());
    stopTicks();
    sp=snd.spin(4);
  };
  const runStop=async(g,fast)=>{
    const st=fast?170:380;
    const h=sp;
    let cc=0;
    await Promise.all(reels.map((r,i)=>waitQ(i*st).then(()=>{
      const T=quick?150:(fast?380:700);
      if(h)h.slow(i,T);
      return r.stop(g[i],T);
    }).then(()=>{
      if(h)h.stopReel(i);
      snd.reelStop();
      const nc=g[i].filter(x=>x===6).length;
      for(let k=0;k<nc;k++){
        cc++;
        snd.crown(cc,0.05+k*0.14);
      }
    })));
    stopTicks();
  };
  const lvl=w=>w>=10?2:(w>=3?1:0);

  const bonus=async(d,b)=>{
    quick=false;
    clearWin();
    snd.bonus();
    showOv('👑',tr('bonus'),tr('fs10'),tr('x2'));
    await delay(2600);
    hideOv();
    let left=10,total=0;
    for(let i=0;i<d.free.length;i++){
      const f=d.free[i];
      left--;
      bar.textContent='🎁 '+tr('fsLeft')+': '+left+' · '+tr('fsTotal')+': $'+fmt(total);
      clearWin();
      out.textContent='';
      startSpin();
      await waitQ(550);
      await runStop(f.grid,true);
      showWins(f.wins);
      const amt=Math.floor(b*f.w);
      total+=amt;
      if(amt>0){
        out.style.color='#7dff8a';
        out.textContent='+$'+fmt(amt);
        snd.win(lvl(f.w));
      }
      if(f.n>=3){
        left+=5;
        markCrowns(f.grid);
        out.style.color='#ffd24a';
        out.textContent=tr('retrig');
        snd.scatter();
      }
      bar.textContent='🎁 '+tr('fsLeft')+': '+left+' · '+tr('fsTotal')+': $'+fmt(total);
      await waitQ(f.wins.length||f.n>=3?1300:600);
    }
    const sum=Math.floor(b*(d.scat+d.free.reduce((s,f)=>s+f.w,0)));
    snd.bonusEnd();
    showOv('🏆',tr('fsEnd'),'+$'+fmt(sum));
    await delay(2800);
    hideOv();
    bar.textContent='';
    clearWin();
  };

  go.onclick=async()=>{
    snd.unlock();
    if(busy){
      pressStop();
      return;
    }
    if(c.locked)return;
    if(!c.can()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    const b=c.bet;
    c.locked=true;
    busy=true;
    quick=false;
    wakers=[];
    setBtn(true);
    out.textContent='';
    bar.textContent='';
    clearWin();
    startSpin();
    const rs=await Promise.all([c.call({game:'slots',bet:b}),waitQ(900)]);
    const r=rs[0];
    if(!r||!r.ok){
      reels.forEach(x=>x.abort());
      stopTicks();
      showErr(out,r);
      snd.lose();
      busy=false;
      setBtn(false);
      c.locked=false;
      return;
    }
    const d=r.result;
    await runStop(d.grid,false);
    showWins(d.wins);
    if(d.w>0){
      out.style.color='#7dff8a';
      out.textContent='+$'+fmt(Math.floor(b*d.w));
      snd.win(lvl(d.w));
    }else if(d.crowns<3){
      snd.lose();
    }
    if(d.crowns>=3){
      await delay(d.w>0?1400:500);
      clearWin();
      markCrowns(d.grid);
      snd.scatter();
      await delay(1300);
      await bonus(d,b);
    }else if(d.wins.length)await delay(500);
    c.apply(r);
    showRes(out,r.pay,b);
    busy=false;
    quick=false;
    setBtn(false);
    c.locked=false;
  };
  c.body.appendChild(head);
  c.body.appendChild(bar);
  c.body.appendChild(wrap);
  c.body.appendChild(out);
  c.body.appendChild(betBar(c));
  c.body.appendChild(go);
  c.body.appendChild(info);
}
