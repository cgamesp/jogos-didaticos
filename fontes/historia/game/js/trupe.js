// Atores das cenas históricas: figuras e cavalos instanciados que andam, lutam, trabalham e mudam de tarefa a meio.
import * as THREE from 'three';
import {mundo,chao,agua} from './mundo.js';
import {molde,matG,depG} from './gente.js';
import {TAREFAS} from './oficios.js';
import {bicho} from './objetos.js';
import {Obra} from './obra.js';
const PI=Math.PI,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),P=new THREE.Vector3(),S=new THREE.Vector3();
const voltas=a=>Math.atan2(Math.sin(a),Math.cos(a));
// cavalo com passada: as patas balançam no material, tal como nas figuras
const matC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8});
matC.onBeforeCompile=s=>{s.uniforms.uT=mundo.tempo;s.vertexShader='uniform float uT;attribute vec4 a;varying float vB;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vB=a.z;{float t=uT*9.5+a.x*6.28,k=1.-smoothstep(.10,.86,position.y),f=step(0.,position.z)*2.-1.,l=step(0.,position.x)*2.-1.;transformed.z+=sin(t+f*.9+l*.5)*k*k*.42*a.y;transformed.y+=max(0.,cos(t+f*.9+l*.5))*k*k*.16*a.y+abs(sin(t))*.05*a.y;}`);s.fragmentShader='varying float vB;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vB;')};
const BIC=new Set(['cavalo','auroque','cabra','ovelha']);
const DORSO=1.34; // altura do dorso do cavalo onde se monta
export class Trupe{
  constructor(cena){this.cena=cena;this.g=new THREE.Group();cena.add(this.g);this.A=[];this.B={};this.M={};this.pecas=[];this.passos=[];this.cols=mundo.colisores.length;this.an=mundo.anim.length}
  // prepara as figuras antes de abrir a cena: ['f_legiao lguarda','f_legiao luta', ...]
  async prepara(L){for(const k of L){const[n,p]=k.split(' ');if(!this.M[k])this.M[k]=[await molde(n,p,0),await molde(n,p,1),await molde(n,p,2)]}}
  ator(tipo,tarefa,x,z,a=0,k={}){const w={tipo,tarefa,x,z,a,e:(k.e||1)*(.97+.06*((this.A.length*.37)%1)),c:k.c??-1,b:.85+.3*((this.A.length*.61)%1),f:(this.A.length*.377)%1,m:0,v:0,cai:0,qd:0,via:null,...k,y:k.y??null,ver:1};w.e0=w.e;this.A.push(w);return w}
  // cavaleiro: um ator montado num cavalo
  cavaleiro(tipo,x,z,a,k={}){const c=this.ator('cavalo','',x,z,a,{cor:k.pelo||1,...k,tarefa:''});const h=this.ator(tipo,k.tarefa||'monta',x,z,a,{...k,montado:c});c.dono=h;h.cav=c;return c}
  // caminho por pontos; devolve uma promessa cumprida à chegada
  vai(w,pts,v=1.4,k={}){return new Promise(ok=>{if(w.via&&w.via.ok)w.via.ok();w.via={p:pts,i:0,v,ok,...k};if(k.tarefa)w.tarefa=k.tarefa})}
  peca(fn,x,z,a=0,y=null){const o=new Obra(this.cena),n=mundo.colisores.length;o.em(0,0,0,fn,0,0);o.fechar();mundo.colisores.length=n;const p={o,g:o.g,x,z,a,y,dy:0,ver:1};this.pecas.push(p);this.pousa(p);return p}
  pousa(p){p.g.position.set(p.x,(p.y??chao(p.x,p.z))+p.dy,p.z);p.g.rotation.set(p.rx||0,p.a,p.rz||0,'YXZ');if(p.sx)p.g.scale.set(...p.sx);p.g.visible=!!p.ver}
  passo(dt,cam){
    for(const f of this.passos)f(dt);
    for(const w of this.A){if(w.montado)continue;let alvo=0;if(w.via){const V=w.via,q=V.p[V.i],dx=q[0]-w.x,dz=q[1]-w.z,d=Math.hypot(dx,dz),s=V.v*dt;if(d<=s||d<.02){w.x=q[0];w.z=q[1];if(++V.i>=V.p.length){const ok=V.ok;w.via=null;if(V.fim!==undefined)w.alvo=V.fim;if(V.depois)w.tarefa=V.depois;ok&&ok()}}else{w.x+=dx/d*s;w.z+=dz/d*s;const a=V.costas?Math.atan2(-dx,-dz):Math.atan2(dx,dz);w.a+=voltas(a-w.a)*Math.min(1,dt*7)}alvo=Math.min(1.7,.55+V.v*.34)}
      else if(w.alvo!==undefined)w.a+=voltas(w.alvo-w.a)*Math.min(1,dt*5);w.m+=(alvo-w.m)*Math.min(1,dt*8);w.qd+=((w.cai?1:0)-w.qd)*Math.min(1,dt*3.2)}
    for(const w of this.A)if(w.montado){w.x=w.montado.x;w.z=w.montado.z;w.a=w.montado.a;w.qd=0}
    for(const p of this.pecas)this.pousa(p);
    this.desenha(cam)}
  malha(k,l){const q=k+l;if(this.B[q])return this.B[q];const cavalo=BIC.has(k.trim()),b=cavalo?bicho(k.trim()):(this.M[k]||[])[l];if(!b)return null;const n=Math.max(4,this.A.filter(w=>w.tipo===k.split(' ')[0]).length+6),g=new THREE.BufferGeometry();
    for(const c of cavalo?['position','normal','color']:['position','normal','color','pano','posM','posB'])g.setAttribute(c,b.attributes[c]);g.setIndex(b.index);g.setAttribute('a',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));if(!cavalo)g.setAttribute('b',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));
    const I=new THREE.InstancedMesh(g,cavalo?matC:matG,n);if(!cavalo)I.customDepthMaterial=depG;I.castShadow=l<2;I.receiveShadow=true;I.frustumCulled=false;I.count=0;this.g.add(I);return this.B[q]=I}
  desenha(cam){for(const q in this.B)this.B[q].count=0;let perto=0;
    const L=this.A.filter(w=>w.ver);for(const w of L)w.d=Math.hypot(w.x-cam.x,w.z-cam.z)/(w.e||1);L.sort((a,b)=>a.d-b.d);
    for(const w of L){const cav=BIC.has(w.tipo),l=cav?0:w.d<7&&perto<6?(perto++,0):w.d<24?1:2,I=this.malha(w.tipo+' '+w.tarefa,l);if(!I||I.count>=I.instanceMatrix.count)continue;const T=TAREFAS[w.tarefa],i=I.count++;
      let y=w.y??Math.max(chao(w.x,w.z),w.nada?agua(w.x,w.z)-.7:-99);if(w.montado)y+=(DORSO-.80)*w.montado.e+Math.abs(Math.sin(mundo.tempo.value*9.5+w.montado.f*6.28))*.05*Math.min(1.2,w.montado.m);
      cav?E.set(0,w.a,w.qd*PI/2*.9):E.set(-w.qd*PI/2*.94,w.a,0);M.compose(P.set(w.x,y+w.qd*.13,w.z),Q.setFromEuler(E),S.setScalar(w.e));I.setMatrixAt(i,M);const G=I.geometry.attributes;
      if(cav)G.a.setXYZW(i,w.f,w.m,w.cor||1,0);else{G.a.setXYZW(i,w.f,w.montado?0:w.m*(1-w.qd),w.b,w.c);G.b.setXYZW(i,T&&T.B&&w.qd<.3&&!w.quieto?T.f:0,T&&T.anda&&!T.seg||w.montado?-1:T?T.c||0:0,w.fa??w.f*2.7,0)}}
    for(const q in this.B){const I=this.B[q];I.visible=I.count>0;if(!I.count)continue;I.instanceMatrix.needsUpdate=true;for(const n of['a','b'])if(I.geometry.attributes[n])I.geometry.attributes[n].needsUpdate=true}}
  desfazer(){for(const w of this.A)if(w.via&&w.via.ok)w.via.ok();for(const q in this.B){this.B[q].dispose();this.g.remove(this.B[q])}for(const p of this.pecas)p.o.desfazer();this.g.removeFromParent();mundo.colisores.length=Math.min(mundo.colisores.length,this.cols);mundo.anim.length=Math.min(mundo.anim.length,this.an)}
}
