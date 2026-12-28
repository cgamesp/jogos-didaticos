// Momentos da História: cada época tem uma cena em que os acontecimentos se passam à frente da menina e ela participa.
import * as THREE from 'three';
import {mundo,altura,chao,agua} from './mundo.js';
import {Trupe} from './trupe.js';
import {MOMENTOS} from './conteudo/momentos.js';
import {GUIAO} from './guioes.js';
import {PALCOS} from './palcos.js';
import * as E from './estado.js';
import {tocar} from './som.js';
import * as UI from './interface.js';
const SAIU=Symbol('saiu'),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),mis=(a,b,t)=>a+(b-a)*t,voltas=a=>Math.atan2(Math.sin(a),Math.cos(a));
// o sinal no mundo: uma ampulheta dourada que roda devagar
let sinal=null;
export function porSinal(cena,ep){if(sinal)sinal.removeFromParent();const m=PALCOS[ep.id];sinal=null;if(!m)return;const g=new THREE.Group(),o=new THREE.MeshStandardMaterial({color:0xe6b13c,roughness:.35,metalness:.55,emissive:0x5a3a06}),v=new THREE.MeshStandardMaterial({color:0xfff2c8,transparent:true,opacity:.55,roughness:.1,emissive:0x8a6a20}),M=(q,mt,y,rx=0)=>{const e=new THREE.Mesh(q,mt);e.position.y=y;e.rotation.x=rx;e.castShadow=mt===o;g.add(e)};
  for(const y of[.0,.86])M(new THREE.CylinderGeometry(.27,.27,.06,20),o,y);M(new THREE.CylinderGeometry(.05,.21,.38,18),v,.22);M(new THREE.CylinderGeometry(.21,.05,.38,18),v,.62);M(new THREE.ConeGeometry(.17,.18,16),o,.13);for(let i=0;i<3;i++){const a=i*Math.PI*2/3,e=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.84,7),o);e.position.set(Math.cos(a)*.24,.43,Math.sin(a)*.24);g.add(e)}
  const[x,z]=m.sitio,an=new THREE.Mesh(new THREE.TorusGeometry(.95,.045,8,44),o);an.rotation.x=Math.PI/2;an.position.y=.06;const G=new THREE.Group();G.add(g,an);G.position.set(x,chao(x,z),z);cena.add(G);sinal=G;G.gira=g;G.x=x;G.z=z}
export const animarSinal=(t,ver)=>{if(!sinal)return;sinal.visible=ver;sinal.gira.position.y=.62+Math.sin(t*1.8)*.08;sinal.gira.rotation.y=t*.8};
export {sitioDe} from "./palcos.js";
// ---------- realizador: tudo o que um guião pode pedir
class Cena{
  constructor(G,ep,M,id){Object.assign(this,{G,J:G.J,ep,M,id,rel:[],herois:[],t:0,vivo:true});this.o=(PALCOS[id].palco||[0,0]).slice(0,2);this.T=new Trupe(G.J.cena);this.nLaj=mundo.lajes.length;this.cm={e:V(),l:V(),de:V(),dl:V(),pe:V(),pl:V(),t:1,d:0};this.y0=altura(this.o[0],this.o[1])}
  p(x,z){return[this.o[0]+x,this.o[1]+z]}
  // tempo
  espera(s){if(!this.vivo)return Promise.reject(SAIU);const r=new Promise((ok,no)=>this.rel.push({s:this.G.J.teste?s*.12:s,ok,no}));r.catch(()=>{});return r}
  ate(p){if(!this.vivo)return Promise.reject(SAIU);let q;const r=Promise.race([p,new Promise((_,no)=>this.rel.push(q={s:1e9,ok(){},no}))]);r.then(()=>this.rel.splice(this.rel.indexOf(q)>>>0,1),()=>{});r.catch(()=>{});return r}
  vigia(){if(!this.vivo)throw SAIU}
  // atores: posições relativas ao palco
  ator(n,t,x,z,a,k){return this.T.ator(n,t,...this.p(x,z),a,k)}
  cavaleiro(n,x,z,a,k){return this.T.cavaleiro(n,...this.p(x,z),a,k)}
  fila(n,t,x0,z0,x1,z1,q,a,k={}){return Array.from({length:q},(_,i)=>{const u=q>1?i/(q-1):.5;return this.ator(n,t,mis(x0,x1,u)+.25*Math.sin(i*5.3),mis(z0,z1,u)+.25*Math.cos(i*3.7),a,typeof k==='function'?k(i):k)})}
  vai(w,pts,v,k){return this.ate(this.T.vai(w,pts.map(q=>this.p(...q)),this.J.teste?v*8:v,k))}
  // muda o centro da cena (mar alto, outra terra)
  muda(x,z,y=chao(x,z)){this.o=[x,z];this.y0=y}
  // move um grupo mantendo a formação
  marcha(L,dx,dz,v,k={}){if(this.J.teste)v*=8;return this.ate(Promise.all(L.map((w,i)=>this.T.vai(w,[[w.x+dx,w.z+dz]],v*(1+(k.solto||0)*Math.sin(i*4.7)),k))))}
  peca(fn,x,z,a,y){return this.T.peca(fn,...this.p(x,z),a,y)}
  sempre(f){this.T.passos.push(f)}
  // varia um valor de a até b durante s segundos
  anima(s,f){if(this.J.teste)s*=.12;let t=0;return this.ate(new Promise(ok=>{const g=dt=>{if(t>=s)return;t=Math.min(s,t+dt);const u=t/s;f(u*u*(3-2*u));if(t>=s)ok()};this.sempre(g)}))}
  // personagens principais da época (com rosto)
  heroi(i,x,z,a){const P=this.J.npcs[i],[X,Z]=this.p(x,z),h={P,x:X,z:Z,a,alvo:a,via:null,ver:1};P.g.visible=true;if(P.marca)P.marca.visible=false;this.herois.push(h);return h}
  anda(h,pts,v=1.4){return this.ate(new Promise(ok=>h.via={p:pts.map(q=>this.p(...q)),i:0,v,ok}))}
  menina(x,z,a,pose=null){const J=this.J,[X,Z]=this.p(x,z);J.p.set(X,chao(X,Z),Z);J.ang=a;J.vel=0;J.pose=pose;const c=J.cao.p,l=x>0?-1:1;J.caoAlvo.set(X+Math.cos(a)*.75*l,0,Z-Math.sin(a)*.75*l);c.copy(J.caoAlvo);c.y=chao(c.x,c.z);J.cao.ang=a;J.menina.g.visible=J.cao.g.visible=true}
  // chão de madeira ou tapete por cima da terra, onde se pode andar
  piso(x,z,w,d,h){const[X,Z]=this.p(x,z);mundo.lajes.push([X,Z,w/2,d/2,1,0,this.y0+h])}
  semPiso(){mundo.lajes.length=this.nLaj}
  semMenina(){this.men=null;this.J.menina.g.visible=this.J.cao.g.visible=false}
  // câmara: [x, altura, z] relativos ao palco; com d, desliza da posição atual
  cam(e,l,d=0){const c=this.cm,q=(v,o)=>{const[x,z]=this.p(v[0],v[2]);return o.set(x,this.y0+v[1],z)};c.de.copy(c.e);c.dl.copy(c.l);q(e,c.pe);q(l,c.pl);const k=innerWidth<innerHeight?1.5:innerWidth/innerHeight<1.45?1.15:1;{const r=c.pe.sub(c.pl).length();c.pe.multiplyScalar(1+Math.min(k-1,4.5/r)).add(c.pl)}c.d=d;c.t=0;if(!d){c.e.copy(c.pe);c.l.copy(c.pl)}return this}
  filmar(dt){const c=this.cm,C=this.J.C;c.t+=dt;if(c.d){const u=Math.min(1,c.t/c.d),k=u*u*(3-2*u);c.e.lerpVectors(c.de,c.pe,k);c.l.lerpVectors(c.dl,c.pl,k)}C.position.copy(c.e);C.position.y=Math.max(C.position.y,Math.max(chao(c.e.x,c.e.z),agua(c.e.x,c.e.z))+.45);C.lookAt(c.l);C.rotateX(-.075);this.J.olha.copy(c.l)}
  // texto: sem nome é o narrador; com número é a personagem da época; com texto é outra figura
  async diz(l,q){this.vigia();const n=this.J.npcs[q],nome=n?n.nome.split(',')[0]:q||'';await UI.falar(nome,[].concat(l).map(E.f),n?'assets/fotos/p_'+n.id+'.webp':null,s=>n&&(n.falar=s||2.4),this.J.n.cor,n?n.id:q||'narrador');this.vigia()}
  // participação: carregar várias vezes, e cada toque faz avançar a cena
  async ritmo(txt,n,cada){this.vigia();await UI.ritmo(E.f(txt),n,cada,this.J.teste);this.vigia()}
  // decisão: repete até perceber porquê
  async escolhe(tit,txt,ops){this.vigia();for(;;){const L=ops.map((o,i)=>[o,i]);if(!this.J.teste)L.sort(()=>Math.random()-.5);const i=await UI.ficha({titulo:tit,txt,bot:L.map(q=>q[0][0]),cls:'decide'});this.vigia();const[o,k]=L[i];tocar(k?'errado':'certo');await UI.ficha({titulo:k?'Ainda não':'Boa decisão!',txt:o[1],cls:k?'mau':'bom',bot:[k?'Pensar outra vez':'Continuar']});this.vigia();if(!k)return}}
  async pergunta(k){this.vigia();const r=await this.G.fazerMomento(this.M.des[k],E.idK(this.J.n,k),{titulo:this.M.n,passo:`${k+1}/${this.M.des.length}`});this.vigia();return r}
  corte(fn){return this.ate(new Promise((ok,no)=>UI.cortina(()=>{if(!this.vivo)return;try{fn&&fn();ok()}catch(e){no(e)}})))}
  cidade(v){if(mundo.obra)mundo.obra.g.visible=v}
  som(n,x){tocar(n,x)}
  // setas ou lanças pelo ar, do ponto a ao ponto b
  setas(a,b,n=12,larg=6,alto=5,s=1.4,grossa=0){const g=new THREE.InstancedMesh(new THREE.CylinderGeometry(grossa?.016:.010,grossa?.016:.010,grossa?1.9:.9,5),new THREE.MeshStandardMaterial({color:0x6b4a2a}),n),A=this.p(...a),B=this.p(...b),q=new THREE.Quaternion(),m=new THREE.Matrix4(),Y=V(0,1,0),d=V(),p=V(),L=Array.from({length:n},()=>[(Math.random()-.5)*larg,(Math.random()-.5)*larg*.6,Math.random()*.35]);g.frustumCulled=false;this.T.g.add(g);const po=(i,u)=>{const l=L[i],x=mis(A[0]+l[0],B[0]+l[0]*1.2,u),z=mis(A[1],B[1]+l[1],u),y0=chao(A[0],A[1])+1.6,y1=chao(x,z)+.25;return p.set(x,mis(y0,y1,u)+Math.sin(u*Math.PI)*alto,z).clone()};
    return this.anima(s,u=>{for(let i=0;i<n;i++){const v=Math.min(1,Math.max(0,(u*1.35-L[i][2]))),e=po(i,v),f=po(i,Math.min(1,v+.02));d.copy(v>=.98?e.clone().sub(po(i,.96)):f.sub(e)).normalize();m.makeRotationFromQuaternion(q.setFromUnitVectors(Y,d)).setPosition(e);g.setMatrixAt(i,m)}g.instanceMatrix.needsUpdate=true})}
  // corda esticada entre dois pontos que se mexem
  corda(fa,fb,r=.03){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,6),new THREE.MeshStandardMaterial({color:0xc8a870}));this.T.g.add(m);const a=V(),b=V(),d=V();m.frustumCulled=false;this.sempre(()=>{a.set(...fa());b.set(...fb());d.copy(b).sub(a);const l=d.length();m.position.copy(a).addScaledVector(d,.5);m.scale.y=l;m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())});return m}
  // superfície onde se desenha aos poucos
  desenho(w,h,fn,px=512){const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*h/w);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.92,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));this.T.g.add(m);m.pinta=u=>{fn(c.getContext('2d'),c.width,c.height,u);t.needsUpdate=true};m.pinta(0);return m}
  // põe actores, menina e cão em cima de uma peça que se mexe (navio): lugares no convés [x, y, z]
  bordo(p,L,men){const at=([x,y,z])=>{const C=Math.cos(p.a),S=Math.sin(p.a),k=p.sx?p.sx[0]:1;return[p.x+(x*C+z*S)*k,(p.y||0)+p.dy+y*k,p.z+(z*C-x*S)*k]};this.sempre(()=>{for(const[w,q,a]of L){[w.x,w.y,w.z]=at(q);w.a=p.a+a}});if(men){this.men=()=>{const J=this.J,[x,y,z]=at(men[0]),[u,v,w]=at(men[1]);J.p.set(x,y,z);J.menina.g.position.set(x,y,z);J.menina.g.rotation.y=J.ang=p.a+men[2];J.cao.p.set(u,v,w);J.cao.g.position.set(u,v,w);J.caoAlvo.set(u,v,w);J.cao.g.rotation.y=J.cao.ang=p.a+men[2]};this.J.menina.g.visible=this.J.cao.g.visible=true}}
  passo(dt){this.t+=dt;this.men&&this.men();for(const r of this.rel.slice())if((r.s-=dt)<=0){this.rel.splice(this.rel.indexOf(r),1);r.ok()}
    for(const h of this.herois){let v=0;if(h.via){const q=h.via.p[h.via.i],dx=q[0]-h.x,dz=q[1]-h.z,d=Math.hypot(dx,dz),s=h.via.v*dt;v=h.via.v;if(d<=s||d<.02){h.x=q[0];h.z=q[1];if(++h.via.i>=h.via.p.length){const ok=h.via.ok;h.via=null;v=0;ok()}}else{h.x+=dx/d*s;h.z+=dz/d*s;h.a+=voltas(Math.atan2(dx,dz)-h.a)*Math.min(1,dt*7)}}else h.a+=voltas(h.alvo-h.a)*Math.min(1,dt*5);const P=h.P;P.g.visible=!!h.ver;P.p.set(h.x,h.y??chao(h.x,h.z),h.z);P.g.position.copy(P.p);P.g.rotation.y=h.a;P.olhar=null;P.anima(dt,v)}
    this.T.passo(dt,this.J.C.position)}
  sai(){this.vivo=false;const L=this.rel;this.rel=[];for(const r of L)r.no(SAIU)}
}
// vive a cena do princípio ao fim. Devolve true se foi até ao fim.
export async function viver(G){
  const J=G.J,n=J.n,ep=J.ep,M=MOMENTOS[n.id],g=GUIAO[n.id];if(!M||!g||J.cenaH)return false;
  const antes=[J.p.x,J.p.z,J.ang];J.modo='conversa';J.com=null;J.farejo=null;UI.acao(null);UI.viagem({nome:M.n,data:M.data});tocar('portal');const t0=performance.now();await new Promise(r=>setTimeout(r,470));
  const c=new Cena(G,ep,M,n.id);let fim=false;const npc=J.npcs.map(P=>[P,P.p.x,P.p.z,P.ang]);let erro=null;
  const fecha=()=>{c.semPiso();if(mundo.obra)mundo.obra.g.visible=true;c.T.desfazer();for(const[P,x,z,a]of npc){P.p.set(x,chao(x,z),z);P.g.position.copy(P.p);P.g.rotation.y=a;P.g.visible=true}J.menina.g.visible=J.cao.g.visible=true;J.pose=null;J.cenaH=null;J.filme=null;mundo.semGente=0;UI.filme(null);G.voltarDaCena(antes)};
  try{await c.T.prepara(g.elenco||[]);J.cenaH=c;mundo.semGente=g.gente?0:1;J.filme=dt=>c.filmar(dt);for(const P of J.gente)P.g.visible=false;c.semMenina();g.montar(c);const falta=(J.teste?0:1500)-(performance.now()-t0);if(falta>0)await new Promise(r=>setTimeout(r,falta));
    UI.filme([],()=>{if(!c.vivo)return;c.sai();UI.calar();UI.fecharFichas()},'Sair da cena');UI.viagem(null);await g.cena(c);fim=true}
  catch(e){if(e!==SAIU){erro=e;console.error(e)}}
  c.vivo=false;await new Promise(r=>UI.cortina(()=>{fecha();r()}));if(erro)UI.aviso('Esta cena não conseguiu acabar. Podes tentar outra vez.');return fim}
