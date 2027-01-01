// O Fio do Tempo: épocas, câmara, companheiro, missões e provas.
import * as THREE from 'three';
import {mundo,altura,chao,agua,smooth,criarBase,colidir,atualizarMundo,desenharMapa} from './mundo.js';
import {luzes} from './luz.js';
import {montar,CENAS,portalLuz} from './epoca.js';
import {criarPessoa,criarCao,vestirEpoca} from './personagens.js';
import {prepararObjetos,criarObjeto,fotografar,estudio} from './objetos.js';
import * as E from './estado.js';
import {NIVEIS,niv,ind,f,idD,idM,idR,missaoAtual,desafioAtual,prontas,passou} from './estado.js';
import {abrirDesafio,h,baralhar} from './desafios.js';
import {festejar,DURA} from './festas.js';
import {pacote} from './voz.js';
import {iniciarSom,tocar,atualizarSom,pausarSom,musicaDe} from './som.js';
import * as UI from './interface.js';
import {conta} from './icones.js';
import {viver,porSinal,animarSinal,sitioDe} from './momentos.js';
import {MOMENTOS} from './conteudo/momentos.js';
import {oficioDe} from './conteudo/oficios.js';
import './tipos.js';
import {SITIOS} from './sitios.js';
import {fixosDe} from './palcos.js';
import * as SO from './sotao.js';
const $=s=>document.querySelector(s), V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), lerp=THREE.MathUtils.lerp, clamp=THREE.MathUtils.clamp;
const tatil=matchMedia('(pointer:coarse)').matches;
const JA=()=>E.S;
export const J={modo:'carrega',n:null,p:V(),vy:0,noAr:false,ang:0,vel:0,cam:{yaw:0,pit:.20,dist:4.4,livre:0},npcs:[],gente:[],objs:[],enig:[],farejo:null,parado:0,eco:0,tatil};
let R,cena,C,lz,menina,cao,relogio=0,ult=0,qual;

// ---------- arranque
const QUAL={baixa:{gente:.35,arvores:26,raio:26,relva:5000,ladoRelva:34,alta:false,px:1,sombra:1024},media:{gente:.65,arvores:42,raio:34,relva:12000,ladoRelva:42,alta:false,px:1.5,sombra:1024},alta:{gente:1,arvores:60,raio:42,relva:22000,ladoRelva:52,alta:true,px:2,sombra:2048}};
const temSave=E.carregar();
function escolherQual(){const q=JA().op.qual;if(QUAL[q])return q;const m=navigator.deviceMemory||8,n=navigator.hardwareConcurrency||4;if(tatil||Math.min(innerWidth,innerHeight)<600)return m<4||n<5?'baixa':'media';return n<4?'baixa':n<8?'media':'alta'}
window.__vivo=1;
async function arrancar(){
  const barra=$('#barra i'),pr=v=>barra.style.width=Math.round(v*100)+'%';qual=escolherQual();const q=QUAL[qual];J.qual=qual;
  R=new THREE.WebGLRenderer({canvas:$('#ecra'),antialias:qual!=='baixa',powerPreference:'high-performance'});J.R=R;
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.95;
  cena=new THREE.Scene();C=new THREE.PerspectiveCamera(55,1,.1,900);J.C=C;J.cena=cena;J.px=Math.min(devicePixelRatio||1,q.px);medir();addEventListener('resize',medir);
  $('#ecra').addEventListener('webglcontextlost',e=>{e.preventDefault();UI.erro('O mundo 3D parou. O teu progresso está guardado: recarrega a página para continuar.')});
  await criarBase(cena,q,v=>pr(v*.6));lz=luzes(R,cena,true,q.sombra);J.luz=new THREE.DirectionalLight(0xfff1dc,0);cena.add(J.luz,J.luz.target);pr(.64);
  [menina,cao]=await Promise.all([criarPessoa('menina'),criarCao(qual==='baixa'?14:qual==='media'?18:22),prepararObjetos()]);J.menina=menina;J.cao=cao;pr(.8);
  cena.add(menina.g,cao.g);cao.p=V();cao.ang=0;J.farol=farol();cena.add(J.farol);
  await abrir(niv(JA().nivel),JA().pos);pr(1);
  // retrato do ecrã de título: a menina no ponto de partida da época
  const i=CENAS[J.n.id].ini;J.guarda=[J.p.x,J.p.z,J.ang];TIT[0]=i[0];TIT[1]=i[1];TIT[2]=i[2]+Math.PI;por(i[0],i[1],TIT[2]);cao.p.set(TIT[0]+Math.cos(TIT[2])*.62,0,TIT[1]-Math.sin(TIT[2])*.62);cao.p.y=chao(cao.p.x,cao.p.z);cao.ang=TIT[2];J.caoAlvo.copy(cao.p);
  J.modo='titulo';$('#carga').classList.add('some');setTimeout(()=>$('#carga').remove(),900);UI.titulo(temSave);R.setAnimationLoop(quadro);window.__pronto=1;
}
const por=(x,z,a)=>{J.p.set(x,chao(x,z),z);J.ang=a;J.foco=null;J.vel=0;J.noAr=false;J.cam.yaw=a+Math.PI;J.cam.pit=.2;cao.p.set(x+Math.cos(a)*1.1,0,z-Math.sin(a)*1.1);cao.p.y=chao(cao.p.x,cao.p.z);cao.ang=a;mundo.atualizarArvores(x,z,true)};

// ---------- épocas
const elenco={};
async function abrir(n,pos){
  for(const P of J.npcs)P.g.removeFromParent();for(const L of[J.objs,J.enig])for(const o of L)cena.remove(o.g,o.s);J.objs=[];J.enig=[];J.npcs=[];J.gente=[];J.farejo=null;J.festa=null;J.com=null;J.ao=null;J.eco=0;J.guerra=0;
  const ep=await montar(n.id,cena,lz,{figs:true});J.n=n;J.ep=ep;const s=JA();s.nivel=n.id;
  J.npcs=await Promise.all(n.npcs.map(async([m,nome,curto],i)=>{const P=elenco[m]||(elenco[m]=await criarPessoa(m)),[x,z,a]=ep.npcs[i];P.p=V(x,chao(x,z),z);P.g.position.copy(P.p);P.ang=P.g.rotation.y=a;P.a0=a;P.nome=nome;P.curto=curto;P.id=m;P.i=i;P.viu=0;if(!P.marca){P.marca=marca();P.g.add(P.marca)}P.marca.position.y=P.alt+.42;cena.add(P.g);return P}));
  mundo.figs.forEach((P,i)=>{P.fig=i;P.a0=P.ang;P.falou=0;P.viu=0});J.gente=[...J.npcs,...mundo.figs];
  n.enigmas.forEach((e,i)=>{const[x,z]=ep.vest[i],o=porObj(e.m,x,z,(x*7.3)%6.28);o.e=e;o.tipo='enigma';J.enig.push(o)});
  // impostor do tempo: fica no sítio até ser descoberto
  if(J.imp)cena.remove(J.imp.g,J.imp.s);J.imp=null;if(!s.imp[n.id]){const[x,z]=SITIOS[n.id][2],o=porObj(n.imp.m,x,z,(x*5.1+z)%6.28);cena.remove(o.s);o.g.scale.multiplyScalar(1.15);J.imp=o}
  porSinal(cena,ep);J.mapa=desenharMapa();await roupar();vestir();
  const[x,z,a]=pos||ep.ini;por(x,z,pos?(pos[2]??0):a);atualizarBuscas();atualizarMarcas();portalLuz.value=passou(n)?1:prontas(n)?.65:.3;musicaDe(n.id);if(s.op.voz){pacote(n.id);pacote('comum')}}
// roupa: a da época, a de hoje ou outra já conquistada
export async function roupar(){const u=JA().usa.roupa||'epoca';await vestirEpoca(menina,u==='epoca'?J.n.roupa:u==='hoje'?null:u)}
export async function viajar(n,{salta}={}){if(J.viagem)return;J.viagem=1;J.modo='painel';UI.acao(null);UI.viagem(n);tocar('portal');const t=performance.now();await new Promise(r=>setTimeout(r,480));
  try{await abrir(n,null)}catch(e){console.error(e);J.viagem=0;UI.viagem(null);return UI.erro('Não foi possível abrir esta época. Recarrega a página: o progresso está guardado.')}
  const s=JA(),nova=!s.vis[n.id];s.vis[n.id]=1;s.pos=null;gravarPos();R.render(cena,C);const falta=(J.teste?0:1500)-(performance.now()-t);if(falta>0)await new Promise(r=>setTimeout(r,falta));
  J.viagem=0;UI.viagem(null);J.modo='livre';atualizar();if(nova&&!salta)await chegada(n);else UI.lugar(n);if(s.mom[n.id])return;if(!s.mom[n.id]&&!J.teste)setTimeout(()=>J.modo==='livre'&&J.n===n&&!s.mom[n.id]&&UI.aviso('Procura a ampulheta dourada: há um momento da História para viver aqui.',7000),4200)}
async function chegada(n){J.modo='painel';await UI.falar('',[n.cena,n.fio].map(f),null,null,n.cor);J.modo='livre';UI.lugar(n);atualizar();
  // a época começa pela cena: primeiro vê-se acontecer, depois estuda-se
  if(!JA().mom[n.id]&&MOMENTOS[n.id]&&!J.teste){await new Promise(r=>setTimeout(r,1400));if(J.modo==='livre'&&J.n===n)await momento()}}
// o sótão da avó: base da viagem
export const SOTAO=SO;
export function sotao(o){return new Promise(ok=>{if(J.modo!=='livre'&&!o)return ok();J.modo='painel';UI.cortina(()=>SO.entrar(J,{...o,fim:()=>{atualizar();ok()}}))})}
function medir(){const w=innerWidth,hh=innerHeight;R.setPixelRatio(J.px);R.setSize(w,hh,false);C.aspect=w/hh;C.fov=w<hh?66:55;C.updateProjectionMatrix();J.desv=null}
function marca(){const c=document.createElement('canvas');c.width=c.height=128;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.setScalar(.42);s.c=c;return s}
function pintarMarca(s,tx,cor){if(s.tx===tx+cor)return;s.tx=tx+cor;s.visible=!!tx;if(!tx)return;const x=s.c.getContext('2d');x.clearRect(0,0,128,128);x.fillStyle='#fff';x.beginPath();x.arc(64,56,50,0,7);x.moveTo(44,96);x.lineTo(64,126);x.lineTo(84,96);x.fill();x.fillStyle=cor;x.beginPath();x.arc(64,56,42,0,7);x.fill();x.fillStyle='#fff';x.font='800 58px Nunito,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(tx,64,60);s.material.map.needsUpdate=true}
export function atualizarMarcas(){const n=J.n,m=missaoAtual(n);for(const P of J.npcs){let t='';if(m<0){if(P.i===0)t='✓'}else if(n.missoes[m].quem===P.i)t=JA().ini[idM(n,m)]?'…':'!';pintarMarca(P.marca,t,t==='✓'?'#5d8f4a':n.cor)}}
function farol(){const g=new THREE.CylinderGeometry(.55,.55,46,20,1,true).translate(0,23,0),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,uniforms:{t:mundo.tempo,o:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t,o;void main(){float a=pow(1.-u.y,1.6)*(.55+.18*sin(u.y*40.-t*2.5));gl_FragColor=vec4(1.,.74,.26,a*.42*o);}'});const f=new THREE.Mesh(g,m);f.frustumCulled=false;f.renderOrder=5;return f}
// ---------- objetos das missões e vestígios
const brilhoT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,248,210,1)');g.addColorStop(.18,'rgba(255,220,120,.8)');g.addColorStop(1,'rgba(255,190,60,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.fillStyle='rgba(255,250,225,.95)';x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?3:30;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
function porObj(m,x,z,rot){const g=criarObjeto(m),y=chao(x,z);g.position.set(x,y,z);g.rotation.y=rot;const b=new THREE.Box3().setFromObject(g);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:brilhoT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(x,b.max.y+.28,z);cena.add(g,s);return{m,g,s,x,z,y:g.position.y,top:b.max.y,fase:Math.random()*6,baseE:g.scale.x}}
export function buscas(){const n=J.n,m=missaoAtual(n);if(m<0||!JA().ini[idM(n,m)])return[];const d=desafioAtual(n,m);return d>=0&&n.missoes[m].des[d].t==='mundo'?[{r:n,m,d,des:n.missoes[m].des[d],id:idD(n,m,d)}]:[]}
function atualizarBuscas(){const at=buscas();for(let i=J.objs.length;i--;){const o=J.objs[i];if(!at.some(b=>b.id===o.b.id)){cena.remove(o.g,o.s);J.objs.splice(i,1)}}
  for(const b of at){if(J.objs.some(o=>o.b.id===b.id))continue;const col=JA().col[b.id]||(JA().col[b.id]={v:[],e:0});b.des.objs.forEach((q,i)=>{if(col.v.includes(i))return;const[x,z]=q.x!=null?[q.x,q.z]:J.ep.bus[i],o=porObj(q.m,x,z,(x*3.7+z)%6.28);Object.assign(o,{b,q,i,tipo:'busca'});J.objs.push(o)})}}
function moverObjetos(dt,t){const p=J.p;for(const L of[J.enig,J.objs])for(const o of L){const d=Math.hypot(o.x-p.x,o.z-p.z),ve=d<80&&!J.cenaH,nv=o.tipo==='busca'||!JA().enig[o.e.id];o.g.visible=ve;o.s.visible=ve&&nv&&d<55;if(o.s.visible){const k=.5+.5*Math.sin(t*3+o.fase);o.s.scale.setScalar((.34+.16*k)*(1+d*.025));o.s.material.rotation=t*.5}}}
const virar=(g,a,k)=>{let d=a-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,k)};
// ---------- comandos
const tec={};const K={KeyW:'f',ArrowUp:'f',KeyS:'t',ArrowDown:'t',KeyA:'e',ArrowLeft:'e',KeyD:'d',ArrowRight:'d',ShiftLeft:'c',ShiftRight:'c'};
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(J.fala){if(['Space','Enter','KeyE'].includes(e.code)){e.preventDefault();if(!e.repeat)J.fala()}return}if(J.modo!=='livre')return;if(K[e.code]){tec[K[e.code]]=1;e.preventDefault()}if(e.repeat)return;if(e.code==='Space'){e.preventDefault();saltar()}else if(e.code==='KeyE'||e.code==='Enter'){if(document.activeElement&&document.activeElement.tagName==='BUTTON'&&e.code==='Enter')return;e.preventDefault();agir()}else if(e.code==='KeyF')farejar();else if(e.code==='KeyM')UI.mapa();else if(e.code==='KeyC')UI.caderno();else if(e.code==='KeyL')UI.linha()});
addEventListener('keyup',e=>{if(K[e.code])tec[K[e.code]]=0});addEventListener('blur',()=>{for(const k in tec)tec[k]=0});
document.addEventListener('visibilitychange',()=>{pausarSom(document.hidden);if(document.hidden&&J.modo!=='titulo'&&J.modo!=='carrega')gravarPos()});
const joy={x:0,y:0,id:null};
function ligarToque(){const e=$('#ecra');let id=null,x=0,y=0;const P=new Map();let pin=0;
  e.addEventListener('pointerdown',ev=>{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();P.set(ev.pointerId,[ev.clientX,ev.clientY]);if(id===null){id=ev.pointerId;x=ev.clientX;y=ev.clientY}try{e.setPointerCapture(ev.pointerId)}catch{}pin=0});
  e.addEventListener('pointermove',ev=>{if(!P.has(ev.pointerId))return;if(ev.pointerType==='mouse'&&!ev.buttons)return s(ev);P.set(ev.pointerId,[ev.clientX,ev.clientY]);if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)J.cam.dist=clamp(J.cam.dist*pin/d,2.4,9);pin=d;return}if(ev.pointerId!==id)return;const k=tatil?.0062:.0045;J.cam.yaw-=(ev.clientX-x)*k;J.cam.pit=clamp(J.cam.pit+(ev.clientY-y)*k*.8,-.35,1.15);x=ev.clientX;y=ev.clientY;J.cam.livre=2.2});
  const s=ev=>{P.delete(ev.pointerId);pin=0;if(ev.pointerId===id)id=null};e.addEventListener('pointerup',s);e.addEventListener('pointercancel',s);
  e.addEventListener('wheel',ev=>{ev.preventDefault();J.cam.dist=clamp(J.cam.dist*(1+Math.sign(ev.deltaY)*.1),2.4,9)},{passive:false});
  const j=$('#joy'),b=$('#joy i');const mv=ev=>{const r=j.getBoundingClientRect(),q=r.width/2;let dx=(ev.clientX-r.left-q)/q,dy=(ev.clientY-r.top-q)/q;const d=Math.hypot(dx,dy);if(d>1){dx/=d;dy/=d}joy.x=dx;joy.y=dy;b.style.transform=`translate(${dx*q*.62}px,${dy*q*.62}px)`};
  j.addEventListener('pointerdown',ev=>{joy.id=ev.pointerId;try{j.setPointerCapture(ev.pointerId)}catch{}mv(ev)});j.addEventListener('pointermove',ev=>ev.pointerId===joy.id&&mv(ev));const f=ev=>{if(ev.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;b.style.transform=''};j.addEventListener('pointerup',f);j.addEventListener('pointercancel',f);
  addEventListener('contextmenu',ev=>ev.target===e&&ev.preventDefault())}
export function saltar(){if(J.modo==='livre'&&!J.festa&&!J.noAr&&J.fundo<.5){J.vy=4.6;J.noAr=true;tocar('salto')}}
// ---------- movimento
export function podePassar(x,z,x2,z2){ // regras usadas também nos testes
  const r=J.ep.raio;if(Math.hypot(x2,z2)>r&&Math.hypot(x2,z2)>Math.hypot(x,z))return false;const y=chao(x,z),y2=chao(x2,z2),d=Math.hypot(x2-x,z2-z)||1e-6;if(agua(x2,z2)-y2>.9)return agua(x,z)-y>agua(x2,z2)-y2;const e=.35,ex=(x2-x)/d*e,ez=(z2-z)/d*e;const s=(chao(x2+ex,z2+ez)-y)/(d+e);return s<1.25}
function andar(dt){
  let ix=(tec.d?1:0)-(tec.e?1:0)+joy.x,iz=(tec.t?1:0)-(tec.f?1:0)+joy.y;let m=Math.min(1,Math.hypot(ix,iz));if(J.modo!=='livre')m=0;if(J.festa){if(m>=.08&&J.festa.t>.8)J.festa.t=Math.max(J.festa.t,DURA-.8);m=0}const cor=tec.c||(joy.id!==null&&m>.92);
  let alvo=m<.08?0:(tec.c||joy.id!==null)?lerp(1.6,cor?6.9:4.2,m):4.2;const p=J.p,ag=agua(p.x,p.z);J.fundo=Math.max(0,ag-chao(p.x,p.z));alvo*=1-.55*smooth(.25,1,J.fundo);J.vel+=(alvo-J.vel)*Math.min(1,dt*(alvo>J.vel?7:11));
  let vira=0;if(m>=.08){const a=J.cam.yaw+Math.atan2(ix,iz);let d=a-J.ang;d=Math.atan2(Math.sin(d),Math.cos(d));vira=d;J.ang+=d*Math.min(1,dt*11);J.parado=0;if(J.cam.livre<=0&&Math.abs(ix)<.95*Math.abs(iz)+1&&iz<.3){let q=J.ang+Math.PI-J.cam.yaw;q=Math.atan2(Math.sin(q),Math.cos(q));J.cam.yaw+=q*dt*.85}}else J.parado+=dt;
  if(J.vel>.02){const s=J.vel*dt,dx=Math.sin(J.ang)*s,dz=Math.cos(J.ang)*s;if(J.noAr||podePassar(p.x,p.z,p.x+dx,p.z+dz)){if(J.noAr&&!podePassar(p.x,p.z,p.x+dx,p.z+dz)&&chao(p.x+dx,p.z+dz)>p.y+.1){}else{p.x+=dx;p.z+=dz}}else if(podePassar(p.x,p.z,p.x+dx,p.z))p.x+=dx;else if(podePassar(p.x,p.z,p.x,p.z+dz))p.z+=dz;else J.vel*=.6;
    colidir(p,.28);for(const n of J.gente){const d=Math.hypot(p.x-n.p.x,p.z-n.p.z);if(d<.75&&d>.001){p.x+=(p.x-n.p.x)/d*(.75-d);p.z+=(p.z-n.p.z)/d*(.75-d)}}}
  const y=chao(p.x,p.z);if(J.noAr){J.vy-=12.5*dt;p.y+=J.vy*dt;if(p.y<=y){p.y=y;J.noAr=false;J.vy=0;tocar(J.fundo>.05?'pagua':'passo',1.6)}}else{if(p.y-y>.7){J.noAr=true;J.vy=0}else p.y+=(y-p.y)*Math.min(1,dt*18)}
  if(J.festa){let q=J.festa.ang-J.ang;q=Math.atan2(Math.sin(q),Math.cos(q));J.ang+=q*Math.min(1,dt*9)}
  menina.g.position.copy(p);menina.g.rotation.y=J.ang;menina.anima(dt,J.noAr?3.2:J.vel,{vira});if(J.pose)pousar(menina.B,J.pose,relogio);
  J.ps=(J.ps||0)+J.vel*dt;if(!J.noAr&&J.ps>(J.vel>5?1.25:.8)){J.ps=0;tocar(J.fundo>.04?'pagua':'passo',J.vel>5?1.3:.8)}
}
// gestos da menina quando participa numa cena
function pousar(B,k,t){const s=Math.sin(t*3.2);if(k==='puxa'){B[0].rotation.x=-.12+.05*s;B[1].rotation.x=-.06;B[3].rotation.set(-1.25-.12*s,0,.10);B[5].rotation.set(-1.15-.12*s,0,-.10);B[4].rotation.x=-.45+.2*s;B[6].rotation.x=-.55+.2*s;B[7].rotation.x=-.6;B[8].rotation.x=.35;B[9].rotation.x=-.12;B[10].rotation.x=.35}
  else if(k==='viva'){B[5].rotation.set(-.2,0,-2.45+.12*s);B[6].rotation.set(-.2,0,-.2);B[3].rotation.set(-.2,0,2.45+.12*s);B[4].rotation.set(-.2,0,.2)}
  else if(k==='esconde'){B[0].position.y-=.30;B[1].rotation.x=.42;B[7].rotation.x=-1.25;B[8].rotation.x=1.75;B[9].rotation.x=-.85;B[10].rotation.x=1.6;B[3].rotation.set(-.7,0,-.1);B[5].rotation.set(-.7,0,.1);B[4].rotation.x=B[6].rotation.x=-.7}}
const cp=V();
function moverCao(dt){const p=J.p,c=cao.p;let tx,tz,vm,modo='';const pr=J.farejo;
  if(J.modo==='conversa'||J.modo==='vitrine'||J.modo==='titulo'){tx=J.caoAlvo.x;tz=J.caoAlvo.z;vm=5}
  else if(J.festa){const F=J.festa;tx=p.x+Math.sin(F.ang)*.37-Math.cos(F.ang)*.17;tz=p.z+Math.cos(F.ang)*.37+Math.sin(F.ang)*.17;vm=3}
  else if(pr){const dm=Math.hypot(pr.x-p.x,pr.z-p.z),dc=Math.hypot(pr.x-c.x,pr.z-c.z),av=Math.hypot(c.x-p.x,c.z-p.z);const a=Math.atan2(pr.x-p.x,pr.z-p.z);const f=Math.min(6.5,Math.max(0,dm-.9));tx=p.x+Math.sin(a)*f;tz=p.z+Math.cos(a)*f;vm=av>8&&dc<dm?0:8.2;modo='fareja';if(dm<3.2){J.farejo=null;tocar('latido',2);cao.late=.6;cao.feliz=4;UI.aviso(f2('{cao} encontrou! Vê o que está aqui.'));UI.hud()}}
  else{const a=J.ang+(J.vel>.5?2.55:1.9),d=J.vel>.5?1.35:1.1;tx=p.x+Math.sin(a)*d;tz=p.z+Math.cos(a)*d;vm=8.4}
  const dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz);if(d>32&&!pr&&J.modo==='livre'){const a=J.cam.yaw;c.x=p.x+Math.sin(a)*7;c.z=p.z+Math.cos(a)*7;c.y=chao(c.x,c.z)}
  const para=J.festa?.03:J.modo==='livre'?.45:.12;let v=d<para?0:Math.min(vm,Math.max(.8,d*3.1));if(!J.festa&&cao.para&&d<1.1&&J.vel<.1&&!pr)v=0;cao.para=v===0;
  if(v>0){const a=Math.atan2(dx,dz);let q=a-cao.ang;q=Math.atan2(Math.sin(q),Math.cos(q));cao.ang+=q*Math.min(1,dt*10);const s=Math.min(v*dt,d);c.x+=dx/d*s;c.z+=dz/d*s;cp.copy(c);colidir(c,.16);if(J.modo==='livre'&&Math.hypot(cp.x-c.x,cp.z-c.z)>s*.95&&s>0){const k=s*1.2;c.x+=Math.cos(a)*k;c.z-=Math.sin(a)*k}}
  else if(J.festa){let q=J.festa.ang+Math.PI+J.festa.lado*.95-cao.ang;q=Math.atan2(Math.sin(q),Math.cos(q));cao.ang+=q*Math.min(1,dt*7)}
  else if(J.modo!=='vitrine'&&J.modo!=='titulo'){const a=Math.atan2(p.x-c.x,p.z-c.z);if(J.parado>1.2||J.modo==='conversa'){let q=(J.modo==='conversa'&&J.com?Math.atan2(J.com.p.x-c.x,J.com.p.z-c.z):a)-cao.ang;q=Math.atan2(Math.sin(q),Math.cos(q));cao.ang+=q*Math.min(1,dt*4)}}
  const g=chao(c.x,c.z),w=agua(c.x,c.z),nada=w-g>.22,y=nada?w-.19:g;c.y+=(y-c.y)*Math.min(1,dt*16);
  const sent=v===0&&(J.festa||J.parado>2.6||J.modo!=='livre')&&!nada;cao.modo=sent&&J.modo!=='vitrine'?'senta':modo;cao.olhar=v===0&&J.modo==='livre'&&J.parado>1?cp.copy(p).setY(p.y+1.2).clone():J.modo==='vitrine'?C.position.clone():null;
  if(cao.pulo>0){cao.pulo-=dt;cao.salto=Math.abs(Math.sin(cao.pulo*9))*.16}else cao.salto=0;
  cao.g.position.copy(c);cao.g.rotation.y=cao.ang;cao.anima(dt,v>0?v:nada?1.6:0);
  // avisa quando há algo perto por descobrir
  if(J.modo==='livre'&&!pr&&relogio>(J.prox||20)){const e=J.enig.find(o=>!JA().enig[o.e.id]&&Math.hypot(o.x-p.x,o.z-p.z)<24&&!o.avisou);if(e){e.avisou=1;J.prox=relogio+25;tocar('latido',2);cao.late=.6;UI.aviso(f2('{cao} sente alguma coisa aqui perto…'))}}
}
const f2=t=>f(t);
// ---------- câmara
const TIT=J.TIT=[0,0,0,.35];
const alvoC=V(),posC=V(),tmp=V(),tmp2=V();let camOk=false;
function camara(dt){let sx=0,sy=0;
  if(J.filme){J.filme(dt);C.updateMatrixWorld();desvio(0,0,dt);return}
  if(J.modo==='titulo'){const a=TIT[2]+TIT[3]+Math.sin(relogio*.12)*.22;alvoC.set(J.p.x,J.p.y+.95,J.p.z);posC.set(J.p.x+Math.sin(a)*3.6,0,J.p.z+Math.cos(a)*3.6);posC.y=Math.max(chao(posC.x,posC.z)+.7,J.p.y+1.15);C.position.copy(posC);J.olha.copy(alvoC);C.lookAt(alvoC);sx=innerWidth>820?.20:0;sy=innerWidth>820?0:-.2;desvio(sx,sy,1);return}
  if(J.modo==='conversa'&&J.com){const n=J.com,k=Math.min(1,dt*4.2);posC.copy(J.camCom);alvoC.set(n.p.x,n.p.y+n.alt-.20,n.p.z);if(!camOk){C.position.copy(posC);J.olha.copy(alvoC);camOk=true}C.position.lerp(posC,k);J.olha.lerp(alvoC,k);C.lookAt(J.olha);const pa=document.body.classList.contains('com-painel');if(pa){if(innerWidth>820)sx=-.27;else sy=.30}else sy=.06;desvio(sx,sy,k);return}
  if(J.modo==='vitrine'){const k=Math.min(1,dt*4);const a=J.ang,q=innerWidth>820?2.5:3.7;posC.set(J.p.x+Math.sin(a+.25)*q,J.p.y+.95,J.p.z+Math.cos(a+.25)*q);posC.y=Math.max(posC.y,chao(posC.x,posC.z)+.35);alvoC.set(J.p.x+Math.cos(a)*.22,J.p.y+.72,J.p.z-Math.sin(a)*.22);C.position.lerp(posC,k);J.olha.lerp(alvoC,k);C.lookAt(J.olha);if(innerWidth>820)sx=-.24;else sy=.27;desvio(sx,sy,k);return}
  if(J.festa){const F=J.festa,q=innerWidth<innerHeight?2.5:2.0,k=Math.min(1,dt*3.2),w=F.ang+F.lado*1.25;posC.set(J.p.x+Math.sin(F.ang)*.2+Math.sin(w)*q,0,J.p.z+Math.cos(F.ang)*.2+Math.cos(w)*q);posC.y=Math.max(chao(posC.x,posC.z)+.4,J.p.y+.85);alvoC.set(J.p.x+Math.sin(F.ang)*.24,J.p.y+.42,J.p.z+Math.cos(F.ang)*.24);C.position.lerp(posC,k);J.olha.lerp(alvoC,k);C.lookAt(J.olha);desvio(0,0,k);return}
  camOk=true;const c=J.cam;c.livre-=dt;const p=J.p;tmp.set(p.x,p.y+1.22,p.z);J.foco=J.foco||tmp.clone();J.foco.x=tmp.x;J.foco.z=tmp.z;J.foco.y+=(tmp.y-J.foco.y)*Math.min(1,dt*10);
  const cy=Math.cos(c.pit),dx=Math.sin(c.yaw)*cy,dy=Math.sin(c.pit),dz=Math.cos(c.yaw)*cy;let d=c.dist;
  for(let i=1;i<=9;i++){const q=d*i/9,x=J.foco.x+dx*q,z=J.foco.z+dz*q;let bate=false;for(const k of mundo.colisores){if(k.length===3){if(k[2]>1.1&&Math.hypot(x-k[0],z-k[1])<k[2]*.9&&J.foco.y+dy*q<altura(k[0],k[1])+k[2]*1.3){bate=true;break}}else{const a=x-k[0],b=z-k[1],u=a*k[4]-b*k[5],v=a*k[5]+b*k[4];if(Math.abs(u)<-k[2]+.2&&Math.abs(v)<k[3]+.2&&J.foco.y+dy*q<altura(k[0],k[1])+5){bate=true;break}}}if(bate){d=Math.max(1.1,q-d/9);break}}
  c.d=(c.d||d)+(d-(c.d||d))*Math.min(1,dt*(d<c.d?16:3));tmp2.set(J.foco.x+dx*c.d,J.foco.y+dy*c.d,J.foco.z+dz*c.d);const mi=Math.max(chao(tmp2.x,tmp2.z),agua(tmp2.x,tmp2.z))+.38;if(tmp2.y<mi)tmp2.y=mi;
  if(J.volta>0){J.volta-=dt*1.8;const k=1-Math.max(0,J.volta),e=k*k*(3-2*k);C.position.lerpVectors(J.deC,tmp2,e);J.olha.lerpVectors(J.deO,J.foco,e)}else{C.position.copy(tmp2);J.olha.copy(J.foco)}C.lookAt(J.olha);desvio(0,0,Math.min(1,dt*5))}
J.olha=V();J.deC=V();J.deO=V();J.camCom=V();J.caoAlvo=V();
function desvio(x,y,k){const v=J.desvio||(J.desvio=[0,0]);v[0]+=(x-v[0])*k;v[1]+=(y-v[1])*k;if(Math.abs(v[0])+Math.abs(v[1])<.003){if(J.desv){C.clearViewOffset();J.desv=null}return}const w=innerWidth,hh=innerHeight;C.setViewOffset(w,hh,-v[0]*w,v[1]*hh,w,hh);J.desv=1}
export function largarCamara(){J.deC.copy(C.position);J.deO.copy(J.olha);J.volta=1}
// ---------- ciclo
let lento=0,nf=0,nt=0;
function quadro(t){const dt=Math.min(.05,(t-ult)/1000||.016);const real=(t-ult)||16;ult=t;if(document.body.classList.contains('tapado'))return;if(J.modo==='sotao'){SO.passoSotao(dt);R.render(SO.cenaSotao(),C);return}passo(dt);R.render(cena,C);
  if(J.modo==='livre'&&real<400){nf++;nt+=real;if(nf>=50){const m=nt/nf;nf=nt=0;if(m>30&&J.px>.65){J.px=Math.max(.65,J.px*.86);medir();lento++}else if(m<17.5&&lento<3&&J.px<Math.min(devicePixelRatio||1,QUAL[qual].px)){J.px=Math.min(J.px*1.08,QUAL[qual].px,devicePixelRatio||1);medir()}}}}
export function passo(dt){relogio+=dt;const s=JA();if(J.modo==='livre'||J.modo==='conversa')s.tempo+=dt;
  andar(dt);moverCao(dt);festas(dt);
  if(J.cenaH)J.cenaH.passo(dt);else for(const n of J.gente){const d=Math.hypot(n.p.x-J.p.x,n.p.z-J.p.z);n.g.visible=d<95||!!J.filme;if(!n.g.visible)continue;if(d>45&&(relogio*4|0)%2)continue;const pt=d<(n.fig!=null?3.4:9);virar(n.g,pt?Math.atan2(J.p.x-n.p.x,J.p.z-n.p.z):n.a0,dt*(pt?4:1.6));n.olhar=pt?tmp.set(J.p.x,J.p.y+1.3,J.p.z).clone():null;if(pt&&!n.viu&&J.modo==='livre'&&n.fig==null){n.viu=1;n.acenar=2.2}if(d>30)n.viu=0;n.anima(dt,0);if(n.marca){n.marca.position.y=n.alt+.42+Math.sin(relogio*2.4)*.05;n.marca.visible=!!n.marca.tx&&n.marca.tx[0]!=='#'&&J.modo==='livre';n.marca.scale.setScalar(.42*(1+d*.03))}}
  menina.olhar=J.modo==='titulo'?null:J.modo==='conversa'&&J.com?tmp.set(J.com.p.x,J.com.p.y+J.com.alt-.15,J.com.p.z).clone():J.modo==='vitrine'?C.position.clone():null;
  moverObjetos(dt,relogio);camara(dt);{const L=J.luz,a=J.modo==='conversa'||J.modo==='vitrine'||J.modo==='titulo'?1.5:0;L.intensity+=(a-L.intensity)*Math.min(1,dt*4);L.target.position.copy(J.olha);L.position.copy(C.position).y+=.6;L.target.updateMatrixWorld()}animarSinal(relogio,!J.cenaH);if(J.cenaH){atualizarMundo(dt,C,J.focoC=(J.focoC||V()).copy(C.position).lerp(J.olha,.45));mundo.pj.value.copy(C.position);lz.seguir(J.olha)}else{atualizarMundo(dt,C,J.p);lz.seguir(J.p)}
  const o=J.alvo;const m=J.farol.material.uniforms.o;let al=0;if(o&&J.modo==='livre'&&!J.farejo){J.farol.position.set(o.x,altura(o.x,o.z)-.5,o.z);al=smooth(10,22,Math.hypot(o.x-J.p.x,o.z-J.p.z))}m.value+=(al-m.value)*Math.min(1,dt*3);J.farol.visible=m.value>.01;
  if(J.portalAlvo!=null)portalLuz.value+=(J.portalAlvo-portalLuz.value)*Math.min(1,dt*1.5);
  J.t10=(J.t10||0)-dt;if(J.t10<0){J.t10=.12;if(J.modo==='livre')perto();UI.bussola();let ag=60;for(const[a,b]of[[6,0],[-6,0],[0,6],[0,-6],[16,0],[-16,0],[0,16],[0,-16],[30,0],[-30,0],[0,30],[0,-30]])if(agua(J.p.x+a,J.p.z+b)===0)ag=Math.min(ag,Math.abs(a+b));atualizarSom({y:J.p.y,agua:ag,epoca:J.n&&J.n.id})}
  if(J.modo==='livre'&&s.op.eco&&s.menina){J.eco+=dt;if(J.eco>ECO&&!J.ao&&!J.noAr&&relogio>(J.calma||0))eco()}
  J.tg=(J.tg||0)+dt;if(J.tg>12){J.tg=0;if(J.modo==='livre')gravarPos()}
}
export function gravarPos(){const s=JA();s.nivel=J.n.id;s.pos=[+J.p.x.toFixed(1),+J.p.z.toFixed(1),+J.ang.toFixed(2)];E.guardar()}

// ---------- o que está ao alcance
function perto(){const p=J.p;let b=null,bd=9;const t=(o,x,z,r)=>{const d=Math.hypot(x-p.x,z-p.z);if(d<r&&d<bd){bd=d;b=o}};
  for(const n of J.npcs)t({t:'npc',n,txt:'Falar com '+n.curto},n.p.x,n.p.z,3.2);
  for(const n of mundo.figs)if(!n.falou)t({t:'fig',n,txt:'Conversar'},n.p.x,n.p.z,2.3);
  for(const o of J.objs)t({t:'busca',o,txt:'Observar: '+o.q.n},o.x,o.z,2.6);
  for(const o of J.enig)t({t:'enigma',o,txt:JA().enig[o.e.id]?'Rever: '+o.e.n:'Investigar'},o.x,o.z,2.6);
  if(J.imp)t({t:'impostor',txt:'O que é isto?'},J.imp.x,J.imp.z,2.1);
  const mo=MOMENTOS[J.n.id],si=sitioDe(J.n.id);if(mo&&si)t({t:'momento',txt:(JA().mom[J.n.id]?'Rever: ':'Viver: ')+mo.n},si[0],si[1],2.8);
  if(!b)for(const[k,x,z]of mundo.oficios||[])t({t:'oficio',k,txt:'Observar o trabalho'},x,z,2.9);
  const[a,c]=J.ep.portal;t({t:'portal',txt:passou(J.n)?'Atravessar o portal':prontas(J.n)?'Fazer a Prova do Tempo':'Ver o portal'},a,c,4);
  if(J.festa)b=null;else if(!b&&J.parado>1.4&&!J.farejo&&Math.hypot(cao.p.x-p.x,cao.p.z-p.z)<1.9)b={t:'cao',txt:'Fazer festas'};
  J.ao=b;UI.acao(b)}
export function agir(){const a=J.ao;if(J.modo!=='livre'||!a)return;if(a.t==='npc')conversar(a.n);else if(a.t==='fig')figurante(a.n);else if(a.t==='busca')achado(a.o);else if(a.t==='enigma')enigma(a.o);else if(a.t==='portal')portal();else if(a.t==='momento')momento();else if(a.t==='impostor')impostor();else if(a.t==='oficio')observar(a.k);else{const c=cao.p,p=J.p,ang=Math.atan2(c.x-p.x,c.z-p.z),lado=Math.sin(J.cam.yaw-ang)>=0?1:-1;J.festa={t:0,ang,lado};cao.feliz=7;J.parado=0;UI.acao(null)}}
function festas(dt){const F=J.festa;if(!F)return;if(J.modo!=='livre'){J.festa=null;return}F.t+=dt;festejar(menina,cao,F);if(F.t>1.2&&!F.fez){F.fez=1;tocar('latido',1);cao.late=.35;UI.coracoes()}if(F.t>3.0&&!F.fez2){F.fez2=1;UI.coracoes()}if(F.t>=DURA){J.festa=null;J.parado=.2;largarCamara()}}
// objetivo atual
export function objetivo(){const s=JA(),n=J.n;if(!s.menina)return null;const m=missaoAtual(n),[a,c]=J.ep.portal;
  if(m<0){if(passou(n)&&ind(n)===NIVEIS.length-1)return null;return{r:n,titulo:passou(n)?'O fio desta época está inteiro':'Prova do Tempo',txt:passou(n)?'Atravessa o portal':'Vai até ao portal',x:a,z:c,portal:1}}
  const M=n.missoes[m],P=J.npcs[M.quem],b=buscas()[0];if(b){const col=s.col[b.id]||{v:[]},ok=b.des.objs.filter((q,i)=>q.ok&&col.v.includes(i)).length,tot=b.des.objs.filter(q=>q.ok).length;let px=0,pz=0;J.objs.forEach(o=>{px+=o.x/J.objs.length;pz+=o.z/J.objs.length});return{r:n,m,titulo:M.n,txt:`Procura ${b.des.area||''}: ${ok} de ${tot}`,x:px,z:pz,busca:b}}
  return{r:n,m,titulo:M.n,txt:(s.ini[idM(n,m)]?'Continua com ':'Fala com ')+P.curto,x:P.p.x,z:P.p.z,npc:P}}
export function atualizar(){atualizarBuscas();atualizarMarcas();const o=objetivo();J.obj=o;J.alvo=o&&!o.busca?{x:o.x,z:o.z}:null;J.portalAlvo=passou(J.n)?1:prontas(J.n)?.65:.3;UI.hud()}

// ---------- faro
export function farejar(){if(J.modo!=='livre')return;if(J.farejo){J.farejo=null;UI.hud();return}const p=J.p,d=o=>Math.hypot(o.x-p.x,o.z-p.z);const a=J.objs.filter(o=>o.q.ok).sort((a,b)=>d(a)-d(b))[0]||J.enig.filter(o=>!JA().enig[o.e.id]).sort((a,b)=>d(a)-d(b))[0];
  if(!a){UI.aviso(f2('{cao} já encontrou tudo o que havia para farejar nesta época!'));return}J.farejo={x:a.x,z:a.z};tocar('latido',1);cao.late=.4;UI.aviso(f2(`{cao} apanhou um rasto a ${Math.round(d(a))} metros. Segue-o!`));UI.hud()}

// ---------- conversas
function encenar(n){J.modo='conversa';J.com=n;J.farejo=null;UI.acao(null);const p=J.p;let a=Math.atan2(p.x-n.p.x,p.z-n.p.z);
  // afasta-se um passo, se estiver demasiado perto, e escolhe um ângulo de câmara livre
  const d=clamp(Math.hypot(p.x-n.p.x,p.z-n.p.z),1.5,1.9);const nx=n.p.x+Math.sin(a)*d,nz=n.p.z+Math.cos(a)*d;tmp.set(nx,0,nz);colidir(tmp,.28);if(Math.hypot(tmp.x-nx,tmp.z-nz)<.15&&Math.abs(chao(nx,nz)-n.p.y)<.8){p.x=nx;p.z=nz}J.ang=a+Math.PI;J.vel=0;
  let me=null,mv=-1e9;for(const k of[.62,-.62,.95,-.95,.3,-.3,1.4,-1.4]){for(const q of[1.9,1.45]){const x=n.p.x+Math.sin(a+k)*q,z=n.p.z+Math.cos(a+k)*q,y=n.p.y+n.alt-.10;tmp.set(x,0,z);colidir(tmp,.3);const bl=Math.hypot(tmp.x-x,tmp.z-z);const v=-bl*30-Math.max(0,chao(x,z)+.5-y)*20-Math.abs(k)*.4+(q>1.6?.3:0);if(v>mv){mv=v;me=[x,Math.max(y,chao(x,z)+.4),z,k]}}}
  J.camCom.set(me[0],me[1],me[2]);const s=me[3]>0?-1:1;J.caoAlvo.set(p.x+Math.cos(a)*.75*s+Math.sin(a)*.1,0,p.z-Math.sin(a)*.75*s+Math.cos(a)*.1);camOk=true;J.olha.copy(J.foco||p)}
function sairConversa(){if(J.modo!=='conversa')return;largarCamara();J.modo='livre';J.com=null;J.parado=0;atualizar()}
const cara=n=>'assets/fotos/p_'+n.id+'.webp';
const dizer=(n,l)=>UI.falar(n.nome.split(',')[0],l.map(f),cara(n),s=>n.falar=s||2.4,J.n.cor,n.id);
export async function conversar(P){if(J.modo!=='livre')return;encenar(P);const s=JA(),n=J.n,m=missaoAtual(n);
  if(m<0){await dizer(P,passou(n)?['O fio desta época está inteiro, graças a ti.','Se quiseres recordar alguma coisa, usa o Treino do teu caderno.']:['Já aprendeste tudo o que tínhamos para te mostrar, {menina}.','Agora vai até ao portal. A Prova do Tempo está à tua espera.']);return sairConversa()}
  const M=n.missoes[m],k=idM(n,m);if(M.quem!==P.i){const o=J.npcs[M.quem];await dizer(P,[s.vis[n.id]&&m===0?'Olá, viajante! Ainda bem que vieste.':'Olá outra vez, {menina}!','Agora quem precisa de ti é '+o.curto+'. Segue a luz dourada.']);return sairConversa()}
  if(!s.ini[k]){s.ini[k]=1;E.guardar();UI.faixa(`Missão ${m+1} de ${n.missoes.length}`,M.n,n.cor);await dizer(P,M.intro)}
  else if(!buscas().length)await dizer(P,[baralhar(['Continuamos onde ficámos?','Vamos a isto, {menina}?','O fio está quase a apanhar-se. Continuamos?'])[0]]);
  for(;;){const d=desafioAtual(n,m);if(d<0)break;const D=M.des[d];
    if(D.t==='mundo'){atualizar();await dizer(P,[D.q,'Cuidado: há coisas que o fio trouxe da época errada! Se precisares, o {cao} ajuda a farejar. Depois volta aqui.']);UI.aviso('Procura os brilhos dourados '+(D.area||'')+'.');J.calma=relogio+60;return sairConversa()}
    const ok=await fazer(D,idD(n,m,d),{titulo:M.n,passo:`${d+1}/${M.des.length}`,foto:cara(P)});if(!ok)return sairConversa()}
  await concluir(P,n,m)}
const premioDe=(id,t0,extra)=>t=>{const b=E.registar(id,t,JA().tempo-t0,extra);if(!b)return null;ganhar(b);const e=h('span');e.innerHTML=`+${b} ${conta}`;return e};
async function fazer(D,id,o){const t=await UI.comPainel(p=>abrirDesafio(D,{...o,painel:p,f,som:tocar,teste:J.teste,premio:premioDe(id,JA().tempo)}));J.eco=0;return t}
function ganhar(b){tocar('conta');UI.hud(b)}
async function concluir(P,n,m){const s=JA(),k=idM(n,m);if(!s.mis[k]){s.mis[k]=1;s.con+=5;s.ganhas+=5;E.guardar();tocar('missao');UI.faixa('Missão completa',n.missoes[m].n+'  +5',n.cor,1);cao.feliz=6;cao.pulo=1.6;menina.acenar=1.5}
  await dizer(P,n.missoes[m].fim);UI.hud();
  if(!prontas(n)){const q=n.missoes[missaoAtual(n)];if(q.quem===P.i){const c=await UI.escolha('Continuar com '+P.curto+'?','A próxima missão é «'+q.n+'».',['Continuar já','Explorar primeiro']);if(c===0){J.modo='livre';J.com=null;atualizar();return conversar(P)}}}
  sairConversa();if(E.feitas(n)===1&&!s.imp[n.id])setTimeout(()=>J.modo==='livre'&&UI.aviso('Há um impostor do tempo nesta época: uma coisa que ainda não podia existir. A pista está no caderno.',7500),1500);if(prontas(n)&&!passou(n))UI.aviso('Todas as missões desta época estão feitas. O portal chama por ti!',6000)}
// ---------- objetos das missões
async function achado(o){const b=o.b,q=o.q,s=JA();J.modo='painel';menina.falar=.8;const r=await UI.ficha({foto:fotografar(q.m),titulo:q.n,txt:b.des.q,bot:['Escolher este','Deixar aqui']});
  if(r!==0){J.modo='livre';return}const col=s.col[b.id]||(s.col[b.id]={v:[],e:0});if(!col.v.includes(o.i))col.v.push(o.i);cena.remove(o.g,o.s);J.objs.splice(J.objs.indexOf(o),1);if(!q.ok)col.e++;E.guardar();tocar(q.ok?'achado':'errado');cao.feliz=q.ok?3:0;J.eco=0;
  await UI.ficha({foto:fotografar(q.m),titulo:q.ok?'Boa escolha: '+q.n:'Não é daqui: '+q.n,txt:q.p,cls:q.ok?'bom':'mau',bot:['Continuar']});
  const falta=b.des.objs.filter((x,i)=>x.ok&&!col.v.includes(i)).length;if(!falta){const g=E.registar(b.id,1+col.e,60);ganhar(g);tocar('certo');const e=h('span');e.innerHTML=`+${g} ${conta}`;await UI.ficha({foto:fotografar(q.m),titulo:'Tudo encontrado!',txt:b.des.e,cls:'bom',premio:e,bot:['Continuar']});J.modo='livre';atualizar();UI.aviso('Volta a falar com '+J.npcs[b.r.missoes[b.m].quem].curto+'.')}
  else{J.modo='livre';atualizar();UI.aviso(falta===1?'Falta 1.':`Faltam ${falta}.`)}}
async function enigma(o){const e=o.e,s=JA(),ja=!!s.enig[e.id];J.modo='painel';J.farejo=null;if(ja){await UI.ficha({foto:fotografar(e.m),titulo:e.n,txt:e.c,bot:['Fechar']});J.modo='livre';return}
  tocar('achado');const c=await UI.ficha({foto:fotografar(e.m),titulo:e.n,txt:e.c,nota:'Um vestígio! Responde à pergunta para o guardares no caderno.',bot:['Ver a pergunta','Agora não']});if(c!==0){J.modo='livre';return}
  const t=await UI.comPainel(p=>abrirDesafio(e.d,{titulo:'Vestígio: '+e.n,foto:fotografar(e.m),painel:p,f,som:tocar,teste:J.teste,premio:premioDe(e.id,s.tempo,4)}));J.eco=0;
  if(t!==null){s.enig[e.id]=1;E.guardar();UI.aviso(`«${e.n}» guardado no caderno: ${J.enig.filter(q=>s.enig[q.e.id]).length} de ${J.enig.length} vestígios desta época.`)}J.modo='livre';atualizar()}
// ---------- impostor do tempo
async function impostor(){const n=J.n,s=JA(),I=n.imp,o=J.imp;J.modo='painel';J.farejo=null;tocar('achado');const c=await UI.ficha({foto:fotografar(I.m),titulo:I.n,txt:'Estás em '+n.nome+', '+n.data+'. Isto já podia existir aqui?',bot:['É um impostor do tempo!','Sim, pertence aqui']});
  if(c!==0){await UI.ficha({titulo:'Olha outra vez',txt:'Pensa no que já se sabia fazer nesta época e no que só apareceu depois.',bot:['Está bem']});J.modo='livre';return}
  await UI.ficha({foto:fotografar(I.m),titulo:'Apanhado!',txt:I.t,nota:'Uma coisa fora do seu tempo chama-se anacronismo.',cls:'bom',bot:['Continuar']});
  const t=await UI.comPainel(p=>abrirDesafio(I.d,{titulo:'Impostor do tempo',foto:fotografar(I.m),painel:p,f,som:tocar,teste:J.teste,premio:premioDe(I.id,s.tempo)}));J.eco=0;if(t!==null){s.imp[n.id]=1;E.guardar();cena.remove(o.g);J.imp=null;cao.feliz=5;const k=NIVEIS.filter(q=>s.imp[q.id]).length;UI.aviso(`Impostor apanhado: ${k} de ${NIVEIS.length}. Fica guardado no sótão.`)}J.modo='livre';atualizar()}
// ---------- perguntas rápidas: gente da época e Eco do tempo
const OLA=['Bom dia! De onde vens com essa roupa e esse cão tão bonito?','Olha, uma viajante! Tenho uma dúvida que me anda a moer.','Psst! Se és mesmo do futuro, deves saber isto.','Que os teus caminhos sejam bons. Ajudas-me numa coisa?'];
const vozDe=P=>{const t=(J.ep.figs[P.fig]||[''])[0],m=['f_aldea','f_mulher','f_moura','f_romana'].includes(t);return'fig_'+(m?'m':'h')+(1+(P.fig+ind(J.n))%2)};
async function figurante(P){const q=E.eco(J.n);if(!q)return;P.falou=1;J.modo='painel';P.falar=2;await UI.falar('',[f(OLA[(P.fig+ind(J.n))%OLA.length])],null,s=>P.falar=s||2.4,J.n.cor,vozDe(P));await perguntaRapida(q,'Pergunta de passagem');J.modo='livre';atualizar()}
async function perguntaRapida(q,tit){J.modo='painel';const t=await UI.comPainel(p=>abrirDesafio(q.des,{titulo:tit+(q.r!==J.n?' · '+q.r.nome:''),painel:p,f,som:tocar,teste:J.teste,premio:premioDe(q.id,JA().tempo)}));J.eco=0;return t}
const ECO=75;
async function eco(){const q=E.eco(J.n);J.eco=0;if(!q)return;J.modo='painel';UI.acao(null);tocar('portal');UI.eco(true);J.vel=0;const t=await perguntaRapida(q,'Eco do tempo');UI.eco(false);if(t===null)J.eco=ECO-40;else JA().ecos++;J.modo='livre';atualizar()}
export async function treinar(lista){let bem=0,n=0;for(const q of lista){n++;const t=await UI.comPainel(p=>abrirDesafio(q.des,{titulo:'Treino: '+q.r.tema,passo:lista.length>1?`${n}/${lista.length}`:'',painel:p,f,som:tocar,teste:J.teste,premio:t=>{E.registar(q.id,t,0);return null}}));if(t===null)break;if(t===1)bem++}return[bem,n]}
// ---------- momentos da História e trabalhos da época
export const fazerMomento=(D,id,o)=>fazer(D,id,o);
export function voltarDaCena([x,z,a]){J.modo='livre';J.volta=0;por(x,z,a);atualizar()}
export async function momento(direto){if(J.modo!=='livre')return;const n=J.n,M=MOMENTOS[n.id],s=JA(),nova=!s.mom[n.id];
  J.modo='painel';const c=direto?0:await UI.ficha({titulo:M.n,txt:M.convite,nota:M.data,cls:'pista',bot:['Viver este momento','Agora não']});J.modo='livre';if(c!==0)return;
  const fim=await viver({J,fazerMomento,voltarDaCena});J.eco=0;if(!fim)return;J.modo='painel';let e='';if(nova){s.mom[n.id]=1;s.con+=5;s.ganhas+=5;E.guardar();tocar('missao');cao.feliz=6;cao.pulo=1.6;e=h('span');e.innerHTML=`+5 ${conta}`}
  await UI.ficha({titulo:'Para guardar na memória',txt:M.fim,nota:M.data,cls:'bom',premio:e,bot:['Continuar']});J.modo='livre';atualizar()}
async function observar(k){const n=J.n,s=JA(),[t,x]=oficioDe(n.id,k),q=n.id+'.'+k,nova=!s.obs[q];J.modo='painel';tocar('pagina');let e='';if(nova){s.obs[q]=1;s.con++;s.ganhas++;E.guardar();e=h('span');e.innerHTML=`+1 ${conta}`}
  await UI.ficha({titulo:t,txt:x,premio:e,bot:['Continuar']});J.modo='livre';UI.hud()}
// sítios de vestígios e impostores (usado para os escolher e para os testar)
export const livreEm=(x,z)=>{const y=chao(x,z);if(agua(x,z)>y-.02||Math.hypot(x,z)>J.ep.raio-8)return false;tmp.set(x,0,z);colidir(tmp,.8);return Math.hypot(tmp.x-x,tmp.z-z)<.01};
// ---------- portal
export const META=5;
async function portal(){const n=J.n,i=ind(n);J.modo='painel';UI.acao(null);
  if(!prontas(n)){await UI.ficha({titulo:'O portal ainda dorme',txt:`Faltam-lhe fios. Completa as ${n.missoes.length} missões desta época para fazeres a Prova do Tempo. Já fizeste ${E.feitas(n)}.`,bot:['Continuar'],nota:i?'Também podes voltar a épocas onde já estiveste, na Linha do tempo.':''});J.modo='livre';return}
  if(!passou(n)){const c=await UI.ficha({titulo:'Prova do Tempo',txt:`Para apertar o nó desta época, acerta ${META} respostas à primeira. Se não acertares, não faz mal: aparece outra pergunta.`,nota:i?'Também há perguntas de épocas anteriores.':'',bot:['Começar a prova','Ainda não']});if(c!==0){J.modo='livre';return}
    if(!await fazerProva(n)){J.modo='livre';atualizar();return}}
  // o final só chega com as doze épocas feitas, seja qual for a ordem
  if(!JA().fim&&E.fios().length===NIVEIS.length)return final();
  if(i===NIVEIS.length-1){const fal=NIVEIS.length-E.fios().length;J.modo='livre';if(fal)UI.aviso(fal===1?'Falta recuperar o fio de 1 época.':`Faltam recuperar os fios de ${fal} épocas.`);return UI.linha()}
  const g=NIVEIS[i+1];const c=await UI.ficha({foto:'assets/fotos/n_'+g.id+'.webp',titulo:g.nome,txt:g.data,nota:g.tema,cls:'pista',bot:['Atravessar o portal','Ficar mais um pouco']});if(c!==0){J.modo='livre';return}J.modo='livre';return viajar(g)}
async function fazerProva(n){const L=E.prova(n);let bem=0,k=0;for(const q of L){k++;const t=await UI.comPainel(p=>abrirDesafio(q.des,{titulo:'Prova do Tempo'+(q.r!==n?' · '+q.r.nome:''),passo:`${bem} de ${META} nós`,painel:p,f,som:tocar,teste:J.teste,premio:premioDe(q.id,JA().tempo)}));J.eco=0;if(t===null){UI.aviso('A prova ficou por acabar. Podes tentar outra vez quando quiseres.');return false}if(t===1)bem++;if(bem>=META)break}
  const s=JA();s.prova[n.id]={b:bem,n:k,d:new Date().toLocaleDateString('sv-SE')};s.con+=10;s.ganhas+=10;E.guardar();tocar('missao');J.portalAlvo=1;cao.feliz=8;cao.pulo=2.4;menina.acenar=2.5;UI.hud(10);UI.faixa('Fio recuperado',n.nome+'  +10',n.cor,1);
  await UI.fio(n,bem,k);if(!J.teste)await sotao({n});J.modo='painel';return true}
// ---------- final
async function final(){const s=JA();s.fim=new Date().toLocaleDateString('sv-SE');E.guardar();await UI.falar('',['O último nó aperta-se. O fio dourado estica-se até casa, puxa… e de repente cheira a pó e a bolo de laranja.','Estás no sótão da avó Rosa. A tapeçaria está outra vez na parede, e brilha.','«Ah, {menina}», diz a avó. «Eu sabia que um dia ela te ia chamar. A mim também me chamou, quando tinha dez anos.»'].map(f),null,null,'#8a5f22');await UI.tapecaria(true);await UI.certificado();J.modo='livre';atualizar()}
export function desprender(){const[x,z,a]=J.ep.ini;UI.cortina(()=>{por(x,z,a);J.modo='livre';atualizar()})}

// ---------- roupa e cores
export const LOJA=[
 {k:'pelo',n:'Pelo',cao:1,op:[['natural','Branco','#ffffff',0],['laranja','Laranja','#e58a3c',0],['creme','Baunilha','#f0d6a8',30],['branco','Creme e alperce','#f6e3c4',35],['canela','Canela','#a8683c',40],['choc','Chocolate','#5b3a28',45],['preto','Preto','#2a2626',50]]},
 {k:'coleira',n:'Coleira',cao:1,op:[['verm','Vermelha','#c8503c',0],['azul','Azul','#2f7fc4',15],['verde','Verde','#4c9a55',15],['roxa','Roxa','#8a5ac0',20],['ouro','Dourada','#e0ae38',40]]},
 {k:'camisola',n:'Camisola de hoje',op:[['amar','Com corações','#f1e7d6',0],['sol','Amarela','#e9b93c',20],['coral','Coral','#e8735c',20],['azul','Azul-céu','#5aa7d8',20],['menta','Menta','#6cc4a4',20],['lilas','Lilás','#b08ad6',25]]}];
const PELO={natural:[1,1,1],laranja:[.86,.42,.17],creme:[.98,.80,.52],branco:[1,1,1],canela:[.46,.24,.12],choc:[.17,.09,.06],preto:[.05,.045,.05]};
function tingir(nome,hex){menina.g.traverse(o=>{if(!o.isMesh||o.name!==nome)return;const a=o.geometry.attributes.color;if(!o.orig){o.orig=a.array.slice();let r=0,g=0,b=0,n=a.count;for(let i=0;i<n;i++){r+=o.orig[i*3];g+=o.orig[i*3+1];b+=o.orig[i*3+2]}o.med=[r/n,g/n,b/n]}const O=o.orig;if(!hex){a.array.set(O);a.needsUpdate=true;return}const c=new THREE.Color(hex),L=(r,g,b)=>r*.3+g*.59+b*.11,m=L(...o.med);for(let i=0;i<a.count;i++){const r=O[i*3],g=O[i*3+1],b=O[i*3+2],l=L(r,g,b)/m;const df=Math.abs(r/o.med[0]/l-1)+Math.abs(b/(o.med[2]+.01)/l-1);if(df>1.1){a.setXYZ(i,r,g,b);continue}a.setXYZ(i,c.r*l,c.g*l,c.b*l)}a.needsUpdate=true})}
export function vestir(prova){const u={...JA().usa,...prova},g=k=>{const c=LOJA.find(q=>q.k===k);return c.op.find(o=>o[0]===u[k])||c.op[0]};{const q=g('pelo')[0];cao.U.cor.value.setRGB(...PELO[q]);cao.U.br.value.set(...(q==='natural'?[1,.8]:[0,0]))}cao.len.material.color.set(g('coleira')[2]);tingir('camisola',g('camisola')[0]!=='amar'?g('camisola')[2]:null)}
let tocou=0;
export function comecar(novo){iniciarSom(JA().op);if(!tocou){tocou=1;ligarToque()}UI.cortina(()=>{const g=J.guarda;por(g[0],g[1],g[2]);JA().vis[J.n.id]=1;J.modo=novo?'painel':'livre';atualizar();if(!novo)UI.lugar(J.n)})}
export const apresentar=()=>chegada(J.n);
UI.ligar();
arrancar().catch(e=>{console.error(e);window.__erros.push(String(e&&e.message||e).slice(0,160));window.__mostraErro(document.createElement('canvas').getContext('webgl2')?'Não foi possível abrir o mundo 3D neste aparelho.':'Este aparelho não consegue mostrar o mundo 3D. No iPad é preciso o iPadOS 15 ou mais recente.')});
window.J=J;window.jogo={E,estudio,treinar,SO,sotao,livreEm,passa:(x,z)=>{tmp.set(x,0,z);colidir(tmp,.28);return Math.hypot(tmp.x-x,tmp.z-z)<.3},palco:fixosDe,momento,observar,mundo,podePassar,chao,agua,conversar,agir,passo,viajar,atualizar,buscas,vestir,portal,final,farejar,render:()=>{R.render(cena,C)},parar:()=>R.setAnimationLoop(null)};
