import {test} from 'node:test';
import assert from 'node:assert/strict';
import {memoryStore} from './local.mjs';
import {play} from '../netlify/functions/party/service.mjs';
import {change} from '../netlify/functions/party/game.mjs';

async function group(mode){
  const store=memoryStore();
  const host=await play(store,{action:'create',mode,name:'Host',rounds:10},1000);
  const {code}=host;
  const players=[host];
  for(let i=1;i<5;i++)players.push(await play(store,{action:'join',code,name:'Guest '+i},1000));
  const request=(p,action,now,room={},value,questionId=room.question?.id)=>
    play(store,{key:p?.key,code,action,turn:room.turn,value,questionId},now);
  const room=await request(host,'start',1100,host);
  return {request,players,host,room,snapshot:async()=>(await store.getWithMetadata(code)).data};
}

for(const mode of ['mix','holiday','trivia','kids'])test('five players and a TV agree for ten rounds · '+mode,async()=>{
  const {players,host,request,snapshot,room}=await group(mode);
  const screens=[...players,null];
  let r=room;
  async function syncAll(at){
    const replies=await Promise.all(screens.map((p,i)=>request(p,p?'sync':'watch',at+i*15)));
    const first=replies[0];
    for(const reply of replies){
      for(const key of ['turn','phase','round','question','readAt','start','until','spot','result','choices']){
        assert.deepEqual(reply[key],first[key],key);
      }
    }
    return first;
  }
  async function advanceTogether(){
    const original=await snapshot();
    // Compare the independent candidates before storage picks the winning write.
    const candidates=screens.map((p,i)=>{
      const copy=structuredClone(original);
      change(copy,{action:p?'sync':'watch',key:p?.key},r.until+10*i);
      return copy;
    });
    for(const candidate of candidates)assert.deepEqual(candidate,candidates[0]);
    const next=await syncAll(r.until);
    assert.equal(next.turn,candidates[0].turn);
    if(next.phase==='study')assert.deepEqual(next.question.sequence,candidates[0].q.sequence);
    else assert.equal(next.question?.id,candidates[0].q.id);
    return next;
  }
  const ids=new Set();
  for(let n=1;n<=10;n++){
    assert.equal(r.round,n);
    if(r.phase==='study'){
      assert.equal(r.question.options,undefined);
      assert.equal(r.until-r.start,6000);
      r=await advanceTogether();
    }
    assert.equal(r.phase,'ask');
    assert.ok(r.question.id&&!ids.has(r.question.id));
    ids.add(r.question.id);
    assert.equal(r.start-r.readAt,5000);
    assert.equal(r.until-r.start,mode!=='kids'&&['trivia','memory','scramble','hunt'].includes(r.question.type)?15000:20000);
    assert.equal(r.question.correct,undefined);
    assert.equal(r.deckSeed,undefined);
    assert.deepEqual((await syncAll(r.readAt+1200)).question,r.question);
    const {correct}= (await snapshot()).q;
    const answer=r.question.type==='trivia'?correct:0;
    await assert.rejects(request(host,'answer',r.start-1,r,answer),/closed/);
    await Promise.all(players.map((p,i)=>request(p,'answer',r.start+i*50,r,answer)));
    r=await syncAll(r.start+500);
    assert.equal(r.phase,'show');
    assert.equal(r.count,5);
    if(r.question.type==='trivia'){
      assert.equal(r.result.gains[host.me],n===10?2000:1000);
      if(n<10){
        assert.equal(r.captain,host.me);
        await request(host,'choose',r.start+1000,r,r.choices[1]);
      }
    }
    r=await advanceTogether();
    if(n===5){
      assert.equal(r.phase,'halftime');
      r=await advanceTogether();
    }
  }
  assert.equal(r.phase,'end');
});

test('pause preserves remaining reading time, stale answers cannot score',async()=>{
  const {room:r,players,host,request,snapshot}=await group('trivia');
  const at=r.readAt+1800;
  await request(host,'pause',at,r);
  await assert.rejects(request(players[1],'answer',r.start+100,r,0),/closed/);
  const resumed=await request(host,'resume',at+30000,r);
  assert.equal(resumed.start-resumed.now,3200);
  assert.equal(resumed.start-resumed.readAt,5000);
  assert.equal(resumed.until-resumed.start,15000);
  const right=(await snapshot()).q.correct;
  await assert.rejects(request(host,'answer',resumed.start-1,resumed,right),/closed/);
  const stale=await request(host,'answer',resumed.start,resumed,right,'wrong-card');
  assert.equal(stale.count,0);
  assert.equal(stale.mine,undefined);
  assert.deepEqual(stale.question,r.question);
  const good=await request(host,'answer',resumed.start+100,resumed,right);
  assert.equal(good.count,1);
  const results=await request(players[2],'sync',resumed.until);
  assert.equal(results.result.gains[host.me],997);
});
