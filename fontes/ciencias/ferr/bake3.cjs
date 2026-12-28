const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',e=>console.log(e.text()));
await p.goto('http://127.0.0.1:8099/bake3.html');await p.waitForFunction('window.ok',null,{timeout:60000});
const o={r:[],f:{}};for(const n of['rock1','rock2','rock3','grass'])o.r.push(await p.evaluate(n=>glb(n),n));for(const n of['flower_white','flower_blue','flower_yellow'])o.f[n]=await p.evaluate(n=>flower(n),n);o.imp=await p.evaluate(()=>imp());
fs.writeFileSync('/tmp/misc.json',JSON.stringify(o));await b.close()})()
