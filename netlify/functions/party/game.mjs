import { randomInt, randomUUID } from 'node:crypto';
import { trivia, difficult, vote, closest, spotlight, either, scramble, hunt, icons } from './questions.mjs';

export class GameError extends Error {
  constructor(message,status=400){ super(message); this.status=status; }
}
function check(ok,msg,status){ if(!ok) throw new GameError(msg,status); }
function shuffle(input){
  const a=[...input];
  for(let i=a.length-1;i>0;i--){const j=randomInt(i+1); [a[i],a[j]]=[a[j],a[i]]}
  return a;
}
const categories=Object.keys(trivia);
const modes=['mix','holiday','trivia'];
const spots=['popcorn','blooms','john','decks'];
function halftime(r,now){
  // The winning room write chooses for everyone, once per match.
  const options=spots.filter(id=>id!==r.lastSpot);
  r.lastSpot=options[randomInt(options.length)];
  r.phase='halftime'; r.turn++;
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
const pool={vote,closest,spotlight,either,scramble,hunt,...trivia};
const timed=['trivia','memory','scramble','hunt'];

// A bit per card fits the create-room payload even after a full weekend.
// Keep pool order stable and append rows, or bump the history version.
const pools=Object.keys(pool);
function pack(r){
  const decks=pools.map(k=>{
    const bits=Buffer.alloc(Math.ceil(pool[k].length/8));
    for(const i of r.used[k]||[])bits[i>>3]|=1<<(i%8);
    return bits.toString('base64url');
  });
  return ['1',...decks,(r.bag||[]).map(k=>challenges.indexOf(k)).join(''),r.lastChallenge||'',r.lastSpot||''].join('.');
}
function restore(r,history){
  if(typeof history!=='string'||history.length>900)return;
  const parts=history.split('.');
  if(parts.shift()!=='1'||parts.length!==pools.length+3)return;
  for(const k of pools){
    const bits=Buffer.from(parts.shift(),'base64url');
    r.used[k]=pool[k].flatMap((_,i)=>bits[i>>3]&(1<<(i%8))?[i]:[]);
  }
  const [bag,last,ad]=parts;
  if(/^[0-6]{0,7}$/.test(bag)&&new Set(bag).size===bag.length)r.bag=[...bag].map(i=>challenges[i]);
  if(challenges.includes(last))r.lastChallenge=last;
  if(spots.includes(ad))r.lastSpot=ad;
}
export const ttl=6*3600000;

export function makeRoom(code,body,now){
  const rounds=[5,10,20,30].includes(body.rounds)?body.rounds:10;
  const mode=modes.includes(body.mode)?body.mode:'mix';
  const r={code,created:now,version:0,phase:'lobby',round:0,rounds,mode,players:[],used:{},answers:{},turn:0};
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
function kind(r,n){
  if(r.mode==='trivia'||n===r.rounds||r.players.length<2)return 'trivia';
  const slot=r.rounds===5?n%2===0:[3,5,7,9].includes(n%10);
  if(!slot)return 'trivia';
  if(!r.bag?.length){
    r.bag=shuffle(challenges);
    if(r.bag.at(-1)===r.lastChallenge)r.bag.unshift(r.bag.pop());
  }
  return r.lastChallenge=r.bag.pop();
}
function available(r){
  const open=categories.filter(k=>(r.used[k]?.length||0)<trivia[k].length);
  if(open.length)return open;
  // Restart only after every category is exhausted. Protect the current match.
  for(const k of categories)r.used[k]=[...(r.thisMatch?.[k]||[])];
  return categories.filter(k=>r.used[k].length<trivia[k].length);
}
function draw(r,k){
  const used=r.used[k]??=[];
  if(used.length===pool[k].length)used.length=0;
  let left=pool[k].flatMap((_,i)=>used.includes(i)?[]:[i]);
  if(trivia[k]){
    // Vary the spacing and fall back to the remaining difficulty near deck end.
    r.hardIn??=randomInt(1,4);
    const target=left.filter(i=>difficult.has(pool[k][i][0])===(r.hardIn<=0));
    if(target.length)left=target;
  }
  const i=left[randomInt(left.length)];
  used.push(i);
  if(trivia[k]){
    ((r.thisMatch??={})[k]??=[]).push(i);
    r.hardIn=difficult.has(pool[k][i][0])?randomInt(2,4):r.hardIn-1;
  }
  return pool[k][i];
}
function speedChallenge(r,q){
  let key;
  if(q.type==='memory'){
    const sequence=shuffle(icons).slice(0,6),spot=randomInt(6);
    q.sequence=sequence;
    q.text='Which picture was in spot '+(spot+1)+'?';
    key=sequence[spot];
    q.options=shuffle([key,...shuffle(sequence.filter(icon=>icon!==key)).slice(0,3)]);
  }else if(q.type==='scramble'){
    key=draw(r,'scramble');
    const letters=word=>[...word].sort().join('');
    const candidates=scramble.filter(w=>w.length===key.length&&letters(w)!==letters(key));
    q.options=shuffle([key,...shuffle(candidates).slice(0,3)]);
    q.text='Unscramble the letters';
    q.jumble=shuffle(key).join('');
    if(q.jumble===key)q.jumble=key.slice(1)+key[0];
  }else{
    const [same,odd]=shuffle(draw(r,'hunt'));
    q.text='Find the odd one out';
    q.options=Array(16).fill(same);
    q.options[randomInt(16)]=key=odd;
  }
  q.correct=q.options.indexOf(key);
}
function openRound(r,now){
  r.round++; r.turn++; r.phase='ask';
  r.eligible=r.players.map(p=>p.id);
  const type=kind(r,r.round);
  const q={type,category:label[type],double:r.round===r.rounds};
  let seconds=20;
  if(type==='trivia'){
    const open=available(r);
    const festive=r.mode==='holiday' && r.round===1 && categories.slice(0,2).find(k=>open.includes(k));
    const cat=r.next || festive || shuffle(open)[0];
    const [text,...opts]=draw(r,cat);
    Object.assign(q,{category:cat,text,hard:difficult.has(text),options:shuffle(opts)});
    q.correct=q.options.indexOf(opts[0]); seconds=15;
  }else if(timed.includes(type)){
    speedChallenge(r,q); seconds=15;
  }else if(type==='either'){
    [q.text,...q.options]=draw(r,type);
  }else if(type==='vote'){
    q.text='Who is most likely to '+draw(r,type);
    q.options=r.players.map(p=>p.name);
  }else if(type==='closest'){
    [q.text,q.correct]=draw(r,type);
  }else{
    [q.text,...q.options]=draw(r,type);
    const ids=r.eligible.filter(id=>id!==r.lastStar);
    r.lastStar=q.star=shuffle(ids)[0];
  }
  if(type==='trivia') r.next=null;
  r.q=q; r.answers={}; r.result=null; r.choices=[]; r.captain=null;
  r.start=now+2500;
  if(type==='memory'){
    r.phase='study';
    r.until=r.start+6000;
  }else r.until=r.start+seconds*1000;
}
function reveal(r,now){
  const {q,answers:a}=r;
  const ids=Object.keys(a).sort((i,j)=>a[i].at-a[j].at);
  const gains={};
  let winners=[],correct=q.correct,counts,detail='',champ=null;
  if(timed.includes(q.type)){
    winners=ids.filter(id=>a[id].v===correct);
    for(const id of winners) gains[id]=(500+Math.round(500*(1-(a[id].at-r.start)/15000)))*(q.double?2:1);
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
    const open=shuffle(available(r));
    if(r.mode==='holiday') open.sort((a,b)=>Number(categories.indexOf(a)>=2)-Number(categories.indexOf(b)>=2));
    r.choices=open.slice(0,3);
    r.captain=champ;
    if(!champ) r.next=r.choices[0];
  }
}
function advance(r,now){
  if(r.paused||!r.until||now<r.until) return false;
  if(r.phase==='study'){
    r.phase='ask'; r.turn++; r.start=now+1000; r.until=r.start+15000;
  }else if(r.phase==='ask') reveal(r,now);
  else if(r.round===r.rounds){r.phase='end'; r.turn++; r.until=null;}
  else{
    if(r.choices.length&&!r.next) r.next=r.choices[0];
    if(r.phase==='show' && r.round===Math.ceil(r.rounds/2)) halftime(r,now);
    else openRound(r,now);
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
      if(r.phase==='ask') for(const entry of Object.values(r.answers)) entry.at+=gap;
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
  const visible=phase==='study'?{type:q.type,category:q.category,text:'Remember the six pictures',sequence}:publicQ;
  if(phase==='show'&&sequence)visible.sequence=sequence;
  return {code,version,host,round,rounds,mode,turn,phase,start,until,paused,choices,next,captain,result,now,
    spot:phase==='halftime'?r.lastSpot:undefined,
    history:me?.id===host?pack(r):undefined,
    me:me?.id,players:players.map(({id,name,icon,score})=>({id,name,icon,score})),
    eligible:r.eligible?.includes(me?.id),total:r.eligible?.length,count:Object.keys(r.answers).length,
    mine:r.answers[me?.id]?.v,question:q && visible};
}
