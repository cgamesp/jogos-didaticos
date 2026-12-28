const {abre}=require('./t1.cjs');(async()=>{const[,,W,H,tq,pre,x,z,tt]=process.argv;const{b,p}=await abre({width:+W,height:+H},{toque:+tq});
await p.fill('.nomes input','Ana');await p.click('text=Começar a aventura');await p.waitForTimeout(1300);for(let i=0;i<9;i++){await p.evaluate(()=>J.fala&&J.fala());await p.waitForTimeout(60)}
await p.evaluate(([x,z])=>{if(x)J.p.set(x,jogo.chao(x,z),z);J.cao.p.set(J.p.x+1,J.p.y,J.p.z+.5);J.ang=1},[+x,+z]);await p.anda(3.2,.05);
console.log(await p.evaluate(()=>JSON.stringify([J.modo,J.ao&&J.ao.txt])));if(+tq)await p.tap('#acao');else await p.keyboard.press('KeyE');
await p.anda(1.6,.05);await p.keyboard.down('KeyW');await p.anda(.2,.05);await p.keyboard.up('KeyW');await p.anda(.9,.05);console.log('saida cedo:',await p.evaluate(()=>[J.modo,J.festa,document.body.className].join('|')));await p.anda(3,.05);console.log('de novo:',await p.evaluate(()=>J.ao&&J.ao.txt));
console.log('erros',p.erros.length);await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
