// visita cada ofício de uma época: node passeio.cjs saida id  (imagem por ofício, vista do lado da frente)
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs');(async()=>{const id=process.argv[3],b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/of[íi]cio|mão|rror/.test(m.text())&&console.log(id,m.text().slice(0,300)));await p.goto('http://127.0.0.1:8098/teste_m.html');await p.waitForFunction('window.ok',null,{timeout:60000});
const L=await p.evaluate(async id=>{const {mundo}=await import('./js/mundo.js'),{CENAS}=await import('./js/epoca.js');mundo.avisoOf=1;const r=await monta(id,true);const A=CENAS[id].moda.oficios();return{r,of:mundo.oficios.map((u,i)=>[u[0],u[1],u[2],A[i][3],u[3]])}},id);console.log(id,L.r.ms,JSON.stringify(L.r.problemas),L.of.length);
const N=[];for(const[n,x,z,a,R]of L.of){if(n==='reboca'&&N.includes(n)||n==='puxa'&&N.includes(n))continue;const lado=/pinta|grava/.test(n)?2.3:/calafeta/.test(n)?2.4:/cinzela|assenta/.test(n)?1.2:.75,D=R*1.3+2.2;const r=await p.evaluate(([x,z,a,D])=>tira(x+Math.sin(a)*D,1.9,z+Math.cos(a)*D,x,.9,z),[x,z,a+lado,D]);fs.writeFileSync(`/tmp/${process.pid}p${N.length}.jpg`,Buffer.from(r.split(',')[1],'base64'));N.push(n)}
await b.close();require('child_process').execFileSync('python3',['-c',`
from PIL import Image,ImageDraw
import sys
N=sys.argv[2:];W=4;o=Image.new('RGB',(W*480,(len(N)+W-1)//W*300))
for i,n in enumerate(N):o.paste(Image.open(f'/tmp/${process.pid}p{i}.jpg').crop((40,0,760,450)).resize((480,300)),(i%W*480,i//W*300));ImageDraw.Draw(o).text((i%W*480+5,i//W*300+4),n,fill=(255,0,0))
o.save(sys.argv[1],quality=86)`,process.argv[2],...N])})()
