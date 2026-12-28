// tocar em vez de arrastar, no jogo já junto: node toque.cjs
const {chromium}=require('/opt/node22/lib/node_modules/playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{localStorage['fioDoTempo.v1']=JSON.stringify({v:1,menina:'Íris',cao:'Floco',nivel:'mapa',todas:true,todasBase:1,floco:1,des:{},op:{som:false,musica:false,qual:'baixa'}})});
await p.goto('http://127.0.0.1:8098/fonte.html');await p.waitForFunction('window.__pronto');await p.click('text=Continuar a viagem');await p.waitForTimeout(800);await p.evaluate(()=>jogo.parar());
await p.evaluate(async()=>{const{abrirDesafio}=await import('./js/desafios.js'),{NIVEIS}=await import('./js/estado.js');let d;for(const n of NIVEIS)for(const m of n.missoes||n.mis)for(const x of m.des||m.d||m)if(!d&&x.t==='cat')d=x;abrirDesafio(d,{titulo:'t',painel:document.querySelector('#painel'),f:x=>x,som(){},premio:()=>null})});await p.waitForTimeout(300);
let n=0;while(await p.locator('.etqs .et').count()&&n<12){await p.locator('.etqs .et').first().click();await p.locator('.col').first().click({position:{x:12,y:12}});n++}
console.log('toques',n,'por colocar',await p.locator('.etqs .et').count());await b.close()})()
