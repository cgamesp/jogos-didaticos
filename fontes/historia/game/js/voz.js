// Vozes gravadas: um ficheiro por época (vozes/<época>.txt) com um índice na primeira linha e os mp3 seguidos, em base64.
// Cada fala procura-se por voz + texto cru (com {menina} e {cao}). As gravações nascem em ferr/vozes (ver LEIA.md).
import {contextoSom,baixarMusica} from './som.js';
const P=new Map();let vez=0,som=null;
const chave=(v,t)=>{const s=v+'|'+t;let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193)>>>0;return h.toString(16).padStart(8,'0')};
const ler=async id=>{const r=await fetch('vozes/'+id+'.txt');if(!r.ok)throw Error('vozes '+id+' '+r.status);const t=await r.text(),n=t.indexOf('\n'),b=atob(t.slice(n+1).trim()),d=new Uint8Array(b.length);for(let i=0;i<b.length;i++)d[i]=b.charCodeAt(i);return{i:JSON.parse(t.slice(0,n)),d}};
// guarda as falas comuns e as da época atual; se a rede falhar, tenta outra vez na próxima fala
export function pacote(id){if(!P.has(id)){for(const k of[...P.keys()])if(k!=='comum'&&id!=='comum')P.delete(k);P.set(id,ler(id).catch(()=>{P.delete(id);return null}))}return P.get(id)}
export function calarVoz(){vez++;if(som){try{som.onended=null;som.stop()}catch{}som=null}baixarMusica(false)}
// op: {epoca, trocado: nomes diferentes dos gravados}. Devolve null se não há voz, ou {s: segundos, fim: Promise<true se chegou ao fim>}
export async function dizerVoz(voz,texto,op){calarVoz();const eu=vez,C=contextoSom();if(!C)return null;
  const k=chave(voz,texto+(op.trocado?'|*':''));let q=null,p=null;for(const id of[op.epoca,'comum']){p=await pacote(id);if(p&&(q=p.i[k]))break}
  if(!q){if(window.vozFalta)window.vozFalta.push(voz+'|'+texto);return null}
  if(eu!==vez)return null;const b=await new Promise(ok=>C.decodeAudioData(p.d.slice(q[0],q[0]+q[1]).buffer,ok,()=>ok(null)));if(!b||eu!==vez||C.state!=='running')return null;
  const s=C.createBufferSource(),g=C.createGain();s.buffer=b;g.gain.value=1.15;s.connect(g).connect(C.destination);som=s;baixarMusica(true);if(window.vozDita)window.vozDita.push([voz,texto,b.duration]);
  const fim=new Promise(ok=>{s.onended=()=>{if(eu===vez){som=null;baixarMusica(false);ok(true)}}});s.start();return{s:b.duration,fim}}
