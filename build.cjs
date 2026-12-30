const fs=require('node:fs');
const read=path=>fs.readFileSync(path,'utf8');
const pkg=JSON.parse(read('package.json'));
const appVersion='v'+String(pkg.version||'5.0.0').replace(/(\.0)+$/,'');
const letters=JSON.stringify(JSON.parse(read('surat.json'))).replace(/<\/script/gi,'<\\/script');
const style=['style','phone','tutorial'].map(n=>read('src/'+n+'.css')).join('\n').replace(/\.\.\/assets\/(\w+)\.woff2/g,(_,name)=>
 'data:font/woff2;base64,'+fs.readFileSync('assets/'+name+'.woff2').toString('base64'));
const licenses=['jersey','nunito'].map(n=>read('assets/'+n+'-OFL.txt')).join('\n');
const html=read('src/template.html')
 .replace('<link rel="stylesheet" href="src/style.css">',()=>'<style>'+style+'</style>\n<!--\n'+licenses+'\n-->')
 .replace('<script id="letters" type="application/json">[]</script>',()=>'<script id="letters" type="application/json">'+letters+'</script>')
 .replace(/<script src="((?:src\/)?\w+\.js)"><\/script>/g,(_,path)=>'<script>\n'+read(path).replaceAll('__APP_VERSION__',appVersion).replaceAll('__GAME_VERSION__',pkg.version).replaceAll('__RELEASE_CHANNEL__','A').replace(/<\/script/gi,'<\\/script')+'\n</script>');
for(const name of ['Happy Pixel.html','index.html'])fs.writeFileSync(name,html);
fs.writeFileSync('sw.js',read('src/sw.js').replaceAll('__APP_VERSION__',appVersion));
console.log('Happy Pixel '+appVersion+' · '+Math.ceil(Buffer.byteLength(html)/1024)+' KiB (+ sw.js)');
