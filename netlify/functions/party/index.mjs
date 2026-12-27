import { getStore } from '@netlify/blobs';
import { play } from './service.mjs';
import { GameError } from './game.mjs';
export default async function handler(request){
  const reply=(data,status=200)=>Response.json({...data,now:Date.now()},{status,headers:{'Cache-Control':'no-store'}});
  if(request.method!=='POST'||!request.headers.get('content-type')?.startsWith('application/json')) return reply({error:'Send a JSON request.'},405);
  if(request.headers.get('sec-fetch-site')==='cross-site') return reply({error:'Use the game page.'},403);
  try{
    const raw=await request.text();
    if(raw.length>1200) return reply({error:'Request too long.'},413);
    const data=JSON.parse(raw);
    const receivedAt=Date.now();
    const room=await play(getStore({name:'party-rooms-v1',consistency:'strong'}),data,receivedAt);
    return reply({...room,receivedAt});
  }catch(e){
    if(e instanceof GameError) return reply({error:e.message},e.status);
    if(e instanceof SyntaxError) return reply({error:'Invalid request.'},400);
    console.error('Party room unavailable',e.name,e.status);
    return reply({error:'Couldn’t reach the game. Please try again.'},503);
  }
}
