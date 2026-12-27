import {logo,icon,avatars} from './art.js';
import {updateSeason} from './season.js';
import {showHalftime, tickHalftime, stopHalftime, previewHalftime} from './halftime.js';
import {drawQR} from './qr.js';
import {startAnalytics} from './usage.js';

// Changing a room code doesn't navigate to a new page. Keep these private
// address-bar updates separate from the tag's history-based page tracking.
const setAddress=history.replaceState.bind(history);
let track=()=>{};

const $=s=>document.querySelector(s);
const app=$('#app'), controls=$('#controls'), modal=$('#modal');
let draftGuess='';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>(n||0).toLocaleString('en-US');
const pretty=c=>c.slice(0,3)+' '+c.slice(3);
const modes={mix:'Party mix',holiday:'Holiday mix',trivia:'Trivia only',kids:'Kids · ages 6–10'};
const kidsTip='Short questions, picture puzzles and word games. You get 20 seconds to answer.';
function stylePicker(selected,label='Game style'){
  const options=Object.entries(modes).map(([value,title])=>
    `<option value="${value}" ${value===selected?'selected':''}>${title}</option>`
  ).join('');
  return `<div class="stylePicker"><label for="style">${label}</label><select id="style">${options}</select></div>`;
}
const read=k=>{try{return localStorage.getItem('pf.'+k)}catch{return null}};
const save=(k,v)=>{try{localStorage.setItem('pf.'+k,v)}catch{}};
const qrLink=c=>location.origin+'/party/?room='+c;
const nameOf=id=>esc(room.players.find(p=>p.id===id)?.name);
const button=(act,label,cls='plain',attr='')=>`<button type="button" class="${cls}" data-act="${act}" ${attr}>${label}</button>`;
let room,key,code,tv=false,offset=null,identity='',generation=0,timer,noticeTimer,submitting=false,loss=0;
const players=()=>room.players.slice().sort((a,b)=>b.score-a.score);
const isHost=()=>room?.me && room.host===room.me;
const now=()=>Date.now()+(offset||0);
const refreshTheme=()=>updateSeason(now());
setInterval(refreshTheme,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshTheme()});
function notice(msg,ms=3900){
  $('#notice').textContent=msg;
  clearTimeout(noticeTimer);
  if(msg) noticeTimer=setTimeout(()=>notice(''),ms);
}
function popup(title,content){
  modal.innerHTML=button('close',icon('close'),'x','aria-label="Close"')+'<h2>'+title+'</h2>'+content;
  if(!modal.open)modal.showModal();
}
function how(){
  if(room?.mode==='kids'||$('#mode')?.value==='kids'){
    return popup('Kids · ages 6–10',`<div class="rules">
      <p><b>Play together.</b> The host shares the room code. Pick a nickname and a face. You can also play solo.</p>
      <p><b>Read or listen.</b> You have five seconds to read the question. A grown-up can read it out loud. Then you have 20 seconds to tap your answer.</p>
      <p><b>Try a challenge.</b> Find the different picture, count the pictures, finish a pattern or make a word. In Picture memory, remember what was in each of the four spots.</p>
      <p><b>Pick a topic.</b> The fastest player with the right trivia answer chooses the next topic. The last question is worth double points!</p>
    </div>${button('close','Got it','btn gold')}`);
  }
  popup('How to play',`<div class="rules">
  <p><b>Get everyone in.</b> One person hosts. Others scan the QR code, tap the invitation or enter the six digits. Everyone plays on their own screen, including the host.</p>
  <p><b>Read together.</b> Everyone gets five seconds to read the question before the answers appear. Speed points start when the choices open.</p>
  <p><b>Beat the clock.</b> Pick one trivia answer in 15 seconds. Get 500 points for being right, plus up to 500 for speed. The fastest correct player picks the next trivia category.</p>
  <p><b>Kids · ages 6–10.</b> Choose Kids for a whole game or pick it as the next trivia category in Party mix or Trivia only. Kids rounds give you 20 seconds to answer.</p>
  <p><b>Keep playing.</b> Harder questions pop up at random. The host’s browser remembers which trivia you’ve seen across games until you’ve played the whole deck.</p>
  <p><b>Speed challenges.</b> Find the odd picture, unscramble a word or remember six pictures and pick the one from a numbered spot. Correct picks earn 500 to 1,000 points.</p>
  <p><b>Read the room.</b> Make your choice between two options. Side with the majority for 500 points. Both sides score in a tie.</p>
  <p><b>Most likely to.</b> Pick a player. Everyone who backed a top vote-getter gets 500 points. Ties count.</p>
  <p><b>Closest wins.</b> Enter a whole number. The closest three guesses earn 1,000, 600 and 300 points. Ties share the higher score.</p>
  <p><b>In the spotlight.</b> Predict one player’s secret choice. Correct guesses earn 750. The featured player also earns 750 if anyone guesses right.</p>
  <p><b>Halftime.</b> After the midpoint results, everyone sees the same 20-second commercial. Play resumes automatically.</p>
  <p><b>Finish strong.</b> The last trivia question is worth double. Highest total wins. Late arrivals start next round. Reopen the invitation in the same browser to reconnect.</p></div>
  ${button('close','Got it','btn gold')}`);
}
function home(display=false,prior=''){
  stopHalftime();
  generation++; clearTimeout(timer); room=null; key=null; tv=display; identity=''; offset=null; loss=0;
  setAddress(null,'','/party/');
  document.body.className='home';
  controls.innerHTML=button('how',icon('help')+' How to play','chip');
  const prev=read('last');
  app.innerHTML=`<div class="welcome">${logo}
    <p class="tag">Fast trivia & group challenges <span>·</span> 2–24 players</p>
    <form action="/party/" class="panel join" id="enter">
    <label for="code">${display?'Room code for TV display':'Enter room code'}</label>
    <div class="joinline"><input id="code" autocomplete="off" inputmode="numeric" enterkeyhint="go" required pattern="[0-9]{6}" maxlength="6" placeholder="000000" value="${esc(prior)}" aria-label="Six-digit room code"><button class="btn pink" type="submit">${display?'Watch':'Join'} ${icon('arrow')}</button></div>
    <div class="or"><span>or</span></div>
    ${display?button('home','Back to game','btn gold'):button('host',icon('crown')+' Host a game','btn gold')}
    </form>
    ${!display&&/^\d{6}$/.test(prev)&&read(prev)?button('rejoin','Rejoin room '+pretty(prev),'rejoin'):''}
    ${!display?button('tv',icon('tv')+' Open TV display','link'):''}
  </div>`;
  refreshTheme();
  $('#code').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,6)};
  $('#enter').onsubmit=e=>{e.preventDefault(); connect($('#code').value,display)};
}
function setup(host,mode='mix'){
  key=null; tv=false; document.body.className='setup';
  controls.innerHTML=button('how',icon('help')+' How to play','chip');
  const pick=Number(read('avatar')??Math.floor(Math.random()*8));
  app.innerHTML=`<form action="/party/" class="panel setupbox" id="setup">
  ${button('home',icon('close'),'x','aria-label="Back"')}
  <h1>${host?'Host a game':'Join room '+pretty(code)}</h1>
  <label for="name">Your nickname</label><input id="name" name="name" maxlength="18" placeholder="Nickname" value="${esc(mode==='kids'?'':read('name'))}" required autocomplete="off">
  <fieldset><legend>Pick a face</legend><div class="faces">${avatars.map((a,i)=>`<label><input type="radio" name="avatar" value="${i}" ${pick===i?'checked':''}><span>${a}</span></label>`).join('')}</div></fieldset>
  ${host?`<fieldset><legend>How many rounds?</legend><div class="opts">${[5,10,20,30].map(n=>`<label><input type="radio" name="rounds" value="${n}" ${n===10?'checked':''}><span>${n}</span></label>`).join('')}</div></fieldset>
  <label for="mode">Game style</label><select id="mode" name="mode"><option value="mix">Party mix · trivia & challenges</option><option value="holiday">Holiday mix · Christmas & New Year’s</option><option value="trivia">Trivia only · all categories</option><option value="kids">${modes.kids}</option></select>
  <p class="sub" id="kidsTip" hidden>${kidsTip}</p>`:mode==='kids'?`<p class="sub">${modes.kids} · ${kidsTip}</p>`:''}
  <button class="btn gold">${host?'Create room':'Join game'} ${icon('arrow')}</button>
  </form>`;
  if(host){
    const picker=$('#mode');
    picker.value=mode;
    picker.onchange=()=>{$('#kidsTip').hidden=picker.value!=='kids'};
    picker.onchange();
  }
  $('#setup').onsubmit=async e=>{
    e.preventDefault();
    const form=e.target, data=Object.fromEntries(new FormData(form));
    const name=data.name.trim(), avatar=Number(data.avatar);
    if(!name) return notice('Enter a nickname first.');
    await busy(async()=>{
      const r=await call({action:host?'create':'join',code,name,icon:avatar,rounds:Number(data.rounds),mode:data.mode,history:host?read('deck'):undefined});
      if(r.mode!=='kids')save('name',name);
      save('avatar',avatar);
      key=r.key; code=r.code; save(code,key); save('last',code);
      begin(r);
    });
  };
}
async function call(body){
  const start=Date.now();
  const res=await fetch('/.netlify/functions/party',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
  const data=await res.json();
  if(!res.ok) throw Object.assign(new Error(data.error||'Could not reach the room.'),{status:res.status});
  const end=Date.now();
  // Exclude server work (including retries) when estimating the room clock.
  const received=data.receivedAt??data.now;
  const sample=((received-start)+(data.now-end))/2;
  const transit=end-start-(data.now-received);
  if(offset===null||transit<500)offset=offset===null||Math.abs(sample-offset)>500?sample:offset*.8+sample*.2;
  // Milestones are emitted once by the server, after a successful room write.
  if(data.mode!=='kids'&&data.events?.length){
    startTracking();
    for(const name of data.events)track(name,data);
  }
  return data;
}
async function busy(fn){
  if(submitting)return;
  submitting=true;document.body.classList.add('busy');
  try{await fn()}catch(e){notice(e.status?e.message:'Connection interrupted. Please try again.')}
  finally{submitting=false;document.body.classList.remove('busy')}
}
async function connect(c,display){
  code=c; tv=display; key=tv?null:read(c);
  if(!/^\d{6}$/.test(c))return home();
  await busy(async()=>{
    try{
      const r=await call({code,key,action:key?'sync':'watch'});
      if(r.mode!=='kids'){
        startTracking();
        if(tv)track('party_tv_open');
      }
      if(key||tv) begin(r); else setup(false,r.mode);
    }catch(e){
      if(e.status===401&&!tv){save(code,'');setup(false);return}
      if(read('last')===code&&e.status===404)save('last','');
      home(display,c);throw e;
    }
  });
}
function begin(r){
  generation++;identity=''; room=null;
  setAddress(null,'','/party/?'+(tv?'tv':'room')+'='+code);
  accept(r); schedule();
}
function schedule(){
  clearTimeout(timer);if(!room||document.hidden)return;
  const left=room.until-now();
  let delay=room.phase==='end'?6500:room.phase==='lobby'||room.paused?1200:room.phase==='ask'?2000:1350;
  if(room.until&&!room.paused)delay=Math.min(delay,Math.max(220,left+65));
  if(loss)delay=Math.min(9000,1000*loss);
  timer=setTimeout(sync,delay);
}
async function sync(){
  const g=generation;
  if(!room||document.hidden)return;
  try{
    const r=await call({action:tv?'watch':'sync',code,key});
    if(g!==generation)return;
    if(loss)notice('Connected again',1600);
    loss=0;accept(r);
  }catch(e){
    if(g!==generation)return;
    if([401,404].includes(e.status)){save('last','');home();notice(e.message);return}
    loss++; notice('Reconnecting…',10000);
  }
  if(g===generation)schedule();
}
document.addEventListener('visibilitychange',()=>{clearTimeout(timer);if(!document.hidden)sync()});
window.addEventListener('online',sync);
async function send(action,value){
  if(!room||tv)return;
  const g=generation;
  await busy(async()=>{
    const questionId=action==='answer'?room.question?.id:undefined;
    const data=await call({action,value,code,key,turn:room.turn,questionId});
    if(g!==generation)return;
    accept(data);schedule();
    if(questionId&&room.phase==='ask'&&room.question.id!==questionId&&room.mine===undefined){
      notice('Question updated. Please answer again.');
    }
  });
}
function accept(r){
  const old=room;
  if(old&&(r.version<old.version||r.turn<old.turn))return;
  // A later sync may correct the question or its order within the same turn.
  const card=q=>q?.id??JSON.stringify(q);
  const sameCard=old&&r.turn===old.turn&&card(r.question)===card(old.question);
  if(old&&r.version===old.version&&r.now<old.now)return;
  if(r.history && r.history!==old?.history)save('deck',r.history);
  if(!sameCard)draftGuess='';
  else if($('#guess'))draftGuess=$('#guess').value;
  room=r;
  refreshTheme();
  // Updating the answer count must not interrupt typing, focus, or the phone keyboard.
  const id=JSON.stringify([r.turn,r.paused,r.phase,r.next,r.mine,r.phase==='ask'?r.eligible:r.players.length,r.mode,r.spot]);
  if(sameCard&&identity===id){
    if($('#count'))$('#count').textContent=r.count+' / '+r.total+' locked in';
    return;
  }
  identity=id;
  if(!sameCard||r.paused!==old?.paused)window.scrollTo(0,0);
  document.body.className='playing '+r.phase+(tv?' tv':'')+(r.mode==='kids'||r.question?.kids?' kids':'');
  controls.innerHTML=button('invite',icon('people')+' '+pretty(code),'chip','aria-label="Invite players, room '+code+'"')+
    (isHost()&&r.until?button(r.paused?'resume':'pause',icon(r.paused?'play':'pause')+(r.paused?' Resume':' Pause'),'chip break-control'):'')+
    button('leave',icon('exit'),'chip','aria-label="Leave room"');
  if(r.phase==='halftime'){
    showHalftime(app,r.spot,r.paused,isHost());
    tick();
    return;
  }
  if(old?.phase==='halftime')stopHalftime();
  if(r.phase==='lobby')lobby();
  else if(r.phase==='end')finish();
  else live();
  tick();
}
function shareBlock(){
  return `<div class="share"><canvas id="qr" aria-label="Scan to join the room"></canvas><div><span class="eyebrow">Room code</span><div class="bigcode">${pretty(code)}</div><small>40thfloor.com → Party Room</small>${button('copy',icon('copy')+' Copy invite link','chip')}</div></div>`;
}
function qr(){drawQR($('#modal[open] #qr')||$('#qr'),qrLink(code))}
function lobby(){
  const r=room;
  app.innerHTML=`<section class="panel room"><h1>Party Room</h1><p class="sub">${isHost()?'':modes[r.mode]+' · '}${r.rounds} rounds</p>
  ${r.mode==='kids'?`<p class="sub">${kidsTip}</p>`:''}
  ${shareBlock()}
  <h3>${icon('people')} Players (${r.players.length})</h3>
  <div class="roster">${r.players.map(p=>`<div><span>${avatars[p.icon]}</span>${esc(p.name)} ${p.id===r.host?icon('crown'):''}${p.id===r.me?'<small>(you)</small>':''}</div>`).join('')}</div>
  ${isHost()?stylePicker(r.mode)+button('start',icon('play')+(r.players.length>1?' Start game':' Start solo practice'),'btn gold'):`<p class="sub">Waiting for ${nameOf(r.host)} to start…</p>`}
  ${button('how','How to play','link')}</section>`;
  qr();
  if(isHost())$('#style').onchange=async e=>{
    const picker=e.target;
    const start=$('[data-act="start"]');
    picker.disabled=start.disabled=true;
    try{await send('style',picker.value)}
    finally{
      if(picker.isConnected){
        picker.value=room.mode;
        picker.disabled=start.disabled=false;
      }
    }
  };
}
function board(){
  const list=players();
  return `<section class="panel board"><h3>${icon('trophy')} Leaderboard</h3>${list.map((p,i)=>{
    const rank=list.findIndex(o=>o.score===p.score)+1, gain=room.result?.gains[p.id];
    return `<div class="row ${p.id===room.me?'myrow':''}"><span class="rank">${rank}</span><span>${avatars[p.icon]}</span><b>${esc(p.name)}</b>${gain?'<small>+'+fmt(gain)+'</small>':''}<strong>${fmt(p.score)}</strong></div>`;
  }).join('')}</section>`;
}
function finish(){
  const list=players(),top=list.filter(o=>o.score===list[0].score);
  const title=top.length>1?'It’s a tie!':list.length===1?'Practice complete!':'Party champion!';
  app.innerHTML=`<div class="rounds"><section class="panel podium">${icon('trophy')}<h2>${title}</h2><h1>${top.map(p=>avatars[p.icon]+' '+esc(p.name)).join(' & ')}</h1><p>${fmt(top[0].score)} points</p>
    ${isHost()?stylePicker(room.mode,'Next game style')+button('again','Play again','btn gold'):'<p>Waiting for a rematch…</p>'}${button('home','Done','link')}</section>${board()}</div>`;
}
function pictures(sequence){
  return `<div class="pictures">${sequence.map((icon,i)=>`<div><small>${i+1}</small>${esc(icon)}</div>`).join('')}</div>`;
}
function pollResults(q,counts){
  if(!counts || !room.count)return '';
  return `<div class="poll-results">${q.options.map((opt,i)=>{
    if(!counts[i]&&q.type==='vote')return '';
    return `<div style="--share:${100*counts[i]/room.count}%"><span>${esc(opt)}</span><b>${counts[i]}</b></div>`;
  }).join('')}</div>`;
}
function prompt(q){
  if(q.type==='count'||q.type==='pattern'){
    const [text,symbols]=q.text.split('\n');
    return esc(text)+`<span class="puzzle ${q.type}">${symbols.split(' ').map(s=>'<span>'+esc(s)+'</span>').join('')}</span>`;
  }
  if(q.type==='scramble')return esc(q.text)+'<span class="jumble">'+esc(q.jumble)+'</span>';
  return esc(q.text);
}
function answering(q){
  const r=room,locked=r.mine!==undefined,can=r.eligible&&!tv&&!locked;
  if(r.phase==='study')return '<p class="sub">You’ll be asked about one numbered spot.</p>'+pictures(q.sequence);
  const hints={count:'Tap the number you counted',pattern:'Tap the next picture',either:'Pick the popular choice for 500 points',hunt:'Pick the different picture · up to 1,000 points',memory:'Pick from memory · up to 1,000 points',scramble:'Pick the matching word · up to 1,000 points',trivia:q.double?'Double points · up to 2,000':'Faster correct answers earn more points',vote:'Match the top vote for 500 points',closest:'Closest guess earns 1,000 points',spotlight:'A match earns 750 points'};
  if(q.kids)Object.assign(hints,{hunt:'Look for one that does not match',memory:'Tap the picture you remember',scramble:'Use all the letters',trivia:q.double?'Last question · double points!':'Pick one answer'});
  const msg=tv?hints[q.type]:!r.eligible?'You’ll join in the next round':locked?'Answer locked in':hints[q.type];
  return `<p class="sub ${locked?'good':''}">${locked?icon('check'):''} ${msg}</p>`+
  (q.options?`<div class="answers ${q.type}">${q.options.map((opt,i)=>button('pick','<span>'+(q.type==='vote'?avatars[r.players[i].icon]:String.fromCharCode(65+i))+'</span> '+esc(opt),'answer c'+i%4+(locked?(r.mine===i?' picked':' faded'):''),'data-value="'+i+'" disabled '+(can?'data-enable="1"':''))).join('')}</div>`
  :can?`<form action="/party/" id="number"><input type="text" id="guess" data-enable="1" disabled aria-label="Whole number guess" inputmode="numeric" maxlength="9" required pattern="[0-9]{1,9}" placeholder="Your guess"><button class="btn gold" data-enable="1" disabled>Lock in</button></form>`:locked?'<h2>'+fmt(r.mine)+'</h2>':'')+
  `<p id="count">${r.count} / ${r.total} locked in</p>`;
}
function reveal(q){
  const r=room, z=r.result,points=z.gains[r.me]||0;
  let category='';
  if(r.choices.length){
    category=r.next?`<p class="category">Next trivia · <b>${esc(r.next)}</b></p>`:r.me===r.captain?
      `<p class="category">You were fastest! Pick the next category</p><div class="picks">${r.choices.map(o=>button('category',esc(o),'chip','data-value="'+esc(o)+'"')).join('')}</div>`:
      `<p class="category">${nameOf(r.captain)} picks the next category…</p>`;
  }
  const answer=q.type==='closest'?fmt(z.answer):esc(z.answer);
  return `<div class="reveal"><h2>${answer}</h2><p>${esc(z.detail)}</p>
    ${pollResults(q,z.counts)}${q.sequence?pictures(q.sequence):''}
    ${tv||!r.eligible?'':'<b class="gain">+'+fmt(points)+' points</b>'}</div>${category}`;
}
function live(){
  const r=room,q=r.question,show=r.phase==='show', me=r.players.find(p=>p.id===r.me);
  app.innerHTML=`<div class="rounds"><section class="panel question">
  <div class="hud"><span>${q.double?'Final · 2×':'Round '+r.round+' / '+r.rounds}</span><strong id="clock"></strong><span>${me?fmt(me.score)+' pts':'TV display'}</span></div>
  <div class="track"><div id="bar"></div></div>
  <div class="eyebrow">${q.kids||r.mode==='kids'?'Kids · ':''}${esc(q.category)}${q.hard?'<span class="difficulty">Hard</span>':''}</div>
  ${r.paused?`<div class="break-screen" role="status"><h1>Game paused</h1><p class="sub">${isHost()?'Everyone’s timer is stopped.':nameOf(r.host)+' will resume the game.'}</p>${isHost()?button('resume',icon('play')+' Resume game','btn gold'):''}</div>`:
  `<div id="ready" hidden>Get ready!</div><div id="open" hidden><h1>${prompt(q)}</h1>
    ${q.type==='spotlight'&&!show?`<p class="role">${q.star===r.me?'Make your secret pick':'Guess what '+nameOf(q.star)+' will pick'}</p>`:''}
    ${show?reveal(q):r.phase==='study'?answering(q):`
      <p id="reading" hidden>${q.type==='closest'?'Enter your guess':'Choices appear'} in <strong id="seconds"></strong></p>
      <div id="responses" hidden>${answering(q)}</div>`}
  </div>`}
  </section>${show||tv?board():''}</div>`;
  if($('#guess'))$('#guess').value=draftGuess;
  if($('#number'))$('#number').onsubmit=e=>{e.preventDefault();if(!room.paused&&now()>=room.start&&now()<room.until)send('answer',Number($('#guess').value))};
}
function tick(){
  const r=room;
  if(r?.phase==='halftime')return tickHalftime((r.paused||now())-r.start);
  if(!r?.until||!$('#clock'))return;
  const t=r.paused||now(),ask=r.phase==='ask';
  const readAt=ask?(r.readAt??r.start):r.start;
  const pre=t<readAt,reading=ask&&!pre&&t<r.start;
  const left=Math.max(0,(pre?readAt:reading?r.start:r.until)-t);
  const seconds=Math.ceil(left/1000)+'s';
  const clock=$('#clock'),bar=$('#bar');
  if(clock.textContent!==seconds)clock.textContent=seconds;
  bar.style.width=(pre?100:100*left/(reading?r.start-readAt:r.until-r.start))+'%';
  bar.classList.toggle('reading',reading);
  if(r.paused)return;
  $('#ready').hidden=!pre;
  $('#open').hidden=pre||(r.phase==='study'&&left<=0);
  if(!ask)return;
  $('#reading').hidden=!reading;
  if(reading&&$('#seconds').textContent!==seconds)$('#seconds').textContent=seconds;
  // Reveal locally on the shared deadline, without waiting for another network request.
  const waiting=pre||reading;
  $('#responses').hidden=waiting;
  for(const b of document.querySelectorAll('[data-enable]'))b.disabled=waiting||left<=0;
}
setInterval(tick,50);
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled||submitting)return;
  const action=b.dataset.act;
  switch(action){
    case 'home':modal.close();home();break;
    case 'leave':popup('Leave the room?',`<p>You can return on this browser with room code ${pretty(code)}. The game keeps going.</p>${button('home','Leave room','btn pink')}${button('close','Stay','link')}`);break;
    case 'how':how();break;
    case 'close':modal.close();break;
    case 'tv':home(true);break;
    case 'host':setup(true);break;
    case 'rejoin':connect(read('last'),false);break;
    case 'invite':popup('Invite players',shareBlock());qr();break;
    case 'copy':
      try{await navigator.clipboard.writeText(qrLink(code)); b.textContent='Link copied!';setTimeout(()=>b.innerHTML=icon('copy')+' Copy invite link',2200)}
      catch{popup('Copy this link','<input id="copytext" readonly value="'+esc(qrLink(code))+'">');$('#copytext').select()}
      break;
    case 'pick':if(!room.paused&&now()>=room.start&&now()<room.until)send('answer',Number(b.dataset.value));break;
    case 'again':send('again',$('#style').value);break;
    case 'category':send('choose',b.dataset.value);break;
    default:send(action);
  }
});
// Direct Kids links and invitations can open without loading the analytics tag.
let trackingStarted=false;
function startTracking(){
  if(trackingStarted)return;
  trackingStarted=true;
  track=startAnalytics();
  if(!query.has('tv'))track('party_open');
}
const query=new URLSearchParams(location.search);
const initial=query.get('room')||query.get('tv');
if(!initial && query.get('preview')==='halftime'){
  refreshTheme();
  previewHalftime(app,controls);
}else{
  home();
  if(initial)connect(initial,query.has('tv'));
  else if(query.get('mode')==='kids')setup(true,'kids');
  else startTracking();
}
