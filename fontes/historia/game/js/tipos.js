// Mais tipos de desafio: corrigir frases falsas, analisar fontes e dados, caminhos no mapa e construir uma explicação.
import {h,botao,baralhar,W,TIPOS} from './desafios.js';
import {mapaRota} from './figuras.js';
Object.assign(TIPOS,{corrige:'Verdadeiro ou falso? Corrige',prova:'O que provam as fontes?',rota:'Caminho no mapa',texto:'Constrói a explicação'});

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

// afirma: o que alguém diz; ev: [indício, 1 se interessa]; con: conclusões possíveis, a certa é con[0]
W.prova=(d,c)=>{let api,co=null;const ev=baralhar(d.ev.map(([t,k])=>{const x={k:!!k,v:false};x.b=botao(c.f(t),'opm',()=>{if(x.fixo)return;x.v=!x.v;x.b.classList.toggle('sel',x.v);x.b.classList.remove('mal');c.som('toque');api.mudou&&api.mudou()});return x}));
  const cs=baralhar(d.con.map((t,i)=>{const x={i};x.b=botao(c.f(t),'opm uni',()=>{co=i;cs.forEach(q=>{q.b.classList.toggle('sel',q===x);q.b.classList.remove('mal')});c.som('toque');api.mudou&&api.mudou()});return x}));
  const nc=d.ev.filter(e=>e[1]).length;
  api={el:[d.fonte?h('figure','fonte',h('p','',c.f(d.fonte[0])),h('figcaption','',d.fonte[1])):null,h('blockquote','afirma',c.f(d.afirma)),h('p','passo2',h('b','','1. '),`Que dados servem para avaliar esta frase? ${nc===1?'Escolhe um.':`Escolhe ${nc}.`}`),h('div','ops2',ev.map(x=>x.b)),h('p','passo2',h('b','','2. '),'O que se pode concluir?'),h('div','ops2',cs.map(x=>x.b))],
    pronto:()=>co!==null&&ev.some(x=>x.v),ver(){const mal=ev.filter(x=>x.v&&!x.k),falta=ev.filter(x=>!x.v&&x.k).length;ev.forEach(x=>{x.b.classList.toggle('bem',x.v&&x.k);x.b.classList.toggle('mal',x.v&&!x.k)});const bc=co===0;cs.forEach(x=>{if(x.i===co){x.b.classList.toggle('bem',bc);x.b.classList.toggle('mal',!bc)}});
      return{ok:!mal.length&&!falta&&bc,msg:mal.length?'Há um dado escolhido que não serve para avaliar a frase.':falta?'Falta um dado importante.':'Os dados estão bem escolhidos. A conclusão é que vai longe demais, ou fica aquém do que eles mostram.'}},
    resolver(){ev.forEach(x=>{if(x.v!==x.k)x.b.click()});cs.find(x=>x.i===0).b.click()}};return api};

// pts: [nome, longitude, latitude]; a direção certa e a distância calculam-se das coordenadas
const DIR=['Norte','Nordeste','Este','Sudeste','Sul','Sudoeste','Oeste','Noroeste'],SIG=['N','NE','E','SE','S','SO','O','NO'];
W.rota=(d,c)=>{let api,k=0,km=null;const E=d.pts.slice(1).map((b,i)=>{const a=d.pts[i],x=(b[1]-a[1])*85.5,y=(b[2]-a[2])*111;return{a,b,r:(Math.round(Math.atan2(x,y)/(Math.PI/4))+8)%8,km:Math.hypot(x,y),v:null}});
  const tot=Math.round(E.reduce((s,e)=>s+e.km,0)/50)*50,z=h('div','fig'),L=h('div','etapas'),ros=h('div','rosa8');const B=[7,0,1,6,-1,2,5,4,3].map(i=>{if(i<0){ros.append(h('i',''));return null}const b=botao(SIG[i],'',()=>{if(E[k].fixo)return;E[k].v=i;c.som('toque');const n=E.findIndex(e=>e.v===null);if(n>=0)k=n;draw();api.mudou&&api.mudou()});b.setAttribute('aria-label',DIR[i]);b.i=i;ros.append(b);return b}).filter(Boolean);
  const KM=baralhar([tot,Math.round(tot*.5/50)*50,Math.round(tot*1.8/50)*50]).map(v=>{const b=botao(`cerca de ${v} km`,'chip',()=>{km=v;KM.forEach(q=>q.classList.toggle('sel',q===b));KM.forEach(q=>q.classList.remove('mal'));c.som('toque');api.mudou&&api.mudou()});b.v=v;return b});
  const draw=()=>{z.innerHTML=mapaRota(d.pts,k,E.map(e=>e.v!==null));L.replaceChildren(...E.map((e,i)=>{const b=botao('','etapa'+(i===k?' on':'')+(e.fixo?' bem':'')+(e.mal?' mal':''),()=>{k=i;e.mal=0;draw()});b.append(h('span','',`${i+1}. ${e.a[0].split(' (')[0]} → ${e.b[0].split(' (')[0]}`),h('b','',e.v===null?'?':DIR[e.v]));return b}));B.forEach(b=>b.classList.toggle('sel',E[k].v===b.i))};
  api={el:[z,h('div','rotag',L,ros),h('p','passo2',h('b','','Distância: '),'cada quadrado do mapa tem 100 km de lado. Quanto mede o caminho todo, em linha reta?'),h('div','corrops',KM)],como:'Toca numa etapa e depois na direção da rosa dos ventos.',pronto:()=>E.every(e=>e.v!==null)&&km!==null,
    ver(){let m=0;for(const e of E){e.fixo=e.v===e.r;e.mal=!e.fixo;m+=e.mal}const bk=km===tot;KM.forEach(q=>{q.classList.toggle('mal',q.v===km&&!bk);q.classList.toggle('bem',q.v===km&&bk)});if(m)k=E.findIndex(e=>e.mal);draw();return{ok:!m&&bk,msg:m?(m===1?'Há uma direção por acertar.':`Há ${m} direções por acertar.`):'As direções estão certas. Conta outra vez os quadrados do caminho.'}},
    resolver(){E.forEach(e=>e.v=e.r);KM.find(q=>q.v===tot).click();draw();api.mudou&&api.mudou()}};draw();return api};

// p: [[título do passo, [frases]], ...]; a primeira frase de cada passo é a certa. No fim lê-se o texto completo.
W.texto=(d,c)=>{let api;const P=d.p.map(([t,o])=>{const x={v:null,B:[]};x.B=baralhar(o.map((s,i)=>{const b=botao(c.f(s),'opm uni',()=>{if(x.fixo)return;x.v=i;x.s=s;x.B.forEach(q=>{q.classList.toggle('sel',q===b);q.classList.remove('mal')});c.som('toque');le();api.mudou&&api.mudou()});b.i=i;return b}));x.e=h('section','pass3',h('h4','',t),h('div','ops2',x.B));return x});
  const out=h('p','fonte redige'),le=()=>out.replaceChildren(...P.map(x=>h('span',x.v===null?'falta':'',x.v===null?'… ':c.f(x.s)+' ')));le();
  api={el:[...P.map(x=>x.e),h('h4','','A tua resposta'),out],como:'Escolhe a melhor frase em cada passo. Em baixo vês a resposta a crescer.',pronto:()=>P.every(x=>x.v!==null),ver(){let m=0;for(const x of P){const ok=x.v===0;x.fixo=ok;m+=!ok;x.B.forEach(b=>{if(b.i===x.v){b.classList.toggle('bem',ok);b.classList.toggle('mal',!ok)}})}return{ok:!m,msg:m===1?'Há uma frase que não explica bem. Relê a resposta toda.':`Há ${m} frases que não explicam bem. Relê a resposta toda.`}},resolver(){P.forEach(x=>x.B.find(b=>b.i===0).click())}};return api};
