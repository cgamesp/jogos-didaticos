// O Vale da Nascente Velha: mundo, câmara, companheiro e missões.
import * as THREE from 'three';
import {mundo,altura,chao,agua,nivelRio,smooth,criarMundo,colidir,atualizarMundo} from './mundo.js';
import {luzes} from './luz.js';
import {criarPessoa,criarCao,lerBichos} from './personagens.js';
import {prepararObjetos,criarObjeto,fotografar} from './objetos.js';
import {fundir} from './fundir.js';
const mexe=g=>[g.userData.gira,...(g.userData.asas||[]).map(a=>a[0])];
import {criarCenario,ambiente,MESAS,PONTOS,sitio,plantasExtra} from './cenario.js';
import {ANIMAIS,PLANTAS,ONDE} from './natureza.js';
import {abrirExperiencia,resumo} from './experiencias.js';
import * as E from './estado.js';
import {S,REGS,VALE,FINAL,f,idD,idM,missaoAtual,desafioAtual,completa,pistas,aberto} from './estado.js';
import {abrirDesafio,h,botao,baralhar} from './desafios.js';
import {iniciarSom,tocar,atualizarSom,pausarSom} from './som.js';
import * as UI from './interface.js';
import {ic,bolota} from './icones.js';
import './tipos.js';
import * as VA from './vale.js';
const $=s=>document.querySelector(s), V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), lerp=THREE.MathUtils.lerp, clamp=THREE.MathUtils.clamp;
const tatil=matchMedia('(pointer:coarse)').matches;
const JA=()=>E.S;
export const J={modo:'carrega',p:V(-58,0,83),vy:0,noAr:false,ang:2.6,vel:0,cam:{yaw:2.6+Math.PI,pit:.20,dist:4.4,livre:0},npcs:{},objs:[],enig:[],farejo:null,seguir:null,parado:0,tatil};
let R,cena,C,lz,menina,cao,relogio=0,ult=0,qual;

// ---------- arranque
const QUAL={baixa:{arvores:26,raio:26,relva:5000,ladoRelva:34,alta:false,px:1,sombra:1024},media:{arvores:42,raio:34,relva:12000,ladoRelva:42,alta:false,px:1.5,sombra:1024},alta:{arvores:60,raio:42,relva:22000,ladoRelva:52,alta:true,px:2,sombra:2048}};
const temSave=E.carregar();
function escolherQual(){const q=JA().op.qual;if(QUAL[q])return q;const m=navigator.deviceMemory||8,n=navigator.hardwareConcurrency||4;if(tatil||Math.min(innerWidth,innerHeight)<600)return m<4||n<5?'baixa':'media';return n<4?'baixa':n<8?'media':'alta'}
async function arrancar(){
  const barra=$('#barra i'),pr=v=>barra.style.width=Math.round(v*100)+'%';qual=escolherQual();const q=QUAL[qual];J.qual=qual;
  R=new THREE.WebGLRenderer({canvas:$('#ecra'),antialias:qual!=='baixa',powerPreference:'high-performance'});J.R=R;
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.95;
  cena=new THREE.Scene();C=new THREE.PerspectiveCamera(55,1,.1,900);J.C=C;J.cena=cena;J.px=Math.min(devicePixelRatio||1,q.px);medir();addEventListener('resize',medir);
  $('#ecra').addEventListener('webglcontextlost',e=>{e.preventDefault();UI.erro('O mundo 3D parou. O teu progresso está guardado: recarrega a página para continuar.')});
  await criarMundo(cena,q,v=>pr(v*.7));lz=luzes(R,cena,true,q.sombra);J.luz=new THREE.DirectionalLight(0xfff1dc,0);cena.add(J.luz,J.luz.target);pr(.74);
  for(const g of[...cena.children])if(g.type==='Group')fundir(g,[mundo.roda,mundo.helice,mundo.anemo]);
  mundo.caudal.value=VA.caudalAgora();mundo.verde.value=VA.verdeAgora();
  [menina,cao]=await Promise.all([criarPessoa('menina'),criarCao(qual==='baixa'?14:qual==='media'?18:22),lerBichos().then(prepararObjetos)]);J.menina=menina;J.cao=cao;pr(.88);
  cena.add(menina.g,cao.g);cao.p=V();cao.ang=0;vestir();
  const s=JA();if(s.pos)J.p.set(s.pos[0],0,s.pos[1]);J.p.y=chao(J.p.x,J.p.z);cao.p.copy(J.p).add(V(1,0,.6));cao.p.y=chao(cao.p.x,cao.p.z);
  await Promise.all(GENTE.map(async r=>{const[m,n,x,z]=r.npc,P=await criarPessoa(m);P.p=V(x,chao(x,z),z);P.g.position.copy(P.p);P.ang=Math.atan2(J.p.x-x,J.p.z-z);P.nome=n;P.id=m;P.r=r;P.marca=marca();P.marca.position.y=P.alt+.42;P.g.add(P.marca);cena.add(P.g);J.npcs[r.id]=P}));
  J.npcs.nascente=J.npcs.quinta=J.npcs.avo;plantasExtra();criarCenario(cena,REGS);marcarMesas();semearEnigmas();semearVida();VA.prepararVale(J,{vida,porObj,atualizar,render:()=>R.render(cena,C)});pr(1);
  const sm=h('div');J.farol=farol();cena.add(J.farol);
  mundo.atualizarArvores(J.p.x,J.p.z,true);posAvo();atualizarMarcas();
  J.guarda=[J.p.x,J.p.z];J.p.set(TIT[0],chao(TIT[0],TIT[1]),TIT[1]);J.ang=TIT[2];cao.p.set(TIT[0]+Math.cos(TIT[2])*.62,0,TIT[1]-Math.sin(TIT[2])*.62);cao.p.y=chao(cao.p.x,cao.p.z);cao.ang=TIT[2];J.caoAlvo.copy(cao.p);mundo.atualizarArvores(J.p.x,J.p.z,true);
  J.modo='titulo';$('#carga').classList.add('some');setTimeout(()=>$('#carga').remove(),900);UI.titulo(temSave);R.setAnimationLoop(quadro);window.__pronto=1;
}
function medir(){const w=innerWidth,hh=innerHeight;R.setPixelRatio(J.px);R.setSize(w,hh,false);C.aspect=w/hh;C.fov=w<hh?66:55;C.updateProjectionMatrix();J.desv=null}
function marca(){const c=document.createElement('canvas');c.width=c.height=128;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.setScalar(.42);s.c=c;return s}
function pintarMarca(s,tx,cor){if(s.tx===tx+cor)return;s.tx=tx+cor;s.visible=!!tx;if(!tx)return;const x=s.c.getContext('2d');x.clearRect(0,0,128,128);x.fillStyle='#fff';x.beginPath();x.arc(64,56,50,0,7);x.moveTo(44,96);x.lineTo(64,126);x.lineTo(84,96);x.fill();x.fillStyle=cor;x.beginPath();x.arc(64,56,42,0,7);x.fill();x.fillStyle='#fff';x.font='800 58px Nunito,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(tx,64,60);s.material.map.needsUpdate=true}
export function atualizarMarcas(){for(const g of GENTE){const P=J.npcs[g.id];if(!P)continue;const r=regiaoDe(P);const m=missaoAtual(r);let t='',c=r.cor;if(r===FINAL){t='!';c=FINAL.cor}else if(r!==VALE[0]&&!aberto())t='';else if(m<0){t='✓';c='#5d8f4a'}else t=JA().ini[idM(r,m)]?'…':'!';pintarMarca(P.marca,t,c)}}
// a avó guarda três capítulos: a quinta, a aldeia e o final
const GENTE=VALE.filter(r=>r!==VALE[0]);
const regiaoDe=n=>n.id!=='avo'?n.r:finalAberto()?FINAL:completa(VALE[0])?n.r:VALE[0];
export const finalAberto=()=>pistas().length===VALE.length&&!JA().fim&&!completa(FINAL);
function posAvo(){const P=J.npcs.avo,r=finalAberto()?FINAL:VALE[0],[,,x,z]=r.npc;P.p.set(x,chao(x,z),z);P.g.position.copy(P.p)}
function farol(){const g=new THREE.CylinderGeometry(.55,.55,46,20,1,true).translate(0,23,0),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,uniforms:{t:mundo.tempo,o:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t,o;void main(){float a=pow(1.-u.y,1.6)*(.55+.18*sin(u.y*40.-t*2.5));gl_FragColor=vec4(1.,.78,.34,a*.42*o);}'});const f=new THREE.Mesh(g,m);f.frustumCulled=false;f.renderOrder=5;return f}

// ---------- enigmas, objetos das missões e vida do vale
const brilhoT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,248,210,1)');g.addColorStop(.18,'rgba(255,220,120,.8)');g.addColorStop(1,'rgba(255,190,60,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.fillStyle='rgba(255,250,225,.95)';x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?3:30;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
function porObj(m,x,z,rot){const o=criarObjeto(m),g=fundir(o,mexe(o)),a=agua(x,z),y=chao(x,z);g.position.set(x,a>y&&(m==='pato'||m==='ovos')?a-.03:y,z);g.rotation.y=rot;const b=new THREE.Box3().setFromObject(g);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:brilhoT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(x,b.max.y+.28,z);cena.add(g,s);return{m,g,s,x,z,y:g.position.y,top:b.max.y,fase:Math.random()*6,baseE:g.scale.x}}
function semearEnigmas(){for(const r of REGS)for(const e of r.enigmas){if(e.perto){const q=sitio(e.x,e.z,.45,.9);if(q){e.x=q[0];e.z=q[1]}}const o=porObj(e.m,e.x,e.z,(e.x*7.3)%6.28);o.e=e;o.r=r;o.tipo='enigma';J.enig.push(o)}}
export function buscas(){const b=[];for(const r of REGS){const m=missaoAtual(r);if(m<0||!JA().ini[idM(r,m)])continue;const d=desafioAtual(r,m);if(d>=0&&r.missoes[m].des[d].t==='mundo')b.push({r,m,d,des:r.missoes[m].des[d],id:idD(r,m,d)})}return b}
function atualizarBuscas(){const at=buscas();for(let i=J.objs.length;i--;){const o=J.objs[i];if(!at.some(b=>b.id===o.b.id)){cena.remove(o.g,o.s);J.objs.splice(i,1)}}
  for(const b of at){if(J.objs.some(o=>o.b.id===b.id))continue;const col=JA().col[b.id]||(JA().col[b.id]={v:[],e:0});b.des.objs.forEach((q,i)=>{if(col.v.includes(i))return;const o=porObj(q.m,q.x,q.z,(q.x*3.7+q.z)%6.28);Object.assign(o,{b,q,i,tipo:'busca'});J.objs.push(o)})}}
const vida=[];
// árvores novas da encosta: crescem no final da história
function plantar(){const G=new THREE.BufferGeometry(),v=[],c=[],n=[];const tri=(a,b,d,k,N)=>{for(const p of[a,b,d]){v.push(...p);c.push(...k);n.push(...N)}};for(let i=0;i<4;i++){const a=i*1.571,b=a+1.571,r=.018;tri([Math.cos(a)*r,0,Math.sin(a)*r],[Math.cos(b)*r,0,Math.sin(b)*r],[0,1,0],[.14,.08,.04],[Math.cos(a),0,Math.sin(a)])}
  for(let i=0;i<150;i++){const t=.25+.75*((i*.618)%1),a=i*2.4,R=.34*(1.15-t)+.05,s=.045+.03*((i*.37)%1),x=Math.cos(a)*R*((i%3)/3+.4),z=Math.sin(a)*R*((i%3)/3+.4),y=t+.06*Math.sin(i),q=a+1.2,dx=Math.cos(q)*s,dz=Math.sin(q)*s,g=.75+.5*((i*.77)%1),k=[.12*g,.27*g,.05*g],N=[Math.cos(a)*.6,.8,Math.sin(a)*.6];tri([x-dx,y,z-dz],[x+dz*.5,y+s*.5,z-dx*.5],[x+dx,y+s*.3,z+dz],k,N);tri([x-dx,y,z-dz],[x+dx,y+s*.3,z+dz],[x-dz*.5,y-s*.3,z+dx*.5],k,N)}
  G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setAttribute('color',new THREE.Float32BufferAttribute(c,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));const N=230,m=new THREE.InstancedMesh(G,new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.8}),N),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=V(),E1=V();m.castShadow=true;m.frustumCulled=false;const L=[];for(let i=0;L.length<N&&i<3000;i++){const a=i*2.399+Math.sin(i)*.5,r=Math.sqrt(i/N)*20,x=-58+Math.cos(a)*r*1.35,z=-100+Math.sin(a)*r;if(!(x>-56&&x<-34&&z>-113&&z<-93)&&podePassar(x,z,x+.1,z)&&Math.abs(altura(x+1,z)-altura(x,z))<1)L.push([x,altura(x,z)-.03,z,a,.9+.9*((i*.53)%1),(i*.29)%1])}
  let ant=-1;J.novas=()=>{const k=mundo.verde.value;if(k===ant)return;ant=k;m.visible=k>.02;L.forEach((o,i)=>{const s=o[4]*smooth(o[5]*.6,o[5]*.6+.4,k)*.95;Q.setFromAxisAngle(E1.set(0,1,0),o[3]);M.compose(P.set(o[0],o[1],o[2]),Q,E1.set(s,s,s));m.setMatrixAt(i,M)});m.count=L.length;m.instanceMatrix.needsUpdate=true};cena.add(m);J.novas()}
function semearVida(){plantar();for(const[m,ax,az]of ONDE){const E1=ANIMAIS[m];let x=ax,z=az,y;
    if(E1.ninho){if(!mundo.ninho)continue;[x,y,z]=mundo.ninho}else if(E1.vau){let mv=1e9;for(let i=0;i<220;i++){const a=i*2.4,d=.8*Math.sqrt(i),X=ax+Math.cos(a)*d,Z=az+Math.sin(a)*d,f=agua(X,Z)-altura(X,Z),v=Math.abs(f-.14)*8+d*.05;if(v<mv){mv=v;x=X;z=Z}}}else if(!E1.agua&&!E1.salta&&m!=='gaivota'&&m!=='ra'){const q=sitio(ax,az,.45,.6);if(q)[x,z]=q}
    const g=criarObjeto(m);if(E1.fixo){const t=criarObjeto('tronco');t.position.set(x,altura(x,z),z);cena.add(t);mundo.colisores.push([x,z,.5]);y=altura(x,z)+.42}g.position.set(x,y??chao(x,z),z);g.rotation.y=Math.random()*6;cena.add(g);
    vida.push({m,g,x,z,ox:x,oz:z,y0:y,E:E1,a:g.rotation.y,t:Math.random()*4,v:0,h:0,f:Math.random()*9,col:mundo.colisores.filter(c=>Math.hypot(c[0]-x,c[1]-z)<13+Math.abs(c[2]))})}
  const am=new THREE.MeshStandardMaterial({color:0xf4f4f2,side:2,roughness:.8}),ag=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,.12,0,0,-.12,.55,.05,-.05,.55,.05,-.05,1.05,0,-.22,.5,.05,.1,0,0,.12,.55,.05,-.05,.5,.05,.1],3));ag.computeVertexNormals();J.aves=[];for(let i=0;i<9;i++){const g=new THREE.Group(),c=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),am);c.scale.set(.8,.75,2.4);const a=new THREE.Mesh(ag,am),b=new THREE.Mesh(ag,am);b.scale.x=-1;g.add(c,a,b);g.a=a;g.b=b;g.k={cx:i<5?-10+i*7:-60+i*20,cz:i<5?168:-20-i*6,r:14+i*4,y:15+i*2.2,s:.22+.03*(i%3),f:i*2};cena.add(g);J.aves.push(g)}
  J.borb=[];for(let i=0;i<(qual==='baixa'?3:7);i++){const g=criarObjeto('borboleta');g.traverse(o=>o.castShadow=false);g.k={a:i,t:0,x:0,z:0};g.scale.setScalar(.45+.2*Math.random());cena.add(g);J.borb.push(g)}}
const bateVida=(v,x,z)=>v.col.some(c=>{const a=x-c[0],b=z-c[1];if(c.length===3)return a*a+b*b<(c[2]+.4)**2;const u=a*c[4]-b*c[5],w=a*c[5]+b*c[4];return Math.abs(u)<-c[2]+.4&&Math.abs(w)<c[3]+.4});
function moverVida(dt,t){const p=J.p;for(const v of vida){const d=Math.hypot(v.x-p.x,v.z-p.z),e=v.E;v.g.visible=d<85;if(d>85)continue;
    if(e.ninho||e.fixo||e.vau){let da=v.a-v.g.rotation.y;v.t-=dt;if(v.t<0){v.t=3+Math.random()*5;v.a+=(Math.random()-.5)*(e.vau?1.2:.9)}v.g.rotation.y+=Math.atan2(Math.sin(da),Math.cos(da))*Math.min(1,dt*2);v.g.rotation.x=e.vau?.05+.05*Math.sin(t*.5+v.f)+(Math.sin(t*.37+v.f)>.94?.35:0):.03*Math.sin(t*1.1+v.f);continue}
    if(e.salta){const k=((t+v.f*3)%7)/1.1,w=Math.max(altura(v.x,v.z),agua(v.x,v.z)),q=k<1;v.g.visible=q;if(q){const a=v.a,s=(k-.5)*1.7;v.g.position.set(v.x+Math.sin(a)*s,w-.12+Math.sin(k*Math.PI)*.85,v.z+Math.cos(a)*s);v.g.rotation.set((k-.5)*2.2,a,Math.sin(k*18)*.15)}continue}
    const foge=e.foge&&d<e.foge;v.t-=dt;if(foge){v.a=Math.atan2(v.x-p.x,v.z-p.z)+Math.sin(v.f*7+t)*.4;v.v=e.v>1?5.2:6;v.t=.6}else if(v.t<0){v.t=1.5+Math.random()*4;v.v=Math.random()<.45?e.v:0;v.a=Math.hypot(v.x-v.ox,v.z-v.oz)>6?Math.atan2(v.ox-v.x,v.oz-v.z):v.a+(Math.random()-.5)*2.4}
    if(v.v>0){const nx=v.x+Math.sin(v.a)*v.v*dt,nz=v.z+Math.cos(v.a)*v.v*dt;const ok=(e.agua?agua(nx,nz)>altura(nx,nz)+.1:agua(nx,nz)<altura(nx,nz))&&(!bateVida(v,nx,nz)||bateVida(v,v.x,v.z));if(ok&&Math.abs(altura(nx,nz)-altura(v.x,v.z))<v.v*dt*1.4+.02){v.x=nx;v.z=nz}else v.a+=2;v.h+=dt*(foge?13:e.s?8:4+e.v*5)}
    const anda=v.v>0,y=e.agua?Math.max(altura(v.x,v.z),agua(v.x,v.z)-.04)+Math.sin(t*1.7+v.ox)*.008:altura(v.x,v.z)+(anda?Math.abs(Math.sin(v.h))*(foge?.22:e.s||.018):0);v.g.position.set(v.x,y,v.z);let da=v.a-v.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));v.g.rotation.y+=da*Math.min(1,dt*(e.raio>3.2&&!foge?2.5:7));v.g.rotation.x=anda&&!e.agua?-Math.cos(v.h)*(e.s||foge?.16:.03):Math.sin(t*.8+v.oz)*.03;v.g.rotation.z=anda&&!e.s&&!e.agua?Math.sin(v.h)*.025:0}
  for(const k in MESAS){const m=MESAS[k];if(!m.s)continue;const d=Math.hypot(m.x-p.x,m.z-p.z);m.s.visible=d<60&&J.modo==='livre';m.s.position.y=m.y+1.75+Math.sin(t*2.1)*.06;m.s.scale.setScalar(.5*(1+d*.03))}
  for(const a of J.aves){const k=a.k,q=t*k.s+k.f;a.position.set(k.cx+Math.cos(q)*k.r,k.y+Math.sin(q*1.7)*2+(k.cz<100?22:0),k.cz+Math.sin(q)*k.r);a.rotation.set(0,-q,-.25);const w=Math.sin(q*3)>.2?Math.sin(t*7+k.f)*.5:.12;a.a.rotation.z=w;a.b.rotation.z=-w}
  for(const b of J.borb){const k=b.k;if(!k.x||Math.hypot(k.x-p.x,k.z-p.z)>22){const a=Math.random()*6.28,d=6+Math.random()*12;k.x=p.x+Math.sin(a)*d;k.z=p.z+Math.cos(a)*d}k.a+=Math.sin(t*1.3+k.x)*dt*2.4;const nx=k.x+Math.sin(k.a)*dt*1.1,nz=k.z+Math.cos(k.a)*dt*1.1;k.x=nx;k.z=nz;const pr=p.y>24||mundo.verde.value<.5&&k.x<-100&&k.z<20?0:1;b.visible=!!pr;b.position.set(nx,Math.max(altura(nx,nz),agua(nx,nz))+.05+.35*Math.sin(t*1.9+k.a),nz);b.rotation.y=k.a;bater(b,t*1.2)}
  for(const L of[J.enig,J.objs])for(const o of L){const d=Math.hypot(o.x-p.x,o.z-p.z);const ve=d<70;o.g.visible=ve;const nv=o.tipo==='busca'||!JA().enig[o.e.id];o.s.visible=ve&&nv&&d<48;if(!ve)continue;if(nv){const k=.5+.5*Math.sin(t*3+o.fase);o.s.scale.setScalar((.34+.16*k)*(1+d*.025));o.s.material.rotation=t*.5}if(o.g.userData.vivo){o.g.scale.y=o.baseE*(1+.018*Math.sin(t*2.6+o.fase));if(d<9)virar(o.g,Math.atan2(p.x-o.x,p.z-o.z),dt*2)}if(o.g.userData.voa)bater(o.g,t+o.fase);if(o.g.userData.gira)o.g.userData.gira.rotation.z-=dt*3}}
const bater=(g,t)=>{const A=g.userData.asas;if(A)for(const[p,s]of A)p.rotation.z=s*(.35+.75*Math.abs(Math.sin(t*7)))};
const virar=(g,a,k)=>{let d=a-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,k)};

// ---------- comandos
const tec={};const K={KeyW:'f',ArrowUp:'f',KeyS:'t',ArrowDown:'t',KeyA:'e',ArrowLeft:'e',KeyD:'d',ArrowRight:'d',ShiftLeft:'c',ShiftRight:'c'};
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(J.fala){if(['Space','Enter','KeyE'].includes(e.code)){e.preventDefault();if(!e.repeat)J.fala()}return}if(J.festa){if(K[e.code]&&J.festa.t>1.3)J.festa.sai=1;return}if(J.modo!=='livre')return;if(K[e.code]){tec[K[e.code]]=1;e.preventDefault()}if(e.repeat)return;if(e.code==='Space'){e.preventDefault();saltar()}else if(e.code==='KeyE'||e.code==='Enter'){if(document.activeElement&&document.activeElement.tagName==='BUTTON'&&e.code==='Enter')return;e.preventDefault();agir()}else if(e.code==='KeyF')farejar();else if(e.code==='KeyM')UI.mapa();else if(e.code==='KeyC')UI.caderno()});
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
export function saltar(){if(J.modo==='livre'&&!J.noAr&&J.fundo<.5){J.vy=4.6;J.noAr=true;tocar('salto')}}

// ---------- movimento
export function podePassar(x,z,x2,z2){ // regras usadas também nos testes
  if(Math.hypot(x2,z2)>246||Math.abs(x2)>244||Math.abs(z2)>244)return false;const y=chao(x,z),y2=chao(x2,z2),d=Math.hypot(x2-x,z2-z)||1e-6;if(agua(x2,z2)-y2>1.25)return agua(x,z)-y>agua(x2,z2)-y2;const e=.35,ex=(x2-x)/d*e,ez=(z2-z)/d*e;const s=(chao(x2+ex,z2+ez)-y)/(d+e);return s<1.25}
function andar(dt){
  let ix=(tec.d?1:0)-(tec.e?1:0)+joy.x,iz=(tec.t?1:0)-(tec.f?1:0)+joy.y;let m=Math.min(1,Math.hypot(ix,iz));if(J.modo!=='livre')m=0;const cor=tec.c||(joy.id!==null&&m>.92);
  let alvo=m<.08?0:(tec.c||joy.id!==null)?lerp(1.6,cor?6.9:4.2,m):4.2;const p=J.p,ag=agua(p.x,p.z);J.fundo=Math.max(0,ag-chao(p.x,p.z));alvo*=1-.55*smooth(.25,1,J.fundo);J.vel+=(alvo-J.vel)*Math.min(1,dt*(alvo>J.vel?7:11));
  let vira=0;if(m>=.08){const a=J.cam.yaw+Math.atan2(ix,iz);let d=a-J.ang;d=Math.atan2(Math.sin(d),Math.cos(d));vira=d;J.ang+=d*Math.min(1,dt*11);J.parado=0;if(J.cam.livre<=0&&Math.abs(ix)<.95*Math.abs(iz)+1&&iz<.3){let q=J.ang+Math.PI-J.cam.yaw;q=Math.atan2(Math.sin(q),Math.cos(q));J.cam.yaw+=q*dt*.85}}else J.parado+=dt;
  if(J.vel>.02){const s=J.vel*dt,dx=Math.sin(J.ang)*s,dz=Math.cos(J.ang)*s;if(J.noAr||podePassar(p.x,p.z,p.x+dx,p.z+dz)){if(J.noAr&&!podePassar(p.x,p.z,p.x+dx,p.z+dz)&&chao(p.x+dx,p.z+dz)>p.y+.1){}else{p.x+=dx;p.z+=dz}}else if(podePassar(p.x,p.z,p.x+dx,p.z))p.x+=dx;else if(podePassar(p.x,p.z,p.x,p.z+dz))p.z+=dz;else J.vel*=.6;
    colidir(p,.28);for(const r of GENTE){const n=J.npcs[r.id];if(!n)continue;const d=Math.hypot(p.x-n.p.x,p.z-n.p.z);if(d<.75&&d>.001){p.x+=(p.x-n.p.x)/d*(.75-d);p.z+=(p.z-n.p.z)/d*(.75-d)}}}
  const y=chao(p.x,p.z);if(J.noAr){J.vy-=12.5*dt;p.y+=J.vy*dt;if(p.y<=y){p.y=y;J.noAr=false;J.vy=0;tocar(J.fundo>.05?'pagua':'passo',1.6)}}else{if(p.y-y>.7){J.noAr=true;J.vy=0}else p.y+=(y-p.y)*Math.min(1,dt*18)}
  menina.g.position.copy(p);menina.g.rotation.y=J.ang;menina.anima(dt,J.noAr?3.2:J.vel,{vira,festa:J.festa});
  J.ps=(J.ps||0)+J.vel*dt;if(!J.noAr&&J.ps>(J.vel>5?1.25:.8)){J.ps=0;tocar(J.fundo>.04?'pagua':'passo',J.vel>5?1.3:.8)}
}
const cp=V();
function moverCao(dt){const p=J.p,c=cao.p;let tx,tz,vm,modo='';const pr=J.farejo;
  if(J.modo==='conversa'||J.modo==='vitrine'||J.modo==='titulo'||J.modo==='festa'){tx=J.caoAlvo.x;tz=J.caoAlvo.z;vm=J.modo==='festa'?2.6:5}
  else if(pr){const dm=Math.hypot(pr.x-p.x,pr.z-p.z),dc=Math.hypot(pr.x-c.x,pr.z-c.z),av=Math.hypot(c.x-p.x,c.z-p.z);const a=Math.atan2(pr.x-p.x,pr.z-p.z);const f=Math.min(6.5,Math.max(0,dm-.9));tx=p.x+Math.sin(a)*f;tz=p.z+Math.cos(a)*f;vm=av>8&&dc<dm?0:8.2;modo='fareja';if(dm<3.2){J.farejo=null;tocar('latido',2);cao.late=.6;cao.feliz=4;UI.aviso(f2('{cao} encontrou! Vê o que está aqui.'));UI.hud()}}
  else{const a=J.ang+(J.vel>.5?2.55:1.9),d=J.vel>.5?1.35:1.1;tx=p.x+Math.sin(a)*d;tz=p.z+Math.cos(a)*d;vm=8.4}
  const dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz);if(d>32&&!pr&&J.modo==='livre'){const a=J.cam.yaw;c.x=p.x+Math.sin(a)*7;c.z=p.z+Math.cos(a)*7;c.y=chao(c.x,c.z)}
  const para=J.modo==='livre'?.45:J.modo==='festa'?.03:.12;let v=d<para?0:Math.min(vm,Math.max(.8,d*3.1));if(cao.para&&d<1.1&&J.vel<.1&&!pr&&J.modo!=='festa')v=0;cao.para=v===0;
  if(v>0){const a=Math.atan2(dx,dz);let q=a-cao.ang;q=Math.atan2(Math.sin(q),Math.cos(q));cao.ang+=q*Math.min(1,dt*10);const s=Math.min(v*dt,d);c.x+=dx/d*s;c.z+=dz/d*s;cp.copy(c);colidir(c,.16);if(J.modo==='livre'&&Math.hypot(cp.x-c.x,cp.z-c.z)>s*.95&&s>0){const k=s*1.2;c.x+=Math.cos(a)*k;c.z-=Math.sin(a)*k}}
  else if(J.modo!=='vitrine'&&J.modo!=='titulo'){const a=Math.atan2(p.x-c.x,p.z-c.z);if(J.parado>1.2||J.modo==='conversa'||J.modo==='festa'){let q=(J.modo==='conversa'&&J.com?Math.atan2(J.com.p.x-c.x,J.com.p.z-c.z):J.festa?J.festa.cao:a)-cao.ang;q=Math.atan2(Math.sin(q),Math.cos(q));cao.ang+=q*Math.min(1,dt*(J.modo==='festa'?8:4))}}
  const g=chao(c.x,c.z),w=agua(c.x,c.z),nada=w-g>.22,y=nada?w-.19:g;c.y+=(y-c.y)*Math.min(1,dt*16);
  const sent=v===0&&(J.parado>2.6||J.modo!=='livre')&&!nada;cao.modo=sent&&J.modo!=='vitrine'&&J.modo!=='festa'?'senta':modo;cao.olhar=v===0&&J.modo==='livre'&&J.parado>1?cp.copy(p).setY(p.y+1.2).clone():J.modo==='vitrine'?C.position.clone():null;
  if(cao.pulo>0){cao.pulo-=dt;cao.salto=Math.abs(Math.sin(cao.pulo*9))*.16}else cao.salto=0;
  cao.g.position.copy(c);cao.g.rotation.y=cao.ang;cao.anima(dt,v>0?v:nada?1.6:0);VA.moverTruque(dt);
  // avisa quando há algo perto por descobrir
  if(J.modo==='livre'&&!pr&&aberto()&&relogio>(J.prox||20)){const e=J.enig.find(o=>!JA().enig[o.e.id]&&Math.hypot(o.x-p.x,o.z-p.z)<24&&!o.avisou);if(e){e.avisou=1;J.prox=relogio+25;tocar('latido',2);cao.late=.6;UI.aviso(f2('{cao} sente alguma coisa aqui perto…'))}}
}
const f2=t=>f(t);
// ---------- câmara
const TIT=J.TIT=[34.5,61,-.26,.35];
const alvoC=V(),posC=V(),tmp=V(),tmp2=V();let camOk=false;
function camara(dt){let sx=0,sy=0;
  if(J.filme){J.filme(dt);C.updateMatrixWorld();desvio(0,0,dt);return}
  if(J.modo==='foto'){VA.camaraFoto(C);return}
  if(J.modo==='titulo'){const a=TIT[2]+TIT[3]+Math.sin(relogio*.12)*.22;alvoC.set(J.p.x,J.p.y+.95,J.p.z);posC.set(J.p.x+Math.sin(a)*3.6,0,J.p.z+Math.cos(a)*3.6);posC.y=Math.max(chao(posC.x,posC.z)+.7,J.p.y+1.15);C.position.copy(posC);J.olha.copy(alvoC);C.lookAt(alvoC);sx=innerWidth>820?.20:0;sy=innerWidth>820?0:.24;desvio(sx,sy,1);return}
  if(J.modo==='conversa'&&J.com){const n=J.com,k=Math.min(1,dt*4.2);posC.copy(J.camCom);alvoC.set(n.p.x,n.p.y+n.alt-.20,n.p.z);if(!camOk){C.position.copy(posC);J.olha.copy(alvoC);camOk=true}C.position.lerp(posC,k);J.olha.lerp(alvoC,k);C.lookAt(J.olha);const pa=document.body.classList.contains('com-painel');if(pa){if(innerWidth>820)sx=-.27;else sy=.30}else sy=.06;desvio(sx,sy,k);return}
  if(J.modo==='vitrine'){const k=Math.min(1,dt*4);const a=J.ang,q=innerWidth>820?2.5:3.7;posC.set(J.p.x+Math.sin(a+.25)*q,J.p.y+.95,J.p.z+Math.cos(a+.25)*q);posC.y=Math.max(posC.y,chao(posC.x,posC.z)+.35);alvoC.set(J.p.x+Math.cos(a)*.22,J.p.y+.72,J.p.z-Math.sin(a)*.22);C.position.lerp(posC,k);J.olha.lerp(alvoC,k);C.lookAt(J.olha);if(innerWidth>820)sx=-.24;else sy=.27;desvio(sx,sy,k);return}
  if(J.modo==='festa'&&J.festa){const k=Math.min(1,dt*3.2);C.position.lerp(J.camCom,k);J.olha.lerp(J.festa.alvo,k);C.lookAt(J.olha);desvio(0,0,k);return}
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
function quadro(t){const dt=Math.min(.05,(t-ult)/1000||.016);const real=(t-ult)||16;ult=t;if(document.body.classList.contains('tapado'))return;passo(dt);R.render(cena,C);
  if(J.modo==='livre'&&real<400){nf++;nt+=real;if(nf>=50){const m=nt/nf;nf=nt=0;if(m>30&&J.px>.65){J.px=Math.max(.65,J.px*.86);medir();lento++}else if(m<17.5&&lento<3&&J.px<Math.min(devicePixelRatio||1,QUAL[qual].px)){J.px=Math.min(J.px*1.08,QUAL[qual].px,devicePixelRatio||1);medir()}}}}
export function passo(dt){relogio+=dt;const s=JA();if(J.modo==='livre'||J.modo==='conversa')s.tempo+=dt;
  festa(dt);andar(dt);moverCao(dt);
  for(const r of GENTE){const n=J.npcs[r.id];if(!n)continue;const d=Math.hypot(n.p.x-J.p.x,n.p.z-J.p.z);n.g.visible=d<95||!!J.filme;if(!n.g.visible)continue;if(d>55&&(relogio*4|0)%2)continue;const pt=d<9;if(pt)virar(n.g,Math.atan2(J.p.x-n.p.x,J.p.z-n.p.z),dt*4);n.olhar=pt?tmp.set(J.p.x,J.p.y+1.3,J.p.z).clone():null;if(pt&&!n.viu&&J.modo==='livre'){n.viu=1;n.acenar=2.2}if(d>30)n.viu=0;n.anima(dt,0);n.marca.position.y=n.alt+.42+Math.sin(relogio*2.4)*.05;n.marca.visible=!!n.marca.tx&&n.marca.tx[0]!=='#'&&J.modo==='livre';n.marca.scale.setScalar(.42*(1+d*.03))}
  menina.olhar=J.modo==='titulo'?null:J.modo==='conversa'&&J.com?tmp.set(J.com.p.x,J.com.p.y+J.com.alt-.15,J.com.p.z).clone():J.modo==='vitrine'?C.position.clone():J.festa?tmp.copy(cao.p).setY(cao.p.y+.3).clone():null;
  moverVida(dt,relogio);J.novas();camara(dt);{const L=J.luz,a=J.modo==='conversa'||J.modo==='vitrine'||J.modo==='titulo'?1.5:0;L.intensity+=(a-L.intensity)*Math.min(1,dt*4);L.target.position.copy(J.olha);L.position.copy(C.position).y+=.6;L.target.updateMatrixWorld()}atualizarMundo(dt,C,J.p);ambiente(dt,J.p,C,lz.sol);VA.passoVale(dt,relogio,lz.sol,C);lz.seguir(J.modo==='filme'?J.olha:J.p);
  const o=J.alvo;const m=J.farol.material.uniforms.o;let al=0;if(o&&J.modo==='livre'&&!J.farejo){J.farol.position.set(o.x,altura(o.x,o.z)-.5,o.z);al=smooth(10,22,Math.hypot(o.x-J.p.x,o.z-J.p.z))}m.value+=(al-m.value)*Math.min(1,dt*3);J.farol.visible=m.value>.01;
  J.t10=(J.t10||0)-dt;if(J.t10<0){J.t10=.12;if(J.modo==='livre')perto();UI.bussola();const rr=nivelRio(J.p.x,J.p.z)[0];atualizarSom({y:J.p.y,rio:VA.chove()>.3?Math.min(rr,9):rr,mar:Math.max(0,185-J.p.z),caudal:mundo.caudal.value,charco:Math.hypot(J.p.x-122,J.p.z-128),queimado:mundo.verde.value<.5&&Math.hypot(J.p.x+110,J.p.z+40)<60})}
  J.tg=(J.tg||0)+dt;if(J.tg>12){J.tg=0;if(J.modo==='livre')gravarPos()}
}
export function gravarPos(){JA().pos=[+J.p.x.toFixed(1),+J.p.z.toFixed(1)];E.guardar()}

// ---------- o que está ao alcance
function perto(){const p=J.p;let b=null,bd=9;const t=(o,x,z,r)=>{const d=Math.hypot(x-p.x,z-p.z);if(d<r&&d<bd){bd=d;b=o}};
  for(const r of GENTE){const n=J.npcs[r.id];t({t:'npc',n,txt:'Falar com '+E.ART[n.id]},n.p.x,n.p.z,3.2)}
  for(const o of J.objs)t({t:'busca',o,txt:o.b.des.medir?'Ler o instrumento':'Observar: '+o.q.n},o.x,o.z,2.6);
  for(const o of J.enig)t({t:'enigma',o,txt:JA().enig[o.e.id]?'Rever: '+o.e.n:'Investigar'},o.x,o.z,2.6);
  VA.pertoCampo(t);
  for(const k in MESAS){const m=MESAS[k];t({t:'exp',m,txt:JA().exp[k]?'Repetir a experiência':'Fazer a experiência'},m.x,m.z,2.5)}
  // seres vivos por observar: só quando não há mais nada para fazer aqui
  let ser=null;if(!b){let sd=1e9;const v=(m,x,z,r,q)=>{const d=Math.hypot(x-p.x,z-p.z);if(d>r)return;const w=d/r+(JA().obs[m]?3:0);if(w<sd){sd=w;ser={t:'ser',m,x,z,novo:!JA().obs[m],txt:(JA().obs[m]?'Rever: ':'Observar: ')+q.n}}};for(const a of vida)if(a.g.visible||a.E.salta)v(a.m,a.x,a.z,a.E.raio||2.6,a.E);for(const q of PONTOS)if(Math.abs(q.x-p.x)<3.3&&Math.abs(q.z-p.z)<3.3)v(q.m,q.x,q.z,q.r,PLANTAS[q.m]);if(ser&&ser.novo)b=ser}
  if(!b&&J.parado>1.4&&!J.farejo&&!J.noAr&&J.fundo<.12&&agua(cao.p.x,cao.p.z)-chao(cao.p.x,cao.p.z)<.12&&Math.hypot(cao.p.x-p.x,cao.p.z-p.z)<1.9)b={t:'cao',txt:'Fazer festas'};
  if(!b&&ser&&ANIMAIS[ser.m])b=ser;
  for(const r of REGS){const z=mundo.mapa.zonas[r.id];if(Math.hypot(z[0]-p.x,z[1]-p.z)<30&&J.zona!==r.id){J.zona=r.id;if(!JA().vis[r.id]){JA().vis[r.id]=1;E.guardar()}UI.lugar(r)}}
  if(J.zona){const z=mundo.mapa.zonas[J.zona];if(Math.hypot(z[0]-p.x,z[1]-p.z)>44)J.zona=null}
  J.ao=b;UI.acao(b)}
export function agir(){const a=J.ao;if(J.modo!=='livre'||!a)return;if(a.t==='npc')conversar(a.n);else if(a.t==='busca')achado(a.o);else if(a.t==='enigma')enigma(a.o);else if(a.t==='exp')experiencia(a.m);else if(a.t==='campo')VA.agirCampo(a.o);else if(a.t==='ser')observar(a);else fazerFestas()}
// ---------- mesas de experiências e seres vivos
function marcarMesas(){for(const k in MESAS){const m=MESAS[k],s=marca(),x=s.c.getContext('2d');m.s=s;s.position.set(m.x,m.y+1.75,m.z);cena.add(s);pintarMesa(k)}}
function pintarMesa(k){const m=MESAS[k],x=m.s.c.getContext('2d'),f=JA().exp[k];x.clearRect(0,0,128,128);x.fillStyle='#fff';x.beginPath();x.arc(64,56,50,0,7);x.moveTo(44,96);x.lineTo(64,126);x.lineTo(84,96);x.fill();x.fillStyle=f?'#5d8f4a':m.r.cor;x.beginPath();x.arc(64,56,42,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=6;x.lineJoin=x.lineCap='round';x.beginPath();x.moveTo(53,30);x.lineTo(75,30);x.moveTo(58,30);x.lineTo(58,49);x.lineTo(41,77);x.quadraticCurveTo(39,83,46,83);x.lineTo(82,83);x.quadraticCurveTo(89,83,87,77);x.lineTo(70,49);x.lineTo(70,30);x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(50,68);x.lineTo(78,68);x.lineTo(85,80);x.lineTo(43,80);x.fill();m.s.material.map.needsUpdate=true}
export async function fazerExperiencia(id,cor){const s=JA();const ok=await UI.comPainel(p=>abrirExperiencia(id,{painel:p,som:tocar,cor,premio:()=>{if(s.exp[id])return null;s.exp[id]=new Date().toLocaleDateString('sv-SE');s.bol+=6;s.ganhas+=6;E.guardar();ganhar(6);const e=h('span');e.innerHTML=`+6 ${bolota}`;return e}}));pintarMesa(id);return ok}
async function experiencia(m){J.modo='painel';J.farejo=null;UI.acao(null);const n=!JA().exp[m.r.id];const ok=await fazerExperiencia(m.r.id,m.r.cor);J.modo='livre';atualizar();if(ok&&n){cao.feliz=4;cao.pulo=1.2;UI.aviso(`Experiência ${Object.keys(JA().exp).length} de ${REGS.length} guardada no caderno.`)}}
export const ficheiroSer=m=>{const a=ANIMAIS[m];return a?{n:a.n,g:a.g,l:[['Revestimento',a.r],['Locomoção',a.l],['Alimentação',a.a]],c:a.c}:{n:PLANTAS[m].n,g:PLANTAS[m].g,l:[],c:PLANTAS[m].c}};
async function observar(a){const s=JA(),i=ficheiroSer(a.m),n=!s.obs[a.m];J.modo='painel';UI.acao(null);J.ang=Math.atan2(a.x-J.p.x,a.z-J.p.z);let e=null;if(n){s.obs[a.m]=1;s.bol+=1;s.ganhas+=1;E.guardar();tocar('achado');UI.hud(1);e=h('span');e.innerHTML=`+1 ${bolota}`}else tocar('pagina');
  await UI.ficha({foto:fotografar(a.m),titulo:i.n,txt:i.c,dados:[['Grupo',i.g],...i.l],cls:'ser',premio:e,bot:[n?'Guardar no caderno':'Fechar']});J.modo='livre';atualizar()}
// ---------- festas ao cão: a menina ajoelha-se ao lado dele e passa-lhe a mão da cabeça até à cauda
const FESTA=7.4,CARICIA=[[.450,.115],[.452,.075],[.425,.025],[.350,-.030],[.305,-.080],[.300,-.150]].map(q=>V(0,q[0],q[1]));
function fazerFestas(){const p=J.p,c=cao.p,F=J.festa={t:0,w:0,sai:0,mao:V(),mao2:V(),leva:0,c:0};J.modo='festa';document.body.classList.add('festas');J.vel=0;J.farejo=null;UI.acao(null);
  // escolhe à volta da menina o lugar mais plano e livre, de preferência onde o cão já está
  const a0=Math.atan2(c.x-p.x,c.z-p.z);let mv=1e9;for(const k of[0,.4,-.4,.8,-.8,1.3,-1.3,2,-2,3]){const a=a0+k,x=p.x+Math.sin(a)*.43,z=p.z+Math.cos(a)*.43;tmp.set(x,0,z);colidir(tmp,.2);const v=Math.hypot(tmp.x-x,tmp.z-z)*30+Math.abs(chao(x,z)-p.y)*6+Math.max(0,agua(x,z)-chao(x,z))*20+Math.abs(k)*.25;if(v<mv){mv=v;F.a=a;J.caoAlvo.set(x,0,z)}}
  F.ang=F.a;F.cao=F.a+1.5;
  // câmara baixa, do outro lado do cão, para se verem as mãos e as duas caras
  mv=1e9;const mx=p.x+Math.sin(F.a)*.30,mz=p.z+Math.cos(F.a)*.30;for(const k of[.3,.05,.6,-.3,.9,-.65,1.2,-1,1.6,-1.5]){const a=F.a+k,q=innerWidth>innerHeight?1.2:1.5;let v=Math.abs(k-.3)*.6;for(const u of[.45,.75,1]){const x=mx+Math.sin(a)*q*u,z=mz+Math.cos(a)*q*u;tmp.set(x,0,z);colidir(tmp,.25);v+=Math.hypot(tmp.x-x,tmp.z-z)*20+Math.max(0,chao(x,z)-p.y-.35)*12}if(v<mv){mv=v;const x=mx+Math.sin(a)*q,z=mz+Math.cos(a)*q;J.camCom.set(x,Math.max(p.y+1.0,chao(x,z)+.6),z)}}
  F.alvo=V(mx,p.y+.44,mz);menina.falar=0;menina.acenar=0;cao.pulo=0;cao.feliz=FESTA+2;cao.late=.35;tocar('latido',1)}
function caricia(k,o){const n=CARICIA.length-1,x=Math.min(n-.001,Math.max(0,k)*n),i=x|0;return o.lerpVectors(CARICIA[i],CARICIA[i+1],x-i)}
function festa(dt){const F=J.festa;if(!F)return;F.t+=dt;if(F.t>1.3&&(joy.x||joy.y))F.sai=1;if(F.sai&&F.t<FESTA-.7)F.t=FESTA-.7;
  let q=F.ang-J.ang;q=Math.atan2(Math.sin(q),Math.cos(q));J.ang+=q*Math.min(1,dt*9);
  F.w=smooth(.2,.9,F.t)*(1-smooth(FESTA-.7,FESTA,F.t));cao.mimo=F.w>.5;
  // cada festa vai da testa à cauda, encostada ao pelo; a mão levanta-se e volta à cabeça
  const m=smooth(.8,1.15,F.t),k=(Math.max(0,F.t-1.05)/1.55)%1,vai=k<.70,u=vai?smooth(0,1,k/.70):1-smooth(0,1,(k-.70)/.30);caricia(u,F.mao);F.mao.y+=(vai?0:Math.sin((k-.70)/.30*Math.PI)*.07)+(1-m)*.12;F.leva=u*2-1;cao.festa=m*(1-smooth(.15,.55,u));
  F.mao2.set(.085,.215+Math.sin(F.t*5)*.012,-.085+Math.sin(F.t*2.5)*.018);cao.g.updateMatrixWorld(true);cao.c.localToWorld(F.mao);cao.c.localToWorld(F.mao2);
  if(F.t>1.2&&F.c<2&&F.t>1.6+F.c*3.1){F.c++;UI.coracoes()}
  if(F.t>=FESTA){J.festa=null;document.body.classList.remove('festas');cao.mimo=false;cao.festa=0;cao.pulo=1.2;cao.late=.4;tocar('latido',1);largarCamara();J.modo='livre';J.parado=.2;atualizar()}}
// objetivo atual
export function objetivo(){const s=JA();if(!s.menina)return null;const cp=VA.objetivoCampo();if(cp)return cp;let r=null;if(!aberto())r=VALE[0];else if(finalAberto())r=FINAL;else{r=J.seguir&&!completa(J.seguir)?J.seguir:null;if(!r)r=VALE.find(q=>!completa(q)&&s.ini[idM(q,missaoAtual(q))])||VALE.find(q=>!completa(q))}
  if(!r||completa(r))return null;J.seguir=r===FINAL?null:r;const m=missaoAtual(r),M=r.missoes[m],b=buscas().find(b=>b.r===r);const n=r.npc;
  if(b){const col=s.col[b.id]||{v:[]},ok=b.des.objs.filter((q,i)=>q.ok&&col.v.includes(i)).length,tot=b.des.objs.filter(q=>q.ok).length;return{r,m,titulo:M.n,txt:`${b.des.medir?'Lê os instrumentos':'Procura'} ${b.des.area||''}: ${ok} de ${tot}`,x:mundo.mapa.zonas[r.id][0],z:mundo.mapa.zonas[r.id][1],busca:b}}
  return{r,m,titulo:M.n,txt:(s.ini[idM(r,m)]?'Continua com ':'Fala com ')+E.ART[n[0]],x:n[2],z:n[3]}}
export function atualizar(){atualizarBuscas();posAvo();atualizarMarcas();const o=objetivo();J.obj=o;J.alvo=o&&!o.busca?{x:o.x,z:o.z}:o&&Math.hypot(o.x-J.p.x,o.z-J.p.z)>55?{x:o.x,z:o.z}:null;UI.hud()}

// ---------- faro: numa procura, só as coisas certas (a mais próxima); sem procura, o enigma mais próximo
export function farejar(){if(J.modo!=='livre')return;if(J.farejo){J.farejo=null;UI.hud();return}const p=J.p,d=o=>Math.hypot(o.x-p.x,o.z-p.z);let a=J.objs.filter(o=>o.q.ok).sort((a,b)=>d(a)-d(b))[0]||J.enig.filter(o=>!JA().enig[o.e.id]&&(o.r!==FINAL||pistas().length>5)).sort((a,b)=>d(a)-d(b))[0];
  if(!a){UI.aviso(f2('{cao} já encontrou tudo o que havia para farejar!'));return}J.farejo={x:a.x,z:a.z};tocar('latido',1);cao.late=.4;UI.aviso(f2(`{cao} apanhou um rasto a ${Math.round(d(a))} metros. Segue-o!`));UI.hud()}

// ---------- conversas
function encenar(n){J.modo='conversa';J.com=n;J.farejo=null;UI.acao(null);const p=J.p;let a=Math.atan2(p.x-n.p.x,p.z-n.p.z);
  // afasta-se um passo, se estiver demasiado perto, e escolhe um ângulo de câmara livre
  const d=clamp(Math.hypot(p.x-n.p.x,p.z-n.p.z),1.5,1.9);const nx=n.p.x+Math.sin(a)*d,nz=n.p.z+Math.cos(a)*d;tmp.set(nx,0,nz);colidir(tmp,.28);if(Math.hypot(tmp.x-nx,tmp.z-nz)<.15&&Math.abs(chao(nx,nz)-n.p.y)<.8){p.x=nx;p.z=nz}J.ang=a+Math.PI;J.vel=0;
  let me=null,mv=-1e9;for(const k of[.62,-.62,.95,-.95,.3,-.3,1.4,-1.4]){for(const q of[1.9,1.45]){const x=n.p.x+Math.sin(a+k)*q,z=n.p.z+Math.cos(a+k)*q,y=n.p.y+n.alt-.10;tmp.set(x,0,z);colidir(tmp,.3);const bl=Math.hypot(tmp.x-x,tmp.z-z);const v=-bl*30-Math.max(0,chao(x,z)+.5-y)*20-Math.abs(k)*.4+(q>1.6?.3:0);if(v>mv){mv=v;me=[x,Math.max(y,chao(x,z)+.4),z,k]}}}
  J.camCom.set(me[0],me[1],me[2]);const s=me[3]>0?-1:1;J.caoAlvo.set(p.x+Math.cos(a)*.75*s+Math.sin(a)*.1,0,p.z-Math.sin(a)*.75*s+Math.cos(a)*.1);camOk=true;J.olha.copy(J.foco||p)}
function sairConversa(){if(J.modo!=='conversa')return;largarCamara();J.modo='livre';J.com=null;J.parado=0;atualizar()}
const dizer=(n,l)=>UI.falar(n.nome.split(',')[0],l,'assets/fotos/p_'+n.id+'.webp',s=>n.falar=s,n.r.cor,n.id);
export async function conversar(n){if(J.modo!=='livre')return;encenar(n);const s=JA();const r=regiaoDe(n);UI.vozesDe(r);
  if(r!==VALE[0]&&!aberto()){await dizer(n,['Olá! Tu deves ser a {menina}. E este peludo é o {cao}, não é?','A tua avó anda à tua procura lá na aldeia. Fala primeiro com ela.']);return sairConversa()}
  let m=missaoAtual(r);if(m<0){await dizer(n,s.fim?['O rio nunca esteve tão bonito, {menina}.','Se quiseres recordar alguma coisa, usa o Treino do teu caderno.']:n.id==='avo'?['Que orgulho, {menina}! Já não tenho mais nada para te ensinar aqui.',`Já tens ${pistas().length} de ${VALE.length} pistas. Quando tiveres todas, encontramo-nos na Nascente Velha.`]:['Já aprendeste tudo o que eu tinha para te mostrar.','Espreita os cantos da região com o {cao}: há sempre mais qualquer coisa para descobrir.']);return sairConversa()}
  J.seguir=r===FINAL?null:r;const k=idM(r,m),M=r.missoes[m];
  if(!s.ini[k]){s.ini[k]=1;E.guardar();UI.faixa('Missão',M.n,r.cor);await dizer(n,M.intro)}
  else if(VA.pausaAtiva()&&VA.pausaAtiva().r===r.id){const c=await UI.escolha('Pausa no campo','Ainda tens uma tarefa a meio. Queres acabá-la?',['Vou acabar','Passar aos exercícios']);if(c===0)return sairConversa();VA.largarPausa()}
  else if(desafioAtual(r,m)>=0&&!buscas().some(b=>b.r===r))await dizer(n,[baralhar(['Continuamos onde ficámos?','Vamos a isto, {menina}?','O caderno está aberto na tua página.'])[0]]);
  for(;;){const d=desafioAtual(r,m);if(d<0)break;const D=M.des[d];
    if(D.t==='mundo'){atualizar();const b=buscas().find(b=>b.r===r);await dizer(n,[D.q,D.medir?'Quando tiveres todas as medições, volta aqui.':'Se precisares, o {cao} ajuda a farejar. Depois volta aqui.']);UI.aviso('Procura os brilhos dourados '+(D.area||'')+'.');return sairConversa()}
    if(!VA.pausaAtiva()){const a=VA.pausaDe(r,m,d);if(a&&await VA.proporPausa(n,r,a,dizer))return sairConversa()}
    const ok=await fazer(D,idD(r,m,d),{titulo:M.n,passo:`${d+1}/${M.des.length}`,foto:'assets/fotos/p_'+n.id+'.webp'});if(!ok)return sairConversa()}
  await concluir(n,r,m)}
async function fazer(D,id,o){const t0=JA().tempo,ja=!!JA().des[id];const t=await UI.comPainel(p=>abrirDesafio(D,{...o,painel:p,f,som:tocar,teste:J.teste,premio:t=>{if(ja)return null;const b=E.registar(id,t,JA().tempo-t0);ganhar(b);const e=h('span');e.innerHTML=`+${b} ${bolota}`;return e}}));return t!==null||!!JA().des[id]&&!ja}
function ganhar(b){tocar('bolota');UI.hud(b)}
async function concluir(n,r,m){const s=JA(),k=idM(r,m);if(!s.mis[k]){s.mis[k]=1;s.bol+=5;s.ganhas+=5;E.guardar();tocar('missao');UI.faixa('Missão completa',r.missoes[m].n+'  +5',r.cor,1);cao.feliz=6;cao.pulo=1.6;menina.acenar=1.5}
  await dizer(n,r.missoes[m].fim);if(r===FINAL)return final();
  if(completa(r)){await UI.pista(r);await VA.renascer(r)}UI.hud();
  if(k==='quinta.0'){await dizer(n,['Agora já podes explorar o vale à vontade: toda a gente te vai receber.','Tenho mais para te ensinar, quando quiseres.'])}
  if(finalAberto()){await dizer(n,['{menina}, tens as nove pistas! A tua avó está à tua espera lá em cima, na Nascente Velha.'])}
  else if(!completa(r)){const c=await UI.escolha('Continuar com '+E.ART[n.id]+'?','A próxima missão é «'+r.missoes[missaoAtual(r)].n+'».',['Continuar já','Explorar primeiro']);if(c===0){J.modo='livre';J.com=null;atualizar();return conversar(n)}}
  sairConversa()}
// ---------- objetos das missões
async function achado(o){const b=o.b,q=o.q,s=JA();J.modo='painel';menina.falar=.8;const r=await UI.ficha({foto:fotografar(q.m),titulo:q.n,txt:b.des.medir?'O instrumento está no sítio certo. Queres registar a leitura?':q.d||b.des.q,nota:q.d&&!b.des.medir?b.des.q:'',bot:b.des.medir?['Registar leitura','Agora não']:['Escolher este','Deixar aqui']});
  if(r!==0){J.modo='livre';return}const col=s.col[b.id]||(s.col[b.id]={v:[],e:0});if(!col.v.includes(o.i))col.v.push(o.i);cena.remove(o.g,o.s);J.objs.splice(J.objs.indexOf(o),1);if(!q.ok)col.e++;E.guardar();tocar(q.ok?'achado':'errado');cao.feliz=q.ok?3:0;
  await UI.ficha({foto:fotografar(q.m),titulo:q.ok?'Registado: '+q.n:'Este não faz parte',txt:q.p,cls:q.ok?'bom':'mau',bot:['Continuar']});
  const falta=b.des.objs.filter((x,i)=>x.ok&&!col.v.includes(i)).length;if(!falta){const g=E.registar(b.id,1+col.e,60);ganhar(g);tocar('certo');const e=h('span');e.innerHTML=`+${g} ${bolota}`;await UI.ficha({foto:fotografar(q.m),titulo:'Tudo encontrado!',txt:b.des.e,cls:'bom',premio:e,bot:['Continuar']});J.modo='livre';atualizar();UI.aviso('Volta a falar com '+E.ART[b.r.npc[0]]+'.')}
  else{J.modo='livre';atualizar();UI.aviso(falta===1?'Falta 1.':`Faltam ${falta}.`)}}
async function enigma(o){const e=o.e,s=JA(),ja=!!s.enig[e.id];J.modo='painel';J.farejo=null;if(ja){await UI.ficha({foto:fotografar(e.m),titulo:e.n,txt:e.c,bot:['Fechar']});J.modo='livre';return}
  tocar('achado');const c=await UI.ficha({foto:fotografar(e.m),titulo:e.n,txt:'Uma descoberta! Resolve o enigma para a guardares no caderno de campo.',bot:['Resolver enigma','Agora não']});if(c!==0){J.modo='livre';return}
  const t0=s.tempo,t=await UI.comPainel(p=>abrirDesafio(e.d,{titulo:e.n,foto:fotografar(e.m),painel:p,f,som:tocar,teste:J.teste,premio:t=>{const b=E.registar(e.id,t,s.tempo-t0,4);s.enig[e.id]=1;E.guardar();if(!b)return null;ganhar(b);const x=h('span');x.innerHTML=`+${b} ${bolota}`;return x}}));
  if(s.enig[e.id]){await UI.ficha({foto:fotografar(e.m),titulo:e.n,txt:e.c,cls:'bom',nota:`Carta ${Object.keys(s.enig).length} de ${J.enig.length} no teu caderno`,bot:['Guardar no caderno']});tocar('pagina')}J.modo='livre';atualizar()}
export async function treinar(lista){let bem=0,n=0;for(const q of lista){n++;const t=await UI.comPainel(p=>abrirDesafio(q.des,{titulo:'Treino: '+(q.r.tema),passo:lista.length>1?`${n}/${lista.length}`:'',painel:p,f,som:tocar,teste:J.teste}));if(t===null)break;if(t===1)bem++}return[bem,n]}
// ---------- viajar
export function viajar(r){const[,,x,z]=r.npc;let me=null,mv=1e9;for(let i=0;i<24;i++)for(const d of[4,5.5,7]){const a=i/24*6.283,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;tmp.set(X,0,Z);colidir(tmp,.5);const v=Math.hypot(tmp.x-X,tmp.z-Z)*20+Math.abs(chao(X,Z)-chao(x,z))*4+(agua(X,Z)>altura(X,Z)?50:0)+d*.1;if(v<mv){mv=v;me=[X,Z]}}
  UI.cortina(()=>{J.p.set(me[0],chao(...me),me[1]);J.foco=null;J.ang=Math.atan2(x-me[0],z-me[1]);J.cam.yaw=J.ang+Math.PI+.38;J.cam.pit=.2;cao.p.set(me[0]+.8,chao(me[0]+.8,me[1]),me[1]+.6);J.volta=0;J.farejo=null;mundo.atualizarArvores(J.p.x,J.p.z,true);J.modo='livre';atualizar();gravarPos()})}
export function desprender(){const T=mundo.mapa.trilhos;let me=null,d=1e9;for(const t of T)for(const q of t){const e=Math.hypot(q[0]-J.p.x,q[1]-J.p.z);if(e<d&&e>.5){d=e;me=q}}UI.cortina(()=>{J.p.set(me[0],chao(...me),me[1]);J.foco=null;cao.p.copy(J.p).x+=.8;J.modo='livre';atualizar()})}

// ---------- final
async function final(){const s=JA(),v0=mundo.verde.value,c0=mundo.caudal.value;s.fim=s.fim||new Date().toLocaleDateString('sv-SE');E.guardar();const antes=J.p.clone();J.modo='filme';let t=0,pl=0;const pl_=[];const dur=[7.5,6,6,6.5];const S_=s2=>dur.slice(0,s2).reduce((a,b)=>a+b,0);const tot=S_(4);let acaba;const fim=new Promise(o=>acaba=o);UI.filme(['A encosta ganha raízes…','A água volta a encher as fendas do granito.','O rio acorda e desce até ao mar.','E o vale inteiro agradece a {menina} e a {cao}.'],()=>t=tot);
  // toda a gente do vale na encosta
  const Z=[-58,-99,0,altura(-58,-99)],L=GENTE.map(r=>J.npcs[r.id]);const gu=L.map(n=>n.p.clone());L.forEach((n,i)=>{const x=Z[0]+6+(i%4)*2.4,z=Z[1]-8-(i>3?2.6:0);n.p.set(x,chao(x,z),z);n.g.position.copy(n.p);n.g.rotation.y=.9;n.marca.visible=false});J.p.set(Z[0]+9,chao(Z[0]+9,Z[1]-5),Z[1]-5);J.ang=.9;cao.p.set(Z[0]+10,0,Z[1]-4.4);
  const N=mundo.mapa.zonas.nascente;let c=-1;const ol=(px,py,pz,x,y,z)=>{C.position.set(px,Math.max(py,chao(px,pz)+.6),pz);J.olha.set(x,y,z);C.lookAt(J.olha)};
  J.filme=dt=>{t+=dt;const k=t<S_(1)?0:t<S_(2)?1:t<S_(3)?2:3,u=(t-S_(k))/dur[k];if(k!==c){c=k;UI.legenda(k);if(k===3){L.forEach((n,i)=>{n.acenar=6})}}
    mundo.verde.value=lerp(v0,1,smooth(.05,.95,t/S_(1)));mundo.caudal.value=lerp(c0,1,smooth(S_(1),S_(3)-1,t));
    if(k===0){const a=.85+u*.3;ol(Z[0]+Math.sin(a)*(30-u*5),Z[3]+9-u*2,Z[1]+Math.cos(a)*(30-u*5),Z[0]-2,Z[3]+2,Z[1]-5)}
    else if(k===1){ol(.5-u*1.6,34.6,-128+u*-1.6,-8.5,33.7,-141)}
    else if(k===2)ol(33-u*3,mundo.mapa.zonas.moinho[3]+2.2,56-u*8,22,mundo.mapa.zonas.moinho[3]+.6,20);
    else{const a=J.ang+.35-u*.3;ol(J.p.x+Math.sin(a)*(3.4+u*3),J.p.y+1.3+u*.9,J.p.z+Math.cos(a)*(3.4+u*3),J.p.x,J.p.y+1.15,J.p.z);if(!pl){pl=1;menina.acenar=6;cao.feliz=9;cao.pulo=5;tocar('missao')}}
    if(t>=tot&&acaba){const q=acaba;acaba=null;q()}};
  await fim;s.pos=[J.p.x,J.p.z];E.guardar();mundo.verde.value=1;mundo.caudal.value=J.caudalAlvo=1;UI.filme(null);await UI.certificado();
  L.forEach((n,i)=>{n.p.copy(gu[i]);n.g.position.copy(n.p)});J.filme=null;J.com=null;J.volta=0;J.foco=null;viajar(VALE[0])}

// ---------- roupa e cores
export const LOJA=[
 {k:'pelo',n:'Pelo',cao:1,op:[['natural','Creme e alperce','#f6e3c4',0],['laranja','Laranja','#e58a3c',0],['creme','Baunilha','#f0d6a8',30],['branco','Branco','#f7f4ee',35],['canela','Canela','#a8683c',25],['choc','Chocolate','#5b3a28',30],['preto','Preto','#2a2626',35]]},
 {k:'coleira',n:'Coleira',cao:1,op:[['verm','Vermelha','#c8503c',0],['azul','Azul','#2f7fc4',10],['verde','Verde','#4c9a55',10],['roxa','Roxa','#8a5ac0',12],['ouro','Dourada','#e0ae38',25]]},
 {k:'camisola',n:'Camisola',op:[['amar','Com corações','#f1e7d6',0],['sol','Amarela','#e9b93c',0],['coral','Coral','#e8735c',15],['azul','Azul-céu','#5aa7d8',15],['menta','Menta','#6cc4a4',15],['lilas','Lilás','#b08ad6',20],['branca','Branca','#ece8e0',20]]},
 {k:'mochila',n:'Mochila',op:[['menta','Turquesa','#3f9d96',0],['rosa','Rosa','#d9668e',15],['laranja','Laranja','#e0813a',15],['marinho','Azul-escura','#34507e',15],['musgo','Verde-musgo','#6b7f3a',15]]},
 {k:'cabeca',n:'Cabeça',op:[['nada','Sem nada','',0],['coroa','Coroa de malmequeres','#ffffff',40],['laco','Laço vermelho','#d8473f',25],['lenco','Fita azul','#3f7fc4',20]]}];
const PELO={natural:[1,1,1],laranja:[.86,.42,.17],creme:[.98,.80,.52],branco:[1.12,1.2,1.4],canela:[.46,.24,.12],choc:[.17,.09,.06],preto:[.05,.045,.05]};
function tingir(nome,hex){menina.g.traverse(o=>{if(!o.isMesh||o.name!==nome)return;const a=o.geometry.attributes.color;if(!o.orig){o.orig=a.array.slice();let r=0,g=0,b=0,n=a.count;for(let i=0;i<n;i++){r+=o.orig[i*3];g+=o.orig[i*3+1];b+=o.orig[i*3+2]}o.med=[r/n,g/n,b/n]}const O=o.orig;if(!hex){a.array.set(O);a.needsUpdate=true;return}const c=new THREE.Color(hex),L=(r,g,b)=>r*.3+g*.59+b*.11,m=L(...o.med);for(let i=0;i<a.count;i++){const r=O[i*3],g=O[i*3+1],b=O[i*3+2],l=L(r,g,b)/m;const df=Math.abs(r/o.med[0]/l-1)+Math.abs(b/(o.med[2]+.01)/l-1);if(df>1.1){a.setXYZ(i,r,g,b);continue}a.setXYZ(i,c.r*l,c.g*l,c.b*l)}a.needsUpdate=true})}
let enfeite=null;
export function vestir(prova){const u={...JA().usa,...prova},g=k=>{const c=LOJA.find(q=>q.k===k);return c.op.find(o=>o[0]===u[k])||c.op[0]};cao.U.cor.value.setRGB(...PELO[g('pelo')[0]]);cao.len.material.color.set(g('coleira')[2]);tingir('camisola',g('camisola')[0]!=='amar'?g('camisola')[2]:null);tingir('mochila',g('mochila')[3]?g('mochila')[2]:null);
  if(enfeite)enfeite.removeFromParent();enfeite=null;const c=g('cabeca')[0];if(c!=='nada'){const G=new THREE.Group(),y=menina.A.H[1]-menina.A.J.neck[1],M=(c,r=.7)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
    if(c==='coroa'){const b=new THREE.Mesh(new THREE.TorusGeometry(.128,.006,8,40),M(0x5a8a3c));b.rotation.x=1.571;G.add(b);for(let i=0;i<15;i++){const a=i/15*6.283,q=new THREE.Group();q.add(new THREE.Mesh(new THREE.SphereGeometry(.008,10,8),M(0xf0b82e)));for(let k=0;k<8;k++){const e=new THREE.Mesh(new THREE.SphereGeometry(.009,8,6),M(0xffffff,.8));e.scale.set(1.25,.55,.35);e.position.set(Math.cos(k*.785)*.014,Math.sin(k*.785)*.014,0);e.rotation.z=k*.785;q.add(e)}q.position.set(Math.sin(a)*.134,(i%2)*.006,Math.cos(a)*.134);q.rotation.y=a;G.add(q)}G.scale.set(1,1,1.08);G.rotation.x=-.16;G.position.set(0,y+.078,-.004)}
    else{const cor=c==='laco'?0xd8473f:0x3f7fc4;const b=new THREE.Mesh(new THREE.TorusGeometry(.131,.009,8,44),M(cor));b.scale.set(1,1.08,1.5);b.rotation.x=1.571;G.add(b);if(c==='laco'){for(const s of[1,-1]){const q=new THREE.Mesh(new THREE.SphereGeometry(.026,14,10),M(cor));q.scale.set(1.25,.85,.5);q.position.set(.03*s,.026,0);q.rotation.z=.35*s;G.add(q)}const n=new THREE.Mesh(new THREE.SphereGeometry(.013,10,8),M(0xb8342e));n.position.set(0,.022,.004);G.add(n);G.children.slice(1).forEach(o=>{o.position.x+=.05;o.position.z+=.125})}G.rotation.x=-.28;G.position.set(0,y+.072,-.006)}
    G.traverse(o=>o.castShadow=true);menina.cab.add(G);enfeite=G}}
export function comecar(){iniciarSom(JA().op);UI.vozesDe(J.seguir||VALE.find(r=>!completa(r))||FINAL);ligarToque();UI.cortina(()=>{const g=J.guarda;J.p.set(g[0],chao(...g),g[1]);J.foco=null;const n=J.npcs.avo.p;J.ang=JA().pos?0:Math.atan2(n.x-g[0],n.z-g[1]);J.cam.yaw=J.ang+Math.PI;cao.p.set(g[0]+.8,J.p.y,g[1]+.6);mundo.atualizarArvores(J.p.x,J.p.z,true);J.modo='livre';atualizar()})}
UI.ligar();
arrancar().catch(e=>{console.error(e);UI.erro('Não foi possível abrir o mundo 3D neste aparelho. Experimenta atualizar o navegador ou usar outro computador.')});
window.J=J;window.jogo={VA,treinar,MESAS,PONTOS,vida,ambiente,E,mundo,podePassar,chao,agua,conversar,agir,passo,viajar,atualizar,finalAberto,buscas,final,vestir,render:()=>R.render(cena,C),parar:()=>R.setAnimationLoop(null)};
