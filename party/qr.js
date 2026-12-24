// Fixed-size QR Model 2, version 4-L, byte mode, mask 0.
// One data block (80 data + 20 parity codewords) fits the short room URL.
export function matrix(url){
  const data=Array.from(new TextEncoder().encode(url));
  if(data.length>78) throw new Error('Room URL is too long.');
  const words=[64|(data.length>>4), (data.length&15)<<4];
  for(const byte of data){
    words[words.length-1]|=byte>>4;
    words.push((byte&15)<<4);
  }
  for(let pad=0;words.length<80;pad++) words.push(pad%2?17:236);
  function multiply(x,y){
    let n=0;
    for(;y;y>>=1){
      if(y&1) n^=x;
      x=(x<<1)^((x&128)?285:0);
    }
    return n;
  }
  let poly=[1],factor=1;
  for(let i=0;i<20;i++){
    const out=[...poly,0];
    poly.forEach((v,j)=>out[j+1]^=multiply(v,factor));
    poly=out; factor=multiply(factor,2);
  }
  const parity=Array(20).fill(0);
  for(const byte of words){
    const head=parity.shift()^byte;
    parity.push(0);
    for(let i=0;i<20;i++) parity[i]^=multiply(poly[i+1],head);
  }
  words.push(...parity);
  const n=33, rows=Array.from({length:n},()=>Array(n).fill(null));
  function mark(x,y,r){
    for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++){
      const z=Math.max(Math.abs(i),Math.abs(j));
      if(rows[y+j]?.[x+i]===null) rows[y+j][x+i]=+(r===4?z!==4&&z!==2:z!==1);
    }
  }
  mark(3,3,4); mark(n-4,3,4); mark(3,n-4,4); mark(26,26,2);
  for(let i=8;i<n-8;i++) rows[i][6]=rows[6][i]=1-i%2;
  for(let i=0;i<15;i++){
    const bit=(0x77c4>>i)&1;
    rows[i<6?i:i<8?i+1:n-15+i][8]=bit;
    rows[8][i<8?n-1-i:i===8?7:14-i]=bit;
  }
  rows[n-8][8]=1;
  let k=0,up=true;
  for(let right=n-1;right>0;right-=2){
    if(right===6) right--;
    for(let s=0;s<n;s++) for(let x=right;x>=right-1;x--){
      const y=up?n-s-1:s;
      if(rows[y][x]!==null) continue;
      rows[y][x]=((words[k>>3]>>(7-k%8))&1)^+((x+y)%2===0);
      k++;
    }
    up=!up;
  }
  return rows;
}
export function drawQR(canvas,url){
  const grid=matrix(url),ctx=canvas.getContext('2d');
  canvas.width=canvas.height=(grid.length+8)*8;
  ctx.fillStyle='white'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#171331';
  grid.forEach((row,y)=>row.forEach((v,x)=>{if(v)ctx.fillRect((x+4)*8,(y+4)*8,8,8)}));
}
