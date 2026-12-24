import {spots, filmFrame, preloadSpot} from './commercials.js';

const music=new Audio();
music.preload='none';
music.src=new URL('./halftime.wav',import.meta.url).href;
music.volume=.58;
let previewMode=false, soundOn=false, screen, frame=-1, elapsed, ad, paused, lastCheck;
const title=`<h1 class="sign"><span>Halftime</span> Message</h1>`;
const caseParts=`<div class="antenna"><i></i><i></i></div>
<div class="walnut">
  <div class="bezel"><div class="tube"></div></div>
  <div class="dials" aria-hidden="true"><b>40</b><i></i><i></i><div></div></div>
</div><div class="feet"></div>`;
function labelSound(){
  const b=screen?.querySelector('.volume');
  if(!b)return;
  b.setAttribute('aria-pressed',String(soundOn));
  b.textContent=soundOn?'♪ Sound on':'♪ Sound off';
}
function cue(){
  if(!soundOn||paused||elapsed>=20000||!screen||document.hidden){
    music.pause();
    return;
  }
  const position=Math.max(0,elapsed)/1000;
  if(Math.abs(music.currentTime-position)>.35)music.currentTime=position;
  if(elapsed<0)return;
  if(music.paused)music.play().catch(err=>{
    if(err.name==='AbortError'||!screen)return;
    soundOn=false;labelSound();
  });
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else lastCheck=null});
export function stopHalftime(){
  music.pause();
  screen=null;
}
export function showHalftime(app,id,hold,host){
  preloadSpot(id);
  ad=spots[id]||spots.popcorn;
  paused=!!hold;
  frame=-1;
  lastCheck=null;
  app.innerHTML=`<section class="broadcast" aria-label="Halftime Message">
    ${title}
    <div class="receiver">${caseParts}</div>
    <div class="tally"><span role="timer"></span><button type="button" class="volume" aria-label="Commercial sound"></button></div>
    ${paused?`<div class="hold" role="status">Game paused${host?'<button class="btn gold" data-act="resume">Resume game</button>':'<small>Waiting for the host</small>'}</div>`:''}
  </section>`;
  screen=app.querySelector('.broadcast');
  screen.querySelector('.volume').onclick=()=>{soundOn=!soundOn;labelSound();cue()};
  labelSound();
  if(paused||!soundOn)music.pause();
}
function draw(i,ms){
  const tube=screen.querySelector('.tube');
  if(i!==frame){
    frame=i;
    tube.innerHTML=filmFrame(ad,i);
    // Fit wider fallback fonts on phones without our preferred typefaces.
    for(const line of tube.querySelectorAll('text[data-max]')){
      if(line.getComputedTextLength()>Number(line.dataset.max)){
        line.setAttribute('textLength',line.dataset.max);
        line.setAttribute('lengthAdjust','spacingAndGlyphs');
      }
    }
  }
  // Anchor motion to the room clock on late joins, refreshes and resumes.
  for(const a of tube.getAnimations?.({subtree:true})||[]){
    const local=ms-i*5000;
    if(paused||ms>=20000){
      a.pause();a.currentTime=local;
    }else if(Math.abs(a.currentTime-local)>150){
      a.currentTime=local;
    }
  }
}
export function tickHalftime(ms){
  if(!screen)return;
  elapsed=ms;
  const intro=ms<0;
  screen.classList.toggle('intro',intro);
  if(!intro){
    const i=Math.min(3,Math.floor(ms/5000));
    if(i!==frame||lastCheck===null||ms-lastCheck>850)draw(i,ms);
    const t=screen.querySelector('[role=timer]');
    const label=paused?'Paused':`${previewMode?'Next':'Back'} in ${Math.ceil(Math.max(0,20000-ms)/1000)}s`;
    if(t.textContent!==label)t.textContent=label;
  }
  if(!intro&&(lastCheck===null||ms-lastCheck>850)){
    lastCheck=ms;cue();
  }
}
export function previewHalftime(app,controls){
  previewMode=true;
  document.body.className='playing halftime preview-tv';
  controls.innerHTML='<a class="chip" href="./">Back to game</a>';
  const ids=Object.keys(spots);
  const nav=document.createElement('nav');
  nav.className='spot-list';
  nav.setAttribute('aria-label','Commercial previews');
  nav.innerHTML=ids.map(id=>`<button type="button" data-spot="${id}">${spots[id].short}</button>`).join('');
  app.after(nav);
  let current,start;
  function preview(id){
    current=ids.indexOf(id);
    start=performance.now()+2200;
    for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.spot===id));
    music.pause();
    showHalftime(app,id,false,false);
    tickHalftime(-2200);
  }
  nav.onclick=e=>{if(e.target.dataset.spot)preview(e.target.dataset.spot)};
  preview(ids[0]);
  setInterval(()=>{
    const ms=performance.now()-start;
    if(ms>=20000)preview(ids[(current+1)%ids.length]);
    else tickHalftime(ms);
  },100);
}
