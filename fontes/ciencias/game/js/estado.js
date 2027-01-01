// Progresso guardado e contas sobre ele.
import * as r0 from './conteudo/r0.js';import * as r1 from './conteudo/r1.js';import * as r2 from './conteudo/r2.js';import * as r3 from './conteudo/r3.js';import * as r4 from './conteudo/r4.js';
import {NOVOS} from './novos.js';
const T={...r0,...r1,...r2,...r3,...r4};
export const REGS=['quinta','bosque','charco','avo','pedreira','encosta','moinho','colina','estufa','nascente'].map(k=>T[k]);
for(const r of REGS)for(const e of NOVOS[r.id]||[])if(!r.enigmas.some(q=>q.id===e.id))r.enigmas.push(e);
export const VALE=REGS.slice(0,-1), FINAL=REGS.at(-1), reg=id=>REGS.find(r=>r.id===id);
export const TARDE={estufa:1};
const CHAVE='valeNascente.v1';
const novo=()=>({v:1,nc:1,menina:'',cao:'',des:{},mis:{},ini:{},enig:{},obs:{},exp:{},col:{},vis:{},bol:0,ganhas:0,usa:{},tem:{},campo:{f:{},at:null},fotos:{},achados:{},tempo:0,seg:'',pos:null,fim:0,dias:[],op:{som:true,musica:true,voz:true,legenda:true,qual:'auto'}});
export let S=novo();
export function carregar(){try{const t=localStorage.getItem(CHAVE);if(t){const o=JSON.parse(t);if(o&&o.v===1){S=juntar(o);if(S.mis['nascente.0']&&!S.fim)S.fim=S.dias.at(-1)||'1';return !!S.menina}}}catch{}return false}
const juntar=o=>{const n=novo();for(const k in o)n[k]=(n[k]&&typeof n[k]==='object'&&!Array.isArray(n[k]))?{...n[k],...o[k]}:o[k];if(!o.nc&&n.cao==='Pompom')n.cao='Floco';return n}; // nc: o nome de origem do cão passou a Floco
export let guardaOk=true;
export function guardar(){const h=new Date().toLocaleDateString('sv-SE');if(S.dias.at(-1)!==h)S.dias.push(h);try{localStorage.setItem(CHAVE,JSON.stringify(S));guardaOk=true}catch{guardaOk=false}}
export function apagar(){const op=S.op;S=novo();S.op=op;try{localStorage.removeItem(CHAVE)}catch{}}
const soma=t=>{let a=7;for(const c of t)a=(a*31+c.charCodeAt(0))%65521;return a.toString(36)};
export function exportar(){const t=btoa(unescape(encodeURIComponent(JSON.stringify(S)))).replace(/=+$/,'');return'VALE1.'+t+'.'+soma(t)}
export function importar(c){const m=c.replace(/\s+/g,'').match(/^VALE1\.([A-Za-z0-9+/]+)\.([a-z0-9]+)$/);if(!m||soma(m[1])!==m[2])return false;try{const o=JSON.parse(decodeURIComponent(escape(atob(m[1]))));if(o.v!==1||!o.des)return false;S=juntar(o);guardar();return true}catch{return false}}
// contas
export const idD=(r,m,d)=>`${r.id}.${m}.${d}`,idM=(r,m)=>`${r.id}.${m}`;
export const missaoAtual=r=>r.missoes.findIndex((_,m)=>!S.mis[idM(r,m)]);
export const desafioAtual=(r,m)=>r.missoes[m].des.findIndex((_,d)=>!S.des[idD(r,m,d)]);
export const feitas=r=>r.missoes.filter((_,m)=>S.mis[idM(r,m)]).length;
export const completa=r=>missaoAtual(r)<0;
export const pistas=()=>VALE.filter(completa);
export const aberto=()=>!!(S.mis['quinta.0']||S.mis['avo.0']);
export const totD=REGS.reduce((a,r)=>a+r.missoes.reduce((b,m)=>b+m.des.length,0)+r.enigmas.length,0);
export const nD=()=>Object.keys(S.des).length;
const NIV=[[0,'Aprendiz do vale'],[10,'Olhos atentos'],[30,'Caderno na mão'],[55,'Exploração a sério'],[85,'Mente de cientista'],[120,'Naturalista'],[150,'Guardiã do Vale']];
export const nivel=(n=nD())=>{let i=0;while(NIV[i+1]&&n>=NIV[i+1][0])i++;const a=NIV[i][0],b=NIV[i+1]?NIV[i+1][0]:totD;return{i,nome:NIV[i][1],p:Math.min(1,(n-a)/(b-a))}};
export const premio=t=>t===1?3:t===2?2:1;
export function registar(id,t,s,extra=0){if(S.des[id])return 0;const b=(extra||premio(t));S.des[id]={t,s:Math.round(s),d:new Date().toLocaleDateString('sv-SE')};S.bol+=b;S.ganhas+=b;window.JDGame?.award("des:"+id,b);guardar();return b}
export function* todos(){for(const r of REGS){for(let m=0;m<r.missoes.length;m++)for(let d=0;d<r.missoes[m].des.length;d++)yield{r,m,d,id:idD(r,m,d),des:r.missoes[m].des[d]};for(const e of r.enigmas)yield{r,e,id:e.id,des:e.d}}}
// as gravações dizem «Íris» e «Floco»; com outros nomes usa-se a versão que diz «menina» e «cãozinho»
export const trocado=t=>/\{menina\}/.test(t)&&!!S.menina&&S.menina!=='Íris'||/\{cao\}/.test(t)&&!!S.cao&&S.cao!=='Floco';
export const f=t=>String(t).replaceAll('{menina}',S.menina||'Íris').replaceAll('{cao}',S.cao||'Floco');

export const ART={avo:'a avó Rosa',geologa:'a Beatriz',agricultor:'o Sr. Joaquim',engenheira:'a Marta',meteo:'o Tomás',vigilante:'o Rui',biologa:'a Inês',cientista:'a Dra. Leonor'};
