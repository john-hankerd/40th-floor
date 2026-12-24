import {test} from 'node:test';
import assert from 'node:assert/strict';
import {play} from '../netlify/functions/party/service.mjs';
import {memoryStore} from './local.mjs';
import {startAnalytics} from '../party/usage.js';

function browser(hostname='40thfloor.com'){
  const scripts=[];
  return {
    navigator:{},location:{hostname,protocol:'https:',search:'?room=123456'},
    document:{referrer:'https://40thfloor.com/party/?room=123456',
      createElement:()=>({}),head:{append:s=>scripts.push(s)}},
    scripts
  };
}
test('one sanitized view, only allowed Party Room events and aggregate parameters',()=>{
  const page=browser(),track=startAnalytics(page);
  track('party_open');
  track('party_player_active',{code:'123456',key:'secret',mode:'mix',rounds:5,players:[{name:'Marion'}],mine:2});
  track('party_123456');
  assert.equal(page.scripts.length,1);
  assert.equal(page.scripts[0].src,'https://www.googletagmanager.com/gtag/js?id=G-ZEPFLRSCPX');
  const events=page.dataLayer.filter(msg=>msg[0]==='event');
  assert.deepEqual(events.map(e=>e[1]),['page_view','party_open','party_player_active']);
  assert.deepEqual(events[2][2],{page_title:'Party Room · 40th Floor',page_location:'https://40thfloor.com/party/',
    page_referrer:'https://40thfloor.com/',game_mode:'mix',round_count:5,player_count:1});
  assert.doesNotMatch(JSON.stringify(page.dataLayer),/123456|Marion|secret|mine/);
});
test('no tag on test domains, privacy opt-outs or failed tag setup',()=>{
  const local=browser('localhost'),preview=browser('testing--40th-floor.netlify.app');
  const gpc=browser(),dnt=browser(),disabled=browser();
  gpc.navigator.globalPrivacyControl=true;
  dnt.navigator.doNotTrack='1';
  disabled['ga-disable-G-ZEPFLRSCPX']=true;
  for(const p of [local,preview,gpc,dnt,disabled]){
    startAnalytics(p)('party_open');
    assert.equal(p.dataLayer,undefined);
    assert.equal(p.scripts.length,0);
  }
  const blocked=browser();
  blocked.document.head.append=()=>{throw Error('blocked')};
  assert.doesNotThrow(()=>startAnalytics(blocked)('party_open'));
  const page=browser(),track=startAnalytics(page);
  page.dataLayer.push=()=>{throw Error('blocked')};
  assert.doesNotThrow(()=>track('party_player_active'));
});

async function setup(){
  const store=memoryStore();
  const host=await play(store,{action:'create',name:'Host',rounds:5,mode:'trivia'},1000);
  const req=(p,action,r,now,value,name)=>play(store,{code:host.code,action,turn:r.turn,key:p?.key,value,name},now);
  return {host,req};
}
test('concurrent answers, stale taps and TV polling count only committed milestones once',async()=>{
  const {host,req}=await setup();
  assert.deepEqual(host.events,['party_room_created']);
  const guest=await req(null,'join',host,1010,null,'Guest');
  assert.deepEqual(guest.events,['party_player_joined']);
  const first=await req(host,'start',host,1050);
  assert.deepEqual(first.events,['party_game_started']);
  const answerer=p=>req(p,'answer',first,first.start+500,0);
  const responses=await Promise.all([answerer(host),answerer(guest),answerer(host)]);
  const events=responses.flatMap(r=>r.events||[]).sort();
  assert.deepEqual(events,['party_group_played','party_player_active','party_player_active']);
  let r=await req(host,'sync',first,first.start+900);
  assert.equal(r.events,undefined);
  r=await req(host,'sync',r,r.until);
  const replay=await req(guest,'answer',first,r.start+20,1);
  assert.equal(replay.events,undefined);
  r=await req(host,'answer',r,r.start+200,2);
  assert.equal(r.events,undefined);
  while(r.round!==5||r.phase!=='show'){
    r=await req(null,'watch',r,r.until);
    assert.equal(r.events,undefined);
  }
  const finals=await Promise.all([req(null,'watch',r,r.until),req(host,'sync',r,r.until),req(guest,'sync',r,r.until)]);
  assert.deepEqual(finals.flatMap(f=>f.events||[]),['party_group_finished']);
  r=await req(host,'again',finals[0],r.until+1);
  assert.equal(r.events,undefined);
  r=await req(host,'start',r,r.now+1);
  assert.deepEqual(r.events,['party_game_started','party_rematch_started']);
  r=await req(guest,'answer',r,r.start+100,1);
  assert.deepEqual(r.events,['party_player_active']);
  r=await req(host,'answer',r,r.start+200,1);
  assert.deepEqual(r.events,['party_player_active','party_group_played']);
});

test('solo practice, a late join and real group play have separate counts',async()=>{
  const {host,req}=await setup();
  let r=await req(host,'start',host,1001);
  assert.deepEqual(r.events,['party_solo_started']);
  const guest=await req(null,'join',r,1002,null,'Guest');
  await assert.rejects(req(guest,'answer',r,r.start+30,0),/next round/);
  r=await req(host,'answer',r,r.start+200,0);
  assert.deepEqual(r.events,['party_player_active']);
  r=await req(host,'sync',r,r.until);
  r=await req(guest,'answer',r,r.start+300,0);
  assert.deepEqual(r.events,['party_player_active','party_group_played']);
});

test('a game that times out without answers produces no active or finished events',async()=>{
  const {host,req}=await setup();
  let r=await req(host,'start',host,1020);
  while(r.phase!=='end'){
    r=await req(host,'sync',r,r.until);
    assert.equal(r.events,undefined);
  }
});
