/* QR codes (made here, no outside files) */
(function(root){
const QR=(()=>{
  const ECC=[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28];
  const BLOCKS=[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49];
  function rawModules(v){ let r=(16*v+128)*v+64; if(v>=2){ const n=Math.floor(v/7)+2; r-=(25*n-10)*n-55; if(v>=7) r-=36; } return r; }
  const ECC_H=[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30];
  const BLOCKS_H=[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81];
  let E=ECC, B=BLOCKS; // M by default; H (strongest) when a logo covers the middle
  const dataCw=v=>Math.floor(rawModules(v)/8)-E[v]*B[v];
  function rsDivisor(deg){ const r=new Array(deg).fill(0); r[deg-1]=1; let root=1;
    for(let i=0;i<deg;i++){ for(let j=0;j<deg;j++){ r[j]=mul(r[j],root); if(j+1<deg) r[j]^=r[j+1]; } root=mul(root,2); } return r; }
  function rsRem(data,div){ const r=new Array(div.length).fill(0);
    for(const b of data){ const f=b^r.shift(); r.push(0); div.forEach((c,i)=>{ r[i]^=mul(c,f); }); } return r; }
  function mul(x,y){ let z=0; for(let i=7;i>=0;i--){ z=(z<<1)^((z>>>7)*0x11D); z^=((y>>>i)&1)*x; } return z&255; }
  function make(text,high){
    E=high?ECC_H:ECC; B=high?BLOCKS_H:BLOCKS;
    const bytes=[...new TextEncoder().encode(String(text))];
    let v=1; for(;v<=40;v++){ const cap=dataCw(v)*8, need=4+(v<10?8:16)+bytes.length*8; if(need<=cap) break; }
    if(v>40) throw new Error('That is too much text for one QR code.');
    const bits=[]; const put=(val,n)=>{ for(let i=n-1;i>=0;i--) bits.push((val>>>i)&1); };
    put(4,4); put(bytes.length, v<10?8:16); bytes.forEach(b=>put(b,8));
    const cap=dataCw(v)*8; put(0,Math.min(4,cap-bits.length)); put(0,(8-bits.length%8)%8);
    for(let pad=0xEC;bits.length<cap;pad^=0xEC^0x11) put(pad,8);
    const data=[]; for(let i=0;i<bits.length;i+=8) data.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));
    // split into blocks, add error correction, interleave
    const nb=B[v], ecl=E[v], raw=Math.floor(rawModules(v)/8), shortLen=Math.floor(raw/nb), nShort=nb-raw%nb, div=rsDivisor(ecl);
    const blocks=[]; for(let i=0,k=0;i<nb;i++){ const len=shortLen-ecl+(i<nShort?0:1); const d=data.slice(k,k+len); k+=len; const e=rsRem(d,div); if(i<nShort) d.push(0); blocks.push(d.concat(e)); }
    const all=[]; for(let i=0;i<blocks[0].length;i++) blocks.forEach((b,j)=>{ if(i!==shortLen-ecl||j>=nShort) all.push(b[i]); });
    // draw
    const size=v*4+17, M=[...Array(size)].map(()=>Array(size).fill(false)), F=[...Array(size)].map(()=>Array(size).fill(false));
    const set=(x,y,d)=>{ M[y][x]=d; F[y][x]=true; };
    for(let i=0;i<size;i++){ set(6,i,i%2===0); set(i,6,i%2===0); }
    const finder=(x,y)=>{ for(let dy=-4;dy<=4;dy++) for(let dx=-4;dx<=4;dx++){ const d=Math.max(Math.abs(dx),Math.abs(dy)), xx=x+dx, yy=y+dy; if(xx>=0&&xx<size&&yy>=0&&yy<size) set(xx,yy,d!==2&&d!==4); } };
    finder(3,3); finder(size-4,3); finder(3,size-4);
    const al=[]; if(v>1){ const n=Math.floor(v/7)+2, step=v===32?26:Math.ceil((v*4+4)/(n*2-2))*2; al.push(6); for(let p=size-7;al.length<n;p-=step) al.splice(1,0,p); }
    al.forEach((ax,i)=>al.forEach((ay,j)=>{ if((i===0&&j===0)||(i===0&&j===al.length-1)||(i===al.length-1&&j===0)) return; for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++) set(ax+dx,ay+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1); }));
    const fmt=mask=>{ const d=((high?2:0)<<3)|mask; let r=d; for(let i=0;i<10;i++) r=(r<<1)^((r>>>9)*0x537); const b=((d<<10)|r)^0x5412;
      for(let i=0;i<=5;i++) set(8,i,(b>>>i)&1); set(8,7,(b>>>6)&1); set(8,8,(b>>>7)&1); set(7,8,(b>>>8)&1);
      for(let i=9;i<15;i++) set(14-i,8,(b>>>i)&1);
      for(let i=0;i<8;i++) set(size-1-i,8,(b>>>i)&1); for(let i=8;i<15;i++) set(8,size-15+i,(b>>>i)&1); set(8,size-8,true); };
    fmt(0);
    if(v>=7){ let r=v; for(let i=0;i<12;i++) r=(r<<1)^((r>>>11)*0x1F25); const b=(v<<12)|r; for(let i=0;i<18;i++){ const bit=(b>>>i)&1, a=size-11+i%3, c=Math.floor(i/3); set(a,c,bit); set(c,a,bit); } }
    let i=0; for(let right=size-1;right>=1;right-=2){ if(right===6) right=5;
      for(let vert=0;vert<size;vert++) for(let j=0;j<2;j++){ const x=right-j, up=((right+1)&2)===0, y=up?size-1-vert:vert;
        if(!F[y][x]&&i<all.length*8){ M[y][x]=((all[i>>>3]>>>(7-(i&7)))&1)===1; i++; } } }
    const maskFn=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
    const apply=m=>{ for(let y=0;y<size;y++) for(let x=0;x<size;x++) if(!F[y][x]&&maskFn[m](x,y)) M[y][x]=!M[y][x]; };
    const penalty=()=>{ let p=0;
      for(let y=0;y<size;y++){ let run=1; for(let x=1;x<=size;x++){ if(x<size&&M[y][x]===M[y][x-1]) run++; else { if(run>=5) p+=run-2; run=1; } } }
      for(let x=0;x<size;x++){ let run=1; for(let y=1;y<=size;y++){ if(y<size&&M[y][x]===M[y-1][x]) run++; else { if(run>=5) p+=run-2; run=1; } } }
      for(let y=0;y<size-1;y++) for(let x=0;x<size-1;x++){ const c=M[y][x]; if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1]) p+=3; }
      const pat=[true,false,true,true,true,false,true];
      for(let y=0;y<size;y++) for(let x=0;x+6<size;x++){ if(pat.every((b,k)=>M[y][x+k]===b)){ const before=x>=4&&[1,2,3,4].every(k=>!M[y][x-k]), after=x+10<size&&[7,8,9,10].every(k=>!M[y][x+k]); if(before||after) p+=40; } }
      for(let x=0;x<size;x++) for(let y=0;y+6<size;y++){ if(pat.every((b,k)=>M[y+k][x]===b)){ const before=y>=4&&[1,2,3,4].every(k=>!M[y-k][x]), after=y+10<size&&[7,8,9,10].every(k=>!M[y+k][x]); if(before||after) p+=40; } }
      let dark=0; M.forEach(r=>r.forEach(c=>{ if(c) dark++; })); const tot=size*size; p+=Math.floor(Math.abs(dark*20-tot*10)/tot)*10; return p; };
    let best=0, bestP=Infinity;
    for(let m=0;m<8;m++){ apply(m); fmt(m); const p=penalty(); if(p<bestP){ bestP=p; best=m; } apply(m); }
    apply(best); fmt(best);
    return {size, get:(x,y)=>x>=0&&y>=0&&x<size&&y<size&&M[y][x]};
  }
  // Draw onto a canvas with a white border
  // opt: {fg, bg, dots (round dots), logo (an Image), frame (words under the code)}
  function toCanvas(text, px, opt){
    opt=opt||{}; const q=make(text,!!opt.logo), border=4, scale=Math.max(2,Math.floor((px||480)/(q.size+border*2))), side=(q.size+border*2)*scale, fh=opt.frame?Math.round(side*0.16):0;
    const c=document.createElement('canvas'); c.width=side; c.height=side+fh;
    const g=c.getContext('2d'); g.fillStyle=opt.bg||'#fff'; g.fillRect(0,0,c.width,c.height); g.fillStyle=opt.fg||'#000';
    const isFinder=(x,y)=>(x<7&&y<7)||(x>=q.size-7&&y<7)||(x<7&&y>=q.size-7);
    for(let y=0;y<q.size;y++) for(let x=0;x<q.size;x++) if(q.get(x,y)){ const X=(x+border)*scale, Y=(y+border)*scale;
      if(opt.dots&&!isFinder(x,y)){ g.beginPath(); g.arc(X+scale/2,Y+scale/2,scale*0.46,0,7); g.fill(); } else g.fillRect(X,Y,scale,scale); }
    if(opt.logo){ const L=Math.round(q.size*0.22)*scale, o=Math.round((side-L)/2), pad=Math.round(scale*0.8); g.fillStyle=opt.bg||'#fff'; g.fillRect(o-pad,o-pad,L+2*pad,L+2*pad); const ar=opt.logo.width/opt.logo.height||1, w=ar>=1?L:L*ar, h=ar>=1?L/ar:L; g.drawImage(opt.logo,o+(L-w)/2,o+(L-h)/2,w,h); }
    if(opt.frame){ g.fillStyle=opt.fg||'#000'; g.fillRect(0,side,c.width,fh); g.fillStyle=opt.bg||'#fff'; g.font='bold '+Math.round(fh*0.5)+'px Arial,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(opt.frame).slice(0,28),c.width/2,side+fh/2); }
    return c;
  }
  return {make, toCanvas};
})();
root.QR = QR;
})(window);
