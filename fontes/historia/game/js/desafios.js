// Desafios do caderno: cada tipo de exercício é uma pequena peça interativa.
import {FIG} from './figuras.js';
import {fotografar} from './objetos.js';
export const h=(tag,cls,...f)=>{const e=document.createElement(tag);if(cls)e.className=cls;for(const c of f.flat())if(c!=null)e.append(c);return e};
export const botao=(txt,cls,fn)=>{const b=h('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b};
export const baralhar=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const mistura=a=>{if(a.length<2)return a;let b;do b=baralhar(a);while(b.every((x,i)=>x===a[i]));return b};
export const norma=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.,;:!?«»"']/g,' ').replace(/\s+/g,' ').trim();
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
export const preparar=d=>d.g?{...d,...d.g(R),t:d.t}:d;
export const TIPOS={cat:'Classifica',ord:'Ordena',num:'Calcula',sel:'Escolhe todas as certas',lac:'Completa',esc:'Escreve',leg:'Faz a legenda',lig:'Liga',vf:'Verdadeiro ou falso',err:'Encontra o erro',exp:'Prepara a experiência',graf:'Constrói o gráfico',uma:'Pensa e escolhe',mundo:'Procura na época'};
const plural=(n,a,b)=>n===1?a:b;

function tabela(t){const T=h('table','tab');t.forEach((l,i)=>T.append(h('tr','',l.map(c=>h(i?'td':'th','',String(c))))));return h('div','tabw',T)}

// ---- arrastar com rato, dedo ou caneta. Ouve na janela e não na etiqueta: há browsers em que a etiqueta
// deixa de receber os eventos a meio do gesto, e então ficava solta no ecrã sem encaixar.
let emCurso=null,fimArrasto=0;
const acabouDeArrastar=()=>performance.now()-fimArrasto<80;
function arrastar(e0,b,{alvos,comeca,larga}){
  if(emCurso)emCurso();
  const id=e0.pointerId,x0=e0.clientX,y0=e0.clientY;let g=null,x=x0,y=y0;
  try{b.setPointerCapture(id)}catch{}
  const sob=()=>{const t=document.elementFromPoint(x,y);let a=t&&alvos.find(q=>q.el.contains(t));
    if(!a&&!(t&&t.closest('.etqs'))){let m=30;for(const q of alvos){const r=q.el.getBoundingClientRect(),d=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));if(d<m){m=d;a=q}}}return[a||null,t]};
  const fim=()=>{if(emCurso!==fim)return;emCurso=null;for(const[n,f]of ouve)removeEventListener(n,f,true);if(!g)return;
    const[a,t]=sob();g.remove();b.classList.remove('voa');for(const q of alvos)q.el.classList.remove('sobre');fimArrasto=performance.now();if(b.isConnected)larga(a,t)};
  const move=e=>{if(e.pointerId!==id)return;
    if(e.pointerType==='mouse'&&!(e.buttons&1))return fim(); // o botão já foi largado e ninguém avisou
    if(!b.isConnected)return fim();x=e.clientX;y=e.clientY;
    if(!g){if(Math.hypot(x-x0,y-y0)<9)return;g=b.cloneNode(true);g.classList.add('fantasma');g.style.width=b.getBoundingClientRect().width+'px';document.body.append(g);b.classList.add('voa');comeca()}
    const q=b.closest('.corpo')||document.querySelector('.painel .corpo');if(q){const r=q.getBoundingClientRect();if(y>r.bottom-46)q.scrollTop+=9;else if(y<r.top+46)q.scrollTop-=9}
    g.style.left=x+'px';g.style.top=y+'px';const[a]=sob();for(const q of alvos)q.el.classList.toggle('sobre',q===a)};
  const sobe=e=>{if(e.pointerId!==id)return;if(e.type==='pointerup'){x=e.clientX;y=e.clientY}fim()};
  const ouve=[['pointermove',move],['pointerup',sobe],['pointercancel',sobe],['mouseup',fim],['touchend',fim],['blur',fim]];
  for(const[n,f]of ouve)addEventListener(n,f,true);emCurso=fim}

// ---- motor de "colocar etiquetas": tocar e tocar, ou arrastar
function colocar({etiquetas,alvos,tabuleiro,som,auto}){
  let sel=null,foco=null;const it=etiquetas.map((e,i)=>{const b=h('button','et',e.img?h('img'):null,h('span','',e.txt));b.type='button';if(e.img){const im=b.querySelector('img');im.src=e.img;im.alt='';im.draggable=false;b.classList.add('foto')}b._i=i;return{b,e,em:null,fixo:false}});
  const de=b=>it[b._i],vazio=a=>!it.some(x=>x.em===a);
  const marcar=x=>{if(sel)sel.b.classList.remove('sel');sel=x;if(x)x.b.classList.add('sel');for(const a of alvos)a.el.classList.toggle('chama',!!x&&(a.cap!==1||vazio(a)))};
  const focar=a=>{if(foco)foco.el.classList.remove('foco');foco=a;if(a)a.el.classList.add('foco')};
  const por=(x,a)=>{if(x.fixo)return;if(a&&a.cap===1){const o=it.find(y=>y.em===a&&y!==x);if(o){if(o.fixo)return;o.em=null;tabuleiro.append(o.b)}}x.em=a;x.b.classList.remove('mal');(a?a.caixa:tabuleiro).append(x.b);for(const t of alvos)t.el.classList.toggle('cheio',!vazio(t));marcar(null);focar(null);som('pega');api.mudou&&api.mudou()};
  const tocar=x=>{if(x.fixo)return;if(sel===x)return x.em?por(x,null):marcar(null);if(sel&&x.em&&x.em.cap!==1)return por(sel,x.em);if(sel&&x.em&&!sel.em)return por(sel,x.em);if(foco)return por(x,foco);if(auto){if(x.em)return por(x,null);const a=alvos.find(vazio);if(a)return por(x,a)}marcar(x);som('toque')};
  const alvo=a=>{if(sel)por(sel,a);else if(a.cap===1&&vazio(a)){focar(foco===a?null:a);som('toque')}};
  for(const x of baralhar(it))tabuleiro.append(x.b);
  for(const x of it){
    x.b.addEventListener('click',e=>{e.stopPropagation();if(!acabouDeArrastar())tocar(x)});
    x.b.addEventListener('dragstart',e=>e.preventDefault());
    x.b.addEventListener('pointerdown',e=>{if(!x.fixo&&!e.button)arrastar(e,x.b,{alvos,comeca:()=>marcar(null),larga:(a,t)=>{if(a)por(x,a);else if(t&&tabuleiro.contains(t)&&x.em)por(x,null)}})})}
  for(const a of alvos){a.caixa=a.caixa||a.el;a.el.addEventListener('click',()=>{if(!acabouDeArrastar())alvo(a)})}
  const api={it,alvos,por,
    pronto:()=>alvos.every(a=>a.cap!==1||!vazio(a))&&(alvos[0].cap===1||it.every(x=>x.em)),
    // devolve as que falham ao tabuleiro e fixa as certas
    verificar(certa){let mal=0,bem=0;for(const x of it){if(!x.em||x.fixo){if(x.fixo)bem++;continue}if(certa(x.e,x.em)){x.fixo=true;x.b.classList.add('bem');bem++}else mal++}
      const erradas=it.filter(x=>x.em&&!x.fixo);erradas.forEach(x=>x.b.classList.add('mal'));if(mal)setTimeout(()=>{erradas.forEach(x=>{if(!x.fixo){const a=x.em;x.em=null;x.b.classList.remove('mal');tabuleiro.append(x.b);if(a)a.el.classList.toggle('cheio',!vazio(a))}});api.mudou&&api.mudou()},700);return{mal,bem}},
    sobra:()=>tabuleiro.classList.add('fim')};
  return api}
const tab_=()=>h('div','etqs');
const msgCol=(r,n)=>r.bem?`${r.bem} de ${n} já ${plural(r.bem,'está no sítio certo','estão no sítio certo')}. ${plural(r.mal,'Falta corrigir uma','Faltam corrigir '+r.mal)}.`:'Ainda nenhuma está no sítio certo. Pensa outra vez.';

export const W={
cat(d,c){const cols=d.cats.map(n=>{const cx=h('div','colc');return{el:h('div','col',h('h4','',c.f(n)),cx),caixa:cx,cap:0}}),t=tab_();
  const m=colocar({etiquetas:d.itens.map(([x,k])=>({txt:c.f(x),k,img:d.img?fotografar(x):null})),alvos:cols,tabuleiro:t,som:c.som});
  return{el:[t,h('div','cols c'+cols.length,cols.map(a=>a.el))],m,pronto:m.pronto,ver(){const r=m.verificar((e,a)=>cols.indexOf(a)===e.k);return{ok:!r.mal,msg:msgCol(r,m.it.length)}},como:'Toca numa etiqueta e depois no grupo certo. Também podes arrastar.',
    resolver(){m.it.forEach(x=>m.por(x,cols[x.e.k]))}}},
ord(d,c){const cs=d.itens.map((_,i)=>{const cx=h('div','vagac');return{el:h('div','vaga',h('b','',String(i+1)),cx),caixa:cx,cap:1}}),t=tab_();t.classList.add('lista');
  const m=colocar({etiquetas:d.itens.map((x,k)=>({txt:c.f(x),k})),alvos:cs,tabuleiro:t,som:c.som,auto:1});
  return{el:[h('div','duas',t,h('div','vagas',cs.map(a=>a.el)))],m,pronto:m.pronto,ver(){const r=m.verificar((e,a)=>cs.indexOf(a)===e.k);return{ok:!r.mal,msg:msgCol(r,m.it.length)}},como:'Toca nas etiquetas pela ordem certa, da primeira para a última.',resolver(){m.it.forEach(x=>m.por(x,cs[x.e.k]))}}},
lac(d,c){const p=h('p','lacuna'),al=[],et=[];d.txt.split(/(\[[^\]]+\])/).forEach(s=>{if(s[0]==='['){const w=s.slice(1,-1),e=h('span','gap');al.push({el:e,cap:1,w});et.push({txt:w,w});p.append(e)}else p.append(c.f(s))});for(const w of d.extra||[])et.push({txt:w,w:null});const t=tab_();
  const m=colocar({etiquetas:et,alvos:al,tabuleiro:t,som:c.som});
  return{el:[p,t],m,pronto:m.pronto,ver(){const r=m.verificar((e,a)=>e.w===a.w);if(!r.mal)m.sobra();return{ok:!r.mal,msg:msgCol(r,al.length)}},como:'Toca numa palavra e depois no espaço. Há palavras a mais.',resolver(){al.forEach(a=>{const x=m.it.find(x=>x.e.w===a.w&&!x.em);if(x&&!m.it.some(y=>y.fixo&&y.em===a))m.por(x,a)})}}},
leg(d,c){const F=FIG[d.fig](),f=h('div','fig');f.innerHTML=F.svg;const k=f.querySelector('svg').viewBox.baseVal,al=[];const L=h('div','legs');
  for(const a of Object.keys(d.al).sort()){const m=h('i','marca',a);m.style.left=F.pts[a][0]/k.width*100+'%';m.style.top=F.pts[a][1]/k.height*100+'%';f.append(m);const cx=h('div','vagac'),e=h('div','vaga',h('b','',a),cx),o={el:e,caixa:cx,cap:1,w:d.al[a]};al.push(o);L.append(e);const ac=v=>()=>m.classList.toggle('on',v);e.addEventListener('pointerenter',ac(true));e.addEventListener('pointerleave',ac(false));m.addEventListener('click',()=>e.click())}
  const t=tab_(),m=colocar({etiquetas:[...Object.values(d.al).map(w=>({txt:w,w})),...(d.extra||[]).map(w=>({txt:w,w:null}))],alvos:al,tabuleiro:t,som:c.som});
  return{el:[h('div','duas fg',f,h('div','',L,t))],m,pronto:m.pronto,ver(){const r=m.verificar((e,a)=>e.w===a.w);return{ok:!r.mal,msg:msgCol(r,al.length)}},como:'Observa o desenho. Toca num nome e depois na letra certa.',resolver(){al.forEach(a=>{const x=m.it.find(x=>x.e.w===a.w&&!x.em);if(x&&!m.it.some(y=>y.fixo&&y.em===a))m.por(x,a)})}}},
lig(d,c){const al=d.pares.map(([a,b])=>{const cx=h('div','vagac');return{el:h('div','vaga par',h('b','',c.f(a)),cx),caixa:cx,cap:1,w:b}}),t=tab_();t.classList.add('lista');
  const m=colocar({etiquetas:d.pares.map(p=>({txt:c.f(p[1]),w:p[1]})),alvos:al,tabuleiro:t,som:c.som});
  return{el:[h('div','duas',h('div','vagas',al.map(a=>a.el)),t)],m,pronto:m.pronto,ver(){const r=m.verificar((e,a)=>e.w===a.w);return{ok:!r.mal,msg:msgCol(r,al.length)}},como:'Toca numa frase e depois no par a que pertence.',resolver(){al.forEach(a=>{const x=m.it.find(x=>x.e.w===a.w&&!x.em);if(x&&!m.it.some(y=>y.fixo&&y.em===a))m.por(x,a)})}}},
sel(d,c){const o=baralhar(d.op).map(([t,k])=>{const b=h('button','op caixa',h('i','cx'),h('span','',c.f(t)));b.type='button';const x={b,k,on:0,fixo:0};b.addEventListener('click',()=>{if(x.fixo)return;x.on^=1;b.classList.toggle('sel',!!x.on);b.classList.remove('mal');c.som('toque');api.mudou&&api.mudou()});return x});
  const api={el:[h('div','ops',o.map(x=>x.b))],pronto:()=>o.some(x=>x.on&&!x.fixo)||o.every(x=>x.fixo||!x.k),como:'Pode haver várias certas.',ver(){const mal=o.filter(x=>x.on&&!x.k),falta=o.filter(x=>!x.on&&x.k).length;for(const x of o)if(x.on&&x.k){x.fixo=1;x.b.classList.add('bem')}for(const x of mal){x.on=0;x.fixo=1;x.b.classList.remove('sel');x.b.classList.add('mal','fora')}const p=[];if(mal.length)p.push(plural(mal.length,'Uma das que escolheste não serve','Há '+mal.length+' que não servem'));if(falta)p.push(plural(falta,'falta uma certa','faltam '+falta+' certas'));return{ok:!mal.length&&!falta,msg:p.join(' e ')+'.',segue:!falta}},resolver(){o.forEach(x=>{if(x.k&&!x.on)x.b.click()})}};return api},
uma(d,c){let s=null;const o=baralhar(d.op.map((t,i)=>({t,k:i===d.r}))).map(x=>{const b=h('button','op',h('span','',c.f(x.t)));b.type='button';x.b=b;b.addEventListener('click',()=>{if(x.f)return;if(s)s.b.classList.remove('sel');s=x;b.classList.add('sel');c.som('toque');api.mudou&&api.mudou()});return x});
  const api={o,el:[h('div','ops uma',o.map(x=>x.b))],pronto:()=>!!s,ver(){if(s.k){s.b.classList.add('bem');o.forEach(x=>x.f=1);return{ok:1}}s.f=1;s.b.classList.remove('sel');s.b.classList.add('mal','fora');s=null;return{ok:0,msg:'Essa não. Lê outra vez as que sobram.'}},resolver(){o.find(x=>x.k).b.click()}};return api},
vf(d,c){const fr=d.fr.map(([t,k])=>{const x={k:!!k,v:null},B=[true,false].map(v=>{const b=botao(v?'Verdadeiro':'Falso','vfb',()=>{if(x.fixo)return;x.v=v;B[0].classList.toggle('sel',v);B[1].classList.toggle('sel',!v);x.l.classList.remove('mal');c.som('toque');api.mudou&&api.mudou()});return b});x.B=B;x.l=h('div','vfl',h('p','',c.f(t)),h('div','vfbs',B));return x});
  const api={el:[h('div','vf',fr.map(x=>x.l))],pronto:()=>fr.every(x=>x.v!==null),ver(){const mal=fr.filter(x=>x.v!==x.k);for(const x of fr){if(x.v===x.k){x.fixo=1;x.l.classList.add('bem')}else{x.l.classList.add('mal');x.v=null;x.B.forEach(b=>b.classList.remove('sel'))}}return{ok:!mal.length,msg:plural(mal.length,'Há uma frase para repensar','Há '+mal.length+' frases para repensar')+'. As outras estão certas.'}},resolver(){fr.forEach(x=>x.fixo||x.B[x.k?0:1].click())}};
  if(fr.length)api.como='Decide todas antes de verificar.';return api},
num(d,c){let v='';const ec=h('output','visor'),un=h('span','un',d.un||'');const mostra=()=>{ec.textContent=v||'\u00a0';api.mudou&&api.mudou()};const tecla=k=>{if(k==='⌫')v=v.slice(0,-1);else if(k===','){if(v&&!v.includes(','))v+=','}else if(v.length<7)v+=k;c.som('toque');mostra()};
  const T=h('div','teclas','1 2 3 4 5 6 7 8 9 , 0 ⌫'.split(' ').map(k=>{const b=botao(k,'tecla',()=>tecla(k));if(k==='⌫')b.setAttribute('aria-label','Apagar');return b}));
  const api={el:[h('div','num',h('div','visorw',ec,un),T)],pronto:()=>/\d/.test(v),tecla(e){if(/^\d$/.test(e.key))tecla(e.key);else if(e.key===','||e.key==='.')tecla(',');else if(e.key==='Backspace')tecla('⌫')},ver(){const x=parseFloat(v.replace(',','.')),ok=Math.abs(x-d.r)<1e-6;let msg='Ainda não é esse valor. ';if(!ok){msg+=x>d.r?'O resultado é menor.':'O resultado é maior.';v='';setTimeout(mostra,500);ec.classList.add('mal');setTimeout(()=>ec.classList.remove('mal'),600)}else ec.classList.add('bem');return{ok,msg}},resolver(){v=String(d.r).replace('.',',');mostra()}};mostra();return api},
esc(d,c){const i=h('input','escreve');i.type='text';i.autocomplete='off';i.autocapitalize='none';i.spellcheck=false;i.maxLength=40;i.setAttribute('aria-label','A tua resposta');i.placeholder='Escreve aqui';i.addEventListener('input',()=>api.mudou&&api.mudou());const alvo=d.r.map(norma);
  const api={el:[h('div','num',i)],foca:()=>i.focus({preventScroll:true}),pronto:()=>i.value.trim().length>1,ver(){const x=norma(i.value).replace(/^(o|a|os|as|um|uma) /,''),ok=alvo.some(a=>a===x||a.replace(/^(o|a|os|as) /,'')===x);let msg='Ainda não é essa palavra.';if(!ok&&alvo.some(a=>perto(a,x)))msg='Quase! Verifica como se escreve.';i.classList.toggle('bem',ok);if(ok)i.readOnly=true;return{ok,msg}},resolver(){i.value=d.r[0];api.mudou&&api.mudou()}};return api},
err(d,c){let s=null,fase=0;const sg=d.seg.map((t,i)=>{const b=h('button','seg',c.f(t));b.type='button';b.addEventListener('click',()=>{if(fase||b.classList.contains('fora'))return;sg.forEach(q=>q.classList.remove('sel'));s=i;b.classList.add('sel');c.som('toque');api.mudou&&api.mudou()});return b});const z=h('div','corr');let sub=null;
  const api={el:[h('div','texto',sg),z],como:'Primeiro encontra a parte errada. Depois corrige-a.',pronto:()=>fase?sub.pronto():s!==null,ver(){if(!fase){if(s!==d.x){sg[s].classList.remove('sel');sg[s].classList.add('fora','bem');s=null;return{ok:0,msg:'Essa parte está certa. Procura noutra.'}}fase=1;sg[s].classList.add('mal','risca');sub=W.uma({op:d.op,r:0},c);sub.mudou=()=>api.mudou&&api.mudou();z.append(h('h4','','Encontraste! Como fica correto?'),...sub.el);setTimeout(()=>z.scrollIntoView({block:'nearest',behavior:'smooth'}),30);return{ok:0,meio:1}}return sub.ver()},resolver(){if(!fase)sg[d.x].click();else sub.resolver()}};return api},
exp(d,c){const n=d.vars.length;let v;const sorte=()=>d.vars.map(([,o])=>[Math.random()*o.length|0,Math.random()*o.length|0]);const mau=()=>d.vars.map((_,i)=>i===d.alvo?v[i][0]===v[i][1]:v[i][0]!==v[i][1]||(d.fixo&&d.fixo[i]!=null&&v[i][0]!==d.fixo[i]));do v=sorte();while(mau().filter(Boolean).length<2);
  const T=h('div','exp'),B=[];T.append(h('div','expl cab',h('b','','O que podes mudar'),h('b','','Ensaio A'),h('b','','Ensaio B')));d.vars.forEach(([nm,op],i)=>{const l=h('div','expl',h('b','',nm));B[i]=[];for(const k of[0,1]){const b=botao(op[v[i][k]],'troca',()=>{v[i][k]=(v[i][k]+1)%op.length;b.textContent=op[v[i][k]];l.classList.remove('mal','bem');c.som('toque');api.mudou&&api.mudou()});B[i][k]=b;l.append(b)}T.append(l)});
  const api={el:[T],pronto:()=>true,como:'Toca em cada opção para a mudar.',ver(){const m=mau(),L=[...T.children].slice(1);m.forEach((x,i)=>{L[i].classList.toggle('mal',x);L[i].classList.toggle('bem',!x)});const i=m.findIndex((x,k)=>x&&k!==d.alvo);let msg='';if(m[d.alvo])msg=`Em «${d.vars[d.alvo][0]}», os dois ensaios estão iguais. Assim não consegues comparar o que queres testar.`;else if(i>=0)msg=v[i][0]!==v[i][1]?`«${d.vars[i][0]}» também mudou. No fim, não saberias o que causou a diferença.`:`«${d.vars[i][0]}»: relê a pergunta, não é isso que estamos a estudar.`;return{ok:!m.some(Boolean),msg}},resolver(){d.vars.forEach((_,i)=>{const f=d.fixo&&d.fixo[i]!=null?d.fixo[i]:0,q=i===d.alvo?[0,1]:[f,f];for(const k of[0,1])while(v[i][k]!==q[k])B[i][k].click()})}};return api},
graf(d,c){const n=d.max/d.passo,v=d.b.map(()=>0),q=[];const G=h('div','graf');const ex=h('div','eixo');for(let i=0;i<=4;i++)ex.append(h('span','',String(Math.round(d.max*(4-i)/4*10)/10).replace('.',',')));const A=h('div','area');for(let i=0;i<4;i++)A.append(h('hr'));G.append(h('div','unid',d.un||''),ex,A);
  d.b.forEach(([nm],i)=>{const ba=h('div','barra'),rt=h('b','','0'),z=h('div','zona',ba);z.style.touchAction='none';ba.append(rt);const poe=(x,s)=>{x=Math.max(0,Math.min(d.max,x));if(q[i].f||x===v[i])return;v[i]=x;ba.style.height=x/d.max*100+'%';rt.textContent=String(x).replace('.',',');ba.classList.remove('mal');if(s)c.som('toque');api.mudou&&api.mudou()};const dr=e=>{const r=z.getBoundingClientRect();poe(Math.round((r.bottom-e.clientY)/r.height*n)*d.passo)};let on=0;z.addEventListener('pointerdown',e=>{on=1;try{z.setPointerCapture(e.pointerId)}catch{}dr(e)});z.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!(e.buttons&1))on=0;on&&dr(e)});z.addEventListener('pointerup',()=>on=0);z.addEventListener('pointercancel',()=>on=0);
    const me=botao('−','pm',()=>poe(+(v[i]-d.passo).toFixed(4),1)),ma=botao('+','pm',()=>poe(+(v[i]+d.passo).toFixed(4),1));me.setAttribute('aria-label','Descer '+nm);ma.setAttribute('aria-label','Subir '+nm);q.push({ba,poe,f:0});A.append(z);G.append(h('div','pe',h('span','',nm),h('div','',me,ma)))});G.style.setProperty('--n',d.b.length);
  const api={el:[G],pronto:()=>v.every(x=>x>0),como:'Puxa cada barra para cima ou usa os botões + e −.',ver(){let m=0;d.b.forEach(([,r],i)=>{const ok=Math.abs(v[i]-r)<1e-6;q[i].f=ok;q[i].ba.classList.toggle('bem',ok);q[i].ba.classList.toggle('mal',!ok);m+=!ok});return{ok:!m,msg:plural(m,'Uma barra não tem a altura certa','Há '+m+' barras com altura errada')+'. Confirma os valores da tabela.'}},resolver(){d.b.forEach(([,r],i)=>q[i].poe(r))}};return api}};
function perto(a,b){if(Math.abs(a.length-b.length)>2||b.length<4)return false;const D=[...Array(a.length+1)].map((_,i)=>[i]);for(let j=0;j<=b.length;j++)D[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+(a[i-1]!==b[j-1]));return D[a.length][b.length]<=2}

// Abre um desafio no painel. Resolve com o número de tentativas, ou null se a jogadora sair.
export function abrirDesafio(orig,o){return new Promise(res=>{
  const d=preparar(orig),c={f:o.f,som:o.som};let tent=1,feito=false;const w=W[d.t](d,c);
  const pn=o.painel;pn.replaceChildren();pn.className='painel aberto desafio t-'+d.t;pn.setAttribute('role','dialog');
  const msg=h('div','fb');msg.setAttribute('aria-live','polite');const ver=botao('Verificar','bt principal',()=>verifica());const sai=botao('','fecha',()=>acaba(null));sai.setAttribute('aria-label','Sair do desafio');
  const corpo=h('div','corpo',h('p','perg',o.f(d.q)),d.tab?tabela(d.tab):null,d.fig&&d.t!=='leg'?(()=>{const f=h('div','fig');f.innerHTML=FIG[d.fig]().svg;return f})():null,w.como?h('p','como',w.como):null,...w.el);
  pn.append(h('header','topo',o.foto?(()=>{const i=h('img','retrato');i.src=o.foto;i.alt='';return i})():null,h('div','',h('small','',o.titulo),h('strong','',TIPOS[d.t])),o.passo?h('span','passo',o.passo):null,sai),corpo,h('footer','rod',msg,ver));
  const est=()=>{ver.disabled=!feito&&!w.pronto()};w.mudou=est;if(w.m)w.m.mudou=est;est();corpo.scrollTop=0;
  const tecla=e=>{if(e.key==='Enter'&&!ver.disabled&&document.activeElement!==ver&&!(document.activeElement&&document.activeElement.classList.contains('fecha'))){if(document.activeElement.tagName==='BUTTON'&&!feito)return;e.preventDefault();ver.click()}else if(e.key==='Escape')acaba(null);else if(w.tecla&&!feito)w.tecla(e)};
  addEventListener('keydown',tecla);if(w.foca&&matchMedia('(hover:hover)').matches)setTimeout(w.foca,350);
  const acaba=v=>{removeEventListener('keydown',tecla);pn.className='painel';pn.replaceChildren();document.querySelectorAll('.fantasma').forEach(e=>e.remove());res(v)};
  function certo(){feito=true;o.som('certo');pn.classList.add('ok');msg.className='fb bom';const pr=o.premio?o.premio(tent):null;msg.replaceChildren(h('strong','',tent===1?baralhar(['Muito bem!','Certo à primeira!','Boa observação!','Isso mesmo!'])[0]:'Conseguiste!'),h('p','',o.f(d.e||'')),pr?h('span','premio',pr):'');ver.textContent=o.seguinte||'Continuar';ver.disabled=false;corpo.inert=true;setTimeout(()=>ver.focus({preventScroll:true}),50)}
  function verifica(){if(feito)return acaba(tent);const r=w.ver();if(r.ok)return certo();if(r.meio){o.som('pega');msg.replaceChildren();est();return}
    tent++;if(r.segue&&d.t==='sel'){setTimeout(certo,650);ver.disabled=true}o.som('errado');msg.className='fb mau';const p=[h('p','',o.f(r.msg||'Ainda não.'))];if(tent===2||tent===3)p.push(d.dica?h('p','dica',h('b','','Dica: '),o.f(d.dica)):'');else if(tent>3)p.push(h('p','dica',h('b','','Explicação: '),o.f(d.e)));msg.replaceChildren(...p);if(!r.segue)est()}
  if(o.teste)o.teste({w,ver,d,sai});
})}
