import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spots,filmFrame} from '../party/commercials.js';
import {memoryStore} from './local.mjs';
import {play} from '../netlify/functions/party/service.mjs';
import {trivia,difficult,spotlight,vote,closest,either,hunt,scramble} from '../netlify/functions/party/questions.mjs';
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
    let sequence;
    if(r.phase==='study'){
      sequence=r.question.sequence;
      assert.equal(r.until-r.start,6000);
      assert.equal(new Set(sequence).size,6);
      assert.equal(r.question.options,undefined);
      await assert.rejects(req(host,'answer',r.turn,0,r.start+500),/closed/);
      const frozen=await req(host,'pause',r.turn,null,r.start+500);
      r=await req(host,'resume',frozen.turn,null,frozen.now+7000);
      assert.deepEqual(r.question.sequence,sequence);
      r=await req(host,'sync',r.turn,null,r.until);
      assert.equal(r.question.sequence,undefined);
    }
    const q=r.question;
    assert.equal(q.correct,undefined);
    if(['trivia','vote','spotlight','closest'].includes(q.type)){
      assert.ok(!seen.has(q.text)); seen.add(q.text);
    }
    assert.equal(q.double,i===30);
    let a=1,b=1;
    if(q.type==='trivia') a=b=keyOf(q);
    if(q.type==='closest'){a=1;b=2}
    if(q.type==='vote'||q.type==='either'){a=0;b=1}
    if(q.type==='hunt')a=b=q.options.findIndex(o=>q.options.filter(v=>v===o).length===1);
    if(q.type==='scramble'){
      const sorted=s=>[...s].sort().join('');
      a=b=q.options.findIndex(o=>sorted(o)===sorted(q.jumble));
      assert.notEqual(q.jumble,q.options[a]);
    }
    if(q.type==='memory')a=b=q.options.indexOf(sequence[Number(q.text.match(/\d/)[0])-1]);
    const s=await req(host,'answer',r.turn,a,r.start+1500);
    assert.equal(s.phase,'ask');assert.equal(s.result,null);
    r=await req(guest,'answer',r.turn,b,r.start+3000);
    assert.equal(r.phase,'show');
    assert.equal(r.result.gains[host.me],{trivia:i===30?1900:950,closest:600,vote:500,spotlight:750,either:500,memory:950,hunt:950,scramble:950}[q.type]);
    if(r.captain)await req(host,'choose',r.turn,r.choices[0],r.start+1000);
    r=await req(host,'sync',r.turn,null,r.until+1);
    if(i===15){
      assert.equal(r.phase,'halftime');
      r=await req(host,'sync',r.turn,null,r.until);
    }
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

for(const length of [5,10,20,30])test('one synchronized halftime per game of '+length+' rounds',async()=>{
  const {host,guest,req}=await setup(length,'trivia');
  let r=host, lastAd;
  for(let game=0; game<2; game++){
    if(game)r=await req(host,'again',r.turn,'trivia',r.now+10);
    r=await req(host,'start',r.turn,null,r.now+10);
    for(let n=1;n<=length;n++){
      assert.equal(r.phase,'ask');assert.equal(r.round,n);
      assert.equal(r.spot,undefined);
      const correct=keyOf(r.question);
      await req(guest,'answer',r.turn,correct,r.start+300);
      r=await req(host,'answer',r.turn,correct,r.start+400);
      const picked=r.choices[1], scores=r.players;
      if(picked)r=await req(guest,'choose',r.turn,picked,r.start+400);
      const next=await Promise.all([host,guest,null].map(p=>req(p,p?'sync':'watch',r.turn,null,r.until)));
      r=next[0];
      if(n===Math.ceil(length/2)){
        assert.equal(r.phase,'halftime');
        assert.equal(r.start-r.now,2200);assert.equal(r.until-r.start,20000);
        assert.ok(Object.hasOwn(spots,r.spot));
        assert.notEqual(r.spot,lastAd);lastAd=r.spot;
        for(const screen of next){
          assert.equal(screen.spot,r.spot);assert.equal(screen.start,r.start);assert.equal(screen.until,r.until);
        }
        await assert.rejects(req(guest,'answer',r.turn,0,r.start+30),/closed/);
        await assert.rejects(req(guest,'pause',r.turn,null,r.start+40),/host/);
        const p=await req(host,'pause',r.turn,null,r.start+6000);
        const still=await req(null,'watch',null,null,p.paused+90000);
        assert.equal(still.spot,r.spot);assert.equal(still.paused,p.paused);
        const resumed=await req(host,'resume',p.turn,null,p.paused+90000);
        assert.equal(resumed.until-resumed.now,14000);
        assert.equal((await req(guest,'sync',r.turn,null,resumed.until-1)).phase,'halftime');
        r=await req(guest,'sync',r.turn,null,resumed.until);
        assert.deepEqual(r.players,scores);
        assert.equal(r.readAt-r.now,2500);
        assert.equal(r.start-r.readAt,5000);
        assert.equal(r.question.category,picked);
      }
    }
    assert.equal(r.phase,'end');
  }
});

test('each commercial has four distinct scenes and a contact card',()=>{
  assert.equal(Object.keys(spots).length,4);
  for(const ad of Object.values(spots)){
    assert.equal(ad.lines.length,4);
    const scenes=ad.lines.map((_,i)=>filmFrame(ad,i));
    assert.equal(new Set(scenes).size,4);
    for(const svg of scenes){
      assert.match(svg,/role="img" aria-label="/);
      assert.doesNotMatch(svg,/undefined|NaN|<script/);
    }
    assert.match(scenes.at(-1),/\.com|\d{3}-\d{3}-\d{4}/);
  }
});

test('all trivia cards have a single key and four distinct, populated choices',()=>{
  const rows=Object.values(trivia).flat();
  assert.ok(rows.length>=750 && difficult.size>=200);
  assert.equal(new Set(rows.map(row=>row[0])).size,rows.length);
  for(const row of rows){
    assert.equal(row.length,5,row.join('|'));
    assert.equal(new Set(row).size,5,row.join('|'));
    assert.ok(row.every(v=>v.trim()===v&&v.length>0));
  }
  for(const [bank,length] of [[spotlight,5],[closest,2],[either,3],[hunt,2]]){
    assert.ok(bank.length>=48);
    for(const row of bank)assert.equal(new Set(row).size,length,JSON.stringify(row));
  }
  for(const bank of [vote,scramble])assert.equal(new Set(bank).size,bank.length);
  for(const word of scramble)assert.ok(scramble.filter(w=>w.length===word.length).length>=4);
});

test('the whole trivia deck survives rematches and new rooms before recycling',async()=>{
  const store=memoryStore();
  const seen=new Set(),total=Object.values(trivia).flat().length;
  let now=t,r,host,hard=0;
  for(let game=0;game<Math.ceil(total/30)+1;game++){
    const request=async action=>play(store,{code:host.code,key:host.key,action,turn:r.turn},now);
    if(game%3===0){
      const body={action:'create',name:'Weekend',mode:'trivia',rounds:30,history:r?.history};
      assert.ok(JSON.stringify(body).length<1200);
      host=r=await play(store,body,now);
    }else r=await request('again');
    r=await request('start');
    const match=new Set();
    while(r.phase!=='end'){
      if(r.phase==='ask'){
        const {text,hard:marked}=r.question;
        assert.equal(marked,difficult.has(text));
        assert.ok(!match.has(text));
        match.add(text);
        if(seen.size<total){
          assert.ok(!seen.has(text),text);
          seen.add(text);
          if(marked)hard++;
        }
      }
      now=r.until;
      r=await request('sync');
    }
  }
  assert.equal(seen.size,total);
  assert.equal(hard,difficult.size);
});

test('all seven challenges rotate across short games and new rooms, only the host gets the deck',async()=>{
  let now=t,r;
  const store=memoryStore(),played=[],questions=new Set();
  for(let game=0;game<15;game++){
    const host=r=await play(store,{action:'create',history:r?.history,mode:game%2?'mix':'holiday',name:'Host',rounds:5},now);
    const guest=await play(store,{code:r.code,action:'join',name:'Guest'},now);
    assert.equal(guest.history,undefined);
    const request=action=>play(store,{code:host.code,key:host.key,action,turn:r.turn},now);
    r=await request('start');
    while(r.phase!=='end'){
      if(r.phase==='ask'){
        const q=r.question;
        if(q.type==='trivia'){
          assert.ok(!questions.has(q.text));questions.add(q.text);
        }else{
          assert.notEqual(played.at(-1),q.type);
          played.push(q.type);
          if(played.length%7===0)assert.equal(new Set(played.slice(-7)).size,7);
        }
      }
      now=r.until;
      r=await request('sync');
    }
  }
  assert.equal(played.length,30);
});
