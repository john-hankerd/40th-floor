import { randomInt } from 'node:crypto';
import { makeRoom, change, view, GameError, ttl } from './game.mjs';
export async function play(store,b,now=Date.now()){
  if(!b||typeof b.action!=='string') throw new GameError('Invalid request.');
  const creating=b.action==='create';
  if(!creating && (typeof b.code!=='string'||!/^\d{6}$/.test(b.code))) throw new GameError('Enter a six-digit room code.');
  // Optimistic writes allow simultaneous answers. Keep the original server arrival time on a retry.
  for(let attempt=0;attempt<25;attempt++){
    const code=creating?String(randomInt(100000,1000000)):b.code;
    let r,me,changed=true,opts={onlyIfNew:true};
    if(creating){
      r=makeRoom(code,b,now);
      me=r.players[0];
    }else{
      const entry=await store.getWithMetadata(code,{type:'json',consistency:'strong'});
      if(!entry||entry.data.created+ttl<now) throw new GameError('Room not found or expired. Check the code.',404);
      r=entry.data;
      opts={onlyIfMatch:entry.etag};
      ({me,changed}=change(r,b,now));
    }
    if(changed){
      r.version++;
      const write=await store.setJSON(code,r,opts);
      if(!write.modified){
        await new Promise(resolve=>setTimeout(resolve,randomInt(10,Math.min(220,35+attempt*20))));
        continue;
      }
    }
    const result=view(r,me,now);
    if(creating||b.action==='join') result.key=me.key;
    return result;
  }
  throw new GameError('This room is busy. Tap again.',503);
}
