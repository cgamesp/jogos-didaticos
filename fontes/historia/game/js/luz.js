import * as THREE from 'three';
import {SOL,mundo} from './mundo.js';
export function luzes(R,cena,sombra,tam=2048){
  const sol=new THREE.DirectionalLight(0xffe9c9,3.3);sol.castShadow=sombra;sol.shadow.mapSize.set(tam,tam);const c=sol.shadow.camera;const r=34;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=190;sol.shadow.bias=-.0006;sol.shadow.normalBias=.06;cena.add(sol,sol.target);
  const h=new THREE.HemisphereLight(0xbcd6ee,0x6b6a45,.75);cena.add(h);let rt=null;
  const passo=2*r/tam*8;
  return{sol,
    // luz ambiente retirada do céu da época
    epoca(c){sol.color.setRGB(...c.luz);sol.intensity=c.int;h.intensity=c.hem??.75;const g=new THREE.PMREMGenerator(R),s=new THREE.Scene(),q=new THREE.Mesh(mundo.ceu.geometry,mundo.ceu.material);s.add(q);const E=mundo.U.cE.value,ch=new THREE.Mesh(new THREE.CircleGeometry(400,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(.10*E.r,.12*E.g,.045*E.b)}));ch.position.y=-6;s.add(ch);const n=g.fromScene(s,0,1,1000);cena.environment=n.texture;cena.environmentIntensity=c.amb;if(rt)rt.dispose();rt=n;g.dispose();ch.geometry.dispose();ch.material.dispose()},
    seguir(p){const x=Math.round(p.x/passo)*passo,z=Math.round(p.z/passo)*passo,y=Math.round(p.y);sol.target.position.set(x,y,z);sol.position.set(x,y,z).addScaledVector(SOL,95);sol.target.updateMatrixWorld()}};
}
