// node cena.cjs saida.jpg id "px,py,pz,x,y,z" ...   (m = mapa)
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',e=>{if(e.type()==='error'||/THREE/.test(e.text()))console.log(e.text().slice(0,700))});
const[,,out,id,...v]=process.argv;await p.goto('http://127.0.0.1:8098/teste_m.html');await p.waitForFunction('window.ok',null,{timeout:90000});console.log(id,JSON.stringify(await p.evaluate(i=>monta(i,!!0),id)));const U=[];
for(const q of v){U.push(q==='m'?await p.evaluate(()=>mapaT()):await p.evaluate(a=>tira(...a),q.split(',').map(Number)))}
await p.setContent('<body style="margin:0;background:#222;width:1600px;font-size:0">'+U.map((u,i)=>`<img src="${u}" style="height:450px;max-width:800px">`).join(''));await p.setViewportSize({width:1600,height:300});await p.waitForTimeout(150);await p.screenshot({path:out,fullPage:true,type:'jpeg',quality:82});await b.close()})()
