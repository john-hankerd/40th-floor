const categories=['Upgrades','Bikes','Uniforms','Helmets'],tricks=['Jump','No Hands','Superman','Backflip'],durations=[0,.45,.64,.84],awards=[0,80,140,200];
const items=[
[['Launch springs','#7cdd2a',250,'Jump higher'],['Turbo engine','#ff8829',400,'More speed and lift'],['Light frame','#40cbff',500,'Faster tricks']],
[['Red Rocket','#f02626',0,'Starter bike'],['Blue Bolt','#1e80ff',750,'+8% speed'],['Lime Lightning','#86df17',1400,'+10% jump power'],['Gold Rush','#ffbd00',2600,'+15% points']],
[['Team Red','#ef2636',0],['Ice Rider','#2bbaff',260],['Neon Racer','#abff27',420],['Galaxy Pro','#ab45fd',660]],
[['Fire Red','#fa2326',0],['Midnight','#34425d',200],['Ocean Blue','#1abfea',340],['Sunburst','#ffb511',550]]];
let save={money:0,best:0,levels:[0,0,0],owned:['1-0','2-0','3-0'],gear:[0,0,0],sound:true};
try{Object.assign(save,JSON.parse(localStorage.getItem('motoFrenzy-v1')||'{}'))}catch{}
let g,mode='home',modal='',tab=0,audioCtx,engine,vol,toastUntil=0;
function colors(){return save.gear.map((n,i)=>items[i+1][n][1])}
function refresh(){
$('money').textContent=save.money.toLocaleString();$('record').textContent=save.best.toLocaleString();
$('sound').innerHTML='<i>'+icon(save.sound?'sound':'mute')+'</i>';$('sound').setAttribute('aria-label',save.sound?'Mute sound':'Enable sound');
try{localStorage.setItem('motoFrenzy-v1',JSON.stringify(save))}catch{}
}
refresh();
function soundOn(){try{if(!audioCtx){
audioCtx=new (window.AudioContext||window.webkitAudioContext)();engine=audioCtx.createOscillator();engine.type='sawtooth';vol=audioCtx.createGain();vol.gain.value=0;engine.connect(vol);vol.connect(audioCtx.destination);engine.start()}
if(audioCtx.state==='suspended')audioCtx.resume()}catch{}}
function tone(hz,end,len=.15,delay=0,type='square'){
if(!save.sound||!audioCtx)return;let a=audioCtx,o=a.createOscillator(),v=a.createGain(),t=a.currentTime+delay;
o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
v.gain.setValueAtTime(.048,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);
o.connect(v);v.connect(a.destination);o.start(t);o.stop(t+len)}
function hush(){if(vol)vol.gain.setTargetAtTime(0,audioCtx.currentTime,.018)}
function dialog(key,title,html){
hush();modal=key;$('overlay').className=key;$('overlay').hidden=false;$('heading').innerHTML=title;$('inside').innerHTML=html;$('inside').parentNode.scrollTop=0;$('close').setAttribute('aria-label',key==='pause'?'Resume':'Close')}
function dismiss(){modal='';$('overlay').hidden=true;$('inside').innerHTML=''}
function home(){dismiss();hush();mode='home';$('app').dataset.mode=mode}
function closeDialog(){if(modal==='crash'||modal==='shop')home();else dismiss()}
$('close').onclick=closeDialog;
$('help').onclick=()=>{dialog('help','How to play','<p><b>1. Hit the ramp.</b> The bike drives itself. Tap Jump or press Space when the meter turns green. The closer to the edge, the higher you fly.</p><p><b>2. Do tricks.</b> Tap No Hands (1), Superman (2) or Backflip (3) in the air. Chain moves for bonus points. Lit buttons show what you have time to finish.</p><p><b>3. Land clean.</b> Finish every move before touching down. Get 20 points per meter of height plus trick points. Each landing banks your points for the garage.</p><div class="pair"><button class="big green" id="go">Let’s ride</button></div>');$('go').onclick=start}
$('sound').onclick=()=>{soundOn();save.sound=!save.sound;hush();refresh();tone(450,830)};
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)$('full').style.display='none';
$('full').onclick=async()=>{try{if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);else await(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement)}catch{$('full').style.display='none'}};
$('garage').onclick=()=>{tab=0;shop()};
function shop(note=''){
let html='<canvas id="rig" width="960" height="320" aria-label="Equipped bike and outfit"></canvas><div class="tabs">'+categories.map((cat,i)=>'<button data-tab="'+i+'" class="'+(i===tab?'active':'')+'">'+cat+'</button>').join('')+'</div>';
items[tab].forEach(([name,col,base,desc],i)=>{
let owns=save.owned.includes(tab+'-'+i),lvl=save.levels[i],price=tab?base:base*(lvl+1),active=tab?save.gear[tab-1]===i:lvl===3;
html+='<div class="row"><span class="swatch" style="background:'+col+'"></span><div class="desc">'+name+'<small>'+(tab?desc||'Rider style':desc+' · Level '+lvl+'/3')+'</small></div><button data-buy="'+i+'" '+(active?'disabled':'class="'+(owns||price<=save.money?'blue':'')+'"')+'>'+(active?(tab?'Equipped':'Maxed'):owns?'Equip':'<i>'+icon('coin')+'</i>'+price)+'</button></div>'});
html+='<div id="hint" aria-live="polite">'+(note||'Purchases equip automatically.')+'</div><div class="pair"><button class="big green" id="race">Play</button></div>';
dialog('shop','Garage <span id="balance"><i>'+icon('coin')+'</i>'+save.money.toLocaleString()+' PTS</span>',html);
$('race').onclick=start;
document.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>{tab=+el.dataset.tab;shop()});
document.querySelectorAll('[data-buy]').forEach(el=>el.onclick=()=>buy(+el.dataset.buy));
c=$('rig').getContext('2d');box(290,291,380,9,'#0a1c38');rider(480,230,2.73,0,0,colors());c=ctx
}
function buy(i){
let id=tab+'-'+i,owned=save.owned.includes(id),[name,col,price]=items[tab][i];if(owned)price=0;if(!tab)price*=save.levels[i]+1;
if(price>save.money){$('hint').textContent='Earn '+(price-save.money)+' more points to get '+name+'.';tone(220,120);return}
save.money-=price;if(!tab)save.levels[i]++;else{if(!owned)save.owned.push(id);save.gear[tab-1]=i}
refresh();tone(530,820);tone(790,1150,.2,.12);shop(name+(tab?' equipped!':' upgraded!'))}
function summary(){return '<div class="summary"><div>Run points<b>'+g.score.toLocaleString()+'</b></div><div>Landings<b>'+g.landed+'</b></div><div>Best air<b>'+g.high.toFixed(1)+' m</b></div></div>'}
function pause(){if(mode!=='ride'||modal)return;dialog('pause','Paused',summary()+'<div class="pair"><button id="exit" class="big blue">Menu</button><button class="big green" id="resume">Resume</button></div>');$('exit').onclick=home;$('resume').onclick=dismiss}
$('pause').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function crash(){tone(160,30,.6,0,'sawtooth');dialog('crash','Wipeout!', '<p>Finish your '+tricks[g.trick.a]+' before landing. You kept all points from earlier jumps.</p>'+summary()+'<div class="pair"><button class="big blue" id="shop">Garage</button><button class="big green" id="retry">Ride again</button></div>');$('retry').onclick=start;$('shop').onclick=$('garage').onclick}
function addRamp(){let last=g.ramps.at(-1)?.p||0,n=g.count++;
g.ramps.push({p:n?last+46+Math.floor(rnd(n)*8):24,h:[2.6,3,2.3,2.8,3.4][n%5],len:7+Math.floor(rnd(n+3)*3)})}
function ground(x){for(let r of g.ramps){if(x<r.p-r.len)return 0;if(x<=r.p)return r.h*(1-(r.p-x)/r.len)**1.5;if(x<r.p+4)return r.h*(1-(x-r.p)/4)}return 0}
function start(){
soundOn();dismiss();mode='ride';$('app').dataset.mode=mode;g={x:0,y:0,t:0,score:0,landed:0,high:0,air:false,trick:null,ramps:[],dust:[],count:0,boost:0,
speed:(9.4+.55*save.levels[1])*(save.gear[0]===1?1.08:1),vy:0,combo:0,bank:0,peak:0};for(let i=0;i<5;i++)addRamp();
$('toast').textContent='';toastUntil=0;score();hud();draw();tone(270,620,.3);last=performance.now()}
$('play').onclick=start;
function score(){$('score').querySelector('span').textContent=g.score.toLocaleString()}
function toast(s,secs=.75){$('toast').textContent=s;toastUntil=g.t+secs}
function next(){return g.ramps.find(r=>r.p>g.x)}
function remaining(){return (g.vy+Math.sqrt(g.vy*g.vy+24*g.y))/12}
function duration(a){return durations[a]*(1-.075*save.levels[2])}
function input(a){
if(mode!=='ride'||modal)return;
if(a===0){
if(g.air||g.boost)return;
let d=next().p-g.x;if(d>next().len+.05){toast('Wait for green',.45);return}
g.boost=Math.max(.01,1-d/next().len);tone(180,520,.18);toast(g.boost>.7?'Perfect!':'Boost!',.56)}
else if(g.air&&!g.trick){g.trick={a,t:0,d:duration(a)};tone(350,950,.31,0,'triangle');toast(tricks[a],.36)}
}
const buttons=[0,1,2,3].map(i=>document.querySelector('[data-act="'+i+'"]'));
buttons.forEach((b,a)=>{b.onpointerdown=e=>{e.preventDefault();input(a)};b.onclick=e=>{if(e.detail===0)input(a)}});
window.addEventListener('keydown',e=>{
if(e.repeat)return;let k=e.code;
if(k==='Escape'||k==='KeyP'){if(modal)closeDialog();else pause();return}
if(e.target.tagName==='BUTTON'&&k==='Enter')return;
if(k==='Space'||k==='ArrowUp'||k==='Enter'){e.preventDefault();if(modal==='pause')dismiss();else if(modal==='crash'||(!modal&&mode==='home'))start();else input(0);return}
let a=['Digit1','Digit2','Digit3'].indexOf(k)+1||['KeyA','KeyS','KeyD'].indexOf(k)+1;if(a)input(a)});
function dust(n,burst){
for(let i=0;i<n;i++)g.dust.push({x:g.x-.95,y:g.y+.17,vy:Math.random()*(burst?6:3),vx:-Math.random()*6,z:.08+Math.random()*.16,col:['#f1b35f','#935328','#ffd685','#ffecb2'][i%4]})}
function land(){
g.y=0;g.air=false;
if(g.trick){crash();return}
dust(24,true);let points=Math.round((20*g.peak+g.bank)*(save.gear[0]===3?1.15:1));g.score+=points;save.money+=points;save.best=Math.max(save.best,g.score);g.landed++;g.high=Math.max(g.high,g.peak);score();refresh();
toast((g.combo>1?g.combo+'× COMBO  ':'')+'+'+points+' PTS',1.16);tone(523,520,.19);tone(784,790,.23,.09);tone(1046,1050,.24,.17);g.boost=0}
function update(dt){
g.t+=dt;let r=next();g.x+=dt*g.speed;
if(g.ramps[0].p<g.x-60){g.ramps.shift();addRamp()}
if(!g.air){
g.y=ground(g.x);if(Math.random()<.54)dust(1,false);
if(g.x>=r.p){
g.air=true;g.y=r.h;g.peak=r.h;g.combo=0;g.bank=0;
g.vy=(7.5+r.h*.55+(g.boost?1.7+g.boost*2:0)+save.levels[0]*.46+save.levels[1]*.15)*(save.gear[0]===2?1.1:1);g.flight=remaining();dust(13,true);tone(230,700,.45,0,'triangle')}
}else{
g.vy-=12*dt;g.y+=g.vy*dt;g.peak=Math.max(g.peak,g.y);
if(g.trick){let m=g.trick;m.t+=dt;if(m.t>=m.d){g.combo++;g.bank+=awards[m.a]+50*(g.combo-1);g.trick=null;tone(690,1100,.15);toast(tricks[m.a]+' +'+(awards[m.a]+50*(g.combo-1)),.42)}}
if(g.y<=0){land();if(modal)return}
}
for(let p of g.dust){p.x+=dt*p.vx;p.vy-=dt*14;p.y+=p.vy*dt;p.z*=1-dt*1.5}g.dust=g.dust.filter(p=>p.y>0&&p.z>.04);
if(g.t>toastUntil)$('toast').textContent='';
if(vol&&save.sound){engine.frequency.value=(g.air?52:68)+Math.sin(g.t*20)*4+g.y*3;vol.gain.setTargetAtTime(g.air?.009:.02,audioCtx.currentTime,.03)}
}
const meter=document.querySelector('.bar div'),label=document.querySelector('#status strong');
function hud(){
let r=next(),d=r.p-g.x,ready=!g.air&&d<=r.len,t=g.air?remaining():0;
label.textContent=g.air?g.peak.toFixed(1)+' m  •  '+(g.trick?tricks[g.trick.a]:t>duration(1)?'Do a trick!':'Landing')+'  '+t.toFixed(1)+'s':g.boost?'Jump charged!':ready?'Jump now!':'Ramp in '+Math.ceil(d)+' m';
meter.style.width=100*Math.min(1,g.air?t/g.flight:Math.max(0,1-d/21))+'%';
meter.style.background=g.air?(t<duration(1)?'#ff6853':'#ffdb42'):ready?'#98ff17':'#5cbcff';
buttons.forEach((b,i)=>{b.classList.toggle('ready',i===0?ready&&!g.boost:g.air&&!g.trick&&t>=duration(i)+.04);b.classList.toggle('chosen',i===0?!!g.boost&&!g.air:g.trick?.a===i);b.style.opacity=(i?g.air:!g.air)?1:.65});
}
let last=0;
function frame(time){if(mode==='ride'&&!modal){let delta=Math.min(.125,Math.max(0,(time-last)/1000));while(delta>0&&!modal){let dt=Math.min(1/100,delta);update(dt);delta-=dt}hud();draw()}last=time;requestAnimationFrame(frame)}
requestAnimationFrame(frame);
