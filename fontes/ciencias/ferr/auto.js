window.auto=async(ate,wrong)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const log=[];window.REG=[];
 J.teste=({w:q,ver,d})=>{(async()=>{try{await w(5);let n=0;
   if(wrong&&Math.random()<wrong){ // erra primeiro
     if(d.t==='uma'){q.o.find(x=>!x.k).b.click();ver.click()}else if(d.t==='sel'){document.querySelector('#painel .op').click();ver.click();await w(720)}else if(d.t==='num'){q.tecla({key:'9'});q.tecla({key:'9'});q.tecla({key:'9'});q.tecla({key:'9'});q.tecla({key:'9'});ver.click();await w(520)}else if(d.t==='esc'){const i=document.querySelector('#painel input');i.value='pedregulho';i.dispatchEvent(new Event('input'));ver.click();i.value=''}else if(d.t==='vf'){document.querySelectorAll('#painel .vfb:first-child').forEach(b=>b.click());ver.click()}else if(d.t==='exp')ver.click();else if(q.m){for(const x of q.m.it)if(!x.em){const a=q.m.alvos.find(a=>a.cap!==1||!q.m.it.some(y=>y.em===a));if(a)q.m.por(x,a)}ver.click();await w(720)}}
   q.resolver();if(ver.disabled&&!document.querySelector('#painel.ok')){REG.push(['BLOQ',d.q]);return}
   if(!document.querySelector('#painel.ok')){ver.click();if(d.t==='err'){q.resolver();ver.click()}}await w(5);if(!document.querySelector('#painel.ok')){await w(700)}
   if(!document.querySelector('#painel.ok')){REG.push(['NAO',d.t,d.q,document.querySelector('.fb').textContent]);return}
   const c=document.querySelector('#painel .corpo');REG.push([d.t,c.scrollHeight-c.clientHeight]);ver.click()}catch(e){REG.push(['EXC',d.q,e.message])}})()};
 let last='',par=0;const t0=performance.now();
 while(performance.now()-t0<ate){await w(8);if(J.fala){J.fala();continue}const b=document.querySelector('.modal.on button.principal');if(b){b.click();await w(5);continue}
  jogo.passo(.1);if(J.filme){for(let i=0;i<300;i++)jogo.passo(.1);continue}if(J.modo!=='livre')continue;const S=jogo.E.S;
  const o=J.objs.find(o=>o.q.ok)||(jogo.E.aberto()&&J.enig.find(o=>!S.enig[o.e.id]&&o.r.id!=='nascente'))||null;
  if(o){J.p.set(o.x+1.1,0,o.z+.3);J.p.y=jogo.chao(J.p.x,J.p.z);J.t10=0;jogo.passo(.05);if(J.ao&&J.ao.o===o)jogo.agir();else{const n=J.ao;if(n&&n.o&&(n.t==='busca'||n.t==='enigma')&&!(n.t==='enigma'&&S.enig[n.o.e.id]))jogo.agir();else{log.push('sem acesso '+(o.q?o.q.n:o.e.n)+' '+(n&&n.txt));J.p.x-=2;J.t10=0;jogo.passo(.05);if(J.ao&&J.ao.o===o)jogo.agir();else return log}}await w(20);continue}
  if(S.fim)break;const q=J.obj;if(!q){log.push('sem objetivo');break}const n=J.npcs[q.r.id];J.p.set(n.p.x+1.6,n.p.y,n.p.z+.6);J.t10=0;jogo.passo(.05);if(J.ao&&J.ao.t==='npc')jogo.agir();else{par++;J.t10=0;if(par>40){log.push('sem npc '+q.r.id+' '+JSON.stringify(J.ao&&J.ao.txt));break}}await w(10)}
 const S=jogo.E.S;return{log,mal:REG.filter(r=>['BLOQ','NAO','EXC'].includes(r[0])),n:Object.keys(S.des).length,tot:jogo.E.totD,mis:Object.keys(S.mis).length,enig:Object.keys(S.enig).length,bol:S.bol,fim:S.fim,modo:J.modo,ver:jogo.mundo.verde.value,p:[J.p.x,J.p.z],des:Object.values(S.des).reduce((a,d)=>(a[d.t]=(a[d.t]||0)+1,a),{})}}
