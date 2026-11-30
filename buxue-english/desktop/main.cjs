'use strict';
const {app,BrowserWindow,protocol,session}=require('electron');
const {join}=require('node:path');
const {readFile}=require('node:fs/promises');
const scheme='buxue';
protocol.registerSchemesAsPrivileged([{scheme,privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
const known=new Map([['/index.html','text/html; charset=utf-8'],['/styles.css','text/css; charset=utf-8'],['/src/app.mjs','text/javascript; charset=utf-8'],['/src/engine.mjs','text/javascript; charset=utf-8'],['/src/words.mjs','text/javascript; charset=utf-8'],['/assets/icon-192.png','image/png'],['/assets/icon-512.png','image/png']]);
const isLocal=s=>{try{const u=new URL(s);return u.protocol===scheme+':'&&u.host==='app';}catch{return false;}};
const csp="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
function openWindow(){
 const win=new BrowserWindow({width:1080,height:780,minWidth:360,minHeight:480,backgroundColor:'#f2f5ee',autoHideMenuBar:true,show:false,
  icon:join(__dirname,'..','dist-desktop','assets','icon-192.png'),webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 win.webContents.on('will-navigate',(e,u)=>{if(!isLocal(u))e.preventDefault();});
 win.once('ready-to-show',()=>win.show());
 win.loadURL('buxue://app/index.html');
}
app.whenReady().then(()=>{
 const at=join(__dirname,'..','dist-desktop');
 protocol.handle(scheme,async request=>{
  const u=new URL(request.url),p=u.pathname==='/'?'/index.html':u.pathname;
  if(!isLocal(request.url)||!known.has(p)||!['GET','HEAD'].includes(request.method))return new Response(null,{status:404});
  return new Response(request.method==='HEAD'?null:await readFile(join(at,p.slice(1))),{headers:{'Content-Type':known.get(p),'Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff'}});
 });
 session.defaultSession.setPermissionRequestHandler((_win,_permission,callback)=>callback(false));
 session.defaultSession.setPermissionCheckHandler(()=>false);
 openWindow();
 app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)openWindow();});
});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
