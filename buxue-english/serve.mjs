import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(fileURLToPath(import.meta.url));
const port=Number(process.env.PORT)||8080;
const allowed={
 'index.html':'text/html; charset=utf-8','styles.css':'text/css; charset=utf-8','manifest.webmanifest':'application/manifest+json',
 'sw.js':'text/javascript; charset=utf-8','src/app.mjs':'text/javascript; charset=utf-8','src/engine.mjs':'text/javascript; charset=utf-8',
 'src/words.mjs':'text/javascript; charset=utf-8','assets/icon-192.png':'image/png','assets/icon-512.png':'image/png'
};
http.createServer(async(req,res)=>{
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
 if(!Object.hasOwn(allowed,name)){res.writeHead(404).end('Not found');return;}
 try{const content=await readFile(resolve(root,name));res.writeHead(200,{'Content-Type':allowed[name],'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?null:content);}
 catch{res.writeHead(404).end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log('不学英语：http://127.0.0.1:'+port+'/'));
