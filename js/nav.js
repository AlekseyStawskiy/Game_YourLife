const CELL=0.25,INF=0.4;

export function makeNav(OBST,HALF){
  const H=HALF||4;
  const GN=Math.round((2*H-0.5)/CELL),G0=-(H-0.25),LIM=H-0.4;
  const cellC=i=>G0+(i+0.5)*CELL;
  const ci=v=>Math.max(0,Math.min(GN-1,Math.floor((v-G0)/CELL)));
  function blockedXZ(x,z){
    if(x<-LIM||x>LIM||z<-LIM||z>LIM)return true;
    for(let k=0;k<OBST.length;k++){
      const o=OBST[k];
      if(x>o[0]-INF&&x<o[1]+INF&&z>o[2]-INF&&z<o[3]+INF)return true;
    }
    return false;
  }
  const blk=new Uint8Array(GN*GN);
  for(let j=0;j<GN;j++)for(let i=0;i<GN;i++)blk[j*GN+i]=blockedXZ(cellC(i),cellC(j))?1:0;

  function findPath(sx,sz,gx,gz){
    const si=ci(sx),sj=ci(sz);
    let gi=ci(gx),gj=ci(gz);
    if(blk[gj*GN+gi]){
      let bd=1e9,bi=-1,bj=-1;
      for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){
        if(blk[j*GN+i])continue;
        const dd=Math.hypot(cellC(i)-gx,cellC(j)-gz);
        if(dd<bd){bd=dd;bi=i;bj=j}
      }
      if(bi<0)return [];
      gi=bi;gj=bj;
    }
    const prev=new Int32Array(GN*GN).fill(-2);
    const q=[sj*GN+si];
    prev[sj*GN+si]=-1;
    let found=false;
    let qh=0;
    while(qh<q.length){
      const c=q[qh++];
      const ci0=c%GN,cj0=(c/GN)|0;
      if(ci0===gi&&cj0===gj){found=true;break}
      for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
        if(!di&&!dj)continue;
        const ni=ci0+di,nj=cj0+dj;
        if(ni<0||nj<0||ni>=GN||nj>=GN)continue;
        const n=nj*GN+ni;
        if(prev[n]!==-2||blk[n])continue;
        if(di&&dj&&(blk[cj0*GN+ni]||blk[nj*GN+ci0]))continue;
        prev[n]=c;
        q.push(n);
      }
    }
    if(!found)return [];
    const out=[];
    let c=gj*GN+gi;
    while(c>=0&&prev[c]!==-1){
      out.push([cellC(c%GN),cellC((c/GN)|0)]);
      c=prev[c];
    }
    out.reverse();
    if(out.length&&!blockedXZ(gx,gz))out[out.length-1]=[gx,gz];
    return out;
  }

  return {findPath,blockedXZ};
}
