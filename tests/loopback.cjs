'use strict';
// Playwright's chromium.launch() allocates a disposable OS profile.
// Use a fresh loopback origin and fixtures for remote content in both builds.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const {version}=require('../package.json');
async function openTestGame(page){
 const server=http.createServer((req,res)=>{
  const file=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
  res.setHeader('Cache-Control','no-store');
  if(file==='surat.json')return res.end('[]');
  if(file==='version.json')return res.end(JSON.stringify({version,notes:[]}));
  if(!['index.html','sw.js','manifest.webmanifest'].includes(file)&&!/^icons\/[\w-]+\.png$/.test(file)){
   res.writeHead(404);return res.end();
  }
  res.setHeader('Content-Type',file.endsWith('html')?'text/html; charset=utf-8':file.endsWith('js')?'text/javascript':file.endsWith('png')?'image/png':'application/manifest+json');
  res.end(fs.readFileSync(path.join(root,file)));
 });
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
 server.unref();
 page.once('close',()=>server.close());
 const origin='http://127.0.0.1:'+server.address().port;
 await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
 await page.goto(origin+'/index.html');
}
module.exports={openTestGame};
