import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {play} from '../netlify/functions/party/service.mjs';
export function memoryStore(){
  const records=new Map();
  return {
    async getWithMetadata(code){return structuredClone(records.get(code))},
    async setJSON(code,data,opts){
      const old=records.get(code);
      if(opts.onlyIfNew?!!old:!old||old.etag!==opts.onlyIfMatch)return {modified:false};
      records.set(code,{data:structuredClone(data),etag:String(data.version)});
      return {modified:true};
    }
  };
}
export function start(port=8787){
  const store=memoryStore();
  return createServer(async(req,res)=>{
    const url=req.url.split('?')[0];
    try{
      if(url==='/.netlify/functions/party'){
        let body=''; for await(const part of req)body+=part;
        res.setHeader('Content-Type','application/json');
        res.end(JSON.stringify(await play(store,JSON.parse(body))));return;
      }
      if(!/^\/party\/([\w.-]+)?$/.test(url)){res.writeHead(404);res.end();return}
      const file=url==='/party/'?'index.html':url.slice(7);
      const data=await readFile(new URL('../party/'+file,import.meta.url));
      res.setHeader('Content-Type',file.endsWith('webp')?'image/webp':file.endsWith('wav')?'audio/wav':file.endsWith('css')?'text/css':file.endsWith('js')?'text/javascript':'text/html');
      res.end(data);
    }catch(e){res.writeHead(e.status||500);res.end(JSON.stringify({error:e.message}))}
  }).listen(port,'127.0.0.1');
}
if(process.argv.includes('--serve'))start();
