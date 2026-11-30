import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {readFile, readdir, writeFile} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {PNG} from 'pngjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),platform=process.argv[2];
if(!['android','ios'].includes(platform))throw Error('参数必须是 android 或 ios');
const pkg=JSON.parse(await readFile(join(root,'package.json'),'utf8'));
const [major,minor,patch]=pkg.version.split('.').map(Number);
if(![major,minor,patch].every(n=>Number.isInteger(n)&&n>=0&&n<=99))throw Error('请使用标准三段版本号');
const build=major*10000+minor*100+patch;
const cap=join(root,'node_modules','@capacitor','cli','bin','capacitor');
function run(...args){
 const done=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit'});
 if(done.error)throw done.error;
 if(done.status!==0)process.exit(done.status??1);
}
const target=join(root,platform);
run(join(root,'scripts','pack-web.mjs'),'mobile');
if(!existsSync(target))run(cap,'add',platform, ...(platform==='ios'?['--packagemanager','SPM']:[]));
run(cap,'sync',platform);
const src=PNG.sync.read(await readFile(join(root,'assets','icon-512.png')));
function icon(size,safe=0){
 const png=new PNG({width:size,height:size});
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const ox=Math.min(src.width-1,Math.max(0,Math.floor((x/size-safe)/(1-2*safe)*src.width)));
  const oy=Math.min(src.height-1,Math.max(0,Math.floor((y/size-safe)/(1-2*safe)*src.height)));
  const dst=(y*size+x)*4,from=(oy*src.width+ox)*4;
  for(let k=0;k<4;k++){png.data[dst+k]=src.data[from+k];}
 }
 return PNG.sync.write(png,{colorType:2,inputColorType:6});
}
async function patchText(path,patterns){
 const txt=await readFile(path,'utf8');let result=txt;
 for(const [re,value] of patterns){if(!result.match(re))throw Error('模板字段缺失：'+path+' '+re);result=result.replace(re,value);}
 await writeFile(path,result);
}
if(platform==='android'){
 const res=join(target,'app','src','main','res');
 for(const dir of await readdir(res,{withFileTypes:true})){
  if(!dir.isDirectory()||!/^mipmap-(m|h|xh|xxh|xxxh)dpi$/.test(dir.name))continue;
  for(const f of ['ic_launcher.png','ic_launcher_round.png','ic_launcher_foreground.png']){
   const p=join(res,dir.name,f),raw=PNG.sync.read(await readFile(p));await writeFile(p,icon(raw.width,f.includes('foreground') ? 0.12 : 0));
  }
 }
 await patchText(join(res,'values','ic_launcher_background.xml'),[[/#[0-9a-fA-F]{6,8}/,'#182E29']]);
 // Restrict Android share exposure to the export directory only.
 await writeFile(join(res,'xml','file_paths.xml'),'<paths xmlns:android="http://schemas.android.com/apk/res/android"><cache-path name="exports" path="exports/" /></paths>\n');
 await patchText(join(target,'app','build.gradle'),[[/versionCode \d+/, 'versionCode '+build],[/versionName "[^"]+"/, 'versionName "'+pkg.version+'"']]);
}else{
 const xc=join(target,'App','App.xcodeproj','project.pbxproj');
 await patchText(xc,[[/CURRENT_PROJECT_VERSION = [^;]+;/g,'CURRENT_PROJECT_VERSION = '+build+';'],[/MARKETING_VERSION = [^;]+;/g,'MARKETING_VERSION = '+pkg.version+';']]);
 await writeFile(join(target,'App','App','Assets.xcassets','AppIcon.appiconset','AppIcon-512@2x.png'),icon(1024));
}
console.log('Native source is ready: '+platform+' '+pkg.version+' ('+build+')');
