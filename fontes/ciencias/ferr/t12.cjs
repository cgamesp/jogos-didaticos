const {abre}=require('./t1.cjs');(async()=>{const{b,p}=await abre({width:1280,height:720});await p.anda(1.5,.1);await p.foto('/tmp/g0.jpg');
await p.fill('.nomes input','Ana');await p.click('text=Começar a aventura');await p.waitForTimeout(1200);for(let i=0;i<9;i++){await p.mouse.click(640,640);await p.waitForTimeout(90)}
await p.anda(1.5,.1);await p.foto('/tmp/g1.jpg');
const M=await p.evaluate(()=>Object.keys(jogo).join());console.log(M);
let i=2;for(const u of [{},{pelo:'laranja',camisola:'sol'},{pelo:'creme',camisola:'azul'},{pelo:'branco',camisola:'lilas'},{pelo:'canela'},{pelo:'choc'},{pelo:'preto'}]){await p.evaluate(u=>{jogo.vestir(u)},u);await p.anda(.4,.1);if(i===2)await p.evaluate(async()=>{(await import('./js/interface.js')).acampamento()});await p.anda(1.2,.1);await p.evaluate(u=>jogo.vestir(u),u);await p.anda(.1,.1);await p.foto(`/tmp/g${i++}.jpg`)}await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
