import { randomInt, randomUUID } from 'node:crypto';
import { trivia, vote, closest, spotlight } from './questions.mjs';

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
const pool={vote,closest,spotlight,...trivia};
const rotations=['trivia','trivia','vote','trivia','closest','trivia','spotlight','trivia','vote','trivia'];
const label={vote:'Most likely to',spotlight:'In the spotlight',closest:'Closest wins'};
export const ttl=6*3600000;

export function makeRoom(code,body,now){
  const rounds=[5,10,20,30].includes(body.rounds)?body.rounds:10;
  const mode=modes.includes(body.mode)?body.mode:'mix';
  const r={code,created:now,version:0,phase:'lobby',round:0,rounds,mode,players:[],used:{},answers:{},turn:0};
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
  if(r.mode==='trivia'||n===r.rounds||r.players.length<2) return 'trivia';
  if(r.rounds===5) return ['trivia','vote','trivia','spotlight','trivia'][n-1];
  return rotations[(n-1)%rotations.length];
}
function available(r){
  return categories.filter(k=> (r.used[k]?.length||0)<trivia[k].length);
}
function draw(r,k){
  const used=r.used[k]??=[];
  const i=shuffle(pool[k].map((_,n)=>n).filter(n=>!used.includes(n)))[0];
  used.push(i);
  return pool[k][i];
}
function openRound(r,now){
  r.round++; r.turn++; r.phase='ask';
  r.eligible=r.players.map(p=>p.id);
  const type=kind(r,r.round);
  const q={type,category:label[type],double:r.round===r.rounds};
  let seconds=20;
  if(type==='trivia'){
    const cat=r.next || (r.mode==='holiday' && r.round===1?'Christmas':shuffle(available(r))[0]);
    const [text,...opts]=draw(r,cat);
    Object.assign(q,{category:cat,text,options:shuffle(opts)});
    q.correct=q.options.indexOf(opts[0]); seconds=15;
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
  r.start=now+2500; r.until=r.start+seconds*1000;
}
function reveal(r,now){
  const {q,answers:a}=r;
  const ids=Object.keys(a).sort((i,j)=>a[i].at-a[j].at);
  const gains={};
  let winners=[],correct=q.correct,counts,detail='',champ=null;
  if(q.type==='trivia'){
    winners=ids.filter(id=>a[id].v===correct);
    for(const id of winners) gains[id]=(500+Math.round(500*(1-(a[id].at-r.start)/15000)))*(q.double?2:1);
    champ=winners[0]||null;
    detail=champ?'Fastest correct · '+r.players.find(p=>p.id===champ).name+' in '+((a[champ].at-r.start)/1000).toFixed(2)+'s':'No correct answers this round';
  }else if(q.type==='vote'){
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
  if(r.phase==='ask') reveal(r,now);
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
      Object.assign(r,{turn:r.turn+1,round:0,phase:'lobby',q:null,answers:{},result:null,used:{},next:null,captain:null,choices:[],eligible:null,start:null});
      for(const p of r.players) p.score=0;
      break;
    default: throw new GameError('Unknown action.');
  }
  return {me,changed:true};
}
export function view(r,me,now){
  const {code,players,version,host,round,rounds,mode,turn,phase,start,until,paused,choices,next,captain,q,result}=r;
  const {correct,...publicQ}=q||{};
  return {code,version,host,round,rounds,mode,turn,phase,start,until,paused,choices,next,captain,result,now,
    spot:phase==='halftime'?r.lastSpot:undefined,
    me:me?.id,players:players.map(({id,name,icon,score})=>({id,name,icon,score})),
    eligible:r.eligible?.includes(me?.id),total:r.eligible?.length,count:Object.keys(r.answers).length,
    mine:r.answers[me?.id]?.v,question:q && publicQ};
}
