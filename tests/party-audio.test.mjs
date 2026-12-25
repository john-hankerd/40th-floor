import {test} from 'node:test';
import assert from 'node:assert/strict';

async function halftime(t){
  const listeners=new Map(),plays=[];
  let music;
  class Audio{
    constructor(){music=this;this.currentTime=0;this.paused=true;this.muted=false}
    async play(){
      plays.push({muted:this.muted,at:this.currentTime});
      if(this.blocked)throw new DOMException('Gesture required','NotAllowedError');
      this.paused=false;
    }
    pause(){this.paused=true}
  }
  const doc={hidden:false,addEventListener:(name,fn)=>listeners.set(name,fn),
    removeEventListener:name=>listeners.delete(name)};
  Object.assign(globalThis,{Audio,Image:class{},document:doc});
  t.after(()=>{for(const key of ['Audio','Image','document'])delete globalThis[key]});
  const {showHalftime:show,tickHalftime:tick,stopHalftime:stop}=await import('../party/halftime.js?'+encodeURIComponent(t.name));
  const button={setAttribute(k,v){this[k]=v}};
  const screen={classList:{toggle(){}},querySelector:s=>s==='.volume'?button:{querySelectorAll:()=>[]}};
  const app={querySelector:()=>screen};
  return {show:(hold=false,id='popcorn')=>show(app,id,hold,true),tick,stop,doc,button,music,plays,listeners};
}

test('game entry prepares audio silently, then commercials play by default on the room clock',async t=>{
  const {show,tick,stop,doc,button,music,plays,listeners}=await halftime(t);
  listeners.get('submit')({type:'submit',isTrusted:true});
  assert.deepEqual(plays,[{muted:true,at:0}]);
  assert.equal(music.paused,true);
  assert.equal(listeners.has('click'),false);
  show();tick(-2200);
  assert.equal(plays.length,1);
  tick(0);
  assert.equal(button['aria-pressed'],'true');
  assert.deepEqual(plays.at(-1),{muted:false,at:0});
  show(true);tick(4300);
  assert.equal(music.paused,true);
  show();tick(4300);
  assert.deepEqual(plays.at(-1),{muted:false,at:4.3});
  doc.hidden=true;listeners.get('visibilitychange')();
  assert.equal(music.paused,true);
  doc.hidden=false;listeners.get('visibilitychange')();tick(9000);
  assert.deepEqual(plays.at(-1),{muted:false,at:9});
  tick(20000);
  assert.equal(music.paused,true);
  stop();
});

test('manual mute persists through subsequent spots until unmuted',async t=>{
  const {show,tick,stop,button,music,plays}=await halftime(t);
  show();tick(100);
  button.onclick();
  assert.equal(music.paused,true);
  assert.equal(button['aria-pressed'],'false');
  stop();show(false,'blooms');tick(3600);
  assert.equal(plays.length,1);
  button.onclick();
  assert.deepEqual(plays.at(-1),{muted:false,at:3.6});
  stop();
  assert.equal(music.paused,true);
});

test('a browser blocking autoplay offers one-tap recovery without a retry loop',async t=>{
  const {show,tick,button,music,plays}=await halftime(t);
  music.blocked=true;
  show();tick(0);await Promise.resolve();
  assert.equal(button.textContent,'Tap for sound');
  assert.equal(button['aria-pressed'],'false');
  tick(2000);tick(3000);
  assert.equal(plays.length,1);
  music.blocked=false;
  button.onclick();
  assert.equal(music.paused,false);
  assert.equal(button['aria-pressed'],'true');
  assert.deepEqual(plays.at(-1),{muted:false,at:3});
});
