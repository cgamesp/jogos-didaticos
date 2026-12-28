const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
const V={carvalho1:['Oak Small',12,{},.2],carvalho2:['Oak Medium',5,{'leaves.count':12,'leaves.size':3.4},.2],castanheiro:['Ash Medium',21,{'leaves.count':11,'leaves.size':3.3},.17],betula:['Aspen Medium',3,{},.17],pinheiro1:['Pine Medium',7,{'leaves.count':18,'leaves.size':2.0},.27],pinheiro2:['Pine Small',9,{'leaves.count':14,'leaves.size':1.3},.24],arbusto1:['Bush 1',4,{'leaves.count':9,'leaves.size':2.7},.075],arbusto2:['Bush 2',8,{},.06]};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8099/bake.html');await p.waitForFunction('window.ok',null,{timeout:60000});
const out={};
for(const n in V){const[a,s,o,sc]=V[n];const ov={'branch.segments.0':8,'branch.segments.1':5,'branch.segments.2':3,'branch.segments.3':3,'branch.sections.0':9,'branch.sections.1':6,'branch.sections.2':4,'branch.sections.3':3,...o};
const r=await p.evaluate(([a,s,o])=>bake(a,s,o),[a,s,ov]);r.sc=sc;out[n]=r;console.log(n,r.b.i.length/3,r.l.i.length/3)}
fs.writeFileSync('/tmp/trees.json',JSON.stringify(out));await b.close()})()
