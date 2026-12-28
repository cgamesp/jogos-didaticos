window.auto=async(niveis,ate,wrong)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const log=[];window.REG=[];window.VISTO=window.VISTO||{};
 const base=({w:q,ver,d})=>{(async()=>{try{await w(5);
   if(wrong&&Math.random()<wrong){if(d.t==='uma'){q.o.find(x=>!x.k).b.click();ver.click()}else if(d.t==='sel'){document.querySelector('#painel .op').click();ver.click();await w(720)}else if(d.t==='num'){for(let i=0;i<5;i++)q.tecla({key:'9'});ver.click();await w(520)}else if(d.t==='esc'){const i=document.querySelector('#painel input');i.value='pedregulho';i.dispatchEvent(new Event('input'));ver.click();i.value=''}else if(d.t==='vf'){document.querySelectorAll('#painel .vfb:first-child').forEach(b=>b.click());ver.click()}else if(q.m){for(const x of q.m.it)if(!x.em){const a=q.m.alvos.find(a=>a.cap!==1||!q.m.it.some(y=>y.em===a));if(a)q.m.por(x,a)}ver.click();await w(720)}}
   q.resolver();if(ver.disabled&&!document.querySelector('#painel.ok')){REG.push(['BLOQ',d.q]);return}
   if(!document.querySelector('#painel.ok')){ver.click();if(d.t==='err'){q.resolver();ver.click()}}await w(5);if(!document.querySelector('#painel.ok'))await w(700);
   if(!document.querySelector('#painel.ok')){REG.push(['NAO',d.t,d.q,document.querySelector('.fb').textContent]);return}
   const c=document.querySelector('#painel .corpo');REG.push([d.t,c.scrollHeight-c.clientHeight,d.q.slice(0,40)]);ver.click()}catch(e){REG.push(['EXC',d.q,e.message])}})()};
 J.teste=base;const t0=performance.now();let par=0,ecos=0;const S=()=>jogo.E.S;
 for(const id of niveis){const n=jogo.E.niv(id);if(J.n!==n)await jogo.viajar(n);par=0;let figs=0,vez=0;
  while(performance.now()-t0<ate){await w(4);if(++vez>3000){log.push('preso '+id);break}if(J.fala){J.fala();continue}const b=document.querySelector('.modal.on button.principal');if(b){b.click();await w(4);continue}
   if(J.modo!=='livre')continue;const s=S();if(s.prova[id]&&J.n===n){break}if(J.n!==n)break;
   if(vez%40===0){J.eco=76;J.p.set(J.ep.ini[0],0,J.ep.ini[1]);J.calma=0;J.t10=0;jogo.passo(.05);jogo.passo(.05);if(J.modo!=='livre')ecos++;continue}
   const o=J.objs.find(o=>o.q.ok)||J.enig.find(o=>!s.enig[o.e.id]);const fg=figs<jogo.mundo.figs.length&&jogo.mundo.figs.find(f=>!f.falou);
   const q=o||(fg?{x:fg.p.x,z:fg.p.z,fg}:J.obj);if(!q){log.push('sem objetivo');break}
   let ok=false;for(let k=0;k<8&&!ok;k++){const a=k*.785;for(const r of[1.3,2,3.2]){J.p.set(q.x+Math.sin(a)*r,0,q.z+Math.cos(a)*r);J.p.y=jogo.chao(J.p.x,J.p.z);J.noAr=false;J.t10=0;J.eco=0;jogo.passo(.02);const m=J.ao;if(m&&(o?m.o===o:fg?m.n===fg:q.portal?m.t==='portal':m.t==='npc'&&m.n===q.npc)){ok=true;break}}}
   if(!ok){log.push('sem acesso '+id+' '+(o?(o.q?o.q.n:o.e.n):fg?'fig':q.txt)+' / '+(J.ao&&J.ao.txt));if(fg){fg.falou=1;continue}if(++par>4)break;continue}
   if(fg)figs++;jogo.agir();await w(4)}}
 // espera pelo fim de painéis
 for(let i=0;i<400&&!(J.modo==='livre');i++){await w(5);if(J.fala)J.fala();const b=document.querySelector('.modal.on button.principal');if(b)b.click()}
 const s=S();return{log,mal:REG.filter(r=>['BLOQ','NAO','EXC'].includes(r[0])),n:Object.keys(s.des).length,mis:Object.keys(s.mis).length,enig:Object.keys(s.enig).length,prova:s.prova,con:s.con,fim:s.fim,modo:J.modo,nivel:J.n.id,ecos,s:Math.round((performance.now()-t0)/1000),alto:REG.filter(r=>typeof r[1]==='number'&&r[1]>30).map(r=>r.join('|')),t:REG.length}}
