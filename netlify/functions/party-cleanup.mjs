import { getStore } from '@netlify/blobs';
// Expired codes never get reused until their old record is gone.
export default async function cleanup(){
  const store=getStore({name:'party-rooms-v1',consistency:'strong'});
  for await (const {blobs} of store.list({paginate:true})){
    for(let i=0;i<blobs.length;i+=10){
      await Promise.all(blobs.slice(i,i+10).map(async ({key})=>{
        const data=await store.get(key,{type:'json'});
        if(data && Date.now()-data.created>7*3600000) await store.delete(key);
      }));
    }
  }
}
export const config={schedule:'15 9 * * *'};
