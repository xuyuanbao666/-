import {cp, mkdir, readFile, writeFile, rm} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),kind=process.argv[2]??'web';
if(!['web','desktop','mobile'].includes(kind))throw Error('未知的平台');
const output=join(root,'dist-'+kind);
await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
for(const file of ['index.html','styles.css','manifest.webmanifest','sw.js','assets','src'])await cp(join(root,file),join(output,file),{recursive:true});
if(kind!=='web'){
 const p=join(output,'index.html');let html=await readFile(p,'utf8');
 // Native packages already bundle all app assets; suppress browser installation UI.
 html=html.replace('<link rel="manifest" href="./manifest.webmanifest">','').replace('<body>','<body data-platform="'+kind+'">');
 if(kind==='mobile'){
  const {build}=await import('esbuild');
  await build({entryPoints:[join(root,'mobile','bridge.mjs')],bundle:true,format:'iife',platform:'browser',target:['safari16','chrome106'],outfile:join(output,'native-bridge.js')});
  html=html.replace('<script type="module"','<script src="./native-bridge.js"></script><script type="module"');
 }
 await writeFile(p,html);
}
console.log(output);
