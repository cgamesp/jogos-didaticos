// A menina ajoelha-se e passa a mão pelo pelo do cão.
import * as THREE from 'three';
const V=()=>new THREE.Vector3(),a=V(),b=V(),c=V(),alvo=V(),ponta=V(),q=new THREE.Quaternion(),qp=new THREE.Quaternion();
const suave=(x,y,t)=>{t=Math.min(1,Math.max(0,(t-x)/(y-x)));return t*t*(3-2*t)};
export const DURA=5.4;
// ossos: 0 anca, 1 tronco, 2 cabeça, 3-4 braço esquerdo, 5-6 braço direito, 7-8 e 9-10 pernas, 11-12 pés
const POSE={0:[.16,0,0],1:[.72,.10,0],3:[-.55,0,-.12],4:[-.95,0,0],5:[-1.0,0,.10],6:[-.45,0,0],7:[-1.58,0,.14],8:[1.42,0,0],9:[-.12,0,-.05],10:[1.62,0,0],11:[0,0,0],12:[.75,0,0]};
// com saia comprida pousa os dois joelhos, para o tecido cair bem
const DOIS={...POSE,7:[-.12,0,.05],8:[1.62,0,0],11:[.75,0,0]};
export function festejar(P,cao,F){ // F: {t} com o tempo decorrido
  const B=P.B,k=suave(.45,1.15,F.t)*(1-suave(DURA-.8,DURA-.05,F.t));F.k=k;if(k<=0)return;
  if(F.desce===undefined){F.pose=(P.extra||[]).some(o=>o.name==='saia')?DOIS:POSE;const w=i=>B[i].userData.w;F.desce=w(10).y-.045;const J=P.A.J;F.mao=V().set(-J.wr[0],J.wr[1],J.wr[2]).sub(w(6));F.mao.addScaledVector(F.mao.clone().normalize(),.055)}
  for(const i in F.pose){const r=B[i].rotation,p=F.pose[i];r.set(r.x+(p[0]-r.x)*k,r.y+(p[1]-r.y)*k,r.z+(p[2]-r.z)*k)}
  B[0].position.y-=F.desce*k;P.g.updateMatrixWorld(true);cao.g.updateMatrixWorld(true);
  // a mão vai da testa até ao dorso, levanta e recomeça
  const f=((F.t-1.1)*.62)%1,u=f<0?0:f<.72?suave(0,1,f/.72):1-suave(0,1,(f-.72)/.28),sobe=f>.72?Math.sin((f-.72)/.28*Math.PI)*.07:0;
  cao.cab.localToWorld(a.set(0,.098,.012));cao.c.localToWorld(b.set(0,.325,-.075));alvo.lerpVectors(a,b,u);alvo.y+=.012+sobe+Math.sin(u*Math.PI)*.012;
  const m=suave(.85,1.25,F.t)*(1-suave(DURA-1.0,DURA-.6,F.t));if(m>0){B[6].localToWorld(ponta.copy(F.mao));alvo.lerpVectors(ponta,alvo.clone(),m);
    for(let n=0;n<9;n++)for(const i of[6,5]){const o=B[i];o.getWorldPosition(a);B[6].localToWorld(ponta.copy(F.mao));b.copy(ponta).sub(a).normalize();c.copy(alvo).sub(a).normalize();q.setFromUnitVectors(b,c);o.parent.getWorldQuaternion(qp);o.quaternion.premultiply(qp.clone().invert().multiply(q).multiply(qp));o.updateMatrixWorld(true)}}
  F.erro=B[6].localToWorld(ponta.copy(F.mao)).distanceTo(alvo);F.toque=f<.72&&m>=1;
  // olha para o cão
  cao.cab.getWorldPosition(a);B[1].worldToLocal(a).sub(B[2].position);P.cab.rotation.set(P.cab.rotation.x*(1-k)+k*Math.min(.6,Math.max(-.3,-Math.atan2(a.y-.08,Math.hypot(a.x,a.z)))*.8),P.cab.rotation.y*(1-k)+k*Math.max(-.6,Math.min(.6,Math.atan2(a.x,a.z))),0)}
