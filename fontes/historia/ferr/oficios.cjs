// galeria de ofícios: node oficios.cjs saida nome:tipo ... (cada um em 3 momentos)
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/Canvas2D|GL Driver/.test(m.text())||console.log(m.text().slice(0,600)));await p.goto('http://127.0.0.1:8098/teste_m.html');await p.waitForFunction('window.ok',null,{timeout:60000});
const L=process.argv.slice(3).map(q=>q.split(':'));const n=L.length;
await p.evaluate(async L=>{const {mundo}=await import('./js/mundo.js'),{CENAS}=await import('./js/epoca.js');mundo.avisoOf=1;const e=CENAS.restauro,m=e.moda;m.povo=null;m.rotas=[];m.tempo=null;m.casas=null;e.figs=[];m.obra=null;e.obra=()=>{};m.oficios=()=>L.map(([n,t],i)=>[n,-24+(i%7)*8,-20+(i/7|0)*8,0,(t||'f_povo').split(','),{fixo:1}]);await monta('restauro',true)},L);
const cv=[];for(let i=0;i<n;i++){const x=-24+(i%7)*8,z=-20+(i/7|0)*8;for(let k=0;k<3;k++){const r=await p.evaluate(async([x,z,k,n])=>{const {mundo}=await import('./js/mundo.js'),{TAREFAS}=await import('./js/oficios.js');const g=[];const f=TAREFAS[n].f||1,c=TAREFAS[n].c;mundo.obra.g.traverse(o=>{if(o.name==='gente'){const a=o.geometry.attributes.b;for(let i=0;i<a.count;i++)a.setZ(i,0);a.needsUpdate=true}});const fr=[0,c?.42:.25,c===1?.68:c===2?.5:.5][k];mundo.tempo.value=fr/f-.426;return tira(x+1.9,1.65,z+2.9+(+0),x+.15,.8,z+.45)},[x,z,k,L[i][0]]);cv.push(r.split(',')[1])}}
cv.forEach((c,i)=>fs.writeFileSync(`/tmp/${process.pid}o_${i}.jpg`,Buffer.from(c,'base64')));await b.close();require('child_process').execFileSync('python3',['-c',`
from PIL import Image,ImageDraw
import sys
n=int(sys.argv[2]);N=sys.argv[3:]
W=3;c=3
R=(n+W-1)//W
o=Image.new('RGB',(W*3*210,R*250))
for i in range(n):
  for k in range(3):
    im=Image.open(f'/tmp/${process.pid}o_{i*3+k}.jpg').crop((210,0,590,450)).resize((210,249));o.paste(im,(((i%W)*3+k)*210,i//W*250))
  ImageDraw.Draw(o).text(((i%W)*630+4,i//W*250+4),N[i],fill=(255,0,0))
o.save(sys.argv[1],quality=85)`,process.argv[2],n,...L.map(l=>l[0])])})()
