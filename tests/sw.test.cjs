const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const events={},stored=new Map();
const base='https://test.invalid/sistema-treino/';
const resolve=x=>new URL(typeof x==='string'?x:x.url,base).href;
const read=x=>{const p=new URL(resolve(x)).pathname.replace('/sistema-treino/','')||'index.html';return fs.readFileSync('./'+p)};
class Req{constructor(x){this.url=resolve(x);this.method='GET'}}
const cache={addAll:async reqs=>{for(let req of reqs)stored.set(resolve(req),read(req))}};
const ctx={URL,Request:Req,Response:{error:()=>null},location:{origin:'https://test.invalid'},self:{location:{origin:'https://test.invalid'},addEventListener:(k,v)=>events[k]=v,skipWaiting:()=>Promise.resolve(),clients:{claim:()=>Promise.resolve()}},caches:{open:async()=>cache,keys:async()=>['treino-v141','treino-v150','treino-v151','outra-app'],delete:async k=>{assert.ok(['treino-v141','treino-v150'].includes(k))},match:async r=>stored.get(resolve(r))},fetch:async()=>{throw Error('offline')}};
vm.runInNewContext(fs.readFileSync('./sw.js','utf8'),ctx);
(async()=>{let p;events.install({waitUntil:x=>p=x});await p;assert.equal(stored.size,10);events.activate({waitUntil:x=>p=x});await p;
for(let path of ['./','./index.html','./training.js?v=151','./plans.js?v=151','./guide.js?v=151','./extras.js?v=151','./manifest.json','./icon-192.png']){
 events.fetch({request:{method:'GET',url:resolve(path),mode:path==='./'?'navigate':'same-origin'},respondWith:x=>p=x});assert.ok((await p).length,path);
}
console.log('PASS: recursos da versão precacheados e recuperação offline simulada');
})().catch(e=>{console.error(e);process.exit(1)});
