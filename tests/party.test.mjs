import {test} from 'node:test';
import assert from 'node:assert/strict';
import {memoryStore} from './local.mjs';
import {play} from '../netlify/functions/party/service.mjs';
import {trivia} from '../netlify/functions/party/questions.mjs';
import {ttl} from '../netlify/functions/party/game.mjs';

const t=100000;
async function setup(rounds=10,mode='mix'){
  const store=memoryStore();
  const host=await play(store,{action:'create',name:'Sam',mode,rounds},t);
  const code=host.code;
  const req=(p,action,turn,value,at,name)=>play(store,{code,key:p?.key,action,turn,value,name},at);
  const guest=await req(null,'join',null,null,t,'Pat');
  return {host,guest,code,req,store};
}
const keyOf=q=>q.options.indexOf(trivia[q.category].find(a=>a[0]===q.text)[1]);

test('no private data, host controls and room boundaries',async()=>{
  const {host,guest,req,store,code}=await setup();
  await assert.rejects(req(guest,'start',0,null,t),/host/);
  await assert.rejects(req(null,'join',0,null,t,'pAt'),/nickname/);
  await assert.rejects(req(null,'sync',0,null,t),/rejoin/);
  await assert.rejects(req(null,'watch',0,null,t+ttl+1),/expired/);
  const state=await req(host,'start',0,null,t);
  assert.ok(!('correct' in state.question));
  const other=await play(store,{action:'create',name:'Sam'},t);
  assert.notEqual(other.code,code);
  await assert.rejects(req(other,'answer',1,1,t+5000),/rejoin/);
  await assert.rejects(req(guest,'answer',1,0,t+1),/closed/);
  await assert.rejects(req(guest,'answer',1,4,state.start+10),/valid/);
  const right=keyOf(state.question);
  await req(guest,'answer',1,right,state.start+500);
  const dup=await req(guest,'answer',1,(right+1)%4,state.start+800);
  assert.equal(dup.mine,right);
  const view=await req(null,'watch',1,null,state.start+900);
  assert.equal(view.mine,undefined);
  assert.ok(!JSON.stringify(view).includes(guest.key));
  assert.equal(view.count,1);
  const late=await req(null,'join',null,null,state.start+1100,'Late');
  assert.equal(late.eligible,false);
  await assert.rejects(req(late,'answer',1,0,state.start+1200),/next round/);
  const paused=await req(host,'pause',1,null,state.start+1500);
  assert.equal(paused.paused,state.start+1500);
  await assert.rejects(req(guest,'resume',1,null,state.start+1600),/host/);
  await req(host,'resume',1,null,state.start+21500);
  const result=await req(host,'answer',1,right,state.start+23000);
  assert.equal(result.captain,guest.me);
  assert.equal(result.result.gains[guest.me],983);
  assert.equal(result.result.gains[host.me],900);
  await assert.rejects(req(host,'choose',2,result.choices[0],result.start+1),/closed/);
  const pick=await req(guest,'choose',2,result.choices[1],result.start+2);
  const next=await req(late,'sync',2,null,pick.until+5);
  assert.equal(next.question.category,result.choices[1]);
  assert.ok(next.eligible);
  const stale=await req(host,'answer',1,right,next.start+100);
  assert.equal(stale.count,0);
  const timeout=await req(host,'answer',3,right,next.until+1);
  assert.equal(timeout.phase,'show');assert.equal(timeout.count,0);
});

test('24 concurrent players, no duplicate scoring',async()=>{
 const {host,guest,req}=await setup();
 const group=[host,guest,...await Promise.all(Array.from({length:22},(_,i)=>req(null,'join',0,null,t,'guest '+i)))];
 await assert.rejects(req(null,'join',null,null,t,'full'),/full/);
 const state=await req(host,'start',0,null,t);
 const right=keyOf(state.question);
 await Promise.all(group.map((p,i)=>req(p,'answer',1,right,state.start+1000+i*10)));
 const final=await req(host,'sync',1,null,state.start+2000);
 assert.equal(final.count,24);assert.equal(final.captain,host.me);
 assert.equal(final.phase,'show');
 assert.ok(final.players.every(p=>p.score>900&&p.score<=1000));
});

for(const mode of ['holiday','trivia','mix'])test(mode+' · full thirty-round game and rematch',async()=>{
  const {host,guest,req}=await setup(30,mode);
  let r=await req(host,'start',0,null,t);
  const seen=new Set();
  for(let i=1;i<=30;i++){
    assert.equal(r.round,i);
    const q=r.question;
    assert.ok(!seen.has(q.text)); seen.add(q.text);
    assert.equal(q.double,i===30);
    let a=1,b=1;
    if(q.type==='trivia') a=b=keyOf(q);
    if(q.type==='closest'){a=1;b=2}
    if(q.type==='vote'){a=0;b=1}
    const s=await req(host,'answer',r.turn,a,r.start+1500);
    assert.equal(s.phase,'ask');assert.equal(s.result,null);
    r=await req(guest,'answer',r.turn,b,r.start+3000);
    assert.equal(r.phase,'show');
    assert.equal(r.result.gains[host.me],{trivia:i===30?1900:950,closest:600,vote:500,spotlight:750}[q.type]);
    if(r.captain)await req(host,'choose',r.turn,r.choices[0],r.start+1000);
    r=await req(host,'sync',r.turn,null,r.until+1);
  }
  assert.equal(r.phase,'end');
  const lobby=await req(host,'again',r.turn,null,r.now+10);
  assert.equal(lobby.phase,'lobby');assert.equal(lobby.players[0].score,0);
  assert.equal(lobby.mode,mode);
});

test('host switches a rematch to Holiday mix without changing rooms',async()=>{
  const {host,guest,req,code}=await setup(5,'trivia');
  let r=await req(host,'start',0,null,t);
  while(r.phase!=='end')r=await req(host,'sync',r.turn,null,r.until+1);
  await assert.rejects(req(guest,'again',r.turn,'holiday',r.now+1),/host/);
  await assert.rejects(req(host,'again',r.turn,'invalid',r.now+1),/valid/);
  const reset=await req(host,'again',r.turn,'holiday',r.now+2);
  assert.equal(reset.mode,'holiday');
  assert.equal(reset.code,code);
  assert.deepEqual(reset.players.map(p=>p.id),[host.me,guest.me]);
  assert.equal(reset.rounds,5);
  const turn=reset.turn;
  await assert.rejects(req(guest,'style',turn,'mix',r.now+3),/host/);
  await assert.rejects(req(host,'style',turn,'bogus',r.now+3),/valid/);
  await req(host,'style',turn,'mix',r.now+4);
  assert.equal((await req(guest,'sync',turn,null,r.now+5)).mode,'mix');
  await req(host,'style',turn,'holiday',r.now+6);
  const start=await req(host,'start',turn,null,r.now+7);
  assert.equal(start.question.category,'Christmas');
  await assert.rejects(req(host,'style',start.turn,'mix',r.now+8),/before starting/);
  const shared=await req(guest,'sync',start.turn,null,r.now+9);
  assert.equal(shared.mode,'holiday');
  assert.equal(shared.question.text,start.question.text);
});

test('a host break during results preserves points and the category deadline',async()=>{
  const {host,guest,req}=await setup();
  const r=await req(host,'start',0,null,t);
  await req(host,'answer',r.turn,keyOf(r.question),r.start+300);
  const board=await req(guest,'answer',r.turn,keyOf(r.question),r.start+600);
  const at=board.start+1000, gap=5*60000;
  const paused=await req(host,'pause',board.turn,null,at);
  const during=await req(guest,'sync',board.turn,null,at+gap-100);
  assert.equal(during.paused,at);
  assert.equal(during.phase,'show');
  assert.deepEqual(during.players,board.players);
  await assert.rejects(req(host,'choose',board.turn,paused.choices[0],at+gap-50),/closed/);
  const after=await req(host,'resume',board.turn,null,at+gap);
  assert.equal(after.until,board.until+gap);
  const pick=await req(host,'choose',board.turn,paused.choices[0],at+gap+250);
  assert.equal(pick.next,paused.choices[0]);
});
