// Junta as peças paradas de um grupo em poucas malhas, para o jogo correr melhor em telemóveis e tablets.
import * as THREE from 'three';
const simples=m=>m.type==='MeshStandardMaterial'&&!m.map&&!m.normalMap&&!m.alphaTest&&!Object.hasOwn(m,'onBeforeCompile');
const mats={};
function material(m){const k=[m.roughness.toFixed(1),m.metalness.toFixed(1),m.side,m.flatShading,m.emissive.getHex(),m.emissiveIntensity].join('|');
  return mats[k]||(mats[k]=new THREE.MeshStandardMaterial({roughness:m.roughness,metalness:m.metalness,side:m.side,flatShading:m.flatShading,emissive:m.emissive.clone(),emissiveIntensity:m.emissiveIntensity,vertexColors:true}))}
export function fundir(g,fora=[]){const pula=new Set(fora.filter(Boolean)),L=new Map();g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert();
  const ver=o=>{if(pula.has(o)||!o.visible)return;if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&!o.material.transparent&&o.material.visible){const mt=o.material,s=simples(mt),A=o.geometry.attributes;
      const m=inv.clone().multiply(o.matrixWorld);if(m.determinant()>0&&A.normal&&!Object.values(A).some(a=>a.isInterleavedBufferAttribute||a.normalized)&&!Object.keys(o.geometry.morphAttributes).length){
        const nomes=s?[]:Object.keys(A).filter(n=>n!=='position'&&n!=='normal').sort(),M=s?material(mt):mt,k=M.uuid+o.castShadow+o.receiveShadow+nomes.join();
        if(!L.has(k))L.set(k,{M,s,nomes,o:[]});L.get(k).o.push([o,m])}}
    for(const c of o.children)ver(c)};
  for(const c of g.children)ver(c);
  const n=new THREE.Matrix3(),v=new THREE.Vector3();
  for(const{M,s,nomes,o:P}of L.values()){if(P.length<2)continue;let nv=0,ni=0;for(const[o]of P){const q=o.geometry;nv+=q.attributes.position.count;ni+=q.index?q.index.count:q.attributes.position.count}
    const p=new Float32Array(nv*3),r=new Float32Array(nv*3),cor=s?new Float32Array(nv*3):null,ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni),ex=nomes.map(x=>new Float32Array(nv*P[0][0].geometry.attributes[x].itemSize));let a=0,b=0;
    for(const[o,m]of P){const q=o.geometry,A=q.attributes,N=A.position.count,c=o.material.color,vc=s&&o.material.vertexColors&&A.color;n.getNormalMatrix(m);
      for(let i=0;i<N;i++){v.fromBufferAttribute(A.position,i).applyMatrix4(m).toArray(p,(a+i)*3);v.fromBufferAttribute(A.normal,i).applyMatrix3(n).normalize().toArray(r,(a+i)*3);if(cor){cor[(a+i)*3]=c.r*(vc?vc.getX(i):1);cor[(a+i)*3+1]=c.g*(vc?vc.getY(i):1);cor[(a+i)*3+2]=c.b*(vc?vc.getZ(i):1)}}
      nomes.forEach((x,j)=>ex[j].set(A[x].array.subarray(0,N*A[x].itemSize),a*A[x].itemSize));
      if(q.index)for(let i=0;i<q.index.count;i++)ix[b++]=q.index.getX(i)+a;else for(let i=0;i<N;i++)ix[b++]=a+i;a+=N}
    const Q=new THREE.BufferGeometry();Q.setAttribute('position',new THREE.BufferAttribute(p,3));Q.setAttribute('normal',new THREE.BufferAttribute(r,3));if(cor)Q.setAttribute('color',new THREE.BufferAttribute(cor,3));nomes.forEach((x,j)=>Q.setAttribute(x,new THREE.BufferAttribute(ex[j],P[0][0].geometry.attributes[x].itemSize)));Q.setIndex(new THREE.BufferAttribute(ix,1));
    const K=new THREE.Mesh(Q,M);K.castShadow=P[0][0].castShadow;K.receiveShadow=P[0][0].receiveShadow;for(const[o]of P){if(o.children.length)for(const f of[...o.children])if(f.isMesh||f.isObject3D){o.updateMatrix();f.updateMatrix();f.matrix.premultiply(o.matrix);f.matrix.decompose(f.position,f.quaternion,f.scale);o.parent.add(f)}o.removeFromParent()}g.add(K)}
  return g}
