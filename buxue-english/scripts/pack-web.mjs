import {cp, mkdir, readFile, writeFile, rm} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),kind=process.argv[2]??'web';
if(!['web','desktop','mobile'].includes(kind))throw Error('未知的平台');
const output=join(root,'dist-'+kind);
await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
for(const file of ['index.html','styles.css','manifest.webmanifest','sw.js','assets','src','THIRD-PARTY-NOTICES.txt'])await cp(join(root,file),join(output,file),{recursive:true});
if(kind!=='web'){
 const p=join(output,'index.html');let html=await readFile(p,'utf8');
 // Native packages already bundle all app assets; suppress browser installation UI.
 html=html.replace('<link rel="manifest" href="./manifest.webmanifest">','').replace('<body>','<body data-platform="'+kind+'">');
 if(kind==='mobile'){
  const {build}=await import('esbuild');
  // Some iOS WebViews return octet-stream for .mjs under their local app scheme.
  // Use a classic .js bundle and load the native bridge before the application.
  await build({stdin:{contents:'import "./mobile/bridge.mjs"; import "./src/app.mjs";',resolveDir:root,sourcefile:'mobile-entry.mjs'},bundle:true,format:'iife',platform:'browser',target:['safari15','chrome100'],outfile:join(output,'native-app.js')});
  const tag='<script type="module" src="./src/app.mjs"></script>';
  if(!html.includes(tag))throw Error('未找到 Web 应用入口');
  html=html.replace(tag,'<script src="./native-app.js"></script>');
  await rm(join(output,'src'),{recursive:true,force:true});
 }
 await writeFile(p,html);
}
console.log(output);
