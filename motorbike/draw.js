const world=$('world'),ctx=world.getContext('2d',{alpha:false,willReadFrequently:true}),PI=Math.PI;
let W,H,S,dpr,c=ctx;
function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,1.7,Math.sqrt(1450000/(W*H)));world.width=W*dpr;world.height=H*dpr;S=Math.min(W/(W<H?13:24),H/16.4)}
resize();window.addEventListener('resize',resize);
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function line(x,y,u,v,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function poly(col,...p){c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
function shade(col,t){let n=parseInt(col.slice(1),16);return 'rgb('+[n>>16,n>>8&255,n&255].map(a=>Math.floor(a*t)).join(',')+')'}
function cube(x,y,w,h,d,col){
box(x,y,w,h,col);poly(shade(col,.65),x+w,y,x+w+d,y-d,x+w+d,y+h-d,x+w,y+h);poly(shade(col,1.35),x,y,x+d,y-d,x+w+d,y-d,x+w,y)}
function part(x,y,a,b,w,col){
let l=Math.hypot(a-x,b-y);c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x));box(-w*.2,-w*.5,l+w*.4,w,'#10172b');box(-w*.12,1-w/2,l+w*.24,w-2,col);box(0,1-w/2,l,w*.23,shade(col,1.34));box(0,w*.19,l,w*.19,shade(col,.66));c.restore()}
function rider(x,y,z,ang,turn,gear,act=0,pose=0,bob=0){
c.save();c.translate(x,y);c.scale(z,z);c.rotate(ang);
let [paint,suit,head]=gear,blk='#10172b',steel='#8193ab',white='#f4f8ff',dark=shade(paint,.54);
function tire(x){
c.save();c.translate(x,0);c.rotate(turn);
for(let i=0;i<18;i++){c.rotate(PI/9);box(-3.5,17,7,5,blk);box(-3.5,20,5,2,'#394155')}
dot(0,0,20,blk);dot(0,0,17,'#343d51');dot(0,0,15,paint);dot(0,0,13,blk);
for(let i=0;i<10;i++){c.rotate(PI/5);line(-2,0,3,13,1.4,'#b2c7df')}
dot(0,0,7,steel);dot(0,0,4,blk);c.restore()}
tire(-36);tire(36);
part(-36,0,-3,-6,7,steel);part(-31,-2,-6,-25,5,'#ffb118');part(35,0,21,-43,7,'#ffb516');part(36,0,31,-17,5,white);
part(-9,-3,13,-5,10,blk);part(13,-6,20,-29,6,steel);part(-6,-5,-18,-26,5,paint);
cube(-9,-21,17,16,3,'#5e718e');for(let j=0;j<3;j++)box(-6,-20+j*4,16,2,'#adb9c8');dot(-4,-9,7,blk);dot(-4,-9,5,steel);
part(-46,-27,-22,-24,6,steel);
poly(dark,-55,-33,-20,-30,11,-37,24,-33,12,-16,-18,-18);
poly(paint,-55,-35,-27,-34,-5,-33,12,-40,25,-34,9,-19,-26,-21);
poly(white,-38,-31,-8,-29,-13,-19,-28,-22);poly(blk,-24,-35,11,-39,4,-31,-21,-30);
poly(white,5,-32,23,-34,17,-29,1,-26);poly(paint,17,-29,38,-33,51,-29,28,-27,19,-23);poly(white,17,-43,26,-44,31,-31,21,-31);
part(22,-40,14,-48,4,blk);
let f=act===2?pose:0,h=act===1?pose:0;
let hx=-14-24*f,hy=-39-16*f-bob,neck=-2-12*f-9*h,ny=-61+5*f-5*h-bob;
part(hx,hy,neck,ny,21,suit);part(hx,hy-1,neck-1,ny+5,12,suit);
part(hx,hy,hx+(neck-hx)*.25,hy+(ny-hy)*.25,20,blk);
let kneeX=2-61*f,kneeY=-28-27*f,footX=-7-70*f,footY=-12-47*f;
part(hx,hy,kneeX,kneeY,13,'#28334b');part(kneeX,kneeY,footX,footY,11,white);part(kneeX,kneeY,kneeX-2,kneeY+5,11,suit);
part(footX-3,footY,footX+7,footY+2,8,white);
let elbowX=2-27*h-13*f,elbowY=-46-23*h-6*f;
part(neck,ny+1,elbowX,elbowY,11,suit);part(elbowX,elbowY,15-52*h,-48-39*h,8,white);
cube(11-52*h,-52-39*h,8,8,2,'#27334b');
c.save();c.translate(neck+5,ny-14);c.rotate(.14-.25*h);
box(-15,-12,32,26,blk);cube(-15,-12,29,23,3,head);box(-16,-6,29,5,white);box(-15,-5,23,3,blk);
box(-8,-10,5,4,shade(head,1.3));cube(0,-8,17,12,2,blk);box(3,-6,14,8,'#ff8a02');box(4,-6,13,4,'#ffcd03');poly(white,5,-6,9,-6,5,0,3,0);
cube(-1,-13,23,4,2,head);cube(6,5,13,7,2,head);box(12,7,6,2,blk);box(-14,7,18,3,shade(head,.6));c.restore();c.restore()}
function rnd(i){let k=Math.sin(i*124.58+12.3)*43564.892;return k-Math.floor(k)}
function pine(x,y,z,winter){
c.save();c.translate(x,y);c.scale(z,z);
cube(-.16,-1.35,.32,1.38,.12,'#7e4a33');
for(let j=0;j<4;j++){let b=1.05-j*.22;cube(-b,-1.55-j*.58,b*2,.74,b*.32,['#14624c','#198051','#369c3d','#66b638'][j]);if(winter)cube(-b,-1.66-j*.58,b*2,.23,b*.32,'#def7ff')}
c.restore()}
function flag(x,y,finish){
box(x,y-3.1,.075,3.1,'#4f3b30');box(x-.04,y-3.23,.15,.18,'#ffce34');
for(let a=0;a<6;a++)for(let b=0;b<4;b++)box(x+.07+a*.24,y-3.03+b*.24+.05*Math.sin(a*1.3),.25,.25,(a+b)%2?'#f8fcff':finish?'#ff432c':'#151d36')}
function draw(){
c=ctx;c.setTransform(dpr*S,0,0,dpr*S,0,0);
let w=W/S,h=H/S,x=g.x,left=x-w*(W<H?.29:.31),base=h*(H<500?.71:W<H?.64:.735)+Math.max(0,g.y-h*.322)*.84;
let zone=Math.floor(g.landed/5)%3,winter=zone===1,dusk=zone===2;
let sky=c.createLinearGradient(0,0,0,h*.69);
sky.addColorStop(0,dusk?'#7451c3':winter?'#3676dc':'#147ef4');sky.addColorStop(.64,dusk?'#ff9d70':'#76d7ff');sky.addColorStop(1,dusk?'#ffdc7e':'#fff7cc');box(0,0,w,h,sky);
let horizon=h*.58+(base-h*.72)*.36;
box(w*.77,h*.16,1.55,1.55,'#fffde4');box(w*.77-.23,h*.16-.23,2,2,'#fffee339');
for(let i=Math.floor(x/80)-1;i<(x*.1+w+8)/8;i++){
let xx=i*8-x*.1,yy=.8+rnd(i)*h*.19;
box(xx,yy,4,.6,'#ffffffd9');box(xx+.8,yy-.56,1.8,.6,'#ffffffd9');box(xx+.8,yy+.6,3.3,.22,'#def3ff88')}
for(let j=0;j<2;j++){
let off=x*(j?.16:.08);
for(let i=Math.floor(off/.65);i<(w+off)/.65;i++){
let xx=i*.65-off,level=Math.floor((Math.sin(i*.19+j*4)+Math.sin(i*.38)+2)*1.55+rnd(i)*1.7);
let yy=horizon-(j?0:1)-level*.56;
box(xx,yy,.665,h,dusk?(j?'#835484':'#c38791'):(j?'#498ec2':'#87c5ed'));
box(xx,yy,.3,4,'#ffffff14');if(level>5&&!j)box(xx,yy,.665,(level-5)*.53,'#e2f7ff')
}}
let off=x*.38;
for(let i=Math.floor(off/1.65)-1;i<(w+off)/1.65+2;i++){
let xx=i*1.65-off,yy=horizon-Math.round(2+Math.sin(i*.41)*2+1.6*rnd(i))*.68;
cube(xx,yy,1.66,8,.48,winter?'#658aba':'#537683');box(xx+.24,yy+1,.43,1.8,'#ffffff25');
cube(xx,yy,1.66,.37,.48,winter?'#ecfaff':'#7dcc3c');
if(i%14===3){box(xx,yy,1.53,6,'#41d0fa');for(let k=0;k<5;k++)box(xx+.3*k,yy+(k+g.t*3)%3,.14,1.3,'#adf3ff')}
else if(rnd(i+4)>.34)pine(xx+.63,yy,.5+rnd(i)*.58,winter)}
box(0,horizon,w,h,'#23b3da');for(let i=0;i<50;i++)box((w*2+((rnd(i)*w-x*.62)%w))%w,horizon+rnd(i+30)*3,rnd(i)*2,.06,'#a0f3ff');
let start=Math.floor(left)-2,end=Math.ceil(left+w)+3;
for(let i=start;i<end;i++){
let xx=i-left,yy=base-.35-Math.round(rnd(i)*1.3)*.34;
cube(xx,yy,1.02,7,.34,winter?'#dcf8ff':'#82cd3b');
if(i%7===0)pine(xx,yy,.8+rnd(i+7)*.88,winter);
if(i%4===1)for(let k=0;k<3;k++){box(xx+k*.3,yy-.36,.08,.36,'#238139');box(xx+k*.3-.05,yy-.42,.18,.18,k?'#ff5235':'#ffef4e')}}
c.save();c.translate(-left,base);
for(let r of g.ramps){
if(r.p<start-4||r.p>end+12)continue;
flag(r.p,-r.h-.4,false);
let xx=r.p-r.len-2;
box(xx,-1.9,.15,2,'#6f4632');box(xx-.7,-2.3,1.6,.92,'#1c2736');
for(let k=-.49;k<.56;k+=.52)poly('#ffdb23',xx+k,-2.17,xx+k+.27,-2.17,xx+k+.52,-1.84,xx+k+.27,-1.51,xx+k,-1.51,xx+k+.23,-1.84)
}
for(let i=start;i<end;i++){
let y=-ground(i),v=-ground(i+1);
box(i,Math.max(y,v),1.012,Math.max(1,h-Math.min(y,v)),['#884829','#985332','#8b4c2b'][Math.floor(rnd(i)*3)]);
for(let k=0;k<8;k++)box(i+rnd(i*9+k)*.8,1+rnd(i*8-k)*5,.24+rnd(k)*.15,.24,k%2?'#63351e66':'#e9a9695c');
let top=winter?'#c9efff':'#73bf20';
poly('#63331f',i,y,i+1.02,v,i+1.02,v+.86,i,y+.86);
poly(top,i,y,i+1.02,v,i+1.02,v+.51,i,y+.51);
box(i+.16,y+.22,.28,.46,top);
poly('#ffca78',i,y-.53,i+1.02,v-.53,i+1.02,v+.12,i,y+.12);
poly(i%2?'#db893f':'#e59346',i,y-.46,i+1.02,v-.46,i+1.02,v,i,y);
for(let k=0;k<3;k++)box(i+k*.3,y+(v-y)*k*.3-.12-rnd(i+k)*.31,.17,.065,k?'#ac5e2d':'#ffe4a2')}
let sh=1.59/(1+g.y*.14);box(x-sh,-ground(x)-.08,sh*2,.15,'#54271899');
for(let p of g.dust)box(p.x,-p.y,p.z,p.z,p.col);
let prog=g.trick?Math.min(1,g.trick.t/g.trick.d):0,act=g.trick?.a||0;
rider(x,-g.y-.58,.028,(g.air?-.32*Math.max(0,g.vy/12):-Math.atan((ground(x+.93)-ground(x-.93))/1.86))-(act===3?2*PI*prog:0),x*1.72,colors(),act,Math.sin(PI*prog),Math.sin(g.t*14)*1.1);
c.restore()}
