// Sons e música: tudo sintetizado no momento, sem ficheiros.
import {MUSICA} from './musica.js';
let C=null,sai,amb,mus,sec,fx,rio,vento,ligado={som:true,musica:true},proxP=0;
const VM=.50;
const ruido=(s,tipo)=>{const n=C.sampleRate*s,b=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(tipo){l=(l+.03*w)/1.03;d[i]=l*3.2}else d[i]=w}const k=C.sampleRate*.4|0;for(let i=0;i<k;i++){const a=i/k;d[i]=d[i]*a+d[n-k+i]*(1-a)}return b};
const ciclo=(buf,f,q,tipo)=>{const s=C.createBufferSource(),g=C.createGain(),F=C.createBiquadFilter();s.buffer=buf;s.loop=true;s.loopEnd=buf.duration-.4;F.type=tipo;F.frequency.value=f;F.Q.value=q;g.gain.value=0;s.connect(F).connect(g).connect(amb);s.start();return{g:g.gain,f:F.frequency}};
export function iniciarSom(p){Object.assign(ligado,p);if(C){C.resume&&C.resume();return}try{navigator.audioSession&&(navigator.audioSession.type='playback')}catch{}try{C=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  sai=C.createDynamicsCompressor();sai.connect(C.destination);const g=v=>{const q=C.createGain();q.gain.value=v;q.connect(sai);return q};amb=g(ligado.som?.8:0);fx=g(ligado.som?.8:0);mus=g(ligado.musica?VM:0);
  // sala com eco curto para a música
  const cv=C.createConvolver(),n=C.sampleRate*1.7|0,b=C.createBuffer(2,n,C.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let l=0;for(let i=0;i<n;i++){l+=((Math.random()*2-1)-l)*.45;d[i]=l*Math.pow(1-i/n,2.6)}}cv.buffer=b;const r=C.createGain();r.gain.value=.30;mus.connect(cv).connect(r).connect(sai);
  sec=C.createGain();sec.connect(mus);const br=ruido(4,0),ca=ruido(5,1);vento=ciclo(ca,420,.6,'lowpass');rio=ciclo(ca,520,.4,'lowpass');proxP=C.currentTime+1;if(quer)musicaDe(quer)}
export function definirSom(p){Object.assign(ligado,p);if(!C)return;const t=C.currentTime;amb.gain.setTargetAtTime(ligado.som?.8:0,t,.1);fx.gain.setTargetAtTime(ligado.som?.8:0,t,.1);mus.gain.setTargetAtTime(ligado.musica?VM*(baixo?.30:1):0,t,.2)}
function nota(f,t,d,v,tipo='sine',onde=fx,at=.006){const o=C.createOscillator(),g=C.createGain();o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(onde);o.start(t);o.stop(t+d+.05);return o}
function sopro(t,d,v,f,q=1,tipo='bandpass'){const s=C.createBufferSource(),g=C.createGain(),F=C.createBiquadFilter();s.buffer=sopro.b||(sopro.b=ruido(1,0));F.type=tipo;F.frequency.value=f;F.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(F).connect(g).connect(fx);s.start(t,Math.random()*.4,d+.05)}
export function tocar(n,x=1){if(!C||C.state!=='running'||!ligado.som)return;const t=C.currentTime;
  if(n==='toque')nota(680,t,.06,.10,'sine');
  else if(n==='pega'){nota(420,t,.09,.12,'triangle');nota(630,t+.04,.09,.10,'triangle')}
  else if(n==='certo')[523,659,784,1047].forEach((f,i)=>{nota(f,t+i*.085,.55,.16,'triangle');nota(f*2,t+i*.085,.3,.04)});
  else if(n==='errado'){nota(247,t,.22,.14,'triangle');nota(208,t+.13,.3,.13,'triangle')}
  else if(n==='missao')[392,523,659,784,1047,1319].forEach((f,i)=>{nota(f,t+i*.11,1.1,.15,'triangle');nota(f/2,t+i*.11,1,.08)});
  else if(n==='achado')[784,988,1175,1568].forEach((f,i)=>nota(f,t+i*.07,.7,.11));
  else if(n==='portal')[392,494,587,740,880].forEach((f,i)=>{nota(f,t+i*.06,1.2,.07,'sine',fx,.05);nota(f*2.01,t+i*.06,.9,.02,'sine',fx,.05)});
  else if(n==='conta')[1318,1760].forEach((f,i)=>nota(f,t+i*.06,.25,.08));
  else if(n==='passo')sopro(t,.09,.10*x,[520,900,1500][Math.random()*3|0],.8);
  else if(n==='pagua')sopro(t,.22,.16*x,700,.7);
  else if(n==='salto')sopro(t,.12,.10,400,.7);
  else if(n==='folha')sopro(t,.14,.13,2600,.6);
  else if(n==='latido')for(let i=0;i<x;i++){const q=t+i*.24+Math.random()*.03,o=C.createOscillator(),g=C.createGain(),F=C.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(520,q);o.frequency.exponentialRampToValueAtTime(880,q+.035);o.frequency.exponentialRampToValueAtTime(430,q+.13);F.type='bandpass';F.frequency.value=1400;F.Q.value=1.1;g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(.34,q+.012);g.gain.exponentialRampToValueAtTime(.0005,q+.16);o.connect(F).connect(g).connect(fx);o.start(q);o.stop(q+.2);sopro(q,.05,.05,2200,.8)}
  // sons das cenas históricas
  else if(n==='pancada'){nota(92,t,.35,.34,'sine');sopro(t,.10,.22,420,.8)}
  else if(n==='pedra'){sopro(t,.05,.26,2100,2.2);sopro(t+.03,.05,.14,3300,2);nota(190,t,.07,.10,'triangle')}
  else if(n==='puxa'){sopro(t,.45,.20,340,1.4);sopro(t+.1,.35,.10,900,3);nota(74,t+.05,.4,.16,'triangle')}
  else if(n==='sopro')for(let i=0;i<5;i++)sopro(t+i*.06,.35,.12,1700+i*260,1.4);
  else if(n==='corno'){for(const[f,g]of[[147,.13],[148.2,.11],[220,.06],[294,.04]]){nota(f,t,1.5,g,'sawtooth',fx,.18);nota(f*1.335,t+1.0,1.5,g,'sawtooth',fx,.12)}}
  else if(n==='galope')for(let i=0;i<16;i++){const q=t+i*.32;for(const d of[0,.09,.17]){sopro(q+d,.07,.17*(1-i*.03),300,1.2);nota(80,q+d,.07,.09,'sine')}}
  else if(n==='espadas')for(let i=0;i<9;i++){const q=t+i*.24+Math.random()*.12,f=1500+Math.random()*1300;nota(f,q,.32,.030,'triangle');nota(f*1.48,q,.24,.020,'sine');sopro(q,.04,.14,4200,1.4)}
  else if(n==='sino')for(const[k,g]of[[1,.15],[2.01,.09],[2.76,.06],[5.4,.03],[.5,.09]])nota(311*k,t,2.4/Math.sqrt(k),g,'sine');
  else if(n==='mar')for(let i=0;i<3;i++)sopro(t+i*2.1,2.4,.13,[520,680,440][i],.5);
  else if(n==='viva')for(let i=0;i<16;i++){const q=t+Math.random()*.5,f=(i%2?210:330)*(.85+Math.random()*.4);nota(f,q,.5+Math.random()*.5,.022,'sawtooth',fx,.12);sopro(q,.8,.035,[700,1100,1700][i%3],1.6)}
  else if(n==='bicho'){for(const f of[92,94,139])nota(f,t,.8,.10,'sawtooth',fx,.1);sopro(t,.6,.12,300,1.2)}
  else if(n==='pagina')sopro(t,.18,.10,3400,.5,'highpass')}
// ---------- instrumentos
const base={};
// corda dedilhada (Karplus-Strong), gravada uma vez a 220 Hz para cada timbre
function corda(n){if(base[n])return base[n];const[br,dur,cor]={lira:[.45,2.4,.5],alaude:[.62,1.5,.42],viola:[.38,2.2,.5],cravo:[.95,1.6,.5]}[n],sr=C.sampleRate,N=Math.round(sr/220),L=sr*dur|0,b=C.createBuffer(1,L,sr),d=b.getChannelData(0),r=new Float32Array(N);let l=0;for(let i=0;i<N;i++){l+=((Math.random()*2-1)-l)*br;r[i]=l}
  if(n==='alaude'||n==='cravo')for(let i=N-1;i>=0;i--)r[i]-=.7*r[(i+N*.86|0)%N];let m=0;const k=Math.pow(.0012,1/(dur*220));for(let i=0;i<L;i++){const a=r[i%N],c=r[(i+1)%N];d[i]=a;m=Math.max(m,Math.abs(a));r[i%N]=(a*(1-cor*.62)+c*cor*.62)*k}for(let i=0;i<L;i++)d[i]*=.8/m*Math.min(1,(L-i)/900);return base[n]={b,f:sr/N}}
function dedo(n,f,t,g){const q=corda(n),s=C.createBufferSource(),v=C.createGain();s.buffer=q.b;s.playbackRate.value=f/q.f;v.gain.value=g;s.connect(v).connect(sec);s.start(t);if(n==='cravo'){const o=C.createBufferSource(),w=C.createGain();o.buffer=q.b;o.playbackRate.value=2*f/q.f;w.gain.value=g*.35;o.connect(w).connect(sec);o.start(t)}}
// harpa redonda, sem ataque metálico; e um manto que entra e sai devagar
function harpa(f,t,g){const F=C.createBiquadFilter();F.type='lowpass';F.frequency.value=1100;F.connect(sec);for(const[k,a,d]of[[1,1,2.8],[2,.16,1.3],[3,.05,.7]]){const o=C.createOscillator(),v=C.createGain();o.frequency.value=f*k;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g*a,t+.022);v.gain.setTargetAtTime(0,t+.022,d/4);o.connect(v).connect(F);o.start(t);o.stop(t+d+1)}}
function manto(f,t,d,g){const F=C.createBiquadFilter(),v=C.createGain();F.type='lowpass';F.frequency.value=480;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+2.2);v.gain.setTargetAtTime(0,t+d-.3,.8);F.connect(v).connect(sec);for(const k of[.9985,1.0015]){const o=C.createOscillator();o.type='triangle';o.frequency.value=f*k;o.connect(F);o.start(t);o.stop(t+d+4)}}
const SOPRO={flauta:['triangle',2600,.05,5,.010,.10],osso:['sine',2200,.09,4.2,.016,.30],aulos:['sawtooth',1500,.05,5.5,.008,.05],gaita:['sawtooth',2300,.02,0,0,.0],charamela:['square',2100,.03,5,.006,.04],trompa:['sawtooth',620,.10,3,.004,.03],arco:['sawtooth',1500,.10,5.2,.007,.04],bordao:['sawtooth',520,.35,0,0,.0]};
function longo(n,f,t,d,g){const[tp,lp,at,vf,vp,ar]=SOPRO[n],o=C.createOscillator(),F=C.createBiquadFilter(),v=C.createGain();o.type=tp;o.frequency.value=f;F.type='lowpass';F.frequency.value=lp;F.Q.value=n==='aulos'||n==='charamela'?2.5:.6;const z=Math.max(d,at+.05);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+at);v.gain.setTargetAtTime(g*.8,t+at,.25);v.gain.setTargetAtTime(0,t+z-.04,.045);o.connect(F).connect(v).connect(sec);
  if(vp&&d>.35){const l=C.createOscillator(),q=C.createGain();l.frequency.value=vf;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(f*vp,t+.4);l.connect(q).connect(o.frequency);l.start(t);l.stop(t+z+.3)}
  if(n==='osso'||n==='flauta'){o.frequency.setValueAtTime(f*.975,t);o.frequency.linearRampToValueAtTime(f,t+.05)}
  if(ar){const s=C.createBufferSource(),B=C.createBiquadFilter(),w=C.createGain();s.buffer=sopro.b||(sopro.b=ruido(1,0));s.loop=true;B.type='bandpass';B.frequency.value=f*2;B.Q.value=2;w.gain.setValueAtTime(0,t);w.gain.linearRampToValueAtTime(g*ar,t+at);w.gain.setTargetAtTime(0,t+z-.04,.04);s.connect(B).connect(w).connect(sec);s.start(t,Math.random()*.4);s.stop(t+z+.3)}
  if(n==='arco'||n==='bordao'||n==='gaita'){const p=C.createOscillator();p.type=tp;p.frequency.value=f*(n==='bordao'?1.4985:1.003);p.connect(F);p.start(t);p.stop(t+z+.4)}o.start(t);o.stop(t+z+.4)}
function bate(k,t,g){const tom=(a,b,d,v)=>{const o=C.createOscillator(),w=C.createGain();o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d*.5);w.gain.setValueAtTime(v,t);w.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(w).connect(sec);o.start(t);o.stop(t+d+.05)},rd=(f,q,d,v,tp='bandpass')=>{const s=C.createBufferSource(),F=C.createBiquadFilter(),w=C.createGain();s.buffer=sopro.b||(sopro.b=ruido(1,0));F.type=tp;F.frequency.value=f;F.Q.value=q;w.gain.setValueAtTime(v,t);w.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(F).connect(w).connect(sec);s.start(t,Math.random()*.5,d+.05)};
  if(k==='D'){tom(118,58,.42,g*.75);rd(300,.7,.06,g*.2)}else if(k==='t'){tom(210,150,.2,g*.32);rd(900,.8,.07,g*.16)}else if(k==='k'){tom(420,330,.07,g*.16);rd(2300,1.2,.06,g*.28)}else if(k==='x')rd(5200,1.5,.7,g*.16,'highpass');else rd(4200,1.2,.08,g*.16)}
// ---------- sequenciador
let quer=null,M=null,sc=0,ps=0,prox=0,volta=0;
const ler=s=>s.trim().split(/\s+/);for(const m of Object.values(MUSICA))for(const v of m.v)for(const k of'ABCDI')if(v[k])v[k]=ler(v[k]);
export function musicaDe(id){quer=id;if(!C||M===MUSICA[id])return;const t=C.currentTime;if(sec){sec.gain.setTargetAtTime(0,t,.25);const v=sec;setTimeout(()=>v.disconnect(),1800)}sec=C.createGain();sec.connect(mus);M=MUSICA[id];sc=ps=volta=0;prox=t+1.6}
const hz=(m,g)=>{const n=m.modo.length,o=Math.floor(g/n);return m.raiz*2**(o+m.modo[g-o*n]/12)};
function musica(t){if(!M||!ligado.musica)return;if(prox<t-1)prox=t+.1;while(prox<t+.45){const L=M.ordem[sc],n=M.v.find(v=>v[L])[L].length;const pausa=volta%3===2; // de três em três voltas, a música respira
    for(const v of M.v){const p=v[L];if(!p||pausa&&v.i!=='perc'&&v!==M.v[0])continue;const k=p[ps];if(!k||k==='.'||k==='-')continue;const at=prox+(Math.random()-.5)*.012;if(v.i==='perc'){bate(k,at,v.g*(pausa?.5:1)*(.85+Math.random()*.3));continue}let d=1;while(p[ps+d]==='-')d++;const f=hz(M,+k)*2**(v.o||0),g=v.g*(.88+Math.random()*.24);if(v.r&&Math.random()<v.r)continue;if(v.i==='harpa')harpa(f,at,g);else if(v.i==='manto')manto(f,at,d*M.p,g);else if(SOPRO[v.i])longo(v.i,f,at,d*M.p,g*.42);else dedo(v.i,f,at,g*.62)}
    prox+=M.p;if(++ps>=n){ps=0;if(++sc>=M.ordem.length){sc=0;volta++;prox+=M.p*4}}}}
function passaro(t,mar){const v=.012+Math.random()*.022,p=(f0,f1,q,d)=>{const o=nota(f0,q,d,v,'sine',amb,.01);o.frequency.linearRampToValueAtTime(f1,q+d*.8)};if(mar){for(let i=0;i<3;i++)p(1500,1050,t+i*.33,.28);return}const k=Math.random()*3|0,b=2200+Math.random()*1900;
  if(k===0)for(let i=0;i<5+Math.random()*6;i++)p(b,b*1.12,t+i*.10,.07);else if(k===1){p(b,b*1.3,t,.16);p(b*1.25,b*.9,t+.22,.22)}else for(let i=0;i<3;i++){p(b*1.1,b*.92,t+i*.32,.2);p(b*1.4,b*1.2,t+i*.32+.12,.1)}}
export function atualizarSom(o){if(!C||C.state!=='running')return;const t=C.currentTime,s=(a,v,k=.6)=>a.setTargetAtTime(v,t,k);
  s(vento.g,(.045+.06*Math.min(1,Math.max(0,o.y/14)))*(1+.5*Math.sin(t*.31)+.3*Math.sin(t*.83)));s(vento.f,380+260*Math.sin(t*.23)+o.y*6);
  s(rio.g,.34*Math.max(0,1-o.agua/45)**1.6*(.6+.4*Math.sin(t*.55)));
  if(t>proxP){proxP=t+2.5+Math.random()*6;if(ligado.som)passaro(t,o.agua<20&&['castro','lagos','belem','mapa','restauro'].includes(o.epoca)&&Math.random()<.6)}
  musica(t)}
// enquanto alguém fala, a música e o ambiente ficam mais baixos
let baixo=false;export const contextoSom=()=>C;
export function baixarMusica(v){baixo=v;if(!C)return;const t=C.currentTime;mus.gain.setTargetAtTime(ligado.musica?VM*(v?.30:1):0,t,v?.12:.5);amb.gain.setTargetAtTime(ligado.som?.8*(v?.45:1):0,t,v?.12:.5)}
export const pausarSom=p=>{if(C)p?C.suspend():C.resume()};
export const _teste={bate,dedo,longo,get C(){return C}};
