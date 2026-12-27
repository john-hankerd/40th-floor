import { createHash, randomUUID } from 'node:crypto';
import { trivia, difficult, vote, closest, spotlight, either, scramble, hunt, icons } from './questions.mjs';
import { kidsTrivia, kidsLabels, kidsPools, picturePuzzle } from './kids.mjs';

export class GameError extends Error {
  constructor(message,status=400){ super(message); this.status=status; }
}
function check(ok,msg,status){ if(!ok) throw new GameError(msg,status); }
// Each caller advancing the same turn must deal the exact same card, even
// when several devices reach the deadline together. The seed stays on the server.
function deckForTurn(r){
  const seed=(r.deckSeed??r.host)+'/'+r.turn+'/';
  let draw=0;
  function int(limit){
    const n=createHash('sha256').update(seed+draw++).digest().readUInt32BE();
    return Math.floor(n/0x100000000*limit);
  }
  function shuffle(input){
    const a=[...input];
    for(let i=a.length-1;i>0;i--){const j=int(i+1); [a[i],a[j]]=[a[j],a[i]]}
    return a;
  }
  return {int,shuffle};
}
const readingMs=5000;
function ask(r,readAt,seconds){
  r.phase='ask';
  r.readAt=readAt;
  r.start=readAt+readingMs;
  r.until=r.start+seconds*1000;
}
const categories=Object.keys(trivia);
const kidsCategories=Object.keys(kidsTrivia);
const modes=['mix','holiday','trivia','kids'];
const spots=['popcorn','blooms','john','decks'];
function halftime(r,now){
  const options=spots.filter(id=>id!==r.lastSpot);
  r.phase='halftime'; r.turn++;
  r.lastSpot=options[deckForTurn(r).int(options.length)];
  r.start=now+2200; // Title card before the full 20-second spot.
  r.until=r.start+20000;
  r.q={type:'trivia',category:'Halftime',text:'Play resumes automatically.',options:[]};
  r.eligible=[]; r.answers={}; r.result=null; r.choices=[]; r.captain=null;
}
function setMode(r,mode){
  check(modes.includes(mode),'Choose a valid game style.');
  r.mode=mode;
}
const label={vote:'Most likely to',spotlight:'In the spotlight',closest:'Closest wins',either:'Read the room',memory:'Flash memory',scramble:'Word scramble',hunt:'Odd one out'};
const challenges=Object.keys(label);
const kidsChallenges=Object.keys(kidsLabels);
const standardPools={vote,closest,spotlight,either,scramble,hunt,...trivia};
const pool={...standardPools,...kidsPools};
const timed=['trivia',...kidsChallenges];

// A bit per card fits the create-room payload even after a full weekend.
// Keep pool order stable and append rows, or bump the history version.
const pools=Object.keys(pool);
function pack(r){
  const decks=pools.map(k=>{
    const bits=Buffer.alloc(Math.ceil(pool[k].length/8));
    for(const i of r.used[k]||[])bits[i>>3]|=1<<(i%8);
    return bits.toString('base64url');
  });
  return ['2',...decks,(r.bag||[]).map(k=>challenges.indexOf(k)).join(''),r.lastChallenge||'',r.lastSpot||'',
    (r.kidsBag||[]).map(k=>kidsChallenges.indexOf(k)).join(''),r.lastKidsChallenge||''].join('.');
}
function restore(r,history){
  if(typeof history!=='string'||history.length>900)return;
  const parts=history.split('.');
  const version=parts.shift();
  // Hosts returning from before Kids keep their original trivia and challenge history.
  const keys=version==='1'?Object.keys(standardPools):pools;
  if(!['1','2'].includes(version)||parts.length!==keys.length+(version==='1'?3:5))return;
  for(const k of keys){
    const bits=Buffer.from(parts.shift(),'base64url');
    r.used[k]=pool[k].flatMap((_,i)=>bits[i>>3]&(1<<(i%8))?[i]:[]);
  }
  const [bag,last,ad,kidsBag='',lastKids]=parts;
  if(/^[0-6]{0,7}$/.test(bag)&&new Set(bag).size===bag.length)r.bag=[...bag].map(i=>challenges[i]);
  if(challenges.includes(last))r.lastChallenge=last;
  if(spots.includes(ad))r.lastSpot=ad;
  if(/^[0-4]{0,5}$/.test(kidsBag)&&new Set(kidsBag).size===kidsBag.length)r.kidsBag=[...kidsBag].map(i=>kidsChallenges[i]);
  if(kidsChallenges.includes(lastKids))r.lastKidsChallenge=lastKids;
}
export const ttl=6*3600000;

export function makeRoom(code,body,now){
  const rounds=[5,10,20,30].includes(body.rounds)?body.rounds:10;
  const mode=modes.includes(body.mode)?body.mode:'mix';
  const r={code,created:now,deckSeed:randomUUID(),version:0,phase:'lobby',round:0,rounds,mode,players:[],used:{},answers:{},turn:0};
  restore(r,body.history);
  const me=add(r,body);
  r.host=me.id;
  return r;
}
function add(r,b){
  const name=typeof b.name==='string'?b.name.normalize('NFKC').replace(/[\p{C}]/gu,'').trim().replace(/\s+/g,' '):'';
  check(name.length && name.length<=18,'Enter a name up to 18 characters.');
  check(r.phase!=='end','That game has finished. Ask the host for a rematch.');
  check(!r.players.some(p=>p.name.toLowerCase()===name.toLowerCase()),'Someone has that name. Try a nickname.');
  check(r.players.length<24,'This room is full.');
  const p={id:randomUUID(),key:randomUUID(),name,icon:Number.isInteger(b.icon)&&b.icon>=0&&b.icon<8?b.icon:r.players.length%8,score:0};
  r.players.push(p);
  return p;
}
function kind(r,n,{shuffle}){
  const kids=r.mode==='kids';
  if(r.mode==='trivia'||n===r.rounds||(!kids&&r.players.length<2))return 'trivia';
  const slot=r.rounds===5?n%2===0:[3,5,7,9].includes(n%10);
  if(!slot)return 'trivia';
  const bag=kids?'kidsBag':'bag',last=kids?'lastKidsChallenge':'lastChallenge';
  if(!r[bag]?.length){
    r[bag]=shuffle(kids?kidsChallenges:challenges);
    if(r[bag].at(-1)===r[last])r[bag].unshift(r[bag].pop());
  }
  return r[last]=r[bag].pop();
}
function available(r,kids=r.mode==='kids'){
  const topics=kids?kidsCategories:categories;
  const open=topics.filter(k=>(r.used[k]?.length||0)<pool[k].length);
  if(open.length)return open;
  // Restart only after every category is exhausted. Protect the current match.
  for(const k of topics)r.used[k]=[...(r.thisMatch?.[k]||[])];
  return topics.filter(k=>r.used[k].length<pool[k].length);
}
function draw(r,k,{int}){
  const used=r.used[k]??=[];
  if(used.length===pool[k].length)used.length=0;
  let left=pool[k].flatMap((_,i)=>used.includes(i)?[]:[i]);
  if(trivia[k]){
    // Vary the spacing and fall back to the remaining difficulty near deck end.
    r.hardIn??=1+int(3);
    const target=left.filter(i=>difficult.has(pool[k][i][0])===(r.hardIn<=0));
    if(target.length)left=target;
  }
  const i=left[int(left.length)];
  used.push(i);
  if(trivia[k]||kidsTrivia[k]){
    ((r.thisMatch??={})[k]??=[]).push(i);
    if(trivia[k])r.hardIn=difficult.has(pool[k][i][0])?2+int(2):r.hardIn-1;
  }
  return pool[k][i];
}
function speedChallenge(r,q,deck){
  const {int,shuffle}=deck;
  const others=q.kids?2:3;
  let key;
  if(q.type==='memory'){
    const sequence=shuffle(icons).slice(0,q.kids?4:6),spot=int(sequence.length);
    q.sequence=sequence;
    q.text='Which picture was in spot '+(spot+1)+'?';
    key=sequence[spot];
    q.options=shuffle([key,...shuffle(sequence.filter(icon=>icon!==key)).slice(0,others)]);
  }else if(q.type==='scramble'){
    const bank=q.kids?'kidWords':'scramble';
    key=draw(r,bank,deck);
    const letters=word=>[...word].sort().join('');
    const candidates=pool[bank].filter(w=>w.length===key.length&&letters(w)!==letters(key));
    q.options=shuffle([key,...shuffle(candidates).slice(0,others)]);
    q.text=q.kids?'What word can you make?':'Unscramble the letters';
    q.jumble=shuffle(key).join('');
    if(q.jumble===key)q.jumble=key.slice(1)+key[0];
  }else if(q.type==='hunt'){
    const [same,odd]=shuffle(draw(r,q.kids?'kidPairs':'hunt',deck));
    q.text=q.kids?'Tap the picture that is different':'Find the odd one out';
    q.options=Array(q.kids?9:16).fill(same);
    q.options[int(q.options.length)]=key=odd;
  }else return picturePuzzle(r,q,deck,draw);
  q.correct=q.options.indexOf(key);
}
function openRound(r,now){
  r.round++; r.turn++;
  const deck=deckForTurn(r),{shuffle}=deck;
  r.eligible=r.players.map(p=>p.id);
  const type=kind(r,r.round,deck);
  const q={type,category:label[type],double:r.round===r.rounds};
  const kids=r.mode==='kids'||(type==='trivia'&&r.next==='Kids');
  if(kids){q.kids=true; q.category=kidsLabels[type]}
  let seconds=20;
  if(type==='trivia'){
    const open=available(r,kids);
    const festive=r.mode==='holiday' && r.round===1 && categories.slice(0,2).find(k=>open.includes(k));
    const cat=open.includes(r.next)?r.next:festive||shuffle(open)[0];
    const [text,...opts]=draw(r,cat,deck);
    Object.assign(q,{category:cat,text,hard:!kids&&difficult.has(text),options:shuffle(opts)});
    q.correct=q.options.indexOf(opts[0]); seconds=kids?20:15;
  }else if(timed.includes(type)){
    speedChallenge(r,q,deck); seconds=kids?20:15;
  }else if(type==='either'){
    [q.text,...q.options]=draw(r,type,deck);
  }else if(type==='vote'){
    q.text='Who is most likely to '+draw(r,type,deck);
    q.options=r.players.map(p=>p.name);
  }else if(type==='closest'){
    [q.text,q.correct]=draw(r,type,deck);
  }else{
    [q.text,...q.options]=draw(r,type,deck);
    const ids=r.eligible.filter(id=>id!==r.lastStar);
    r.lastStar=q.star=shuffle(ids)[0];
  }
  if(type==='trivia') r.next=null;
  // Bind answer indexes to this exact prompt and option order. Never hash
  // the correct answer into the public identifier.
  const {correct,...card}=q;
  q.id=createHash('sha256').update(JSON.stringify([r.turn,card])).digest('hex').slice(0,24);
  r.q=q; r.answers={}; r.result=null; r.choices=[]; r.captain=null;
  if(type==='memory'){
    r.start=now+2500;
    r.phase='study';
    r.until=r.start+6000;
  }else ask(r,now+2500,seconds);
}
function reveal(r,now){
  const {q,answers:a}=r;
  const ids=Object.keys(a).sort((i,j)=>a[i].at-a[j].at);
  const gains={};
  let winners=[],correct=q.correct,counts,detail='',champ=null;
  if(timed.includes(q.type)){
    winners=ids.filter(id=>a[id].v===correct);
    for(const id of winners) gains[id]=(500+Math.round(500*(1-(a[id].at-r.start)/(r.until-r.start))))*(q.double?2:1);
    champ=winners[0]||null;
    detail=champ?'Fastest correct · '+r.players.find(p=>p.id===champ).name+' in '+((a[champ].at-r.start)/1000).toFixed(2)+'s':'No correct answers this round';
  }else if(q.type==='vote'||q.type==='either'){
    counts=q.options.map((_,i)=>ids.filter(id=>a[id].v===i).length);
    const max=Math.max(...counts);
    const picks=counts.flatMap((n,i)=>n===max&&max?[i]:[]);
    correct=picks.map(i=>q.options[i]).join(' & ')||'No votes';
    winners=ids.filter(id=>picks.includes(a[id].v));
    for(const id of winners) gains[id]=500;
    detail=max?(picks.length>1?'Tie · ':'')+max+' vote'+(max===1?'':'s')+(picks.length>1?' each':''):'Nobody voted in time';
  }else if(q.type==='closest'){
    const dist=id=>Math.abs(a[id].v-correct);
    const order=ids.slice().sort((i,j)=>dist(i)-dist(j));
    for(const id of order){
      const rank=order.findIndex(i=>dist(i)===dist(id));
      gains[id]=[1000,600,300][rank]||0;
      if(!rank) winners.push(id);
    }
    detail=winners.length?winners.map(id=>r.players.find(p=>p.id===id).name+' guessed '+a[id].v.toLocaleString('en-US')).join(' · '):'No guesses in time';
  }else{
    correct=a[q.star]?.v;
    winners=ids.filter(id=>id!==q.star&&a[id].v===correct);
    for(const id of winners) gains[id]=750;
    if(winners.length) gains[q.star]=750;
    detail=correct===undefined?'No pick from the featured player':winners.length+' guessed correctly';
  }
  for(const p of r.players) p.score+=gains[p.id]||0;
  r.result={answer:typeof correct==='number' && q.options?q.options[correct]:correct??'Round skipped',detail,gains,counts};
  if(q.type==='hunt')r.result.answer=String.fromCharCode(65+correct)+' · '+q.options[correct];
  r.phase='show'; r.turn++; r.start=now; r.until=now+9500;
  if(q.type==='trivia' && !q.double){
    const open=deckForTurn(r).shuffle(available(r));
    if(r.mode==='holiday') open.sort((a,b)=>Number(categories.indexOf(a)>=2)-Number(categories.indexOf(b)>=2));
    r.choices=open.slice(0,3);
    // In a regular game a winner may opt into one Kids question. Automatic
    // picks still use the original deck, even on the last remaining topic.
    if(champ&&(r.mode==='mix'||r.mode==='trivia'))r.choices.push('Kids');
    r.captain=champ;
    if(!champ) r.next=r.choices[0];
  }
}
function advance(r,now){
  if(r.paused||!r.until||now<r.until) return false;
  // Anchor near-simultaneous polls to the shared deadline. If everyone
  // has been away, give the returning group a fresh countdown.
  const at=now-r.until<=500?r.until:now;
  if(r.phase==='study'){
    r.turn++; ask(r,at+1000,r.q.kids?20:15);
  }else if(r.phase==='ask') reveal(r,at);
  else if(r.round===r.rounds){r.phase='end'; r.turn++; r.until=null;}
  else{
    if(r.choices.length&&!r.next) r.next=r.choices[0];
    if(r.phase==='show' && r.round===Math.ceil(r.rounds/2)) halftime(r,at);
    else openRound(r,at);
  }
  return true;
}
export function change(r,b,now){
  const me=b.key && r.players.find(p=>p.key===b.key);
  if(b.action!=='join'&&b.action!=='watch') check(me,'Please rejoin this room.',401);
  let changed=advance(r,now);
  if(b.action==='join') return {me:add(r,b),changed:true};
  if(b.action==='sync'||b.action==='watch') return {me,changed};
  // A stale tap must never carry over to the next question.
  if(b.turn!==r.turn) return {me,changed};
  const host=me.id===r.host;
  switch(b.action){
    case 'style':
      check(host && r.phase==='lobby','Only the host can change the game style before starting.');
      setMode(r,b.value); break;
    case 'start':
      check(host && r.phase==='lobby','Only the host can start.');
      openRound(r,now); break;
    case 'answer': {
      // Older tabs omit questionId. Updated clients send the displayed card.
      if(b.questionId!==undefined&&b.questionId!==r.q?.id)return {me,changed};
      check(!r.paused&&r.phase==='ask'&&now>=r.start && now<r.until,'Answers are closed.');
      check(r.eligible.includes(me.id),'You’ll play next round.');
      if(r.answers[me.id]) return {me,changed};
      const v=b.value;
      check(Number.isSafeInteger(v)&&v>=0&&(r.q.type==='closest'?v<=999999999:v<r.q.options.length),'Choose a valid answer.');
      r.answers[me.id]={v,at:now};
      me.played=true;
      if(Object.keys(r.answers).length===r.eligible.length) reveal(r,now);
      break;
    }
    case 'choose':
      check(!r.paused&&r.phase==='show' && me.id===r.captain && !r.next && r.choices.includes(b.value),'Category selection has closed.');
      r.next=b.value; break;
    case 'pause':
      check(host && !r.paused && r.until,'Only the host can pause a live round.');
      r.paused=now; break;
    case 'resume': {
      check(host && r.paused,'Only the host can resume.');
      const gap=now-r.paused;
      r.start+=gap; r.until+=gap;
      if(r.phase==='ask'){
        if(r.readAt!=null)r.readAt+=gap;
        for(const entry of Object.values(r.answers))entry.at+=gap;
      }
      r.paused=null; break;
    }
    case 'again':
      check(host&&r.phase==='end','The host can start a rematch after the final.');
      if(b.value!==undefined && b.value!==null) setMode(r,b.value);
      Object.assign(r,{turn:r.turn+1,round:0,phase:'lobby',q:null,answers:{},result:null,thisMatch:{},next:null,captain:null,choices:[],eligible:null,start:null});
      for(const p of r.players){p.score=0;p.played=false;}
      break;
    default: throw new GameError('Unknown action.');
  }
  return {me,changed:true};
}
export function view(r,me,now){
  const {code,players,version,host,round,rounds,mode,turn,phase,start,until,paused,choices,next,captain,q,result}=r;
  const {correct,sequence,...publicQ}=q||{};
  // Never send the target or choices alongside the pictures being studied.
  const visible=phase==='study'?{type:q.type,category:q.category,text:q.kids?'Remember the four pictures':'Remember the six pictures',sequence}:publicQ;
  if(phase==='show'&&sequence)visible.sequence=sequence;
  return {code,version,host,round,rounds,mode,turn,phase,start,until,paused,choices,next,captain,result,now,
    readAt:phase==='ask'?r.readAt:undefined,
    spot:phase==='halftime'?r.lastSpot:undefined,
    history:me?.id===host?pack(r):undefined,
    me:me?.id,players:players.map(({id,name,icon,score})=>({id,name,icon,score})),
    eligible:r.eligible?.includes(me?.id),total:r.eligible?.length,count:Object.keys(r.answers).length,
    mine:r.answers[me?.id]?.v,question:q && visible};
}
