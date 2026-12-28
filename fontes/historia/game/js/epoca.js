// Monta e desmonta a cena de uma época.
import * as THREE from 'three';
import {mundo,altura,chao,refazer,plantar,desenharMapa,agua,smooth} from './mundo.js';
import {Obra,texChao} from './obra.js';
import {criarPessoa} from './personagens.js';
import * as c1 from './cenas1.js';import * as c2 from './cenas2.js';import * as c3 from './cenas3.js';
import {fixosDe,alisar} from './palcos.js';
import {vestirCenas,vidaAntes,vidaDepois} from './vida.js';
export const CENAS={...c1,...c2,...c3};vestirCenas(CENAS);
let obra=null;const pes={};
const PORTAL=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{t:mundo.tempo,o:{value:.35}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float t,o;void main(){vec2 p=(u-.5)*2.;float r=length(p),a=atan(p.y,p.x);float f=.5+.5*sin(a*3.+r*9.-t*2.2+sin(r*5.-t));float g=.5+.5*sin(a*7.-r*14.+t*3.);vec3 c=mix(vec3(.80,.32,.02),vec3(1.1,.80,.28),f*g);float al=(1.-smoothstep(.90,1.,r))*(.62+.38*f)*mix(.55,1.,o);gl_FragColor=vec4(c*(.55+.5*o+1.4*(1.-r)*(1.-r)*o),al);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`});
export const portalLuz=PORTAL.uniforms.o;
export async function montar(id,cena,lz,{figs=true}={}){
  const ep=CENAS[id];ep.id=id;alisar(ep,id);if(obra)obra.desfazer();for(const f of mundo.figs||[])f.g.removeFromParent();mundo.figs=[];
  mundo.U.tP.value=texChao(ep.piso||'calcada');mundo.U.eP.value=ep.ePiso||.25;refazer(ep);lz.epoca(ep.ceu);
  obra=mundo.obra=new Obra(cena);ep.obra(obra);
  // portal do tempo
  const[px,pz,pr]=ep.portal;obra.em(px,pz,pr,o=>{for(let i=0;i<15;i++){const a=i/15*Math.PI*2;o.cx(.86,.62,.62,'silhar',Math.sin(a)*1.85,1.75+Math.cos(a)*1.85,0,{rz:-a,c:i%2?0xf0e2c0:0xe2cf9f})}o.tor(1.52,.05,'metal',0,1.75,.30,{c:0xe6b13c,n:40}).tor(1.52,.05,'metal',0,1.75,-.30,{c:0xe6b13c,n:40}).cx(4.4,.3,1.8,'silhar',0,.0,0,{c:0xe2cf9f}).col(-1.85,0,.9,.8).col(1.85,0,.9,.8)});
  const m=new THREE.Mesh(new THREE.CircleGeometry(1.5,40),PORTAL);m.position.set(px,altura(px,pz)+1.75,pz);m.rotation.y=pr;m.guarda=1;obra.g.add(m);mundo.portalMesh=m;
  const palco=fixosDe(id);const fixos=[...palco,[...ep.ini.slice(0,2),3.2],[px,pz,4.5],...ep.npcs.map(n=>[n[0],n[1],2.6]),...ep.vest.map(v=>[...v,2.2]),...(ep.bus||[]).map(v=>[...v,1.7]),...(ep.figs||[]).map(f=>[f[1],f[2],1.5])];
  vidaAntes(ep,obra,fixos);obra.fechar();
  plantar(ep,[...palco,[...ep.ini,4],[px,pz,5],...ep.npcs.map(n=>[n[0],n[1],4]),...ep.vest.map(v=>[...v,2.5]),...(ep.bus||[]).map(v=>[...v,2]),...(ep.figs||[]).map(f=>[f[1],f[2],1.5]),...(ep.livre||[])]);
  if(figs)await vidaDepois(ep,obra,fixos);
  if(figs)await Promise.all((ep.figs||[]).map(async([n,x,z,a,rota])=>{const P=await criarPessoa(n);P.p=new THREE.Vector3(x,chao(x,z),z);P.g.position.copy(P.p);P.g.rotation.y=P.ang=a;P.rota=rota;P.k=0;if(mundo.ep!==ep)return;cena.add(P.g);mundo.figs.push(P)}));
  return ep;
}
