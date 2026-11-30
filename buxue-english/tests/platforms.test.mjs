import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url),get=p=>readFile(new URL(p,root),'utf8');
test('mobile, desktop and lockfile agree on package and native major version',async()=>{
 const [pkg,lock,cap,text]=await Promise.all([get('package.json').then(JSON.parse),get('package-lock.json').then(JSON.parse),get('capacitor.config.json').then(JSON.parse),get('electron-builder.yml')]);
 assert.equal(lock.version,pkg.version);
 assert.equal(cap.appId,'com.buxueenglish.study');
 assert.equal(cap.webDir,'dist-mobile');
 assert.match(text,/appId: com\.buxueenglish\.study/);
 assert.match(text,/target: \[nsis\]/);assert.match(text,/target: \[dmg\]/);assert.match(text,/target: \[AppImage\]/);
 assert.deepEqual(lock.packages[''].dependencies,pkg.dependencies);
 assert.deepEqual(lock.packages[''].devDependencies,pkg.devDependencies);
 for(const key of ['core','ios','android'])assert.match(pkg.dependencies['@capacitor/'+key],/^8\./);
});
test('desktop uses fixed local resource whitelist, context isolation and explicit permission denial',async()=>{
 const s=await get('desktop/main.cjs');
 assert.match(s,/contextIsolation:true,nodeIntegration:false,sandbox:true/);
 assert.match(s,/!known\.has\(p\)/);
 assert.match(s,/loadURL\('buxue:\/\/app\/index\.html'\)/);
 assert.match(s,/setPermissionRequestHandler/);
});
