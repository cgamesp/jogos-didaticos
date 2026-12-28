// arrastar com o fim do gesto perdido, em todos os desafios de etiquetas
const {abre}=require('./t1.cjs');(async()=>{const tq=+process.argv[2]||0;const{b,p}=await abre({width:1100,height:640},{toque:tq,save:{v:1,menina:'Ana',cao:'Floco',mis:{'quinta.0':1}}});await p.click('text=Continuar a aventura');await p.waitForTimeout(1200);await p.anda(.3);
const r=await p.evaluate(async tq=>{const o={},W=t=>new Promise(r=>setTimeout(r,t)),ty=tq?'touch':'mouse';J.modo='painel';
const ev=(el,n,x,y,bt)=>el.dispatchEvent(new PointerEvent(n,{bubbles:true,cancelable:true,pointerId:7,pointerType:ty,button:0,buttons:bt,clientX:x,clientY:y}));
const seen={};for(const{d,des,id}of jogo.E.todos?jogo.E.todos():[]){}
for(const q of jogo.E.todos()){const t=q.des.t;if(!['cat','lig','leg','lac'].includes(t)||(seen[t]=(seen[t]||0)+1)>4)continue;
 for(const modo of ['normal','perdido','blur','cancel']){if(modo==='perdido'&&tq)continue;jogo.treinar([{des:q.des,r:{tema:'x'}}]);await W(60);
  const pn=document.querySelector('.painel');let n=0,mal=0;for(let k=0;k<12;k++){const e=[...pn.querySelectorAll('.et')].find(e=>!e.closest('.vaga,.col,.gap,.par'));if(!e)break;e.scrollIntoView({block:'center'});const A=[...pn.querySelectorAll('.vaga,.col,.gap')].find(a=>a.matches('.col')||!a.querySelector('.et'));if(!A)break;
   let a=e.getBoundingClientRect(),x=a.left+a.width/2,y=a.top+a.height/2;ev(e,'pointerdown',x,y,1);ev(e,'pointermove',x+20,y,1);A.scrollIntoView({block:'center'});const c=A.getBoundingClientRect(),X=c.left+c.width/2,Y=c.top+c.height/2;ev(e,'pointermove',X,Y,1);
   if(modo==='normal')ev(e,'pointerup',X,Y,0);else if(modo==='perdido')ev(document.body,'pointermove',X+300,Y+90,0);else if(modo==='blur')window.dispatchEvent(new Event('blur'));else{ev(e,'pointercancel',X,Y,0);n++;if(document.querySelector('.fantasma')||pn.querySelector('.voa'))mal++;break}
   if(document.querySelector('.fantasma')||!A.querySelector('.et'))mal++;n++;await W(70)}
  const v=[...pn.querySelectorAll('button')].find(b=>/Verificar/.test(b.textContent));const resta=[...pn.querySelectorAll('.et')].filter(e=>!e.closest('.vaga,.col,.gap')).length;o[t+' '+modo]=(o[t+' '+modo]||'')+` ${n}/${mal}/${resta}/${v&&!v.disabled?'V':'-'}`}}
return o},tq);console.log(r);console.log('erros',p.erros.length,p.erros.slice(0,2));await b.close()})().catch(e=>{console.log('FALHOU',e.message.slice(0,500));process.exit(1)})
