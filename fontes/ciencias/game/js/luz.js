import * as THREE from 'three';
import {SOL,mundo} from './mundo.js';
export function luzes(R,cena,sombra,tam=2048){
  const sol=new THREE.DirectionalLight(0xffe9c9,3.3);sol.castShadow=sombra;sol.shadow.mapSize.set(tam,tam);const c=sol.shadow.camera;const r=34;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=190;sol.shadow.bias=-.0006;sol.shadow.normalBias=.06;cena.add(sol,sol.target);
  cena.add(new THREE.HemisphereLight(0xbcd6ee,0x6b6a45,.75));
  // luz ambiente retirada do próprio céu
  const g=new THREE.PMREMGenerator(R),s=new THREE.Scene(),q=mundo.ceu.clone();q.material=mundo.ceu.material;s.add(q);const chao=new THREE.Mesh(new THREE.CircleGeometry(400,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x59613c}));chao.position.y=-6;s.add(chao);cena.environment=g.fromScene(s,0,1,1000).texture;cena.environmentIntensity=.55;g.dispose();
  const passo=2*r/tam*8;
  return{sol,seguir(p){const x=Math.round(p.x/passo)*passo,z=Math.round(p.z/passo)*passo,y=Math.round(p.y);sol.target.position.set(x,y,z);sol.position.set(x,y,z).addScaledVector(SOL,95);sol.target.updateMatrixWorld()}};
}
