// O vale que renasce, pausas no campo, máquina fotográfica, momentos do dia e truques do cão.
import * as THREE from 'three';
import {mundo,altura,chao,agua,smooth,SOL} from './mundo.js';
import {criarObjeto,fotografar} from './objetos.js';
import {sitio,PONTOS} from './cenario.js';
import {ANIMAIS,PLANTAS} from './natureza.js';
import * as E from './estado.js';
import {VALE,completa,pistas,idD} from './estado.js';
import {h,botao} from './desafios.js';
import {tocar} from './som.js';
import * as UI from './interface.js';
import {ic,bolota} from './icones.js';
import {CAMPO} from './campo.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),S=()=>E.S,clamp=THREE.MathUtils.clamp;
let J,G; // G: funções do jogo de que isto precisa
export function prepararVale(j,g){J=j;G=g||G;J.novosSeres=[];for(const r of VALE)if(completa(r))semear(r,1);if(S().campo.at)retomar();J.caudalAlvo=caudal()}

// ---------- o vale renasce a cada região terminada
const RENASCE={
 quinta:{m:['borboleta','borboleta','papoila','papoila','malmequer','malmequer','papoila','malmequer','coelho'],t:'As papoilas voltaram a abrir nos campos da quinta e as borboletas já as descobriram. Mais flores querem dizer mais insetos, e mais insetos querem dizer mais aves.'},
 bosque:{m:['esquilo','esquilo','fetos','feto','feto','dedaleira','cogumelo','cogumelo','ourico'],t:'No bosque, os fetos desenrolaram folhas novas. À sombra deles, o chão fica húmido e o ouriço encontra o jantar.'},
 charco:{m:['ra','ra','ra','pato','pato','lirio','lirio','junco','junco','junco'],t:'O charco encheu mais um palmo e as rãs voltaram a cantar. Se há rãs, há água limpa: elas respiram também pela pele.'},
 avo:{m:['malmequer','malmequer','lavanda','lavanda','tulipa','tulipa','tulipa','borboleta','borboleta'],t:'As andorinhas regressaram à aldeia da avó. Apanham lama na margem do rio para fazer o ninho, e este ano já há lama.',aves:1},
 pedreira:{m:['urze','urze','urze','tojo','tojo','lavanda','borboleta','coelho'],t:'Nas fendas da pedreira nasceu urze. As raízes fininhas entram pela rocha e começam, devagar, a fazer solo.'},
 encosta:{m:['milho','milho','milho','milho','abobora','abobora','girassol','girassol','girassol','borboleta'],t:'A horta da encosta pegou. Com composto e raízes, a terra já não foge quando chove.'},
 moinho:{m:['garca','pato','junco','junco','lirio','lirio','borboleta','borboleta'],t:'O rio corre mais forte e a roda do moinho já range. A garça voltou a pescar na margem: sinal de que há peixe.'},
 colina:{m:['dente','dente','dente','dente','malmequer','malmequer','papoila','borboleta','ovelha'],t:'O vento espalhou sementes de dente-de-leão por toda a colina. Cada uma viajou com o seu para-quedas.'},
 estufa:{m:['tulipa','tulipa','tulipa','girassol','girassol','lavanda','lavanda','borboleta','borboleta'],t:'As plantas pequenas da estufa passaram para a terra lá fora. Agora fazem fotossíntese ao sol verdadeiro.'}};
const caudal=()=>S().fim?1:.12+.5*pistas().length/VALE.length;
export const verdeAgora=()=>S().fim?1:.22*pistas().length/VALE.length;
export const caudalAgora=caudal;
function semear(r,ja){const d=RENASCE[r.id];if(!d||J['ren_'+r.id])return;J['ren_'+r.id]=1;const[,,x0,z0]=r.npc;
  d.m.forEach((m,i)=>{const a=i*2.4+1,q=5+i*1.15;let x=x0+Math.cos(a)*q,z=z0+Math.sin(a)*q;const A=ANIMAIS[m];
    if(A&&A.agua){const p=procurarAgua(x0,z0);if(!p)return;[x,z]=p}else{const p=sitio(x,z,.35,.6);if(!p)return;[x,z]=p}
    if(A){novoSer(m,x,z);return}if(m==='borboleta'){const g=criarObjeto('borboleta');g.traverse(o=>o.castShadow=false);g.scale.setScalar(.6);g.cx=x;g.cz=z;g.f=i;J.cena.add(g);J.novosSeres.push({g,b:1,x,z,t:1});return}
    const g=criarObjeto(m),e=g.scale.x;g.position.set(x,altura(x,z),z);g.rotation.y=i*1.7;g.scale.setScalar(ja?e:.001);J.cena.add(g);J.novosSeres.push({g,e,x,z,t:ja?1:-i*.12})});
  if(d.aves)andorinhas(x0,z0)}
function procurarAgua(x,z){for(let i=0;i<300;i++){const a=i*2.4,d=1.2*Math.sqrt(i),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(agua(X,Z)>altura(X,Z)+.25)return[X+Math.random(),Z]}return null}
function novoSer(m,x,z,raro){const g=criarObjeto(m),e=ANIMAIS[m];g.position.set(x,chao(x,z),z);J.cena.add(g);const v={m,g,x,z,ox:x,oz:z,y0:chao(x,z),E:e,a:Math.random()*6,t:Math.random()*3,v:0,h:0,f:Math.random()*9,raro,col:mundo.colisores.filter(c=>Math.hypot(c[0]-x,c[1]-z)<13+Math.abs(c[2]))};G.vida.push(v);return v}
function andorinhas(x,z){const m=new THREE.MeshStandardMaterial({color:0x1b2440,side:2,roughness:.6}),b=new THREE.MeshStandardMaterial({color:0xf3efe6,roughness:.8}),w=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,.05,0,0,-.05,.26,.02,-.10],3));w.computeVertexNormals();
  for(let i=0;i<6;i++){const g=new THREE.Group(),c=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),m);c.scale.set(.8,.7,2);const p=new THREE.Mesh(new THREE.SphereGeometry(.042,8,6),b);p.scale.set(.8,.6,1.7);p.position.y=-.014;const a=new THREE.Mesh(w,m),d=new THREE.Mesh(w,m);d.scale.x=-1;const q=[1,-1].map(s=>{const t=new THREE.Mesh(w,m);t.scale.set(.5*s,.3,1);t.rotation.y=s*1.15;t.position.z=-.09;return t});g.add(c,p,a,d,...q);g.a=a;g.d=d;g.scale.setScalar(1.5);J.cena.add(g);J.novosSeres.push({g,av:1,x,z,f:i*1.05,t:1})}}
function moverNovos(dt,t){const p=J.p;for(const n of J.novosSeres){const d=Math.hypot(n.x-p.x,n.z-p.z);n.g.visible=d<(n.av?120:70);if(!n.g.visible)continue;
    if(n.t<1){n.t+=dt*.7;const k=smooth(0,1,clamp(n.t,0,1));n.g.scale.setScalar(Math.max(.001,n.e*k*(1+.15*Math.sin(k*3.14))))}
    if(n.b){const q=t*.5+n.g.f*2,x=n.x+Math.sin(q)*1.6,z=n.z+Math.sin(q*1.7)*1.6;n.g.position.set(x,Math.max(altura(x,z),agua(x,z))+.5+.25*Math.sin(t*2+n.g.f),z);n.g.rotation.y=-q;const A=n.g.userData.asas;if(A)for(const[o,s]of A)o.rotation.z=s*(.35+.75*Math.abs(Math.sin(t*9+n.g.f)))}
    if(n.av){const q=t*.75+n.f,r=11+3*Math.sin(t*.31+n.f*2),x=n.x+Math.cos(q)*r,z=n.z+Math.sin(q*1.0)*r;n.g.position.set(x,altura(n.x,n.z)+6.5+2.2*Math.sin(q*1.9+n.f),z);n.g.rotation.set(0,-q,-.5);const w=Math.sin(t*16+n.f)*(Math.sin(t*1.3+n.f)>0?.6:.1);n.g.a.rotation.z=w;n.g.d.rotation.z=-w}}}
export async function renascer(r){const d=RENASCE[r.id];J.caudalAlvo=caudal();if(!d)return;const n=pistas().length;await UI.ficha({foto:fotografar(d.m.find(m=>m!=='borboleta')),titulo:'O vale está a renascer',txt:d.t,nota:`${n} de ${VALE.length} regiões com vida nova`,cls:'bom',bot:['Ver à minha volta']});semear(r);tocar('missao')}

// ---------- pausas no campo: depois de dois exercícios seguidos, a personagem pede uma tarefa lá fora
// t: amostra (recolher três), rasto (seguir pegadas até ao animal) ou foto (fotografar um ser vivo)
// há pausa quando os dois exercícios anteriores também foram de caderno
export function pausaDe(r,m,d){const L=CAMPO[r.id],D=r.missoes[m].des,k=idD(r,m,d);if(!L||J.teste||S().campo.f[k]||d<2||d>=D.length||D[d].t==='mundo'||D[d-1].t==='mundo'||D[d-2].t==='mundo')return null;let i=0;while(i<d&&D[d-1-i].t!=='mundo')i++;if(i%2)return null;const n=Object.keys(S().campo.f).filter(q=>q.startsWith(r.id+'.')).length;return{k,i:n%L.length,...L[n%L.length]}}
const nomeDe=m=>(ANIMAIS[m]||PLANTAS[m]||{n:m}).n.toLowerCase();
export async function proporPausa(n,r,a,dizer){await dizer(n,[a.q]);const c=await UI.escolha('Pausa no campo',{amostra:'São três, aqui perto. Procura os brilhos.',rasto:'Segue as pegadas no chão.',foto:'Usa o botão Fotografar.'}[a.t],['Vamos a isso!','Continuar a resolver']);
  if(c!==0){S().campo.f[a.k]=2;E.guardar();return false}S().campo.at={k:a.k,r:r.id,i:a.i,v:0};E.guardar();montar();return true}
export const pausaAtiva=()=>S().campo.at;
export function largarPausa(){const a=S().campo.at;if(!a)return;S().campo.f[a.k]=2;S().campo.at=null;limpar();E.guardar()}
function limpar(){for(const o of J.campo||[]){J.cena.remove(o.g);if(o.s)J.cena.remove(o.s)}J.campo=[]}
const defDe=a=>CAMPO[a.r][a.i];
function retomar(){const a=S().campo.at;if(!CAMPO[a.r]||!CAMPO[a.r][a.i]){S().campo.at=null;return}montar()}
function montar(){limpar();const a=S().campo.at,d=defDe(a),r=E.reg(a.r),[,,x0,z0]=r.npc;
  if(d.t==='amostra'){for(let i=0;i<3;i++){if(a.v>>i&1)continue;const q=i*2.09+.7+a.i,p=sitio(x0+Math.cos(q)*(8+i*2),z0+Math.sin(q)*(8+i*2),.35,.7);if(!p){a.v|=1<<i;continue}const o=G.porObj(d.m,p[0],p[1],i*2);J.campo.push({...o,i,tipo:'campo'})}if(!J.campo.length)acabou()}
  else if(d.t==='rasto'){const q0=a.i*1.9+.5;let fim=null;for(let k=0;k<12&&!fim;k++){const q=q0+k*.55,x=x0+Math.cos(q)*24,z=z0+Math.sin(q)*24;if(agua(x,z)>altura(x,z)-.1||Math.abs(altura(x,z)-altura(x0,z0))>5)continue;const p=sitio(x,z,.6,.8);if(p&&Math.hypot(p[0]-x0,p[1]-z0)<32)fim=p}if(!fim)return acabou();
      const m=new THREE.MeshBasicMaterial({color:0x2b1a0d,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),g=new THREE.Group(),c=new THREE.CircleGeometry(.085,10).rotateX(-1.571),t=new THREE.CircleGeometry(.034,8).rotateX(-1.571);const dx=fim[0]-x0,dz=fim[1]-z0,L=Math.hypot(dx,dz),an=Math.atan2(dx,dz);
      for(let s=2.4;s<L-1;s+=.62){const w=Math.sin(s*.33)*1.3,k=(s/.62|0)%2?.13:-.13,x=x0+dx/L*s+Math.cos(an)*(w+k),z=z0+dz/L*s-Math.sin(an)*(w+k);if(agua(x,z)>altura(x,z))continue;const P=new THREE.Group();P.add(new THREE.Mesh(c,m));for(const[a1,b1]of[[-.07,.10],[0,.13],[.07,.10]]){const e=new THREE.Mesh(t,m);e.position.set(a1,0,b1);P.add(e)}P.position.set(x,chao(x,z)+.035,z);P.rotation.y=an;P.scale.setScalar(1.35);g.add(P)}
      J.cena.add(g);const b=criarObjeto(d.m);b.position.set(fim[0],chao(...fim),fim[1]);b.rotation.y=an+2.4;J.cena.add(b);const B={g:b,x:fim[0],z:fim[1],tipo:'campo',fim:1,m:d.m};J.campo.push({g,x:x0,z:z0,tipo:'pista'},B)}
  else if(ANIMAIS[d.m]&&!ANIMAIS[d.m].agua&&!G.vida.some(v=>v.m===d.m&&Math.hypot(v.x-x0,v.z-z0)<35)){const p=sitio(x0+10,z0+6,.5,.7);if(p)novoSer(d.m,p[0],p[1])}
  else if(PLANTAS[d.m]&&!PONTOS.some(q=>q.m===d.m&&Math.hypot(q.x-x0,q.z-z0)<40)&&!J.novosSeres.some(q=>q.g.userData.m===d.m&&Math.hypot(q.x-x0,q.z-z0)<30)){const p=sitio(x0+8,z0-5,.5,.7);if(p){const g=criarObjeto(d.m);g.position.set(p[0],altura(...p),p[1]);J.cena.add(g);J.novosSeres.push({g,e:g.scale.x,x:p[0],z:p[1],t:1})}}}
export function objetivoCampo(){const a=S().campo.at;if(!a)return null;const d=defDe(a),r=E.reg(a.r),[,,x0,z0]=r.npc;let x=x0,z=z0,t;
  if(d.t==='amostra'){const f=[0,1,2].filter(i=>!(a.v>>i&1)).length;t=`Recolhe as amostras: ${3-f} de 3`;const o=J.campo.slice().sort((p,q)=>Math.hypot(p.x-J.p.x,p.z-J.p.z)-Math.hypot(q.x-J.p.x,q.z-J.p.z))[0];if(o){x=o.x;z=o.z}}
  else if(d.t==='rasto'){t='Segue as pegadas';const o=J.campo.find(o=>o.fim);if(o){x=o.x;z=o.z}}else{t='Fotografa: '+nomeDe(d.m);const c=[...G.vida.filter(v=>v.m===d.m),...PONTOS.filter(q=>q.m===d.m),...J.novosSeres.filter(q=>q.g.userData.m===d.m)].filter((q,i,L)=>{const k=q=>Math.hypot(q.x-x0,q.z-z0)<45;return k(q)||!L.some(k)}).sort((p,q)=>Math.hypot(p.x-J.p.x,p.z-J.p.z)-Math.hypot(q.x-J.p.x,q.z-J.p.z))[0];if(c){x=c.x;z=c.z}}
  return{r,m:0,titulo:'Pausa no campo',txt:t,x,z}}
export function pertoCampo(t){for(const o of J.campo||[])if(o.tipo==='campo')t({t:'campo',o,txt:o.fim?'Ver quem é':'Recolher amostra'},o.x,o.z,o.fim?3.4:2.4)}
export function agirCampo(o){const a=S().campo.at;if(!a)return;if(o.fim)return acabou();a.v|=1<<o.i;J.cena.remove(o.g,o.s);J.campo.splice(J.campo.indexOf(o),1);tocar('achado');J.cao.feliz=3;E.guardar();if(a.v===7)acabou();else{const f=J.campo.length;UI.aviso(f===1?'Falta uma amostra.':`Faltam ${f} amostras.`);G.atualizar()}}
async function acabou(foto){const a=S().campo.at;if(!a)return;const d=defDe(a),r=E.reg(a.r);S().campo.f[a.k]=1;S().campo.at=null;E.guardar();limpar();J.modo='painel';UI.acao(null);J.cao.feliz=4;tocar('certo');
  await UI.ficha({foto:foto||fotografar(d.m),titulo:{amostra:'Amostras recolhidas!',rasto:'Encontraste: '+nomeDe(d.m),foto:'Que bela fotografia!'}[d.t],txt:d.f,nota:'Agora volta a falar com '+E.ART[r.npc[0]]+'.',cls:'bom'+(foto?' revelada':''),bot:['Continuar']});J.modo='livre';G.atualizar()}

// ---------- máquina fotográfica
const CHF='valeNascente.fotos',lerFotos=()=>{try{return JSON.parse(localStorage.getItem(CHF))||{}}catch{return{}}};
const guardarFoto=(m,id,src)=>{const f=lerFotos();f[m]={id,src};for(let i=0;i<6;i++)try{localStorage.setItem(CHF,JSON.stringify(f));return true}catch{const k=Object.keys(f).find(q=>q!==m);if(!k)return false;delete f[k]}return false};
// as imagens ficam só neste aparelho; o progresso guarda apenas as estrelas
export const fotoDe=m=>{const a=S().fotos[m],b=lerFotos()[m];return a&&b&&b.id===a.id?b.src:null};
let F=null;
export function abrirMaquina(){if(J.modo!=='livre')return;J.modo='foto';UI.acao(null);J.farejo=null;J.menina.g.visible=false;J.fotoPit=-.02;J.cam.pit=.06;
  const al=h('p','fq','Arrasta para apontar. Chega-te devagar: os animais assustam-se.'),z=h('div','fz',botao('−','',()=>zoom(-1)),botao('+','',()=>zoom(1)));z.children[0].setAttribute('aria-label','Afastar');z.children[1].setAttribute('aria-label','Aproximar');
  const d=botao('','disparo',disparar);d.setAttribute('aria-label','Tirar fotografia');const s=botao('Guardar a máquina','bt leve fs',fecharMaquina);F=h('div','maquina',h('i','vis'),al,z,d,s);F.al=al;F.fov=42;document.body.append(F);document.getElementById('hud').style.visibility='hidden';const k=e=>{if(e.key==='Escape')fecharMaquina();else if(e.code==='Space'||e.key==='Enter'){e.preventDefault();disparar()}else if(e.key==='+')zoom(1);else if(e.key==='-')zoom(-1);else if(/^Arrow/.test(e.key)){e.preventDefault();J.cam.yaw-=({ArrowRight:1,ArrowLeft:-1}[e.key]||0)*.06;J.cam.pit=clamp(J.cam.pit-({ArrowUp:1,ArrowDown:-1}[e.key]||0)*.05,-.9,.9)}};F.k=k;addEventListener('keydown',k)}
const zoom=s=>{F.fov=clamp(F.fov-s*9,15,55);tocar('toque')};
export function fecharMaquina(){if(!F)return;removeEventListener('keydown',F.k);F.remove();F=null;document.getElementById('hud').style.visibility='';J.menina.g.visible=true;J.C.fov=innerWidth<innerHeight?66:55;J.C.updateProjectionMatrix();J.modo='livre';G.atualizar()}
export function camaraFoto(C){const p=J.p,y=J.cam.yaw+Math.PI,t=-J.cam.pit;C.position.set(p.x,p.y+1.2,p.z);J.olha.set(p.x+Math.sin(y)*Math.cos(t),p.y+1.2+Math.sin(t),p.z+Math.cos(y)*Math.cos(t));C.lookAt(J.olha);if(F&&Math.abs(C.fov-F.fov)>.05){C.fov+=(F.fov-C.fov)*.2;C.updateProjectionMatrix()}C.updateMatrixWorld();if(F){const a=alvo();F.classList.toggle('pronta',!!a);const tx=a?(ANIMAIS[a.m]||PLANTAS[a.m]).n+(a.e===3?': perfeito!':a.e===2?': quase perfeito, centra ou aproxima':': aproxima mais'):'Procura um animal ou uma planta';if(F.tx!==tx){F.tx=tx;F.al.textContent=tx}}}
const q0=V();
function alvo(){const C=J.C,p=J.p,at=S().campo.at,quer=at&&defDe(at).t==='foto'?defDe(at).m:'';let b=null,mv=1e9;const v=(m,x,y,z,r)=>{const d=Math.hypot(x-p.x,z-p.z);if(d>r||d<.6)return;q0.set(x,y,z).project(C);if(q0.z>1||Math.abs(q0.x)>.62||Math.abs(q0.y)>.7)return;const c=Math.hypot(q0.x,q0.y),w=c+d/r*.4-(ANIMAIS[m]?.5:0)-(quer===m?.6:0);if(w<mv){mv=w;const perto=d*Math.tan(C.fov*.00873);b={m,d,c,e:1+(c<.3)+(perto<(ANIMAIS[m]?2.1:1.5))}}};
  for(const a of G.vida)if(a.g.visible)v(a.m,a.g.position.x,a.g.position.y+.3,a.g.position.z,Math.max(18,(a.E.raio||4)*3));for(const q of PONTOS)if(PLANTAS[q.m])v(q.m,q.x,altura(q.x,q.z)+.35,q.z,14);for(const n of J.novosSeres){const m=n.g.userData.m;if(PLANTAS[m])v(m,n.x,altura(n.x,n.z)+.35,n.z,14)}for(const o of J.campo||[])if(o.fim)v(o.m,o.x,chao(o.x,o.z)+.3,o.z,20);return b}
async function disparar(){if(!F||F.ocup)return;const a=alvo();F.ocup=1;tocar('pega');F.classList.add('flash');G.render();const R=J.R.domElement,w=420,hh=300,c=document.createElement('canvas');c.width=w;c.height=hh;const k=Math.min(R.width/w,R.height/hh)*.78;c.getContext('2d').drawImage(R,(R.width-w*k)/2,(R.height-hh*k)/2,w*k,hh*k,0,0,w,hh);const src=c.toDataURL('image/jpeg',.72);setTimeout(()=>F&&F.classList.remove('flash'),180);
  if(!a){UI.aviso('Ficou só a paisagem. Procura um ser vivo e põe-no no meio.');F.ocup=0;return}
  const s=S(),old=s.fotos[a.m],mo=momento.n,nova=!old||a.e>old.e||mo&&!old.mo;if(nova){const id=Math.random().toString(36).slice(2,8);s.fotos[a.m]={e:Math.max(a.e,old?old.e:0),id,...(mo?{mo}:old&&old.mo?{mo:old.mo}:{})};guardarFoto(a.m,id,src);E.guardar()}
  const at=s.campo.at,cumpre=at&&defDe(at).t==='foto'&&defDe(at).m===a.m;fecharMaquina();J.modo='painel';if(cumpre)return acabou(src);const i=ANIMAIS[a.m]||PLANTAS[a.m];
  await UI.ficha({foto:src,titulo:i.n,txt:'★'.repeat(a.e)+'☆'.repeat(3-a.e)+(mo?' · '+MOM[mo].n:''),nota:nova?a.e<3?'Guardada no caderno. Com o animal ao centro e mais perto ficava perfeita.'.replace('o animal',ANIMAIS[a.m]?'o animal':'a planta'):'Fotografia perfeita, guardada no caderno!':'Já tens uma melhor no caderno.',cls:'ser revelada',bot:['Continuar'],muda:1});J.modo='livre';G.atualizar()}
export function separadorFotos(c){const s=S().fotos,A=Object.keys(ANIMAIS),P=Object.keys(PLANTAS),n=Object.keys(s).length,perf=Object.values(s).filter(f=>f.e===3).length;c.append(h('p','intro',`${n} de ${A.length+P.length} seres vivos fotografados, ${perf} com três estrelas. Alguns animais aparecem mais ao amanhecer, à chuva ou ao anoitecer: escolhe a hora no Acampamento.`));
  for(const[t,L,M]of[['Animais',A,ANIMAIS],['Plantas e fungos',P,PLANTAS]])c.append(h('h4','sep',`${t}: ${L.filter(k=>s[k]).length} de ${L.length}`),h('div','cartas',L.sort((a,b)=>(s[b]?s[b].e:0)-(s[a]?s[a].e:0)).map(k=>{if(!s[k])return h('article','carta vazia',h('span','q','?'),h('b','',S().obs[k]?M[k].n:'Por fotografar'),h('p','',MOMD[k]||''));const i=h('img');i.src=fotoDe(k)||fotografar(k);i.alt='';return h('article','carta foto3',i,h('b','',M[k].n),h('p','','★'.repeat(s[k].e)+'☆'.repeat(3-s[k].e)+(s[k].mo?' · '+MOM[s[k].mo].n:'')))})));
  const K=Object.keys(S().achados);if(K.length)c.append(h('h4','sep',`Achados do cão a escavar: ${K.length} de ${Object.keys(ACHADOS).length}`),h('div','cartas',K.map(k=>h('article','carta',h('b','',ACHADOS[k][0]),h('p','',ACHADOS[k][1])))))}

// ---------- momentos do dia: luz diferente e animais que só então aparecem
export const MOM={amanhecer:{n:'Ao amanhecer',b:'Amanhecer',seres:['corco','raposa','javali','coelho'],t:'O Sol está a nascer. A esta hora, muitos animais saem para comer. Devagar e com a máquina na mão!'},chuva:{n:'À chuva',b:'Chuva',seres:['salamandra','ra','salamandra','ourico'],t:'Começou a chover. A salamandra e a rã adoram: a pele delas tem de estar sempre húmida.'},noite:{n:'Ao anoitecer',b:'Anoitecer',seres:['coruja','ourico','raposa','ourico'],t:'Está a escurecer. É a vez dos animais noturnos: ouve, olha e espera.'}};
const MOMD={salamandra:'Procura-a quando chove.',corco:'Sai cedo, ao amanhecer.',coruja:'Ativo ao anoitecer.',ourico:'Ativo ao anoitecer.',raposa:'Mais fácil ao amanhecer.'};
const momento={n:'',t:0,w:0,ant:'',prox:420};const SOL0=SOL.clone(),SO={amanhecer:[-.72,.13,.55],noite:[.6,.07,-.5],chuva:null};
const CORM={amanhecer:[0xff9a4a,1.15,0xffbb8a,2.2,.6,1],noite:[0x6f84e0,.3,0x2f3d6b,2,.3,.72],chuva:[0xb9c6cf,.4,0x9aa9b2,2.8,.75,.9]};let chuva=null,bichos=[],ENV=1,EXPO=1;
export function chamarMomento(n){fimMomento();if(!n){momento.n='';return}momento.n=momento.ant=n;momento.t=150;let k=0;for(const m of MOM[n].seres){const a=J.ang+.6-k*.55,q=13+k*3,p=sitio(J.p.x+Math.sin(a)*q,J.p.z+Math.cos(a)*q,.5,.8);k++;if(p){const v=novoSer(m,p[0],p[1],1);if(ANIMAIS[m].fixo){const t=criarObjeto('tronco');t.position.set(p[0],altura(...p),p[1]);J.cena.add(t);v.g.position.y=v.y0=altura(...p)+.42;v.tr=t}bichos.push(v)}}UI.aviso(MOM[n].t,7000)}
function fimMomento(){for(const v of bichos){const i=G.vida.indexOf(v);if(i>=0)G.vida.splice(i,1);J.cena.remove(v.g);if(v.tr)J.cena.remove(v.tr)}bichos=[]}
const c1=new THREE.Color(),s1=V();
function moverMomento(dt,sol,C){const M=momento;if(M.n){if(J.modo==='livre'||J.modo==='foto')M.t-=dt;if(M.t<0){M.n='';fimMomento();UI.aviso('O tempo mudou outra vez.')}}else if(J.modo==='livre'&&E.aberto()){M.prox-=dt;if(M.prox<0){M.prox=540;chamarMomento(['amanhecer','chuva','noite'][Math.random()*3|0])}}
  M.w+=((M.n?1:0)-M.w)*Math.min(1,dt*.9);const w=M.w,c=CORM[M.ant];if(w>.004&&c){if(!J.suja){ENV=J.cena.environmentIntensity;EXPO=J.R.toneMappingExposure}sol.color.lerp(c1.setHex(c[0]),w*.9);sol.intensity*=1+(c[1]-1)*w;const f=J.cena.fog;f.color.lerp(c1.setHex(c[2]),w*.8);f.density*=1+(c[3]-1)*w;mundo.horiz.value.lerp(c1,w*.7);J.cena.environmentIntensity=ENV*(1+(c[4]-1)*w);J.R.toneMappingExposure=EXPO*(1+(c[5]-1)*w);const o=SO[M.ant];if(o)SOL.copy(s1.set(...o).normalize()).lerp(SOL0,1-w).normalize();J.suja=1}
  else if(J.suja){J.suja=0;SOL.copy(SOL0);J.cena.environmentIntensity=ENV;J.R.toneMappingExposure=EXPO}
  const ch=M.ant==='chuva'&&w>.15;if(ch&&!chuva){const n=700,a=new Float32Array(n*6);for(let i=0;i<n;i++){const x=(Math.random()-.5)*26,y=Math.random()*12,z=(Math.random()-.5)*26;a.set([x,y,z,x+.02,y-.42,z],i*6)}chuva=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(a,3)),new THREE.LineBasicMaterial({color:0xdbe8f0,transparent:true,opacity:.6,depthWrite:false}));chuva.frustumCulled=false;J.cena.add(chuva)}
  if(chuva){chuva.visible=ch;if(ch){const a=chuva.geometry.attributes.position,q=a.array;for(let i=0;i<q.length;i+=6){let y=q[i+1]-dt*13;if(y<-2)y+=12;q[i+1]=y;q[i+4]=y-.42}a.needsUpdate=true;chuva.position.set(C.position.x,C.position.y-3,C.position.z);chuva.material.opacity=.6*w}}}
export const chove=()=>momento.ant==='chuva'?momento.w:0;

// ---------- truques do cão
export const TRUQUES=[['sentar','Sentar',10],['pata','Dar a pata',20],['rebolar','Rebolar',30],['escavar','Escavar',45]];
const ACHADOS={quinta:['Ferradura antiga','O ferro enferrujou: reagiu com o oxigénio do ar e com a água.'],bosque:['Bolota com raiz','Estava a germinar. Foi um esquilo ou um gaio que a enterrou e se esqueceu dela.'],charco:['Concha de caracol-de-água','É feita de calcário, tirado da água pelo próprio caracol.'],avo:['Caco de barro','O barro é argila cozida: uma rocha sedimentar transformada pelas pessoas.'],pedreira:['Cristal de quartzo','Cresceu devagar numa fenda do granito, com água muito quente à volta.'],encosta:['Ninho de minhocas','Por cada passo teu, há dezenas de minhocas a arejar a terra.'],moinho:['Seixo redondo','Já foi uma pedra com bicos. O rio rolou-o até ficar liso.'],colina:['Pena de gaivota','Viemos longe do mar! As aves marinhas entram para terra quando há temporal.'],estufa:['Bolbo de tulipa','Passa o inverno cheio de reservas, à espera da primavera.'],nascente:['Areia húmida','Aqui por baixo, a água circula entre os grãos e as fendas do granito.']};
const temT=k=>!!S().tem['truque.'+k];
export const sabeTruques=()=>TRUQUES.some(t=>temT(t[0]));
export function menuTruques(){if(J.modo!=='livre')return;const a=document.querySelector('.truques');if(a)return a.remove();const m=h('div','truques',TRUQUES.filter(t=>temT(t[0])).map(([k,n])=>botao(n,'',()=>{m.remove();fazer(k)})));document.body.append(m);setTimeout(()=>m.remove(),7000)}
let T=null,terra=null;
function fazer(k){const c=J.cao;if(J.modo!=='livre'||J.noAr)return;if(agua(c.p.x,c.p.z)>chao(c.p.x,c.p.z)+.1)return UI.aviso('Aqui há água a mais para truques.');T={k,t:0,x:J.p.x,z:J.p.z};tocar('latido',1);c.late=.3;J.farejo=null}
const DUR={sentar:3.4,pata:4,rebolar:2.6,escavar:3.6};
export function moverTruque(dt){if(!T)return;const c=J.cao;T.t+=dt;const u=T.t/DUR[T.k];if(u>=1||Math.hypot(J.p.x-T.x,J.p.z-T.z)>1.4||J.modo!=='livre'){const ok=u>=1,k=T.k;T=null;c.c.rotation.z=0;if(terra)terra.visible=false;if(ok){c.feliz=4;UI.coracoes();if(k==='escavar')achou()}return}
  const w=smooth(0,.15,u)*(1-smooth(.85,1,u));
  if(T.k==='sentar')c.modo='senta';
  else if(T.k==='pata'){c.modo='senta';c.P[0].rotation.x=-1.25*w-.15*Math.sin(T.t*6)*w;if(!T.a){T.a=1;J.menina.acenar=3}}
  else if(T.k==='rebolar'){const r=smooth(.12,.88,u)*Math.PI*4;c.c.rotation.z=r;c.c.position.y+=.09*Math.abs(Math.sin(r/2))-.02;for(const p of c.P)p.rotation.x=.6*Math.sin(r+p.position.x*20)}
  else{c.modo='fareja';c.c.rotation.x=.22*w;c.cab.rotation.x=.7*w;c.P[0].rotation.x=Math.sin(T.t*26)*.8*w;c.P[1].rotation.x=-Math.sin(T.t*26)*.8*w;
    if(!terra){terra=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(90),3)),new THREE.PointsMaterial({color:0x5b3c22,size:.05}));terra.frustumCulled=false;J.cena.add(terra)}terra.visible=true;terra.position.copy(c.g.position);terra.rotation.y=c.ang;const a=terra.geometry.attributes.position;for(let i=0;i<30;i++){const k=(T.t*1.9+i*.137)%1;a.setXYZ(i,((i*.37)%1-.5)*.3*(1+k),.06+k*.55-k*k*.6,.12-k*.75)}a.needsUpdate=true}}
async function achou(){const z=E.REGS.map(r=>{const q=mundo.mapa.zonas[r.id];return[r,Math.hypot(q[0]-J.p.x,q[1]-J.p.z)]}).sort((a,b)=>a[1]-b[1])[0];if(z[1]>45||S().achados[z[0].id])return UI.aviso(S().achados[z[0].id]&&z[1]<=45?'Nesta zona já encontrou o que havia. Experimenta noutra!':'Só terra. Experimenta mais perto de uma das zonas do mapa.');const a=ACHADOS[z[0].id];S().achados[z[0].id]=1;E.guardar();J.modo='painel';tocar('achado');await UI.ficha({foto:'assets/fotos/p_cao.webp',titulo:a[0],txt:a[1],nota:`Achado ${Object.keys(S().achados).length} de ${Object.keys(ACHADOS).length}, guardado no caderno em Fotografias`,cls:'bom',bot:['Que bom cão!']});J.modo='livre';G.atualizar()}
// parte do Acampamento: ensinar truques e esperar por outra hora do dia
export function acampar(c,fecha,re){const s=S(),L=h('div','ops-l');for(const[k,n,pr]of TRUQUES){const b=botao('','it'+(temT(k)?' tem on':''),()=>{if(temT(k)){fecha();setTimeout(()=>fazer(k),350);return}if(s.bol<pr){UI.aviso(`Faltam ${pr-s.bol} bolotas para aprender este truque.`);return}s.bol-=pr;s.tem['truque.'+k]=1;E.guardar();tocar('bolota');G.atualizar();re()});b.append(h('span','',n));if(!temT(k)){const e=h('em');e.innerHTML=bolota+pr;b.append(e)}L.append(b)}
  c.append(h('h4','sep','Truques do cão'),h('p','nota','Depois de aprender, usa o botão Truques. A escavar, encontra coisas em cada zona.'),L);
  c.append(h('h4','sep','Esperar por…'),h('div','ops-l',Object.keys(MOM).map(k=>{const b=botao('','it',()=>{fecha();setTimeout(()=>chamarMomento(k),350)});b.append(h('span','',MOM[k].b));return b})))}

export function passoVale(dt,t,sol,C){moverNovos(dt,t);moverMomento(dt,sol,C);if(J.modo!=='filme'&&J.caudalAlvo!=null){const k=Math.min(1,dt*.35);mundo.caudal.value+=(J.caudalAlvo-mundo.caudal.value)*k;const v=verdeAgora();if(mundo.verde.value<v)mundo.verde.value=Math.min(v,mundo.verde.value+dt*.03)}}
