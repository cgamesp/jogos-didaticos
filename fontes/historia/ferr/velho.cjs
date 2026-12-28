// Abre o jogo num Chromium 88 (sem importmap, static{}, at, roundRect, :has), parecido com um Safari antigo. node velho.cjs url foto [segundos]
const {chromium}=require('/opt/node22/lib/node_modules/playwright');const [,,url,foto,s=50]=process.argv;
(async()=>{const b=await chromium.launch({executablePath:'/tmp/cr88/chrome-linux/chrome',args:['--headless','--no-sandbox','--no-proxy-server','--use-gl=swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1024,height:768}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('CON',m.text().slice(0,300)));
await p.goto(url);const t=Date.now();while(Date.now()-t<s*1000&&!await p.evaluate('window.__pronto||0'))await new Promise(r=>setTimeout(r,1000));
console.log(url,((Date.now()-t)/1000|0)+'s','pronto',await p.evaluate('window.__pronto||0'),'|',await p.evaluate("(document.querySelector('#carga')||{}).innerText||''"));await p.waitForTimeout(1500);await p.screenshot({path:foto});await b.close()})().catch(e=>{console.log('FALHA',e.message.slice(0,600));process.exit(1)})
