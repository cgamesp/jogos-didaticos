// Junta todas as falas e narrações do jogo: falas.json = [{p:pacote, v:voz, t:texto cru}]
// Uso: /tmp/es/node_modules/.bin/esbuild falas.mjs --bundle --platform=node --format=esm --alias:three=../game/lib/three.module.js --outfile=/tmp/falas.out.mjs && node /tmp/falas.out.mjs ../game/js /tmp/vz/falas.json
import fs from 'fs';
import {NIVEIS} from '../game/js/conteudo/todos.js';
import {MOMENTOS} from '../game/js/conteudo/momentos.js';
import {RECORDA} from '../game/js/conteudo/novos.js';
import {TRABALHOS} from '../game/js/conteudo/oficios.js';
const [,,js,saida]=process.argv,L=[],vistos=new Set(),NARR='narrador';
const add=(p,v,t)=>{if(!t)return;t=String(t);const k=p+'|'+v+'|'+t;if(vistos.has(k))return;vistos.add(k);L.push({p,v,t})};
const args=(s,nome)=>{const R=[];let i=0;while((i=s.indexOf(nome,i))>=0){let j=i+nome.length,d=1,q='';const a=j;for(;d;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c===q)q='';continue}if(c==="'"||c==='`'||c==='"')q=c;else if('([{'.includes(c))d++;else if(')]}'.includes(c))d--}R.push([new Function('return ['+s.slice(a,j-1)+']')(),i]);i=j}return R};
const G=fs.readFileSync(js+'/guioes.js','utf8'),J=fs.readFileSync(js+'/jogo.js','utf8'),I=fs.readFileSync(js+'/interface.js','utf8');
// em que época está cada posição do guião
const ini=NIVEIS.map(n=>[n.id,G.search(new RegExp('(^|\\n)\\s*'+n.id+':\\{'))]).sort((a,b)=>a[1]-b[1]);if(ini.some(x=>x[1]<0))throw ini;
const onde=i=>ini.filter(x=>x[1]<=i).pop()[0];
for(const n of NIVEIS){const id=n.id,N=n.npcs;
  add(id,NARR,n.cena);add(id,NARR,n.fio);
  N.forEach((q,i)=>{const v=q[0];for(const t of ['O fio desta época está inteiro, graças a ti.','Se quiseres recordar alguma coisa, usa o Treino do teu caderno.','Já aprendeste tudo o que tínhamos para te mostrar, {menina}.','Agora vai até ao portal. A Prova do Tempo está à tua espera.','Continuamos onde ficámos?','Vamos a isto, {menina}?','O fio está quase a apanhar-se. Continuamos?'])add(id,v,t);
    if(N.length>1){add(id,v,'Olá, viajante! Ainda bem que vieste.');add(id,v,'Olá outra vez, {menina}!');N.forEach((o,k)=>k!==i&&add(id,v,'Agora quem precisa de ti é '+o[2]+'. Segue a luz dourada.'))}});
  for(const m of n.missoes){const v=N[m.quem][0];m.intro.forEach(t=>add(id,v,t));m.fim.forEach(t=>add(id,v,t));for(const D of m.des)if(D.t==='mundo'){add(id,v,D.q);add(id,v,'Cuidado: há coisas que o fio trouxe da época errada! Se precisares, o {cao} ajuda a farejar. Depois volta aqui.');add(id,NARR,D.e);D.objs.forEach(o=>add(id,NARR,o.p))}}
  n.enigmas.forEach(e=>add(id,NARR,e.c));add(id,NARR,n.imp.t);add('comum',NARR,RECORDA[id][2]);
  const M=MOMENTOS[id];add(id,NARR,M.convite);add(id,NARR,M.fim);
  for(const t of Object.values(TRABALHOS[id]||{}))add(id,NARR,t[1]);
}
for(const[[l,q],i]of args(G,'c.diz(')){const id=onde(i),n=NIVEIS.find(x=>x.id===id);const v=q==null?NARR:typeof q==='number'?n.npcs[q][0]:q;[].concat(l).forEach(t=>add(id,v,t))}
for(const[[a,t,o],i]of args(G,'c.escolhe(')){const id=onde(i);add(id,NARR,t);o.forEach(x=>add(id,NARR,x[1]))}
for(const v of['fig_h1','fig_h2','fig_m1','fig_m2'])for(const t of new Function('return '+J.match(/const OLA=(\[.*?\]);/)[1])())add('comum',v,t);
add('comum',NARR,'Observa bem as ferramentas e a roupa: contam muito sobre a vida nesta época.');
const lista=(s,a)=>new Function('return '+s.slice(s.indexOf("['",s.indexOf(a))).match(/^\[.*?'\]/)[0])();
lista(I,'async function abertura').forEach(t=>add('comum',NARR,t));lista(J,'async function final').forEach(t=>add('comum',NARR,t));
fs.writeFileSync(saida,JSON.stringify(L,null,0));
const C={},P={};for(const x of L){C[x.v]=(C[x.v]||0)+x.t.length;P[x.p]=(P[x.p]||0)+x.t.length}console.log(L.length,L.reduce((a,x)=>a+x.t.length,0),C,P);
