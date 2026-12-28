const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8099/bake.html');await p.waitForFunction('window.ok',null,{timeout:60000});
for(const n of ['Oak Small','Oak Medium','Oak Large','Ash Small','Ash Medium','Aspen Small','Aspen Medium','Pine Small','Pine Medium','Pine Large','Bush 1','Bush 2','Bush 3']){const r=await p.evaluate(n=>{const r=bake(n,12);const P=r.b.p;let m=0,w=0;for(let i=0;i<P.length;i+=3){m=Math.max(m,P[i+1]);w=Math.max(w,Math.hypot(P[i],P[i+2]))}return[r.b.i.length/3,r.l.i.length/3,m,w,JSON.stringify(r.ts)]},n);console.log(n,r.join(' '))}
await b.close()})()
