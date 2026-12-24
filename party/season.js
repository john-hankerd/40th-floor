import {seasonAt} from './calendar.js';
import {hat,defs,repeat,use} from './decor.js';

const designs={
  christmas:['snow','#def8ff','#ffe7a4'], winter:['snow','#fff','#d9f8ff'],
  newyear:['fireworks','#ffcf68','#b5eaff'], valentine:['heart','#ef4873','#fffbe7'],
  spring:['flower','#fffef1','#ffe449'], easter:['flower','#fff6cc','#fff'],
  summer:['spark','#fffbea','#fff'],fall:['leaf','#e75c2c','#ef9522'],halloween:['spark','#ffd766','#c990ff']
};
function side(s,right){
  if(s==='christmas'||s==='winter'){
    const pine=s==='christmas'?'decorated':'pine';
    return use('pine',32,239,1.04)+use('pine',218,259,.64)+use(pine,119,276,right?1.11:1.24)
      +(s==='winter'?use('snowman',201,293,.78):use('parcel',182,287,.98,-7,'#ff4f54')+use('parcel',240,301,.71,8,right?'#15be9b':'#a689ff'));
  }
  if(s==='newyear')return use('fireworks',123,119,2.65,0,'#ffcc52')+use('fireworks',248,200,1.33,0,'#fa91db')+use('spark',35,229,1.4,0,'white');
  if(s==='summer')return use('palm',103,266,1.04,12)+use('ball',206,294,.98,15);
  if(s==='fall'||s==='halloween'){
    const object=s==='halloween'?'jack':'pumpkin';
    return use('leaf',36,201,2,-24,'#ed6b27')+use(object,89,278,1.55,-7,'#ff8c26')+use(object,168,288,1.08,8,'#ffbd45')+use('leaf',222,274,1.2,25,'#f36137');
  }
  if(s==='valentine'){
    return [[75,110,-14],[199,160,18],[136,208,-9]].map(([a,b,tilt],i)=>`<path d="M${a} ${b} Q${a-30} ${b+50} 116 321" stroke-width="3" fill="none"/>`+use('heart',a,b,2.8,tilt,['#ff5582','#ff9588','#e84069'][i])).join('');
  }
  return use('daisy',53,262,1.03,-14,'#fff')+use('daisy',90,277,1.38,8,right?'#ffbf3c':'#ff89b3')+
    (s==='easter'?use('egg',144,292,1.23,-16,'#fa8fba')+use('egg',208,295,1,19,'#62dbd2'):use('daisy',147,292,.94,15,'#ffed78')+use('daisy',220,305,.74,3,'#fff'));
}
function lights(){
  return `<div class="lights"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" width="100%" height="100%"><path d="M0 -6Q250 110 500 -6Q750 110 1000 -6" fill="none" stroke="#112b34" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>${
    repeat(24,i=>{
      const f=(i%12+.5)/12, y=-6+232*f*(1-f);
      return `<i style="left:${100*(i+.5)/24}%;top:${y}%;transform:rotate(${18-36*f}deg);color:${['#ff6565','#ffd94c','#70ffbf','#ff9866','#95ceff'][i%5]}"></i>`;
    })
  }</div>`;
}
function sky(s){
  const [motif,c,d]=designs[s];
  let seed=314;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const snowy=motif==='snow';
  const flakes=repeat(80,i=>{
    const x=(i%10+.1+.8*rand())*10,y=(Math.floor(i/10)+.1+.8*rand())*12.5;
    const large=i%3===0,diameter=large?19+rand()*18:4+rand()*10;
    if(x>30&&x<70&&y>12&&y<86)return '';
    return `<svg class="mote${snowy?' drift':''}" style="left:${x}%;top:${y}%;width:${diameter}px;opacity:${.32+rand()*.58};animation-delay:-${rand()*12}s" viewBox="-26 -26 52 52" stroke-linecap="round">${!large&&snowy?`<circle r="${8+rand()*10}" fill="#fff"/>`:use(i%4?motif:'spark',0,0,motif==='fireworks'?.58:1,rand()*46-23,i%2?c:d)}</svg>`;
  });
  return `<svg width="0" height="0"><defs>${Object.entries(defs).map(([k,v])=>`<g id="pf-${k}">${v}</g>`).join('')}</defs></svg>${flakes}
    ${s==='christmas'?lights():''}
    <svg class="banks" viewBox="0 0 1000 130" preserveAspectRatio="none">
      <path fill="var(--hill)" d="M0 12Q175 8 335 76T677 76Q881 0 1000 15V130H0Z"/>
      <path fill="var(--bank)" d="M0 44Q140 22 355 95Q486 129 675 85Q920 30 1000 58V130H0Z"/>
    </svg>
    ${[false,true].map(right=>`<svg class="scene ${right?'east':'west'}" viewBox="0 0 320 320" stroke="#221943" stroke-linejoin="round" stroke-linecap="round" stroke-width="4" fill="none">${side(s,right)}</svg>`).join('')}`;
}
function updateSeason(now){
  const root=document.documentElement;
  const s=seasonAt(now);
  if(root.dataset.season!==s){
    root.dataset.season=s;
    document.getElementById('sprinkles').innerHTML=sky(s);
    document.querySelector('meta[name="theme-color"]').content=getComputedStyle(root).getPropertyValue('--sky').trim();
  }
  const topper=document.querySelector('.season-hat');
  if(topper && topper.dataset.style!==s){
    topper.innerHTML=hat[s];
    topper.dataset.style=s;
  }
}

export {updateSeason};
