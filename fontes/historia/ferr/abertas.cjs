// épocas abertas de origem; fecho nos Pais fica guardado; o final só com as 12
const {chromium}=require('/opt/node22/lib/node_modules/playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const base={v:1,menina:'Íris',cao:'Pompom',nivel:'mapa',vis:{mapa:1},caoBranco:1,op:{som:false,musica:false,eco:false,qual:'baixa'}};const ids='mapa coa antas castro roma andalus condado dinis avis lagos belem restauro'.split(' ');
const caso=async(nome,save,fn)=>{const c=await b.newContext({viewport:{width:900,height:600}}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));if(save)await p.addInitScript(s=>{if(!localStorage['fioDoTempo.v1'])localStorage['fioDoTempo.v1']=s},JSON.stringify(save));await p.goto('http://127.0.0.1:8098/index.html');await p.waitForFunction('window.__pronto',null,{timeout:60000});console.log(nome,JSON.stringify(await fn(p)));await c.close()};
const est=()=>({todas:jogo.E.S.todas,fechadas:jogo.E.NIVEIS.filter(n=>!jogo.E.aberto(n)).length,des:Object.keys(jogo.E.S.des).length});
await caso('novo',null,p=>p.evaluate(est));
await caso('antigo fechado',{...base,todas:false,des:{'mapa.0.0':{t:1,s:3,d:'2026-12-25'}}},p=>p.evaluate(est));
await caso('fechado nos Pais depois',{...base,todas:false,todasBase:1},p=>p.evaluate(est));
const pr=n=>Object.fromEntries(ids.filter(x=>!n.includes(x)).map(x=>[x,{b:5,n:5,d:'2026-12-26'}])),mis=x=>Object.fromEntries([0,1,2].map(m=>[x+'.'+m,1]));
const fim=x=>async p=>{await p.click('text=Continuar a viagem');await p.waitForTimeout(700);await p.evaluate(()=>{const J=jogo.J||window.J;const[x,z]=J.ep.portal;for(let k=0;k<8;k++){J.p.set(x+Math.sin(k*.785)*2,0,z+Math.cos(k*.785)*2);J.p.y=jogo.chao(J.p.x,J.p.z);jogo.passo(.02);if(J.ao&&J.ao.t==='portal')break}jogo.agir()});await p.waitForTimeout(900);return p.evaluate(()=>({fim:jogo.E.S.fim,ecra:document.body.innerText.match(/Falta[^\n]*|O último nó[^\n]{0,20}|Podes viajar[^\n]*|Atravessar[^\n]*/g)}))};
await caso('restauro feito, faltam 3',{...base,nivel:'restauro',vis:{restauro:1},prova:pr(['coa','roma','belem']),mis:mis('restauro')},fim());
await caso('coa a última, tudo feito',{...base,nivel:'coa',vis:{coa:1},prova:pr([]),mis:mis('coa')},fim());
await b.close()})()
