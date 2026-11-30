import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const path=x=>new URL('../'+x,import.meta.url);
const text=async x=>readFile(path(x),'utf8');
test('HTML, service worker and manifest reference all packaged assets',async()=>{
 const manifest=JSON.parse(await text('manifest.webmanifest')), html=await text('index.html'), sw=await text('sw.js');
 const files=['index.html','styles.css','src/app.mjs','src/engine.mjs','src/words.mjs','manifest.webmanifest',...manifest.icons.map(x=>x.src.slice(2))];
 for(const f of files){assert.ok((await readFile(path(f))).length>0);assert.ok(sw.includes('./'+f),'cache entry: '+f);}
 assert.match(html,/type="module" src=".\/src\/app\.mjs"/);assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');
});
test('service worker installs core assets, serves cache offline and ignores third-party requests',async()=>{
 const {runInNewContext}=await import('node:vm');
 const events=new Map(),cached=new Map(),scope='https://example.test/vocab/',cache={
   addAll:async files=>{for(const f of files) cached.set(new URL(f,scope).href,'cached:'+f);},
   match:async request=>cached.get(typeof request==='string'?request:request.url)
 };
 const self={registration:{scope},location:{origin:'https://example.test'},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(k,f)=>events.set(k,f)};
 runInNewContext(await text('sw.js'),{self,URL,caches:{open:async()=>cache,keys:async()=>[],delete:async()=>{}},fetch:async()=>{throw Error('offline');}});
 const resolve=e=>new Promise((yes,no)=>e(p=>Promise.resolve(p).then(yes,no)));
 await resolve(waitUntil=>events.get('install')({waitUntil}));
 const navigate=events.get('fetch');
 assert.equal(await resolve(respondWith=>navigate({request:{method:'GET',mode:'navigate',url:scope},respondWith})),'cached:./index.html');
 assert.equal(await resolve(respondWith=>navigate({request:{method:'GET',mode:'cors',url:scope+'src/app.mjs'},respondWith})),'cached:./src/app.mjs');
 navigate({request:{method:'GET',mode:'cors',url:'https://third-party.test/'},respondWith:()=>assert.fail('third party intercepted')});
});
