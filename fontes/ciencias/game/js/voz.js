// Vozes gravadas. vozes/indice.json diz em que pacote está cada fala; cada pacote (vozes/<nome>.txt) tem um índice na primeira linha
// e os mp3 seguidos, em base64. Uma fala procura-se por voz + texto cru (com {menina} e {cao}). As gravações nascem em ferr/vozes (LEIA.md).
import {contextoSom,baixarMusica} from './som.js';
const P=new Map();let vez=0,som=null,ind=null;
const chave=(v,t)=>{const s=v+'|'+t;let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193)>>>0;return h.toString(16).padStart(8,'0')};
const indice=()=>ind||(ind=fetch('vozes/indice.json').then(r=>{if(!r.ok)throw Error('vozes '+r.status);return r.json()}).then(o=>{const M=new Map();for(const p in o)for(const k of o[p])M.set(k,p);return M}).catch(()=>{ind=null;return new Map()}));
const ler=async id=>{const r=await fetch('vozes/'+id+'.txt');if(!r.ok)throw Error('vozes '+id+' '+r.status);const t=await r.text(),n=t.indexOf('\n'),b=atob(t.slice(n+1).trim()),d=new Uint8Array(b.length);for(let i=0;i<b.length;i++)d[i]=b.charCodeAt(i);return{i:JSON.parse(t.slice(0,n)),d}};
// guarda os 5 pacotes usados há menos tempo; se a rede falhar, tenta outra vez na próxima fala
export function pacote(id){const q=P.get(id)||ler(id).catch(()=>{P.delete(id);return null});P.delete(id);P.set(id,q);while(P.size>5)P.delete(P.keys().next().value);return q}
export function prepararVozes(...ids){indice();ids.forEach(pacote)}
export function calarVoz(){vez++;if(som){try{som.onended=null;som.stop()}catch{}som=null;baixarMusica(false)}}
// trocado: a menina ou o cão têm nomes diferentes dos gravados. Devolve null se não há voz, ou {s: segundos, fim: Promise<true se chegou ao fim>}
export async function dizerVoz(voz,texto,trocado){calarVoz();const eu=vez,C=contextoSom();if(!C)return null;
  const k=chave(voz,texto+(trocado?'|*':'')),id=(await indice()).get(k);if(!id){if(window.vozFalta)window.vozFalta.push(voz+'|'+texto);return null}
  const p=await pacote(id),q=p&&p.i[k];if(!q||eu!==vez)return null;
  const b=await new Promise(ok=>C.decodeAudioData(p.d.slice(q[0],q[0]+q[1]).buffer,ok,()=>ok(null)));if(!b||eu!==vez||C.state!=='running')return null;
  const s=C.createBufferSource(),g=C.createGain();s.buffer=b;g.gain.value=1.15;s.connect(g).connect(C.destination);som=s;baixarMusica(true);if(window.vozDita)window.vozDita.push([voz,texto,b.duration]);
  const fim=new Promise(ok=>{s.onended=()=>{if(eu===vez){som=null;baixarMusica(false);ok(true)}}});s.start();return{s:b.duration,fim}}
