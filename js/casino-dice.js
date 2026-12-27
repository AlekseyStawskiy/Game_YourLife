const V=window.__v||'0';
const {snd}=await import('./casino-sound.js?v='+V);

const S=64,H0=130;
const ORI={1:[90,0],2:[0,0],3:[0,-90],4:[0,90],5:[180,0],6:[-90,0]};
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const FACES=[[1,''],[6,'rotateY(180deg)'],[3,'rotateY(90deg)'],[4,'rotateY(-90deg)'],[2,'rotateX(90deg)'],[5,'rotateX(-90deg)']];
const TH=[1/2.75,2/2.75,2.5/2.75,1];
const VOL=[1,0.55,0.3,0.15];

const easeBounce=t=>{
  const n=7.5625,d=2.75;
  if(t<1/d)return n*t*t;
  if(t<2/d){t-=1.5/d;return n*t*t+0.75}
  if(t<2.5/d){t-=2.25/d;return n*t*t+0.9375}
  t-=2.625/d;
  return n*t*t+0.984375;
};
const easeOut=t=>1-Math.pow(1-t,3);

export function makeDice(c,H){
  const {el,tr,fmt,delay,rnd,MAIN,BTN,betBar,showErr,showRes}=H;
  c.body.style.gap='10px';

  const arena=el('div','position:relative;width:100%;max-width:400px;height:230px;border-radius:20px;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#21985a 0%,#157040 55%,#0b4626 100%);box-shadow:inset 0 0 40px rgba(0,0,0,0.6),0 0 0 4px #4a2a10,0 0 0 7px #8a5a2a,0 0 0 9px #d9a93a;flex:none');
  arena.appendChild(el('div','position:absolute;left:0;right:0;top:10px;text-align:center;font:900 20px Georgia,serif;letter-spacing:9px;color:rgba(243,210,122,0.5)','DICE'));
  const sumEl=el('div','position:absolute;right:16px;top:8px;font:900 34px Georgia,serif;color:#ffd24a;text-shadow:0 2px 6px #000;z-index:3');
  arena.appendChild(sumEl);
  const scene=el('div','position:absolute;left:0;top:0;right:0;bottom:0;perspective:620px;perspective-origin:50% 20%');
  const stage=el('div','position:absolute;left:50%;top:60%;width:0;height:0;transform-style:preserve-3d;transform:rotateX(58deg)');
  scene.appendChild(stage);
  arena.appendChild(scene);

  const face=(v,tf)=>{
    const f=el('div','position:absolute;left:0;top:0;width:'+S+'px;height:'+S+'px;border-radius:11px;box-sizing:border-box;background:linear-gradient(145deg,#ffffff,#e4dfcf);box-shadow:inset 0 0 9px rgba(0,0,0,0.3);border:1px solid rgba(0,0,0,0.18);display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:9px;backface-visibility:hidden;transform:'+tf+' translateZ('+(S/2)+'px)');
    for(let i=0;i<9;i++){
      const cell=el('div','display:flex;align-items:center;justify-content:center');
      if(PIPS[v].indexOf(i)>=0){
        const sz=v===1?20:12;
        cell.appendChild(el('div','width:'+sz+'px;height:'+sz+'px;border-radius:50%;background:'+(v===1?'radial-gradient(#e03a3a,#a01010)':'radial-gradient(#444,#111)')+';box-shadow:inset 0 2px 3px rgba(0,0,0,0.6)'));
      }
      f.appendChild(cell);
    }
    return f;
  };

  const dice=[];
  for(let i=0;i<2;i++){
    const shadow=el('div','position:absolute;left:'+(-S*0.6)+'px;top:'+(-S*0.6)+'px;width:'+(S*1.2)+'px;height:'+(S*1.2)+'px;border-radius:50%;background:radial-gradient(rgba(0,0,0,0.65),rgba(0,0,0,0) 70%);pointer-events:none');
    const root=el('div','position:absolute;left:'+(-S/2)+'px;top:'+(-S/2)+'px;width:'+S+'px;height:'+S+'px;transform-style:preserve-3d;will-change:transform');
    FACES.forEach(f=>root.appendChild(face(f[0],f[1])));
    stage.appendChild(shadow);
    stage.appendChild(root);
    dice.push({root,shadow,x:(i?1:-1)*54,y:0,ang:{x:0,y:0,z:0},val:1+rnd(6)});
  }

  const place=(d,X,Y,Z,rx,rz,yaw)=>{
    d.root.style.transform='translate3d('+X+'px,'+Y+'px,'+Z+'px) rotateX(-90deg) rotateY('+yaw+'deg) rotateZ('+rz+'deg) rotateX('+rx+'deg)';
  };
  const shadowAt=(d,X,Y,h)=>{
    d.shadow.style.transform='translate3d('+X+'px,'+Y+'px,0.5px) scale('+(1+h*0.6)+')';
    d.shadow.style.opacity=String(Math.max(0.25,0.95-h*0.6));
  };
  const setRest=()=>{
    dice.forEach(d=>{
      const tg=ORI[d.val];
      d.yaw=d.yaw===undefined?rnd(360):d.yaw;
      d.ang={x:tg[0],z:tg[1],y:d.yaw};
      place(d,d.x,d.y,S/2,tg[0],tg[1],d.yaw);
      shadowAt(d,d.x,d.y,0);
    });
  };
  setRest();

  let shaking=false,shakeRaf=0;
  const startShake=()=>{
    shaking=true;
    const ts=performance.now();
    let last=ts;
    const loop=now=>{
      if(!shaking)return;
      const dt=Math.min(0.05,(now-last)/1000);
      last=now;
      const lift=easeOut(Math.min(1,(now-ts)/260));
      dice.forEach((d,i)=>{
        d.ang.x+=(540+i*90)*dt;
        d.ang.z+=(380-i*60)*dt;
        d.ang.y+=(300+i*50)*dt;
        const jx=(Math.random()-0.5)*8,jy=(Math.random()-0.5)*8;
        place(d,d.x+jx,d.y+jy,S/2+H0*lift+Math.random()*6,d.ang.x,d.ang.z,d.ang.y);
        shadowAt(d,d.x,d.y,lift);
      });
      shakeRaf=requestAnimationFrame(loop);
    };
    shakeRaf=requestAnimationFrame(loop);
  };
  const stopShake=()=>{
    shaking=false;
    cancelAnimationFrame(shakeRaf);
  };

  const drop=vals=>new Promise(res=>{
    const D=1700;
    const t0=performance.now();
    const info=dice.map((d,i)=>{
      const val=vals[i]+1;
      const tg=ORI[val];
      const yt=rnd(360);
      const sg=()=>(rnd(2)?1:-1)*720;
      return {d,i,val,tx:tg[0],tz:tg[1],yt,
        Ax:(d.ang.x-tg[0])+sg(),Az:(d.ang.z-tg[1])+sg(),Ay:(d.ang.y-yt)+sg(),
        X0:d.x,Y0:d.y,X1:(i?1:-1)*54+rnd(14)-7,Y1:rnd(26)-10,hit:0};
    });
    snd.roll();
    const loop=now=>{
      let done=true;
      info.forEach(o=>{
        const t=Math.max(0,Math.min(1,(now-t0-o.i*140)/D));
        if(t<1)done=false;
        const h=1-easeBounce(t);
        const p=easeOut(Math.min(1,t*1.3)),f=1-easeOut(t);
        const X=o.X0+(o.X1-o.X0)*p,Y=o.Y0+(o.Y1-o.Y0)*p;
        place(o.d,X,Y,S/2+H0*h,o.tx+o.Ax*f,o.tz+o.Az*f,o.yt+o.Ay*f);
        shadowAt(o.d,X,Y,h);
        o.d.x=X;
        o.d.y=Y;
        while(o.hit<4&&t>=TH[o.hit]){
          snd.diceHit(VOL[o.hit]);
          o.hit++;
        }
      });
      if(done){
        info.forEach(o=>{
          o.d.val=o.val;
          o.d.yaw=o.yt;
          o.d.ang={x:o.tx,z:o.tz,y:o.yt};
          place(o.d,o.d.x,o.d.y,S/2,o.tx,o.tz,o.yt);
        });
        res();
        return;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });

  let side=null;
  const out=el('div','font:700 20px sans-serif;min-height:28px;text-align:center;flex:none');
  const OPT=[['less',tr('less'),2.2],['seven',tr('seven'),5],['more',tr('more'),2.2]];
  const sides=el('div','display:flex;gap:8px;width:100%;max-width:420px;flex:none');
  const sb=[];
  OPT.forEach(o=>{
    const b=el('button',BTN+';flex:1;padding:9px 6px',o[1]+' \u00d7'+o[2]);
    b.onclick=()=>{
      if(c.locked)return;
      snd.unlock();
      snd.chip();
      side=o;
      sb.forEach(x=>{x.style.outline='none'});
      b.style.outline='3px solid #ffd24a';
    };
    sb.push(b);
    sides.appendChild(b);
  });
  const go=el('button',MAIN+';padding:13px',tr('roll'));
  go.onclick=async()=>{
    if(c.locked)return;
    snd.unlock();
    if(!side){out.style.color='#ffd24a';out.textContent=tr('pickside');return}
    if(!c.can()){out.style.color='#ff9a9a';out.textContent=tr('nochips');return}
    const b=c.bet,o=side;
    c.locked=true;
    go.disabled=true;
    out.textContent='';
    sumEl.textContent='';
    snd.chip();
    startShake();
    const rattle=snd.rattle();
    const rs=await Promise.all([c.call({game:'dice',bet:b,choice:o[0]}),delay(1000)]);
    rattle.stop();
    stopShake();
    const r=rs[0];
    if(!r||!r.ok){
      dice.forEach(d=>{
        d.val=1+rnd(6);
        d.y=0;
      });
      await drop([dice[0].val-1,dice[1].val-1]);
      showErr(out,r);
      snd.lose();
      c.locked=false;
      go.disabled=false;
      return;
    }
    await drop([r.result.dice[0],r.result.dice[1]]);
    sumEl.textContent=String(r.result.sum);
    c.apply(r);
    showRes(out,r.pay,b);
    if(r.pay>b)snd.win(r.pay>=b*4?2:1);
    else if(r.pay===b)snd.push();
    else snd.lose();
    c.locked=false;
    go.disabled=false;
  };
  c.betSound=()=>{
    snd.unlock();
    snd.chip();
  };
  c.body.appendChild(arena);
  c.body.appendChild(out);
  c.body.appendChild(sides);
  c.body.appendChild(betBar(c));
  c.body.appendChild(go);
}
