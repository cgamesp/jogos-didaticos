const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');const D='/root/game/assets/fotos/';
const g=(n,u)=>fs.writeFileSync(D+n+'.webp',Buffer.from(u.split(',')[1],'base64'));
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('ERR',e.message));
if(process.argv[2]!=='r'){await p.goto('http://127.0.0.1:8099/game/fotos.html');await p.waitForFunction('window.ok',null,{timeout:60000});
for(const m of 'granito basalto arenito calcario marmore xisto quartzo balde caracol margaridas balao termometro gaivota conchas minhoca folhas composto lixo pilhas terraseca frasco1 frasco2 frasco3 sal garrafao algas copo seringa balanca catavento tronco fogueira galinha ovelha sardao esquilo coelho javali bolota pinha cogumelo ovos ra borboleta pato cebola fetos'.split(' '))g('o_'+m,await p.evaluate(m=>obj(m),m));
for(const n of 'menina avo geologa agricultor engenheira meteo vigilante biologa cientista cao'.split(' '))g('p_'+n,await p.evaluate(n=>retrato(n),n))}
await b.close()})()
