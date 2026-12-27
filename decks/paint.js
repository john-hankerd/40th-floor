'use strict'
const assets={}
function asset(name){
 if(!assets[name]){let a=new Image;a.src='art/'+name+'.webp';assets[name]=a}
 return assets[name]
}
function ready(p){return Promise.all(['cedar','furniture',yards[p.yard]].map(k=>asset(k).decode()))}
const PI=Math.PI
function poly(c,pts,fill,stroke,width=1,closed=true){
 c.beginPath();for(let [x,y]of pts)c.lineTo(x,y)
 if(closed)c.closePath()
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function line(c,pts,color,w=1){poly(c,pts,null,color,w,false)}
function shade(c,x,y,r,color,ys=1){
 c.save();c.translate(x,y);c.scale(1,ys)
 let g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)')
 c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
function camera(p){
 let wide=Math.pow(p.w/16,.23),base=.47-.47*wide,max=Math.max(...spans(p))
 let dd=Math.min(Math.pow(p.d/12,.31)/p.d,1.09/max)
 let top=[0,-5,0,62][p.yard],unit=Math.min(1.12,Math.pow(18/p.w,.75))
 function pt(x,y,z=0){
   let u=base+x/p.w*wide,v=y*dd,a=1+.24*u-.19*v
   if(p.shape===3&&y>p.d*.59)z-=25*unit
   return [(56+1068*u+269*v)/a,top+(435-74*u+149*v-z)/a,1/a]
 }
 function inverse(x,y){
   y-=top;let a=1068-x*.24,b=269+x*.19,d=-74-y*.24,e=149+y*.19,k=a*e-b*d
   return [(((x-56)*e-b*(y-435))/k-base)/wide*p.w,((y-435)*a-(x-56)*d)/k/dd]
 }
 return {pt,inverse,unit,max}
}
let texture,texKey
function decking(p){
 const k=[p.wood,p.pattern,p.w,p.d,spans(p)].join()
 if(texKey===k)return texture
 texKey=k
 let w=p.w,h=Math.max(...spans(p)),tile=asset('cedar')
 let t=texture=document.createElement('canvas');t.width=1380;t.height=Math.round(1380*h/w)
 const c=t.getContext('2d'),s=t.width/w,H=t.height,W=t.width
 const pat=c.createPattern(tile,'repeat')
 pat.setTransform(new DOMMatrix().scale(s*17/tile.width,s*7.5/tile.height))
 c.fillStyle=pat;c.fillRect(0,0,W,H)
 if(p.pattern===3){
   let stride=s*4
   for(let i=0;i<W/stride;i++){
    c.save();c.beginPath();c.rect(i*stride,0,stride+1,H);c.clip()
    c.translate(stride*i,0);c.rotate(i%2?-.6:.6)
    c.fillRect(-H,-W,4*W,4*H);c.restore()
   }
 }
 if(p.pattern===2){
   c.save();c.translate(W*.54,s*p.d*.49);c.rotate(PI*.25)
   let r=Math.min(w,p.d)*s*.187
   for(let i=0;i<6;i++){
    const b=r*(1-i/6)
    c.save();if(i%2)c.rotate(PI*.5)
    c.fillStyle=pat;c.fillRect(-b,-b,b*2,b*2)
    c.fillStyle=i%2?'#fed5992e':'#2d1206a0';c.fillRect(-b,-b,b*2,b*2)
    c.strokeStyle='#562a17';c.lineWidth=1.7;c.strokeRect(-b,-b,b*2,b*2);c.restore()
   }
   c.restore()
 }
 if(p.wood){
   c.globalCompositeOperation='saturation';c.fillStyle='#676767';c.fillRect(0,0,W,H)
   c.globalCompositeOperation='soft-light';c.fillStyle=['','#a13d0a','#c1cfda','#c4875a'][p.wood];c.fillRect(0,0,W,H)
   c.globalCompositeOperation='source-over';c.fillStyle=['','#4d1b0b96','#dfe5e753','#75381847'][p.wood];c.fillRect(0,0,W,H)
 }
 return t
}
// Perspective UV mapping, using the same world coordinates as the handles and furniture.
function tri(c,t,uv,pts){
 let [[u,v],[g,h],[l,m]]=uv,[[x,y],[a,b],[i,j]]=pts
 g-=u;h-=v;l-=u;m-=v;a-=x;b-=y;i-=x;j-=y
 const det=g*m-l*h,A=(m*a-h*i)/det,B=(m*b-h*j)/det,C=(g*i-l*a)/det,D=(g*j-l*b)/det
 c.save();let cx=x+(a+i)/3,cy=y+(b+j)/3
 poly(c,pts.map(([xx,yy])=>{let f=1+1.75/Math.max(1,Math.hypot(xx-cx,yy-cy));return [cx+(xx-cx)*f,cy+(yy-cy)*f]}))
 c.clip();c.transform(A,B,C,D,x-A*u-C*v,y-B*u-D*v);c.drawImage(t,0,0);c.restore()
}
function mesh(c,p,pt,max){
 let t=decking(p),n=6,m=5
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   let q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]]
   let u=q.map(([x,y])=>[x/n*t.width,y/m*t.height]),v=q.map(([x,y])=>pt(x*p.w/n,y*max/m))
   for(let f of [[0,1,2],[0,2,3]])tri(c,t,f.map(a=>u[a]),f.map(a=>v[a]))
 }
}
let mottling
function sunlight(c,night){
 if(!mottling){
  mottling=document.createElement('canvas');mottling.width=1672;mottling.height=941
  let b=mottling.getContext('2d'),seed=2502
  const r=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<35;i++){
   const x=r()*2000-180,y=r()*550+245
   for(let j=0;j<28;j++)shade(b,x+r()*300-150,y+r()*160-80,10+r()*90,'#1c130f40',.44)
  }
 }
 c.drawImage(mottling,0,0)
 const g=c.createLinearGradient(50,290,1150,650)
 g.addColorStop(0,'#2d190b87');g.addColorStop(.49,'#3d160d25');g.addColorStop(.8,'#fff6c825');g.addColorStop(1,'#ffdeb814')
 c.fillStyle=g;c.fillRect(0,0,1672,941)
 if(night){c.fillStyle='#0816338a';c.fillRect(0,0,1672,941)}
}
function glow(c,x,y,s=1){
 c.save();c.globalCompositeOperation='lighter'
 shade(c,x,y,44*s,'#ff872c9c',.65);shade(c,x,y,20*s,'#ff9d32c9')
 line(c,[[x-6*s,y],[x+6*s,y]],'#fffbc9',4*s);c.restore()
}
function railing(c,p,pt,a,b,s){
 if(!p.rail)return
 let len=Math.hypot(b[0]-a[0],b[1]-a[1])
 let n=Math.ceil(len/4.8),wood=p.rail===3
 const point=(i,h)=>pt(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,h*s)
 for(let i=0;i<n;i++){
   let q=[point(i,5),point(i+1,5),point(i+1,114),point(i,114)]
   if(p.rail===1){
    let g=c.createLinearGradient(q[3][0],q[3][1],q[1][0],q[1][1])
    g.addColorStop(0,'#d6f2f13d');g.addColorStop(.33,'#c9f3ff26');g.addColorStop(.39,'#e6f9f952');g.addColorStop(.52,'#fafaff30');g.addColorStop(1,'#34474950')
    poly(c,q,g,'#d6fffe99',2)
   }else if(wood){
    for(let j=1;j<=8;j++)line(c,[point(i+j/9,9),point(i+j/9,114)],'#70391e',6*s)
   }else for(let j=1;j<=7;j++)line(c,[point(i,j*14),point(i+1,j*14)],'#293638cc',1.75*s)
 }
 for(let h of [6,114]){
   line(c,[point(0,h),point(n,h)],wood?'#60331d':'#141817',7*s)
   line(c,[point(0,h+3),point(n,h+3)],wood?'#d19554':'#635852',2.3*s)
 }
 for(let i=0;i<=n;i++){
   const [x,y,k]=point(i,0),w=11*s*k
   c.fillStyle=wood?'#4c2a1b':'#171b1c';c.fillRect(x-w*.91,y-5,w*1.8,7)
   c.fillRect(x-w/2,y-120*s*k,w,120*s*k)
   c.fillStyle=wood?'#a86637':'#3e403d';c.fillRect(x-w/2,y-120*s*k,w*.4,119*s*k)
   c.fillRect(x-w*.68,y-121*s*k,w*1.36,4)
 }
}
function beam(c,pt,a,b,width,color,top){
 let A=pt(...a),B=pt(...b)
 line(c,[A,B],color,width);line(c,[[A[0],A[1]-width*.32],[B[0],B[1]-width*.32]],top,width*.23)
}
function roof(c,p,pt,s,night){
 if(!p.things.shade)return
 let x=p.w*.55,y=Math.min(p.d*.72,11),z=258*s
 for(let a of [0,x])for(let b of [0,y])beam(c,pt,[a,b,0],[a,b,z],17*s,'#613019','#b97345')
 for(let b of [0,y])beam(c,pt,[-.5,b,z],[x+.5,b,z],20*s,'#572a14','#ab663b')
 for(let i=0;i<=10;i++){
   const a=i*x/10
   beam(c,pt,[a,-.5,z+14],[a,y+.55,z+14],11*s,'#663418','#c58550')
   if(night&&i%2===0){let [xx,yy]=pt(a,y,z-12);glow(c,xx,yy,.85*s)}
 }
}
// The foliage, table and chair sprites use alpha testing to keep the silhouettes crisp.
let furnitureAtlas
function atlas(img){
 if(furnitureAtlas)return furnitureAtlas
 let o=document.createElement('canvas');o.width=img.naturalWidth;o.height=img.naturalHeight
 let g=o.getContext('2d');g.drawImage(img,0,0)
 let rgba=g.getImageData(0,0,o.width,o.height)
 for(let i=3;i<rgba.data.length;i+=4)rgba.data[i]=clamp((rgba.data[i]-159)*3.2,0,255)
 g.putImageData(rgba,0,0);furnitureAtlas=o;return o
}
function drawItem(c,k,p,pt,s,img){
 let [a,b]=p.things[k],x=a*p.w,y=b*p.d,[u,v,f]=pt(x,y),d=items[k]
 let width=d[3]*70*s*f
 if(['table','chairs','flower','grill'].includes(k)){
   let i=['table','chairs','grill','flower'].indexOf(k),size=img.naturalWidth/2
   width*=[.78,.92,.96,1.15][i]
   let ratio=[.66,.69,.84,.88][i]
   c.drawImage(atlas(img),i%2*size,(i>>1)*size,size,size,u-width/2,v-width*ratio,width,width)
   return
 }
 let w=d[3]*.5,h=d[4]*.5,z=(k==='bench'?53:109)*s
 const face=(q,color)=>poly(c,q.map(j=>pt(...j)),color,'#532d19',1)
 if(k==='bench'){
   for(let l of [x-w+.36,x+w-.36])for(let g of [y-h+.1,y+h-.1])beam(c,pt,[l,g,0],[l,g-h*.2,z],12*s,'#462614','#b7763b')
 }else{
   face([[x-w,y-h,0],[x-w,y+h,0],[x-w,y+h,z],[x-w,y-h,z]],'#402c21')
   face([[x-w,y+h,0],[x+w,y+h,0],[x+w,y+h,z],[x-w,y+h,z]],k==='bar'?'#ac622d':'#59514b')
   for(let i=1;i<=(k==='bar'?24:3);i++){
    let X=x-w+i*(2*w)/(k==='bar'?25:4)
    beam(c,pt,[X,y+h,0],[X,y+h,z],2,'#362318','#352110')
   }
 }
 face([[x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z]],k==='kitchen'?'#d3cec2':'#c88141')
 beam(c,pt,[x-w,y+h,z],[x+w,y+h,z],9*s,'#67351c','#e9ac72')
 if(k==='bench'){
  for(let i=0;i<=2;i++)beam(c,pt,[x-w,y-h,z+i*15*s],[x+w,y-h,z+i*15*s],12*s,'#8d4c25','#cd854f')
 }else if(k==='bar'){
  let top=z+101*s
  for(let l of [x-w,x+w])beam(c,pt,[l,y,z],[l,y,top],8*s,'#664425','#d59b54')
  for(let i=0;i<=42;i++){
   let u=(2*i/42-1)
   beam(c,pt,[x+w*u,y-h,top+27*s],[x+(w+.4)*u,y+h+.35,top-12*s],9*s,['#bc8441','#e3ac62','#d19345'][i%3],'#e8c076')
  }
 }else{
   face([[x-1.2,y-.6,z+1],[x+.7,y-.6,z+1],[x+.7,y+.6,z+1],[x-1.2,y+.6,z+1]],'#383b3d')
   for(let l=0;l<12;l++)beam(c,pt,[x-1+l*.14,y-.6,z+3],[x-1+l*.14,y+.6,z+3],1,'#dcdede','#dadada')
 }
}

function makeView(canvas,p,opt={}){
 const {pt,unit:s,max}=camera(p),{night=false,stage=1,selected=[],shape=false}=opt
 const c=canvas.getContext('2d'),{d,w}=p
 const house=asset(yards[p.yard]),img=asset('furniture')
 c.save();c.setTransform(canvas.width/1672,0,0,canvas.height/941,0,0);c.lineJoin='round'
 c.drawImage(house,0,0,1672,941)
 if(night){c.fillStyle=p.yard===3?'#04132a44':'#03152d9e';c.fillRect(0,0,1672,941)}
 if(stage<=0){c.restore();return}
 let vertices=outline(p),q=vertices.map(v=>pt(...v))
 const edge=(a,b,h0,h1,clr)=>{
    let face=[pt(...a,h0),pt(...b,h0),pt(...b,h1),pt(...a,h1)]
    poly(c,face,clr,'#291205a0',1)
    if(h0-h1>6){
      c.save();poly(c,face);c.clip();c.globalAlpha=.39
      const v=asset('cedar'),u=[[0,4],[1200,4],[1200,73],[0,73]]
      for(const ids of [[0,1,2],[0,2,3]])tri(c,v,ids.map(n=>u[n]),ids.map(n=>face[n]))
      c.restore()
    }
   }
 c.save();c.shadowBlur=19;c.shadowOffsetY=12;c.shadowOffsetX=-15;c.shadowColor='#0e0c02ba'
 poly(c,q.map(([x,y])=>[x,y+53*s]),'#151404a9');c.restore()
 const side=['#824223','#482314','#706b61','#6a412d'][p.wood]
 for(let i=1;i<q.length;i++){
   const a=vertices[i],b=vertices[(i+1)%q.length]
   edge(a,b,-54*s,0,side);edge(a,b,-53*s,-43*s,'#28140566');edge(a,b,-10*s,-5*s,'#33170d80')
   if(p.things.lights&&i>1)for(let j=0;j<2;j++){
     if(Math.abs(a[0]-b[0])<4)continue
     let [x,y]=pt(a[0]+(.15+j*.7)*(b[0]-a[0]),a[1],-24*s)
     glow(c,x,y,s*(night?1.45:.84))
   }
 }
 c.save();poly(c,q,'#352011');c.clip()
 if(stage<.64){
   for(let i=0;i<w;i+=1.5)beam(c,pt,[i,0,0],[i,max,0],13*s,'#86401d','#d6985e')
   c.beginPath();c.rect(0,0,1672,Math.max(0,(stage-.12)/.52)*941);c.clip()
 }
 mesh(c,p,pt,max)
 if(p.shape===3)edge([0,d*.59],[w,d*.59],0,-25*s,'#482011')
 sunlight(c,night)
 if(p.pattern){poly(c,q,null,'#271509ad',33*s);poly(c,q,null,'#895435',4*s)}
 const keys=Object.keys(p.things).filter(k=>items[k][3]).sort((a,b)=>{let [u,v]=p.things[a],[x,y]=p.things[b];return pt(w*u,d*v)[1]-pt(w*x,d*y)[1]})
 if(stage>.62){
  for(let k of keys){
    let [x,y]=p.things[k],a=pt(x*w,y*d)
    shade(c,a[0]-15,a[1]+9,items[k][3]*s*40,'#170b05dc',.37)
    if(selected.includes(k)){
     c.strokeStyle='#ffce54';c.lineWidth=6;c.setLineDash([12,7]);c.beginPath()
     c.ellipse(a[0],a[1],items[k][3]*s*36,items[k][4]*s*17,-.15,0,PI*2);c.stroke();c.setLineDash([])
    }
  }
  if(p.things.shade)for(let i=0;i<=10;i++)line(c,[pt(w*.055*i,0),pt(w*.055*i,d*.85)],'#39220a45',11*s)
 }
 c.restore()
 const center=stepX(p)*w,y=stepY(p),half=Math.min(2.75,w*.175)
 if(stage>.5)for(let i=2;i>=0;i--){
   const a=y+.66*i,b=a+.66,z=-(i+1)*14*s
   edge([center-half,b],[center+half,b],z,z-15*s,side)
   edge([center-half,a],[center-half,b],z,z-15*s,'#4a2616')
   poly(c,[pt(center-half,a,z),pt(center+half,a,z),pt(center+half,b,z),pt(center-half,b,z)],night?'#70462f':['#c68247','#864b29','#a09a91','#996248'][p.wood],'#492615',2)
   let f=[pt(center-half,a,z),pt(center+half,a,z),pt(center+half,b,z),pt(center-half,b,z)]
   let uv=[[0,7],[1200,7],[1200,68],[0,68]]
   c.save();c.globalAlpha=.46
   for(let ids of [[0,1,2],[0,2,3]])tri(c,asset('cedar'),ids.map(n=>uv[n]),ids.map(n=>f[n]))
   c.restore();line(c,[pt(center-half,b,z),pt(center+half,b,z)],'#f2c195',2)
   for(let j of [-1,1])if(p.things.lights){let [x0,y0]=pt(center+half*.54*j,b,z-7*s);glow(c,x0,y0,s*(night?1.4:.83))}
 }
 if(stage>.68){
   railing(c,p,pt,[w*.75,0],[w,0],s);railing(c,p,pt,[w,0],[w,reach(p,1)],s)
   if(p.shape===2)railing(c,p,pt,[w,d-2],[w-2,d],s)
   c.save();if(night)c.filter='brightness(0.78) saturate(.85)'
   for(let i=0;i<keys.length;i++)if(stage>.7+.15*(i/keys.length))drawItem(c,keys[i],p,pt,s,img)
   c.restore()
   if(stage>.85)roof(c,p,pt,s,night)
   if(night&&p.things.lights){
    c.save();c.globalCompositeOperation='lighter'
    for(let x of [.1,.9]){let a=pt(w*x,d*.72);shade(c,a[0],a[1],230,'#fb88285a',.5)}
    c.restore()
   }
 }
 if(shape){
   if(p.shape!==4&&p.d<24){
     const v=p.steps===1?.67:p.shape===1?.51:.45,z=p.shape===2?2:0,base=reach(p,v+.06)
     let box=[pt(w*v,base),pt(w-z,base),pt(w-z,base+2),pt(w*v,base+2)]
     poly(c,box,'#007b7077','#cafff8',2)
     for(let i=1;i<6;i++){
       const x=w*v+i/6*(w*(1-v)-z)
       line(c,[pt(x,base),pt(x,base+2)],'#c4fff79e',1.8)
     }
     line(c,[pt(w*v,base+1),pt(w-z,base+1)],'#c4fff79e',1.8)
     c.setLineDash([15,10]);poly(c,box,null,'#ffffff',4)
   }else{c.setLineDash([13,9]);poly(c,q,null,'#c9fff4',4)}
 }
 c.restore()
}
function positions(p){
 const {pt}=camera(p),X=p.steps===1?.81:p.shape===1?.76:.72
 return [['w',...pt(p.w,p.d*.53)],...p.shape===4?spans(p).map((d,i)=>['e'+i,...pt(p.w*(i+.5)/4,d)]):[['d',...pt(p.w*X,reach(p,X)+1.9)]]]
}
function traceRoute(canvas,p,path,t){
 const c=canvas.getContext('2d'),{pt}=camera(p)
 c.clearRect(0,0,1672,941)
 if(!path?.length)return
 const q=path.map(([x,y])=>pt(x,y,6))
 c.save();c.lineCap='round';line(c,q,'#064834bc',14);c.setLineDash([4,14]);line(c,q,'#deffee',6)
 c.setLineDash([]);const [x,y]=q[Math.floor(t*(q.length-1))]
 c.fillStyle='#fff';c.beginPath();c.arc(x,y,12,0,PI*2);c.fill();c.strokeStyle='#24be9b';c.lineWidth=5;c.stroke()
 c.restore()
}
