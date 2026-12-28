// grandes planos de ofícios: node grande.cjs saida nome:tipo[:lado]...
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:8098/teste_m.html');await p.waitForFunction('window.ok',null,{timeout:60000});const L=process.argv.slice(3).map(q=>q.split(':'));
await p.evaluate(async L=>{const {mundo}=await import('./js/mundo.js'),{CENAS}=await import('./js/epoca.js');const e=CENAS.restauro,m=e.moda;m.povo=null;m.rotas=[];m.tempo=null;m.casas=null;e.figs=[];m.obra=null;e.obra=()=>{};m.oficios=()=>L.map(([n,t],i)=>[n,-24+(i%7)*8,-20+(i/7|0)*8,0,(t||'f_povo').split(','),{fixo:1}]);await monta('restauro',true)},L);
for(let i=0;i<L.length;i++){const x=-24+(i%7)*8,z=-20+(i/7|0)*8,a=+(L[i][2]??.6);const r=await p.evaluate(([x,z,a])=>tira(x+Math.sin(a)*2.3,1.4,z+Math.cos(a)*2.3,x,.95,z+.1),[x,z,a]);fs.writeFileSync(`/tmp/${process.pid}g${i}.jpg`,Buffer.from(r.split(',')[1],'base64'))}await b.close();
require('child_process').execFileSync('python3',['-c',`
from PIL import Image
import sys
n=int(sys.argv[2]);W=4;o=Image.new('RGB',(W*460,(n+W-1)//W*450))
for i in range(n):o.paste(Image.open(f'/tmp/${process.pid}g{i}.jpg').crop((170,0,630,450)),(i%W*460,i//W*450))
o.save(sys.argv[1],quality=88)`,process.argv[2],L.length])})()
