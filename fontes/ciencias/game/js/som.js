// Sons e música: tudo sintetizado no momento, sem ficheiros.
let C=null,sai,amb,mus,fx,rio,vento,mar,ligado={som:true,musica:true},rng=Math.random,proxP=0,proxM=0,comp=0;
const ruido=(s,tipo)=>{const n=C.sampleRate*s,b=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(tipo){l=(l+.03*w)/1.03;d[i]=l*3.2}else d[i]=w}const k=C.sampleRate*.4|0;for(let i=0;i<k;i++){const a=i/k;d[i]=d[i]*a+d[n-k+i]*(1-a)}return b};
const ciclo=(buf,f,q,tipo)=>{const s=C.createBufferSource(),g=C.createGain(),F=C.createBiquadFilter();s.buffer=buf;s.loop=true;s.loopEnd=buf.duration-.4;F.type=tipo;F.frequency.value=f;F.Q.value=q;g.gain.value=0;s.connect(F).connect(g).connect(amb);s.start();return{g:g.gain,f:F.frequency}};
export function iniciarSom(p){Object.assign(ligado,p);if(C){C.resume&&C.resume();return}try{navigator.audioSession&&(navigator.audioSession.type='playback')}catch{}try{C=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  sai=C.createDynamicsCompressor();sai.connect(C.destination);const g=v=>{const q=C.createGain();q.gain.value=v;q.connect(sai);return q};amb=g(ligado.som?.8:0);fx=g(ligado.som?.8:0);mus=g(ligado.musica?.30:0);
  const eco=C.createDelay(1),r=C.createGain(),lp=C.createBiquadFilter();eco.delayTime.value=.37;r.gain.value=.32;lp.type='lowpass';lp.frequency.value=1900;mus.connect(eco);eco.connect(lp).connect(r).connect(eco);r.connect(sai);
  const br=ruido(4,0),ca=ruido(5,1);vento=ciclo(ca,420,.6,'lowpass');rio=ciclo(br,900,.5,'bandpass');mar=ciclo(ca,300,.4,'lowpass');proxP=proxM=C.currentTime+1}
export function definirSom(p){Object.assign(ligado,p);if(!C)return;const t=C.currentTime;amb.gain.setTargetAtTime(VA(),t,.1);fx.gain.setTargetAtTime(ligado.som?.8:0,t,.1);mus.gain.setTargetAtTime(VM(),t,.2)}
function nota(f,t,d,v,tipo='sine',onde=fx,at=.006){const o=C.createOscillator(),g=C.createGain();o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(onde);o.start(t);o.stop(t+d+.05);return o}
function sopro(t,d,v,f,q=1,tipo='bandpass'){const s=C.createBufferSource(),g=C.createGain(),F=C.createBiquadFilter();s.buffer=sopro.b||(sopro.b=ruido(1,0));F.type=tipo;F.frequency.value=f;F.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(F).connect(g).connect(fx);s.start(t,Math.random()*.4,d+.05)}
export function tocar(n,x=1){if(!C||C.state!=='running'||!ligado.som)return;const t=C.currentTime;
  if(n==='toque')nota(680,t,.06,.10,'sine');
  else if(n==='pega'){nota(420,t,.09,.12,'triangle');nota(630,t+.04,.09,.10,'triangle')}
  else if(n==='certo')[523,659,784,1047].forEach((f,i)=>{nota(f,t+i*.085,.55,.16,'triangle');nota(f*2,t+i*.085,.3,.04)});
  else if(n==='errado'){nota(247,t,.22,.14,'triangle');nota(208,t+.13,.3,.13,'triangle')}
  else if(n==='missao')[392,523,659,784,1047,1319].forEach((f,i)=>{nota(f,t+i*.11,1.1,.15,'triangle');nota(f/2,t+i*.11,1,.08)});
  else if(n==='achado')[784,988,1175,1568].forEach((f,i)=>nota(f,t+i*.07,.7,.11));
  else if(n==='bolota')[1318,1760].forEach((f,i)=>nota(f,t+i*.06,.25,.08));
  else if(n==='passo')sopro(t,.09,.10*x,[520,900,1500][Math.random()*3|0],.8);
  else if(n==='pagua')sopro(t,.22,.16*x,700,.7);
  else if(n==='salto')sopro(t,.12,.10,400,.7);
  else if(n==='folha')sopro(t,.14,.13,2600,.6);
  else if(n==='latido')for(let i=0;i<x;i++){const q=t+i*.24+Math.random()*.03,o=C.createOscillator(),g=C.createGain(),F=C.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(520,q);o.frequency.exponentialRampToValueAtTime(880,q+.035);o.frequency.exponentialRampToValueAtTime(430,q+.13);F.type='bandpass';F.frequency.value=1400;F.Q.value=1.1;g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(.34,q+.012);g.gain.exponentialRampToValueAtTime(.0005,q+.16);o.connect(F).connect(g).connect(fx);o.start(q);o.stop(q+.2);sopro(q,.05,.05,2200,.8)}
  else if(n==='pagina')sopro(t,.18,.10,3400,.5,'highpass')}
function passaro(t){const k=Math.random()*4|0,b=2200+Math.random()*1900,v=.012+Math.random()*.026;const p=(f0,f1,q,d)=>{const o=nota(f0,q,d,v,'sine',amb,.01);o.frequency.linearRampToValueAtTime(f1,q+d*.8)};
  if(k===0)for(let i=0;i<5+Math.random()*6;i++)p(b,b*1.12,t+i*.10,.07);else if(k===1){p(b,b*1.3,t,.16);p(b*1.25,b*.9,t+.22,.22)}else if(k===2)for(let i=0;i<3;i++){p(b*1.1,b*.92,t+i*.32,.2);p(b*1.4,b*1.2,t+i*.32+.12,.1)}else{const a=760+Math.random()*80;p(a,a*.98,t,.22);p(a*.8,a*.78,t+.34,.4)}}
function ra(t){for(let i=0;i<5;i++){const o=nota(190+Math.random()*50,t+i*.11,.08,.05,'sawtooth',amb,.01);o.frequency.linearRampToValueAtTime(260,t+i*.11+.07)}}
// música: arpejos lentos em pentatónica, muda de acorde a cada compasso
const AC=[[0,7,12,16],[-3,4,9,16],[-7,5,9,12],[-5,2,7,14],[0,7,14,16],[-3,4,12,16],[-7,5,12,14],[-5,2,11,14]],ESC=[0,2,4,7,9,12,14,16,19,21];let mel=5;
const hz=s=>196*2**(s/12);
function dedilha(f,t,v){nota(f,t,1.8,v,'triangle',mus,.004);nota(f*2,t,.7,v*.25,'sine',mus,.003)}
export function atualizarSom(o){if(!C||C.state!=='running')return;const t=C.currentTime,s=(a,v,k=.6)=>a.setTargetAtTime(v,t,k);
  s(vento.g,(.05+.10*Math.min(1,Math.max(0,o.y/35)))*(1+.5*Math.sin(t*.31)+.3*Math.sin(t*.83)));s(vento.f,380+260*Math.sin(t*.23)+o.y*6);
  s(rio.g,.16*(.25+.75*o.caudal)*Math.max(0,1-o.rio/34)**2);s(mar.g,.55*Math.max(0,1-o.mar/90)**1.5*(.55+.45*Math.sin(t*.55)));
  if(t>proxP){proxP=t+1.2+Math.random()*4.5*(o.queimado?3:1);if(ligado.som){if(o.charco<34&&Math.random()<.6)ra(t);else passaro(t)}}
  if(ligado.musica&&t>proxM-.4){const T=Math.max(proxM,t+.05),A=AC[comp%8],b=.42,calmo=(comp>>3)%3===2;if(!calmo){nota(hz(A[0]-12),T,3.4,.16,'sine',mus,.05);[0,1,2,3,2,1,2,3].forEach((k,i)=>dedilha(hz(A[k]),T+i*b,.11+.03*(i%4===0)));if((comp>>2)%2)for(let i=0;i<8;i++)if(Math.random()<.42){mel=Math.max(2,Math.min(9,mel+[-2,-1,-1,1,1,2][Math.random()*6|0]));nota(hz(ESC[mel]+12),T+i*b,1.3,.075,'sine',mus,.03)}}comp++;proxM=T+8*b}}
// enquanto alguém fala, a música e a natureza ficam mais baixas
let baixo=false;const VA=()=>ligado.som?.8*(baixo?.45:1):0,VM=()=>ligado.musica?.30*(baixo?.30:1):0;export const contextoSom=()=>C;
export function baixarMusica(v){if(baixo===v)return;baixo=v;if(!C)return;const t=C.currentTime,k=v?.12:.5;mus.gain.setTargetAtTime(VM(),t,k);amb.gain.setTargetAtTime(VA(),t,k)}
export const pausarSom=p=>{if(C)p?C.suspend():C.resume()};
