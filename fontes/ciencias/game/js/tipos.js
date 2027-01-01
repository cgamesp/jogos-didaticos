// Mais tipos de desafio: corrigir frases falsas, chave de identificação e prova (dados, indícios e conclusão).
import {h,botao,baralhar,W,TIPOS} from './desafios.js';
import {fotografar} from './objetos.js';
Object.assign(TIPOS,{corrige:'Verdadeiro ou falso? Corrige',chave:'Chave de identificação',prova:'O que provam os dados?'});

// fr: [frase, 1] se for verdadeira; ['antes [errado] depois', 0, [opções], índice da certa] se for falsa
W.corrige=(d,c)=>{let api;const fr=d.fr.map(([t,k,op,ci])=>{const x={k:!!k,v:null,o:null,ci,op};const p=h('p',''),i=t.indexOf('['),j=t.indexOf(']');
    if(i<0)p.append(c.f(t));else{x.al=h('span','alvo',t.slice(i+1,j));p.append(c.f(t.slice(0,i)),x.al,c.f(t.slice(j+1)))}
    const ops=h('div','corrops');ops.hidden=true;const muda=()=>{x.l.classList.remove('mal','meio');c.som('toque');api.mudou&&api.mudou()};
    const B=[true,false].map(v=>botao(v?'Verdadeira':'Falsa','vfb',()=>{if(x.fixo)return;x.v=v;x.o=null;B[0].classList.toggle('sel',v);B[1].classList.toggle('sel',!v);ops.hidden=v;if(x.al){x.al.textContent=t.slice(i+1,j);x.al.classList.toggle('falso',!v);x.al.classList.toggle('on',!v)}[...ops.querySelectorAll('button')].forEach(b=>b.classList.remove('sel'));muda()}));x.B=B;
    ops.append(h('small','',op?'Troca a parte sublinhada por:':'O que mudavas nesta frase?'));const lista=op?op.map((o,n)=>[o,n]):[['Não sei o que está errado',-1]];for(const[o,n]of op?baralhar(lista):lista){const b=botao(c.f(o),'chip',()=>{if(x.fixo)return;x.o=n;[...ops.querySelectorAll('button')].forEach(q=>q.classList.toggle('sel',q===b));if(x.al&&n>=0){x.al.textContent=o;x.al.classList.remove('falso')}muda()});b.n=n;ops.append(b)}
    x.ops=ops;x.l=h('div','vfl corr2',h('div','l1',p,h('div','vfbs',...B)),ops);return x});
  api={el:[h('div','vf',fr.map(x=>x.l))],como:'Se a frase for falsa, corrige-a.',pronto:()=>fr.every(x=>x.v===true||x.v===false&&x.o!==null),
    ver(){let m=0,meio=0;for(const x of fr){const a=x.v===x.k,b=a&&(x.k||x.o===x.ci);x.l.classList.toggle('bem',b);x.l.classList.toggle('mal',!b);if(b)x.fixo=1;else{m++;if(a)meio++}}return{ok:!m,msg:meio?'Descobriste que é falsa, mas a correção ainda não está certa.':m===1?'Há uma frase por acertar.':`Há ${m} frases por acertar.`}},
    resolver(){for(const x of fr){x.B[x.k?0:1].click();if(!x.k)[...x.ops.querySelectorAll('button')].find(b=>b.n===x.ci).click()}}};return api};

// arv: {p:'pergunta', s:nó ou 'nome', n:nó ou 'nome'} ; al: [modelo, dados observados, resposta]
W.chave=(d,c)=>{let api,k=0;const est=d.al.map(()=>({no:d.arv,cam:[]}));const z=h('div','chave3');
  const draw=()=>{const a=d.al[k],e=est[k],fim=typeof e.no==='string';const im=h('img');im.src=fotografar(a[0]);im.alt='';
    z.replaceChildren(h('div','abas3',d.al.map((_,i)=>{const b=botao(`${i+1}`,i===k?'on':'',()=>{k=i;draw()});if(typeof est[i].no==='string')b.classList.add('feito');if(est[i].bem)b.classList.add('bem');b.setAttribute('aria-label','Exemplar '+(i+1));return b})),
      h('div','exemplar',im,h('ul','',a[1].map(t=>h('li','',c.f(t))))),
      h('ol','camin',e.cam.map(([p,r])=>h('li','',h('span','',p),h('b','',r?'Sim':'Não')))),
      fim?h('p','achou','É: ',h('strong','',e.no)):h('div','perg2',h('p','',e.no.p),h('div','vfbs',botao('Sim','vfb',()=>vai(1)),botao('Não','vfb',()=>vai(0)))),
      e.cam.length&&!e.bem?botao('Voltar atrás nesta chave','bt mini',()=>{est[k]={no:d.arv,cam:[]};draw();api.mudou&&api.mudou()}):'')};
  const vai=r=>{const e=est[k];e.cam.push([e.no.p,r]);e.no=r?e.no.s:e.no.n;c.som('toque');draw();if(typeof e.no==='string'){const f=est.findIndex(q=>typeof q.no!=='string');if(f>=0)setTimeout(()=>{if(z.isConnected){k=f;draw()}},900)}api.mudou&&api.mudou()};
  api={el:[z],como:'Responde às perguntas pela ordem da chave, só com o que está observado.',pronto:()=>est.every(e=>typeof e.no==='string'),
    ver(){const m=est.map((e,i)=>e.no===d.al[i][2]?-1:i).filter(i=>i>=0);est.forEach((e,i)=>{e.bem=!m.includes(i)});if(m.length){k=m[0];est[k]={no:d.arv,cam:[]}}draw();return{ok:!m.length,msg:`O exemplar ${m[0]+1} não é isso. Relê as observações e recomeça a chave.`}},
    resolver(){d.al.forEach((a,i)=>{const proc=(n,cam)=>typeof n==='string'?n===a[2]&&cam:proc(n.s,[...cam,[n.p,1]])||proc(n.n,[...cam,[n.p,0]]);est[i]={no:a[2],cam:proc(d.arv,[])}});draw();api.mudou&&api.mudou()}};draw();return api};

// afirma: o que alguém diz; ev: [indício, 1 se interessa]; con: conclusões possíveis, a certa é con[0]
W.prova=(d,c)=>{let api,co=null;const ev=baralhar(d.ev.map(([t,k])=>{const x={k:!!k,v:false};x.b=botao(c.f(t),'opm',()=>{if(x.fixo)return;x.v=!x.v;x.b.classList.toggle('sel',x.v);x.b.classList.remove('mal');c.som('toque');api.mudou&&api.mudou()});return x}));
  const cs=baralhar(d.con.map((t,i)=>{const x={i};x.b=botao(c.f(t),'opm uni',()=>{co=i;cs.forEach(q=>{q.b.classList.toggle('sel',q===x);q.b.classList.remove('mal')});c.som('toque');api.mudou&&api.mudou()});return x}));
  const nc=d.ev.filter(e=>e[1]).length;
  api={el:[h('blockquote','afirma',c.f(d.afirma)),h('p','passo2',h('b','','1. '),`Que dados servem para avaliar esta frase? ${nc===1?'Escolhe um.':`Escolhe ${nc}.`}`),h('div','ops2',ev.map(x=>x.b)),h('p','passo2',h('b','','2. '),'O que se pode concluir?'),h('div','ops2',cs.map(x=>x.b))],
    pronto:()=>co!==null&&ev.some(x=>x.v),ver(){const mal=ev.filter(x=>x.v&&!x.k),falta=ev.filter(x=>!x.v&&x.k).length;ev.forEach(x=>{x.b.classList.toggle('bem',x.v&&x.k);x.b.classList.toggle('mal',x.v&&!x.k)});const bc=co===0;cs.forEach(x=>{if(x.i===co){x.b.classList.toggle('bem',bc);x.b.classList.toggle('mal',!bc)}});
      return{ok:!mal.length&&!falta&&bc,msg:mal.length?'Há um dado escolhido que não serve para avaliar a frase.':falta?'Falta um dado importante.':'Os dados estão bem escolhidos. A conclusão é que vai longe demais, ou fica aquém do que eles mostram.'}},
    resolver(){ev.forEach(x=>{if(x.v!==x.k)x.b.click()});cs.find(x=>x.i===0).b.click()}};return api};
