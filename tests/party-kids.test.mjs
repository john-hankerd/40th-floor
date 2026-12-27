import {test} from 'node:test';
import assert from 'node:assert/strict';
import {change,makeRoom,view} from '../netlify/functions/party/game.mjs';
import {trivia} from '../netlify/functions/party/questions.mjs';
import {kidsLabels,kidsPools,kidsTrivia} from '../netlify/functions/party/kids.mjs';

function create(rounds,history,mode='kids'){
  return makeRoom('123456',{mode,rounds,name:'Owl',history},1000);
}
function act(r,action,now,value){
  change(r,{action,key:r.players[0].key,turn:r.turn,value,questionId:r.q?.id},now);
}
const host=r=>view(r,r.players[0],r.start);
const letters=s=>Array.from(s).sort().join('');

test('Kids has 120 short, unique questions with a single key and two alternatives',()=>{
  const seen=new Set();
  for(const [name,rows] of Object.entries(kidsTrivia)){
    assert.ok(!trivia[name]);
    assert.equal(rows.length,20);
    for(const [text,...choices] of rows){
      assert.ok(text&&text.length<=88&&!seen.has(text),text);
      seen.add(text);
      assert.equal(choices.length,3);
      assert.equal(new Set(choices).size,3);
      for(const s of choices)assert.ok(s.trim()===s&&s.length>0&&s.length<=18,s);
    }
  }
  assert.equal(seen.size,120);
  assert.ok(kidsPools.kidWords.every(w=>/^[A-Z]{3,4}$/.test(w)));
});

function checkQuestion(r){
  const {q}=r;
  const {type,category,text,correct,options}=q;
  const answer=options[correct];
  assert.equal(host(r).question.correct,undefined);
  assert.equal(host(r).question.sequence,undefined);
  assert.equal(q.kids,true);
  assert.equal(r.start-r.readAt,5000);
  assert.equal(r.until-r.start,20000);
  assert.ok(answer);
  assert.equal(options.length,type==='hunt'?9:3);
  if(type!=='hunt')assert.equal(new Set(options).size,3);
  if(type==='trivia'){
    const [question,...choices]=kidsTrivia[category].find(card=>card[0]===text);
    assert.equal(text,question);
    assert.equal(answer,choices[0]);
    assert.deepEqual(new Set(options),new Set(choices));
    assert.equal(q.hard,false);
    return;
  }
  assert.equal(category,kidsLabels[type]);
  if(type==='memory'){
    assert.equal(q.sequence.length,4);
    assert.equal(answer,q.sequence[Number(text.match(/\d/)[0])-1]);
  }else if(type==='scramble'){
    assert.ok(kidsPools.kidWords.includes(answer));
    assert.notEqual(q.jumble,answer);
    assert.deepEqual(options.filter(w=>letters(w)===letters(q.jumble)),[answer]);
  }else if(type==='hunt'){
    assert.equal(options.filter(s=>s===answer).length,1);
    assert.equal(new Set(options).size,2);
  }else{
    const [question,clue]=text.split('\n');
    const symbols=clue.split(' ');
    if(type==='pattern'){
      assert.equal(symbols.pop(),'?');
      assert.ok([5,6].includes(symbols.length));
      const period=symbols[0]===symbols[2]&&symbols[1]===symbols[3]?2:3;
      assert.ok(symbols.every((s,i)=>s===symbols[i%period]));
      assert.equal(answer,symbols[symbols.length%period]);
    }else{
      assert.equal(type,'count');
      assert.equal(symbols.length,9);
      const target=question.split(' ')[2];
      assert.equal(answer,String(symbols.filter(s=>s===target).length));
    }
  }
}

test('solo Kids games rotate all five challenges, keep topic picks and exhaust trivia before recycling',()=>{
  const seen=new Set(),challenges=[];
  let history;
  for(const rounds of [5,10,20,30,30,30,30,30,30,30]){
    const r=create(rounds,history);
    act(r,'start',1001);
    const match=new Set();
    let next=null;
    for(let n=1;n<=rounds;n++){
      if(r.phase==='halftime')act(r,'sync',r.until);
      if(r.phase==='study'){
        const {question}=host(r);
        assert.equal(question.sequence.length,4);
        assert.equal(question.options,undefined);
        assert.equal(question.text,'Remember the four pictures');
        act(r,'sync',r.until);
      }
      assert.equal(r.phase,'ask');
      assert.equal(r.round,n);
      checkQuestion(r);
      const {type,text,category,correct,options,double}=r.q;
      assert.equal(double,n===rounds);
      if(type==='trivia'){
        if(next)assert.equal(category,next);
        assert.ok(!match.has(text));
        match.add(text);
        if(seen.size<120){assert.ok(!seen.has(text));seen.add(text)}
      }else{
        assert.notEqual(challenges.at(-1),type);
        challenges.push(type);
        if(challenges.length%5===0)assert.equal(new Set(challenges.slice(-5)).size,5);
      }
      const at=r.start+10000;
      act(r,'answer',at,correct);
      assert.equal(r.phase,'show');
      assert.equal(r.start,at);
      assert.equal(r.result.gains[r.host],double?1500:750);
      assert.ok(r.result.answer.endsWith(options[correct]));
      if(type==='trivia'&&!double){
        assert.ok(r.choices.length&&r.choices.every(c=>Object.hasOwn(kidsTrivia,c)));
        next=r.choices.at(-1);
        act(r,'choose',at+10,next);
      }
      act(r,'sync',r.until);
    }
    assert.equal(r.phase,'end');
    assert.equal(match.size,rounds*0.6);
    history=host(r).history;
    assert.ok(history.length<900);
  }
  assert.equal(seen.size,120);
  assert.equal(challenges.length,98);
});

test('a single Kids pick in a standard game uses the kids deck once, then returns to regular trivia',()=>{
  for(const mode of ['mix','trivia']){
    const r=create(5,undefined,mode);
    act(r,'start',1100);
    act(r,'answer',r.start,r.q.correct);
    assert.equal(r.choices.at(-1),'Kids');
    act(r,'choose',r.start+10,'Kids');
    act(r,'sync',r.until);
    checkQuestion(r);
    act(r,'answer',r.start,r.q.correct);
    assert.ok(trivia[r.choices[0]]);
    act(r,'sync',r.until);
    assert.ok(trivia[r.q.category]);
    assert.equal(r.q.options.length,4);
    assert.equal(r.until-r.start,15000);
  }
});

test('lobby and rematches isolate the Kids deck and honor history from before Kids',()=>{
  const r=create(5,undefined,'mix');
  const standardCount=6+Object.keys(trivia).length;
  const old=['1','AQ',...Array(standardCount-1).fill(''),'123','vote','decks'].join('.');
  const legacy=create(10,old);
  assert.deepEqual(legacy.used.vote,[0]);
  assert.deepEqual(legacy.bag,['spotlight','closest','either']);
  assert.equal(legacy.lastSpot,'decks');
  const restored=create(10,host(legacy).history);
  assert.deepEqual(restored.bag,legacy.bag);
  assert.deepEqual(restored.used.vote,[0]);
  assert.equal(restored.lastSpot,'decks');
  change(r,{action:'join',name:'Fox'},1001);
  act(r,'style',1002,'kids');
  act(r,'start',1003);
  act(r,'answer',r.start,r.q.correct);
  act(r,'sync',r.until);
  assert.throws(()=>act(r,'choose',r.start+10,'Christmas'),/closed/);
  while(r.phase!=='end'){
    if(r.phase==='ask')checkQuestion(r);
    act(r,'sync',r.until);
  }
  const bag=[...r.kidsBag];
  act(r,'again',r.start+20000,'holiday');
  act(r,'start',r.start+21000);
  assert.equal(r.q.category,'Christmas');
  assert.equal(r.q.options.length,4);
  assert.deepEqual(bag,r.kidsBag);
});
