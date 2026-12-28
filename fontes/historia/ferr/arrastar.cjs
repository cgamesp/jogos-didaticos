// arrasta etiquetas com rato (ou dedo) e vê se encaixam. node arrastar.cjs rato|dedo [largura altura] [falha: up perdido, captura perdida, ...]
const {chromium}=require('/opt/node22/lib/node_modules/playwright');const [,,modo='rato',w=1280,hh=720,falha='']=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:+w,height:+hh},hasTouch:modo==='dedo'}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{localStorage['fioDoTempo.v1']=JSON.stringify({v:1,menina:'Íris',cao:'Floco',nivel:'mapa',todas:true,todasBase:1,floco:1,caoBranco:1,des:{},op:{som:false,musica:false,eco:false,qual:'baixa'}})});
if(falha==='surdo')await p.addInitScript(()=>{for(const n of['pointerup','mouseup','click'])window.addEventListener(n,e=>{if(window.__surdo)e.stopImmediatePropagation()},true)});
await p.goto('http://127.0.0.1:8098/fonte.html');await p.waitForFunction('window.__pronto',null,{timeout:60000});await p.click('text=Continuar a viagem');await p.waitForTimeout(900);await p.evaluate(()=>jogo.parar&&jogo.parar());
const s=await c.newCDPSession(p),toque=(t,x,y)=>s.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const tipos=await p.evaluate(async()=>{const {NIVEIS}=await import('./js/estado.js');const r={};window.__D={};for(const n of NIVEIS)for(const m of n.missoes||n.mis||[])for(const d of m.des||m.d||m)if(d&&d.t&&!r[d.t]){r[d.t]=1;__D[d.t]=d}return Object.keys(r)});console.log(tipos.join());
for(const t of['leg','cat','ord','lac','lig']){
 await p.evaluate(async t=>{const {abrirDesafio}=await import('./js/desafios.js');window.__v=null;document.querySelectorAll('.modal').forEach(e=>e.remove());const pn=document.querySelector('#painel');document.body.classList.add('com-painel');abrirDesafio(__D[t],{titulo:'teste',painel:pn,f:x=>x,som(){},premio:()=>null})},t);await p.waitForTimeout(400);
 const n=await p.evaluate(()=>document.querySelectorAll('.etqs .et').length);let ok=0;
 for(let i=0;i<n;i++){const q=await p.evaluate(()=>{const e=document.querySelector('.etqs .et'),a=[...document.querySelectorAll('.vaga:not(.cheio),.gap:not(.cheio),.col')][0];if(!e||!a)return null;a.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),z=a.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,z.x+z.width/2,z.y+z.height/2,document.querySelectorAll('.etqs .et').length]});if(!q)break;
  const M=(x,y)=>modo==='dedo'?toque('touchMove',x,y):p.mouse.move(x,y);
  if(modo==='dedo')await toque('touchStart',q[0],q[1]);else{await p.mouse.move(q[0],q[1]);await p.mouse.down()}
  for(let k=1;k<=6;k++){await M(q[0]+(q[2]-q[0])*k/6,q[1]+(q[3]-q[1])*k/6);
   if(k===5&&falha==='captura')await p.evaluate(()=>{for(const e of document.querySelectorAll('.voa'))try{e.releasePointerCapture(1)}catch(x){console.log(x)}})}
  if(falha==='semup')await p.evaluate(()=>{window.addEventListener('pointerup',e=>e.stopImmediatePropagation(),{capture:true,once:true})});
  if(falha==='surdo')await p.evaluate('window.__surdo=1');
  if(modo==='dedo')await toque('touchEnd');else await p.mouse.up();
  if(falha==='surdo'||falha==='semup'){await M(q[2]+2,q[3]+1);await M(q[2]+3,q[3])}
  await p.waitForTimeout(80);ok+=q[4]-await p.evaluate(()=>document.querySelectorAll('.etqs .et').length)}
 console.log(modo,falha,t,'encaixadas',ok,'de',n,'soltas',await p.evaluate(()=>document.querySelectorAll('.fantasma').length),'verificar',await p.evaluate(()=>[...document.querySelectorAll('.painel button')].filter(b=>/Verificar/.test(b.textContent)).map(b=>!b.disabled)[0]));
}await b.close()})().catch(e=>{console.log('FALHA',e.message.slice(0,500));process.exit(1)})
