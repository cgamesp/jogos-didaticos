// Junta todas as falas: falas.json = [{p:pacote, v:voz, t:texto cru}]
// Uso: /root/es/node_modules/.bin/esbuild falas.mjs --bundle --platform=node --format=esm --outfile=/tmp/falas.out.mjs && node /tmp/falas.out.mjs /root/game/js /root/ferr/vozes/falas.json
import fs from 'fs';
import {REGS,VALE,FINAL} from '../../game/js/estado.js';
import {CAMPO} from '../../game/js/campo.js';
import {ANIMAIS,PLANTAS} from '../../game/js/natureza.js';
const [,,js,saida]=process.argv,L=[],vistos=new Set(),NARR='narrador',J=fs.readFileSync(js+'/jogo.js','utf8'),I=fs.readFileSync(js+'/interface.js','utf8');
const add=(p,v,t)=>{if(!t)return;const k=v+'|'+t;if(vistos.has(k))return;vistos.add(k);L.push({p,v,t})};
const vozes=[...new Set(REGS.map(r=>r.npc[0]))];
// falas soltas escritas em jogo.js: todas as listas dadas a dizer(n,[...])
const txt=s=>[...s.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(m=>m[1]).filter(t=>/ /.test(t));
const corpo=J.slice(J.indexOf('export async function conversar'),J.indexOf('// ---------- objetos das missões'));
const soltas=[];for(const l of corpo.split('\n')){let i=0;while((i=l.indexOf('dizer(n,',i))>=0){let j=i+8,d=1,q='';for(;d&&j<l.length;j++){const c=l[j];if(q){if(c===q)q=''}else if(c==="'"||c==='`')q=c;else if('([{'.includes(c))d++;else if(')]}'.includes(c))d--}soltas.push(...txt(l.slice(i,j).replace(/`[^`]*`/g,"''")));i=j}}
const soAvo=/Já não tenho mais nada|O caderno em branco|Agora já podes explorar|Tenho mais para te ensinar/,naoAvo=/Olá! Tu deves ser|A tua avó anda|A tua avó está|Já aprendeste tudo|Espreita os cantos/;
for(const v of vozes)for(const t of soltas)if(v==='avo'?!naoAvo.test(t):!soAvo.test(t))add('f_'+v,v,t);
for(let n=1;n<=9;n++)add('avo','avo',`Já tens ${n} de 9 pistas. Quando tiveres todas, encontramo-nos na Nascente Velha.`);
add('avo','avo','{menina}, tens as nove pistas! A tua avó está à tua espera lá em cima, na Nascente Velha.');
for(const r of REGS){const v=r.npc[0],id=r.id;for(const m of r.missoes){m.intro.forEach(t=>add(id,v,t));m.fim.forEach(t=>add(id,v,t));for(const D of m.des)if(D.t==='mundo'){add(id,v,D.q);add(id,NARR,D.q);add(id,NARR,D.e);D.objs.forEach(o=>{add(id,NARR,o.d);add(id,NARR,o.p)})}}
  (CAMPO[id]||[]).forEach(a=>add(id,v,a.q));
  r.enigmas.forEach(e=>add(id,NARR,e.c));add(id,NARR,r.pista)}
for(const s of Object.values(ANIMAIS))add('seres',NARR,s.c);for(const s of Object.values(PLANTAS))add('seres',NARR,s.c);
add('comum',NARR,'O instrumento está no sítio certo. Queres registar a leitura?');add('comum',NARR,'Uma descoberta! Resolve o enigma para a guardares no caderno de campo.');
txt(I.slice(I.indexOf('async function abertura'),I.indexOf(']',I.indexOf('async function abertura')))).forEach(t=>add('comum',NARR,t));
txt(J.slice(J.indexOf('UI.filme(['),J.indexOf(']',J.indexOf('UI.filme([')))).forEach(t=>add('nascente',NARR,t));
fs.writeFileSync(saida,JSON.stringify(L));const C={},P={};for(const x of L){C[x.v]=(C[x.v]||0)+x.t.length;P[x.p]=(P[x.p]||0)+x.t.length}console.log(L.length,L.reduce((a,x)=>a+x.t.length,0),C,P);
