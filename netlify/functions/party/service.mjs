import { randomInt } from 'node:crypto';
import { makeRoom, change, view, GameError, ttl } from './game.mjs';
// Only the client receiving a successful conditional write gets these events.
// A game can finish on a sync from any player or the TV. Count that transition once.
function milestones(r,previous,action){
  if(!previous)return ['party_room_created'];
  const events=[];
  if(action==='join')events.push('party_player_joined');
  if(previous.phase==='lobby'&&r.phase==='ask'){
    events.push(r.players.length>1?'party_game_started':'party_solo_started');
    if(previous.turn>0)events.push('party_rematch_started');
  }
  if(action==='answer'||r.phase==='end'){
    const active=r.players.filter(p=>p.played).length;
    if(active>previous.active){
      events.push('party_player_active');
      if(active===2)events.push('party_group_played');
    }
    if(r.phase==='end'&&previous.phase!=='end'&&active){
      events.push(active>=2?'party_group_finished':'party_solo_finished');
    }
  }
  return events;
}

export async function play(store,b,now=Date.now()){
  if(!b||typeof b.action!=='string') throw new GameError('Invalid request.');
  const creating=b.action==='create';
  if(!creating && (typeof b.code!=='string'||!/^\d{6}$/.test(b.code))) throw new GameError('Enter a six-digit room code.');
  // Optimistic writes allow simultaneous answers. Keep the original server arrival time on a retry.
  for(let attempt=0;attempt<25;attempt++){
    const code=creating?String(randomInt(100000,1000000)):b.code;
    let r,me,previous,changed=true,opts={onlyIfNew:true};
    if(creating){
      r=makeRoom(code,b,now);
      me=r.players[0];
    }else{
      const entry=await store.getWithMetadata(code,{type:'json',consistency:'strong'});
      if(!entry||entry.data.created+ttl<now) throw new GameError('Room not found or expired. Check the code.',404);
      r=entry.data;
      opts={onlyIfMatch:entry.etag};
      previous={phase:r.phase,turn:r.turn,active:r.players.filter(p=>p.played).length};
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
    if(changed){
      const events=milestones(r,previous,b.action);
      if(events.length)result.events=events;
    }
    if(creating||b.action==='join') result.key=me.key;
    return result;
  }
  throw new GameError('This room is busy. Tap again.',503);
}
