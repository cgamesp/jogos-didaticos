// Progresso guardado e contas sobre ele.
import {NIVEIS} from './conteudo/todos.js';
import {MOMENTOS} from './conteudo/momentos.js';
export {NIVEIS};
export const niv=id=>NIVEIS.find(n=>n.id===id),ind=n=>NIVEIS.indexOf(n);
const CHAVE='fioDoTempo.v1';
const novo=()=>({v:1,menina:'',cao:'',nivel:'mapa',des:{},mis:{},ini:{},enig:{},col:{},vis:{},prova:{},pn:{},con:0,ganhas:0,usa:{},tem:{},tempo:0,pos:null,fim:0,todas:true,todasBase:1,floco:1,ecos:0,mom:{},obs:{},dias:[],imp:{},caoBranco:1,op:{som:true,musica:true,voz:true,legenda:true,eco:true,qual:'auto'}});
export let S=novo();if(window.JDGame)S.todas=JDGame.historyAll;
export function carregar(){try{const t=localStorage.getItem(CHAVE);if(t){const o=JSON.parse(t);if(o&&o.v===1){S=juntar(o);if(window.JDGame)S.todas=JDGame.historyAll;if(!niv(S.nivel))S.nivel='mapa';return !!S.menina}}}catch{}return false}
// progresso antigo: o cão passa a chamar-se Floco uma vez; o cão volta a ser branco uma vez (a cor escolhida depois disso fica) e todas as épocas ficam abertas uma vez (se depois as fecharem nos Pais, fica fechado)
const juntar=o=>{if(!o.caoBranco&&o.usa)o={...o,usa:{...o.usa,pelo:'natural'}};if(!o.todasBase)o={...o,todas:true,todasBase:1};if(!o.floco)o={...o,cao:o.menina?'Floco':'',floco:1};const n=novo();for(const k in o)n[k]=(n[k]&&typeof n[k]==='object'&&!Array.isArray(n[k]))?{...n[k],...o[k]}:o[k];return n};
export let guardaOk=true;
const hoje=()=>new Date().toLocaleDateString('sv-SE');
export function guardar(){const h=hoje();if(S.dias.at(-1)!==h)S.dias.push(h);try{localStorage.setItem(CHAVE,JSON.stringify(S));guardaOk=true}catch{guardaOk=false}}
export function apagar(){const op=S.op;S=novo();S.op=op;try{localStorage.removeItem(CHAVE)}catch{}}
const soma=t=>{let a=7;for(const c of t)a=(a*31+c.charCodeAt(0))%65521;return a.toString(36)};
export function exportar(){const t=btoa(unescape(encodeURIComponent(JSON.stringify(S)))).replace(/=+$/,'');return'FIO1.'+t+'.'+soma(t)}
export function importar(c){const m=c.replace(/\s+/g,'').match(/^FIO1\.([A-Za-z0-9+/]+)\.([a-z0-9]+)$/);if(!m||soma(m[1])!==m[2])return false;try{const o=JSON.parse(decodeURIComponent(escape(atob(m[1]))));if(o.v!==1||!o.des)return false;S=juntar(o);guardar();return true}catch{return false}}
// contas
export const idD=(n,m,d)=>`${n.id}.${m}.${d}`,idM=(n,m)=>`${n.id}.${m}`,idR=(n,i)=>`${n.id}.r.${i}`;
export const idK=(n,k)=>`${n.id}.q.${k}`;
export const missaoAtual=n=>n.missoes.findIndex((_,m)=>!S.mis[idM(n,m)]);
export const desafioAtual=(n,m)=>n.missoes[m].des.findIndex((_,d)=>!S.des[idD(n,m,d)]);
export const feitas=n=>n.missoes.filter((_,m)=>S.mis[idM(n,m)]).length;
export const prontas=n=>missaoAtual(n)<0;
export const passou=n=>!!S.prova[n.id];
export const aberto=n=>{const i=ind(n);return i===0||S.todas||passou(NIVEIS[i-1])||!!S.vis[n.id]};
export const fios=()=>NIVEIS.filter(passou);
export const totD=NIVEIS.reduce((a,n)=>a+n.missoes.reduce((b,m)=>b+m.des.length,0)+n.enigmas.length+n.rel.length+1+(MOMENTOS[n.id]?MOMENTOS[n.id].des.length:0),0);
export const nD=()=>Object.keys(S.des).length;
const NIV=[[0,'Aprendiz do tempo'],[12,'Olhar curioso'],[40,'Pés na estrada'],[80,'Leitora de vestígios'],[130,'Viajante dos séculos'],[185,'Cronista'],[250,'Mestra do tear'],[295,'Guardiã do Fio']];
export const nivel=(n=nD())=>{let i=0;while(NIV[i+1]&&n>=NIV[i+1][0])i++;const a=NIV[i][0],b=NIV[i+1]?NIV[i+1][0]:totD;return{i,nome:NIV[i][1],p:Math.min(1,(n-a)/(b-a))}};
export const premio=t=>t===1?3:t===2?2:1;
// guarda a primeira resolução; nas revisões, uma resposta certa à primeira limpa a dificuldade
export function registar(id,t,s,extra=0){if(S.des[id]){if(t===1&&S.des[id].t>1)S.des[id].ok=1;guardar();return 0}const b=extra||premio(t);S.des[id]={t,s:Math.round(s),d:hoje()};S.con+=b;S.ganhas+=b;window.JDGame?.award("des:"+id,b);guardar();return b}
export function* todos(){for(const n of NIVEIS){for(let m=0;m<n.missoes.length;m++)for(let d=0;d<n.missoes[m].des.length;d++)yield{r:n,m,d,id:idD(n,m,d),des:n.missoes[m].des[d]};for(const e of n.enigmas)yield{r:n,e,id:e.id,des:e.d};for(let i=0;i<n.rel.length;i++)yield{r:n,i,id:idR(n,i),des:n.rel[i]};const M=MOMENTOS[n.id];if(M)for(let k=0;k<M.des.length;k++)yield{r:n,k,id:idK(n,k),des:M.des[k]};yield{r:n,k:'i',imp:1,id:n.imp.id,des:n.imp.d}}}
export const dificil=id=>{const q=S.des[id];return!!q&&q.t>1&&!q.ok};
const mist=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const RAP=new Set(['uma','num','esc','vf','sel']);
// próxima pergunta rápida do «Eco do tempo»: primeiro as novas da época, depois revisões
let ultimos=[];
export function eco(n){const L=[...todos()].filter(q=>RAP.has(q.des.t)&&!(q.imp&&!S.des[q.id])&&!ultimos.includes(q.id));const i=ind(n);
  const novas=L.filter(q=>q.r===n&&q.i!=null&&!S.des[q.id]),dif=L.filter(q=>ind(q.r)<=i&&dificil(q.id)),feitas=L.filter(q=>ind(q.r)<=i&&S.des[q.id]);
  const g=novas.length&&(Math.random()<.7||!dif.length)?novas:dif.length?mist(dif):feitas.length?mist(feitas):novas;const q=g[0];if(q){ultimos.push(q.id);if(ultimos.length>8)ultimos.shift()}return q}
// perguntas da «Prova do Tempo»
export function prova(n){const L=[...todos()].filter(q=>q.des.t!=='mundo'&&(q.k==null||S.des[q.id])),i=ind(n),cá=L.filter(q=>q.r===n);
  const dif=mist(cá.filter(q=>dificil(q.id))),nov=mist(cá.filter(q=>q.i!=null&&!S.des[q.id])),res=mist(cá.filter(q=>!dif.includes(q)&&!nov.includes(q)));
  const an=L.filter(q=>ind(q.r)<i&&S.des[q.id]),ad=mist(an.filter(q=>dificil(q.id))),ar=mist(an.filter(q=>!dificil(q.id)));const ant=[...ad,...ar].slice(0,4);
  const meus=[...dif.slice(0,4),...nov,...res],o=[];while(o.length<10&&(meus.length||ant.length)){if(o.length%3===2&&ant.length)o.push(ant.shift());else if(meus.length)o.push(meus.shift());else o.push(ant.shift())}return o}
const CRU=new Map();
export const f=t=>{t=String(t);if(!t.includes('{'))return t;const r=t.replaceAll('{menina}',S.menina||'Íris').replaceAll('{cao}',S.cao||'Floco');CRU.set(r,t);return r};
// texto como foi escrito e gravado; trocado: o nome da viajante ou do cão não é o que está na gravação
export const cru=t=>CRU.get(t)||t;
export const trocado=t=>(t.includes('{menina}')&&(S.menina||'Íris')!=='Íris')||(t.includes('{cao}')&&(S.cao||'Floco')!=='Floco');
