// Mundos: terreno, vegetação, água e céu, refeitos para cada época.
import * as THREE from 'three';
import {lerMalhas} from './malhas.js';
const A='assets/', L=125, N=251, SP=500;
export const mundo={cena:null,alturas:new Float32Array(N*N),ep:null,tempo:{value:0},colisores:[],pontes:[],lajes:[],anim:[],matFolhas:[],L,
  U:{cE:{value:new THREE.Color(1,1,1)},cT:{value:new THREE.Color(1,1,1)},cR:{value:new THREE.Color(1,1,1)},tP:{value:null},eP:{value:.3},onda:{value:1},cF:{value:new THREE.Color(1,1,1)},agF:{value:new THREE.Color(.015,.16,.20)},agR:{value:new THREE.Color(.18,.50,.48)},zen:{value:new THREE.Color()},hor:{value:new THREE.Color()},neb:{value:new THREE.Color()},cSol:{value:new THREE.Color()},nuv:{value:.5}}};
export const SOL=new THREE.Vector3(-.52,.56,.46).normalize();
const TL=new THREE.TextureLoader();
export const tex=(n,srgb=true,rep=true)=>new Promise((ok)=>TL.load(A+n+'.webp',t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;ok(t)},undefined,()=>ok(new THREE.Texture())));
export const smooth=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
export const mix=(a,b,t)=>a+(b-a)*t;
export function altura(x,z){
  const H=mundo.alturas;let u=x+L,v=z+L;if(u<0||v<0||u>N-1||v>N-1)return mundo.ep?mundo.ep.alt(x,z):0;u=Math.min(N-1.001,u);v=Math.min(N-1.001,v);
  const i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i;
  const h00=H[k],h10=H[k+1],h01=H[k+N],h11=H[k+N+1];
  return a+b<1? h00+(h10-h00)*a+(h01-h00)*b : h11+(h01-h11)*(1-a)+(h10-h11)*(1-b);
}
export function chao(x,z){ // altura onde se caminha (inclui pontes, degraus e estrados)
  let h=altura(x,z);
  for(const p of mundo.pontes){const dx=x-p.x,dz=z-p.z,u=dx*p.c+dz*p.s,v=-dx*p.s+dz*p.c;if(Math.abs(v)<p.w&&Math.abs(u)<p.l){const y=p.h+Math.cos(u/p.l*Math.PI/2)*p.arco;if(y>h-.6)h=Math.max(h,y);}}
  for(const p of mundo.lajes){const dx=x-p[0],dz=z-p[1],u=dx*p[4]-dz*p[5],v=dx*p[5]+dz*p[4];if(Math.abs(u)<p[2]&&Math.abs(v)<p[3]&&p[6]>h)h=p[6];}
  return h;
}
export function agua(x,z){return altura(x,z)<0?0:-99}
// ---- ruído e formas para desenhar relevos
const hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
export const rd=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let a=x-i,b=z-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(hs(i,j),hs(i+1,j),a),mix(hs(i,j+1),hs(i+1,j+1),a),b)};
export const fbm=(x,z,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*(rd(x*f+i*17,z*f+i*31)-.5);a*=.5;f*=2.03}return s};
export const dPoli=(x,z,P)=>{let m=1e9;for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));m=Math.min(m,Math.hypot(x-a-u*t,z-b-v*t))}return m};
export const dentro=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
export const RUIDO=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.25+vn(p*4.1+3.)*.125+vn(p*8.2)*.0625;}`;

let T={},terra=null,longeM=null,mares=null;
export async function criarBase(cena,q,progresso){
  mundo.cena=cena;mundo.q=q;let n=0;const passo=()=>progresso(++n/4);
  await Promise.all(['erva','terra','rocha','areia','folhada','muro','telha','madeira'].map(async n=>T[n]=await tex(n)).concat(['terra_n','rocha_n','muro_n','telha_n','madeira_n','agua_n'].map(async n=>T[n]=await tex(n,false))));mundo.tex=T;{const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');T.media=[.05,.07,.02];if(T.erva.image){x.drawImage(T.erva.image,0,0,8,8);const d=x.getImageData(0,0,8,8).data,s=[0,0,0];for(let i=0;i<256;i+=4)for(let k=0;k<3;k++)s[k]+=(d[i+k]/255)**2.2/64;T.media=s.map(v=>Math.max(v,.004))}}passo();
  mundo.hDados=new Uint16Array(N*N);mundo.hTex=new THREE.DataTexture(mundo.hDados,N,N,THREE.RedFormat,THREE.HalfFloatType);mundo.hTex.minFilter=mundo.hTex.magFilter=THREE.LinearFilter;
  for(const k of['mapa_a','mapa_b','mapa_c']){const t=new THREE.DataTexture(new Uint8Array(SP*SP*4),SP,SP,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;T[k]=t}
  ceu(cena);terreno(cena,T);await vegetacao(cena,T);passo();relva(cena,T,await tex('tufo',true,false),await tex('flores',true,false));passo();aguas(cena,T);passo();
}
const Lp=[];
function ceu(cena){
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:mundo.tempo,sol:{value:SOL},zen:mundo.U.zen,hor:mundo.U.hor,neb:mundo.U.neb,cSol:mundo.U.cSol,nuv:mundo.U.nuv},
    vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader:`varying vec3 d;uniform float t,nuv;uniform vec3 sol,zen,hor,neb,cSol;${RUIDO}
    float f5(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);float mu=max(dot(n,sol),0.);
      vec3 c=mix(hor,zen,pow(y,.48));c=mix(c,neb,exp(-y*9.)*.8);
      c+=cSol*(pow(mu,8.)*.13+pow(mu,90.)*.35)+vec3(1.,.93,.8)*smoothstep(.9994,.9998,mu)*12.;
      if(n.y>.015){vec2 p=n.xz/(n.y+.09)*1.15+vec2(t*.004,0.);float a=f5(p),b=f5(p+sol.xz*.14);float k=smoothstep(.62-nuv*.3,.89-nuv*.3,a);float lz=clamp(1.-(b-.36)*1.7,0.,1.);
        vec3 nu=mix(mix(hor,vec3(.5),.4)*.85,vec3(1.12,1.08,1.02)*mix(vec3(1.),cSol,.35),lz);nu+=cSol*pow(mu,6.)*.3;c=mix(c,nu,k*smoothstep(.015,.2,n.y)*.94);}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const s=new THREE.Mesh(new THREE.SphereGeometry(500,40,24),m);s.frustumCulled=false;s.renderOrder=-10;cena.add(s);mundo.ceu=s;cena.fog=new THREE.FogExp2(0xb4c9d8,.0034);
}
function terreno(cena,T){
  const mat=new THREE.MeshStandardMaterial({roughness:.96,metalness:0,normalMap:T.terra_n});
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{tE:{value:T.erva},tT:{value:T.terra},tR:{value:T.rocha},tRn:{value:T.rocha_n},tA:{value:T.areia},tF:{value:T.folhada},mA:{value:T.mapa_a},mB:{value:T.mapa_b},mC:{value:T.mapa_c},cE:mundo.U.cE,cT:mundo.U.cT,cR:mundo.U.cR,tP:mundo.U.tP,eP:mundo.U.eP});
    s.vertexShader='varying vec3 vP;varying vec3 vN2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vN2=normal;');
    s.fragmentShader='varying vec3 vP;varying vec3 vN2;uniform sampler2D tE,tT,tR,tRn,tA,tF,mA,mB,mC;uniform sampler2D tP;uniform vec3 cE,cT,cR;uniform float eP;vec3 gRn;float gRk;'+RUIDO+'\n'+s.fragmentShader
     .replace('#include <map_fragment>',`
      vec2 w=vP.xz,mu=(w+${L}.)/${2*L}.;vec3 a=texture2D(mA,mu).rgb,b=texture2D(mB,mu).rgb;float q=fb(w*.11),q2=fb(w*.9);
      vec3 er=texture2D(tE,w*.19).rgb*.6+texture2D(tE,w.yx*.047).rgb*.5;er*=mix(vec3(2.1,2.25,1.15),vec3(3.0,2.75,1.35),smoothstep(.3,.62,q))*1.2*cE;
      vec3 te=texture2D(tT,w*.24).rgb*mix(2.7,3.9,q2)*vec3(1.0,1.06,.96)*cT;
      vec3 ar=texture2D(tA,w*.13).rgb*(.8+.35*q2);vec3 fo=texture2D(tF,w*.3).rgb*(.75+.6*q);
      vec3 bl=pow(abs(vN2),vec3(4.));bl/=bl.x+bl.y+bl.z;float rs=.11;
      vec3 ro=texture2D(tR,vP.zy*rs).rgb*bl.x+texture2D(tR,vP.xz*rs).rgb*bl.y+texture2D(tR,vP.xy*rs).rgb*bl.z;ro*=cR*(.72+.65*fb(vP.xz*.05+vP.y*.09));
      vec3 c=mix(er,fo,b.r);
      float ps=smoothstep(.25,.62,a.r+(q2-.45)*.6);c=mix(c,te,ps);c=mix(c,ar,smoothstep(.3,.7,a.b+(q2-.45)*.5));
      gRk=smoothstep(.32,.62,a.g+(q2-.45)*.7);c=mix(c,ro,gRk);vec4 to=texture2D(mC,mu);{float tx=dot(c,vec3(.33));to.rgb*=to.rgb;c=mix(c,to.rgb*(.58+.36*q2+.2*q)*(.75+.7*min(tx,.6)),to.a*smoothstep(.0,.25,to.a+(q2-.45)*.5));}float pv=smoothstep(.44,.58,b.g+(q2-.45)*.06);c=mix(c,texture2D(tP,w*eP).rgb*(.86+.28*q2),pv);gRk*=1.-pv;
      gRn=(texture2D(tRn,vP.zy*rs).xyz*bl.x+texture2D(tRn,vP.xz*rs).xyz*bl.y+texture2D(tRn,vP.xy*rs).xyz*bl.z)*2.-1.;
      diffuseColor.rgb=c;`)
     .replace('#include <normal_fragment_maps>',`vec3 mn=mix(texture2D(normalMap,vP.xz*.3).xyz*2.-1.,gRn*vec3(1.4,1.4,1.),gRk);vec3 wn=normalize(normalize(vN2)+vec3(mn.x,0.,-mn.y)*.75);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
     .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
  };mat.normalMap=T.terra_n;
  // aos blocos, para só desenhar os visíveis
  const B=50,Q=5;terra=[];
  for(let bj=0;bj<Q;bj++)for(let bi=0;bi<Q;bi++){const n=(B+1)*(B+1),p=new Float32Array(n*3),u=new Float32Array(n*2),ix=[];
    for(let j=0;j<=B;j++)for(let i=0;i<=B;i++){const k=j*(B+1)+i;p[k*3]=bi*B+i-L;p[k*3+2]=bj*B+j-L;u[k*2]=i;u[k*2+1]=j}
    for(let j=0;j<B;j++)for(let i=0;i<B;i++){const k=j*(B+1)+i;ix.push(k,k+B+1,k+1,k+1,k+B+1,k+B+2)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(ix);
    const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=false;cena.add(m);terra.push({g,bi,bj,B})}
  // horizonte
  const P=12.5,K=100,g=new THREE.BufferGeometry(),ix=[],M=K/2;for(let j=0;j<K;j++)for(let i=0;i<K;i++){if(Math.max(Math.abs(i+.5-M),Math.abs(j+.5-M))<9)continue;const k=j*(K+1)+i;ix.push(k,k+K+1,k+1,k+1,k+K+1,k+K+2)}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((K+1)*(K+1)*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array((K+1)*(K+1)*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array((K+1)*(K+1)*3),3));const u=new Float32Array((K+1)*(K+1)*2);for(let j=0;j<=K;j++)for(let i=0;i<=K;i++){u[(j*(K+1)+i)*2]=(i-M)*P*.06;u[(j*(K+1)+i)*2+1]=(j-M)*P*.06}g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(ix);
  const lm=new THREE.MeshLambertMaterial({map:T.erva,vertexColors:true});longeM=new THREE.Mesh(g,lm);longeM.frustumCulled=false;cena.add(longeM);longeM.P=P;longeM.K=K;
}
// ---- vegetação: perto, árvores completas; longe, imagens
const IMP=[[7.97,9.66],[12.69,13.3],[10.56,12.88],[6.85,12.09],[9.87,14.02],[4.68,9.47],[2.83,1.97],[2.15,1.72]];
const NOMES=['carvalho1','carvalho2','castanheiro','betula','pinheiro1','pinheiro2','arbusto1','arbusto2'];
async function vegetacao(cena,T){
  const M=await lerMalhas(A+'arvores.bin'),PD=await lerMalhas(A+'pedras.bin');mundo.pedras=PD;
  const casca={},folha={};
  for(const c of['birch','oak','pine'])casca[c]=[await tex('casca_'+c),await tex('casca_'+c+'_n',false)];
  for(const f of['ash','aspen','oak','pine'])folha[f]=await tex('folha_'+f,true,false);
  const vento=(mat,amp)=>{const o=mat.onBeforeCompile;mat.onBeforeCompile=s=>{s.uniforms.uT=mundo.tempo;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    {vec3 o0=vec3(instanceMatrix[3].x,0.,instanceMatrix[3].z);float f=uT*1.3+o0.x*.21+o0.z*.17;transformed.xz+=vec2(sin(f)+.4*sin(f*2.7+position.y),cos(f*.8))*${amp.toFixed(1)}*position.y*position.y*.012+vec2(sin(uT*3.1+position.x*3.+position.y*2.),cos(uT*2.7+position.z*3.))*.02;}`);}};
  const tipos=[];
  const cap=mundo.q.arvores;
  for(let k=0;k<9;k++){
    const nome=NOMES[k===8?0:k],b=M[nome+'_b'],l=M[nome+'_l'],bush=k===6||k===7;
    b.geo.computeBoundingSphere();
    const c=casca[b.mat]||casca.oak;const cm=c[0].clone(),nm=c[1].clone();for(const t of[cm,nm]){t.repeat.set(1,1);t.needsUpdate=true}
    const bm=new THREE.MeshStandardMaterial({map:cm,normalMap:nm,roughness:.95,color:k===8?0x2a2523:0xffffff});
    const I=new THREE.InstancedMesh(b.geo,bm,bush?cap:Math.ceil(cap*.7));I.castShadow=!bush||mundo.q.alta;I.receiveShadow=true;I.count=0;I.frustumCulled=false;cena.add(I);let J=null;
    if(k!==8){ // folhas: normais para fora da copa, para uma luz mais suave e natural
      const g=l.geo,p=g.attributes.position,n=g.attributes.normal;g.computeBoundingBox();const ct=g.boundingBox.getCenter(new THREE.Vector3());ct.y-=bush?.3:1.5;const v=new THREE.Vector3(),w=new THREE.Vector3();
      for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).sub(ct).normalize();w.fromBufferAttribute(n,i);if(w.dot(v)<0)w.negate();v.lerp(w,.35).normalize();n.setXYZ(i,v.x,v.y,v.z)}
      const lm=new THREE.MeshStandardMaterial({map:folha[l.mat],alphaTest:.42,side:THREE.DoubleSide,roughness:.8,color:new THREE.Color(l.ex).multiply(new THREE.Color(1.55,1.42,.92))});
      lm.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS>0
        {float tr=pow(max(dot(normalize(vViewPosition),-directionalLights[0].direction),0.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*tr*.35;}
        #endif`)};
      lm.cor0=lm.color.clone();mundo.matFolhas.push(lm);vento(lm,1);
      J=new THREE.InstancedMesh(g,lm,I.instanceMatrix.count);J.castShadow=!bush;J.receiveShadow=true;J.count=0;J.frustumCulled=false;cena.add(J);
      if(!bush)J.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:folha[l.mat],alphaTest:.42});
    }
    tipos.push({I,J,n:0,max:I.instanceMatrix.count});
  }
  let itens=[];
  // longe
  const at=await tex('longe',true,false);const MX=1600,g=new THREE.InstancedBufferGeometry();
  const p=[],u=[],lado=[],ix=[];for(let j=0;j<2;j++){for(const[a,b]of[[-.5,0],[.5,0],[.5,1],[-.5,1]]){p.push(j?0:a,b,j?-a:0);u.push(a+.5,b);lado.push(j)}ix.push(j*4,j*4+1,j*4+2,j*4,j*4+2,j*4+3)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('lado',new THREE.Float32BufferAttribute(lado,1));g.setIndex(ix);
  g.setAttribute('i1',new THREE.InstancedBufferAttribute(new Float32Array(MX*4),4));g.setAttribute('i2',new THREE.InstancedBufferAttribute(new Float32Array(MX*4),4));g.instanceCount=0;
  mundo.raio={value:mundo.q.raio};mundo.foco={value:new THREE.Vector3()};
  const mm=new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{}]),
    vertexShader:`attribute float lado;attribute vec4 i1,i2;uniform vec3 foco;uniform float raio;uniform vec3 sol,cF;varying vec2 vU;varying float vL;varying vec3 vC;
    #include <fog_pars_vertex>
    void main(){float c=cos(i1.w),s=sin(i1.w);vec3 p=position*vec3(i2.x,i2.y,i2.x);p.xz=mat2(c,-s,s,c)*p.xz;vec3 wp=p+i1.xyz;float d=distance(i1.xz,foco.xz);float lim=i2.z>5.5?raio*.6:raio;
      if(d<lim||(i2.z>5.5&&d>150.))wp=vec3(0.,-900.,0.);float q=i2.z*2.+lado;vec2 cel=vec2(mod(q,4.),floor(q/4.));vU=vec2((cel.x+uv.x*.996+.002)/4.,1.-(cel.y+1.-uv.y*.996-.002)/4.);
      vL=i2.w;vec3 n=normalize(vec3(p.x,p.y*.25,p.z)+.001);vC=vec3(.62)+.5*max(dot(n,sol),0.);vC*=cF;
      vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,fragmentShader:`uniform sampler2D at;varying vec2 vU;varying float vL;varying vec3 vC;
    #include <common>
    #include <fog_pars_fragment>
    void main(){vec4 c=texture2D(at,vU);if(c.a<.45)discard;gl_FragColor=vec4(c.rgb*vL*vC*1.45*vec3(1.05,1.,.86),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`});Object.assign(mm.uniforms,{at:{value:at},foco:mundo.foco,raio:mundo.raio,sol:{value:SOL},cF:mundo.U.cF});
  // no material de shader, o nevoeiro entra depois da conversão de cor: usa a cor já convertida
  mm.fragmentShader=mm.fragmentShader.replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','#include <fog_fragment>\n#include <tonemapping_fragment>');
  const im2=new THREE.Mesh(g,mm);im2.frustumCulled=false;cena.add(im2);
  // rochedos
  const pt=await tex('pedra1'),pn=await tex('pedra1_n',false);pt.flipY=pn.flipY=false;pt.needsUpdate=pn.needsUpdate=true;mundo.matPedra=new THREE.MeshStandardMaterial({map:pt,normalMap:pn,roughness:.95,color:new THREE.Color(2.3,2.2,2.1)});
  const o=new THREE.Object3D(),RO=[0,1,2].map(i=>{const mk=(g,n)=>{const R=new THREE.InstancedMesh(g,mundo.matPedra,n);R.castShadow=R.receiveShadow=true;R.frustumCulled=false;cena.add(R);return R};return{l:[],a:mk(PD['pedra'+(i+1)].geo,60),b:mk(PD['pedra'+(i+1)+'l'].geo,140)}});
  mundo.semear=(D,PE)=>{itens=D.map(([k,x,z,s,r],i)=>{const y=altura(x,z);return{k,x,z,y,s,r,m:new THREE.Matrix4().compose(new THREE.Vector3(x,y-.12,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),r),new THREE.Vector3(s,s*(1+((i*7)%10-5)*.02),s))}});mundo.itens=itens;
    const im=itens.filter(t=>t.k<8).slice(0,MX),a1=g.attributes.i1,a2=g.attributes.i2;im.forEach((t,i)=>{a1.setXYZW(i,t.x,t.y-.12,t.z,t.r);a2.setXYZW(i,IMP[t.k][0]*t.s,IMP[t.k][1]*t.s,t.k,.82+((i*13)%10)*.036)});a1.needsUpdate=a2.needsUpdate=true;g.instanceCount=im.length;
    for(const R of RO)R.l=[];for(const[k,x,z,s,r]of PE){o.position.set(x,altura(x,z)-.1*s,z);o.rotation.set((r%1-.5)*.5,r,0);o.scale.set(s,s*.8,s);o.updateMatrix();RO[k].l.push({x,z,s,m:o.matrix.clone()})}ux=1e9};
  let ux=1e9,uz=1e9;
  mundo.atualizarArvores=(x,z,forcar)=>{if(!forcar&&Math.hypot(x-ux,z-uz)<4)return;ux=x;uz=z;mundo.foco.value.set(x,0,z);for(const t of tipos)t.n=0;const r=mundo.raio.value;
    for(const t of itens){const lim=t.k===8?130:t.k>5?r*.6:r;const d=Math.hypot(t.x-x,t.z-z);if(d>lim)continue;const q=tipos[t.k];if(q.n>=q.max)continue;q.I.setMatrixAt(q.n,t.m);if(q.J)q.J.setMatrixAt(q.n,t.m);q.n++}
    for(const q of RO){let a=0,b=0;for(const p of q.l){const d=Math.hypot(p.x-x,p.z-z);if(d<30&&a<60)q.a.setMatrixAt(a++,p.m);else if(d<70+p.s*260&&b<140)q.b.setMatrixAt(b++,p.m)}q.a.count=a;q.b.count=b;q.a.instanceMatrix.needsUpdate=q.b.instanceMatrix.needsUpdate=true}
    for(const t of tipos){t.I.count=t.n;t.I.instanceMatrix.needsUpdate=true;t.I.visible=t.n>0;if(t.J){t.J.count=t.n;t.J.instanceMatrix.needsUpdate=true;t.J.visible=t.n>0}}};
}
function relva(cena,T,tufo,flores){
  mundo.alR={value:1};
  const fazer=(n,lado,geo,mapa,cor,flor)=>{const g=new THREE.InstancedBufferGeometry();g.index=geo.index;g.attributes.position=geo.attributes.position;g.attributes.uv=geo.attributes.uv;
    const a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([Math.random()*lado,Math.random()*lado,Math.random(),Math.random()],i*4);g.setAttribute('i1',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;
    const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:true,lights:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,THREE.UniformsLib.lights,{}]),
    vertexShader:`attribute vec4 i1;uniform vec3 foco,pj;uniform float uT;uniform vec3 cE;uniform float alR;uniform sampler2D hT,mB,mA;varying vec2 vU;varying vec3 vC;varying float vA;${RUIDO}
    #include <common>
    #include <fog_pars_vertex>
    #include <shadowmap_pars_vertex>
    float alt(vec2 w){vec2 u=w+${L}.;vec2 i=floor(u),f=fract(u);float a=texelFetch(hT,ivec2(i),0).r,b=texelFetch(hT,ivec2(i)+ivec2(1,0),0).r,c=texelFetch(hT,ivec2(i)+ivec2(0,1),0).r,d=texelFetch(hT,ivec2(i)+ivec2(1,1),0).r;return f.x+f.y<1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}
    void main(){float S=${lado.toFixed(1)};vec2 w=i1.xy+S*floor((foco.xz-i1.xy)/S+.5);vec2 mu=(w+${L}.)/${2*L}.;vec3 b=texture2D(mB,mu).rgb;float cob=max(0.,b.b-b.g);
      float d=distance(w,foco.xz)/(S*.5);float man=fb(w*.11);${flor?'cob*=smoothstep(.40,.56,vn(w*.16+4.))*step(i1.z,.8);':''}
      float e=step(i1.w*.9+.05,cob)*(1.-smoothstep(.72,1.,d));float s=${flor?'(.10+.07*i1.z)':'mix(.20,.42,i1.z)*(.55+.9*man)*alR'}*e;
      float an=i1.z*40.;mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an));vec3 p=position;p.xz=R*p.xz;p*=s*vec3(${flor?'1.':'1.25'},1.,${flor?'1.':'1.25'});float y0=alt(w);
      float v=sin(uT*1.7+w.x*.35+w.y*.2)+.5*sin(uT*3.3+w.x*.9);p.xz+=vec2(.09,.05)*v*p.y*(${flor?'.8':'1.'});
      vec2 q=w-pj.xz;float dq=length(q);if(dq<.8&&abs(pj.y-y0)<1.)p.xz+=normalize(q+.001)*(.8-dq)*p.y*1.6,p.y*=.55+.45*dq/.8;
      vec4 worldPosition=vec4(w.x+p.x,y0+p.y-.03,w.y+p.z,1.);if(e<.5)worldPosition.y=-900.;
      vU=uv;${flor?'float fk=floor(fract(i1.z*7.3+vn(w*.05)*2.)*3.);vU.x=(uv.x+fk)/3.;':''}vA=uv.y;
      vC=mix(vec3(.20,.31,.075),vec3(.37,.40,.13),smoothstep(.3,.62,man))*(.75+.55*i1.w)*cE;
      vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.);
      vec4 mvPosition=viewMatrix*worldPosition;gl_Position=projectionMatrix*mvPosition;
      #include <shadowmap_vertex>
      #include <fog_vertex>
    }`,fragmentShader:`uniform sampler2D mapa;varying vec2 vU;varying vec3 vC;varying float vA;
    #include <common>
    #include <packing>
    #include <lights_pars_begin>
    #include <fog_pars_fragment>
    #include <shadowmap_pars_fragment>
    #include <shadowmask_pars_fragment>
    void main(){vec4 c=texture2D(mapa,vU);if(c.a<.45)discard;float sm=getShadowMask();vec3 col=c.rgb*${flor?'1.':'vC*1.75'};${flor?'':'col*=mix(.5,1.25,clamp(vA*1.4,0.,1.));'}
      gl_FragColor=vec4(col*(mix(.46,1.15,sm))*${flor?'.95':'1.'}*vec3(1.06,1.,.9),1.);
      #include <fog_fragment>
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
    Object.assign(m.uniforms,{foco:mundo.focoR,pj:mundo.pj,uT:mundo.tempo,cE:mundo.U.cE,alR:mundo.alR,hT:{value:mundo.hTex},mB:{value:T.mapa_b},mA:{value:T.mapa_a},mapa:{value:mapa}});
    const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;cena.add(o);return o};
  mundo.focoR=mundo.focoR||{value:new THREE.Vector3()};mundo.pj={value:new THREE.Vector3()};
  const t=mundo.pedras.tufo.geo;t.computeBoundingBox();tufo.flipY=false;tufo.needsUpdate=true;
  mundo.relva=fazer(mundo.q.relva,mundo.q.ladoRelva,t,tufo,0,false);
  const c=new THREE.BufferGeometry(),p=[],u=[],ix=[];for(let j=0;j<2;j++){const a=j*Math.PI/2;for(const[x,y]of[[-1,0],[1,0],[1,2.6],[-1,2.6]]){p.push(x*Math.cos(a),y,x*Math.sin(a));u.push((x+1)/2,y/2.6)}ix.push(j*4,j*4+1,j*4+2,j*4,j*4+2,j*4+3)}
  c.setAttribute('position',new THREE.Float32BufferAttribute(p,3));c.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));c.setIndex(ix);
  mundo.flores=fazer(mundo.q.relva/7|0,56,c,flores,0,true);
}
function aguas(cena,T){
  const mat=(rio)=>{const m=new THREE.ShaderMaterial({transparent:true,fog:true,side:THREE.DoubleSide,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{}]),
    vertexShader:`varying vec3 vW;varying vec2 vU;attribute float queda;varying float vQ;uniform float cau;
    #include <fog_pars_vertex>
    void main(){vU=uv;vQ=queda;vec3 p=position;${rio?'p.y+=cau*.42;':''}vW=p;vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,fragmentShader:`varying vec3 vW;varying vec2 vU;varying float vQ;uniform sampler2D nT,hT;uniform float uT,cau,onda;uniform vec3 agF,agR,hor,zen;uniform vec3 sol;${RUIDO}
    #include <common>
    #include <fog_pars_fragment>
    void main(){float h=texture2D(hT,(vW.xz+${L}.+.5)/${N}.).r;float pr=vW.y-h;${rio?'':'if(pr<-.02)discard;'}
      vec2 f=${rio?'vec2(vU.x*.7,vU.y*.55-uT*.55)':'vW.xz*.11'};
      vec3 a=texture2D(nT,f+vec2(uT*.012,0.)).xyz*2.-1.,b=texture2D(nT,f*2.3+vec2(-uT*.02,uT*.016)).xyz*2.-1.;vec3 n=normalize(vec3((a.xy+b.xy)*${rio?'.34':'.22'},1.).xzy);
      vec3 v=normalize(cameraPosition-vW);float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);r.y=abs(r.y);
      vec3 ce=mix(hor,zen,pow(r.y,.5));ce=mix(ce,vec3(1.),smoothstep(.5,.75,fb(r.xz/(r.y+.15)*1.6+uT*.01))*.45);
      float tu=${rio?'(1.-cau)':'0.'};vec3 fu=mix(${rio?'vec3(.07,.21,.19)':'agF'},vec3(.30,.24,.13),tu*.8);vec3 ra=mix(${rio?'vec3(.22,.36,.27)':'agR'},vec3(.40,.33,.2),tu*.8);
      vec3 c=mix(ra,fu,smoothstep(0.,${rio?'.9':'3.2'},pr));c=mix(c,ce,clamp(fr*1.1,0.,.9));c+=vec3(1.,.9,.7)*pow(max(dot(r,sol),0.),260.)*2.2;
      float es=0.;${rio?'es=(.35+.65*cau)*smoothstep(.16,.75,vQ)*smoothstep(.40,.66,fb(vec2(vU.x*3.,vU.y*1.1-uT*2.6)));es=max(es,smoothstep(.10,.0,pr)*.5*smoothstep(.4,.6,fb(vW.xz*2.+uT*.3)));'
        :'float on=sin(pr*5.5-uT*1.1+fb(vW.xz*.25)*5.);es=onda>.5?smoothstep(1.1,.1,pr)*smoothstep(.45,.95,on*.5+.5)*smoothstep(.3,.55,fb(vW.xz*1.4)):0.;es=max(es,onda>.5?smoothstep(.12,.02,pr)*.7:0.);'}
      c=mix(c,vec3(.95),es*.9);float al=clamp(smoothstep(-.02,${rio?'.55':'1.5'},pr)*.75+.22+fr*.5+es,0.,.97);${rio?'al*=smoothstep(0.,.06,min(vU.x,1.-vU.x)*1.);':''}
      gl_FragColor=vec4(c,al);
      #include <fog_fragment>
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});Object.assign(m.uniforms,{nT:{value:T.agua_n},hT:{value:mundo.hTex},uT:mundo.tempo,cau:{value:1},onda:mundo.U.onda,agF:mundo.U.agF,agR:mundo.U.agR,hor:mundo.U.hor,zen:mundo.U.zen,sol:{value:SOL}});return m};
  const mar=new THREE.PlaneGeometry(1250,1250,1,1).rotateX(-Math.PI/2);mar.setAttribute('queda',new THREE.Float32BufferAttribute(new Float32Array(4),1));mares=new THREE.Mesh(mar,mat(false));mares.frustumCulled=false;cena.add(mares);
}
export function colidir(p,r){ // empurra p para fora dos obstáculos
  for(const c of mundo.colisores){const dx=p.x-c[0],dz=p.z-c[1];
    if(c.length===3){if(Math.abs(dx)>c[2]+r||Math.abs(dz)>c[2]+r)continue;const d=Math.hypot(dx,dz),m=c[2]+r;if(d<m&&d>1e-4){p.x+=dx/d*(m-d);p.z+=dz/d*(m-d)}}
    else{const w=-c[2],d=c[3],u=dx*c[4]-dz*c[5],v=dx*c[5]+dz*c[4],a=w+r-Math.abs(u),b=d+r-Math.abs(v);if(a>0&&b>0){let du=0,dv=0;if(a<b)du=a*Math.sign(u);else dv=b*Math.sign(v);p.x+=du*c[4]+dv*c[5];p.z+=-du*c[5]+dv*c[4]}}}
}

export function atualizarMundo(dt,cam,jog){
  mundo.tempo.value+=dt;mundo.ceu.position.copy(cam.position);
  mundo.focoR.value.copy(jog);mundo.pj.value.copy(jog);mundo.atualizarArvores(cam.position.x,cam.position.z);
  for(const f of mundo.anim)f(dt,mundo.tempo.value);
}
export const semente=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
// ---- refaz o mundo para uma época
export function refazer(ep){
  mundo.ep=ep;const H=mundo.alturas,U=mundo.U,c=ep.ceu;mundo.colisores.length=mundo.pontes.length=mundo.lajes.length=mundo.anim.length=0;
  const bruto=ep.relevo,pl=ep.planos||[];ep.alt=(x,z)=>{let h=bruto(x,z);for(const[a,b,r,y,m]of pl){const d=Math.hypot(x-a,z-b);if(d<r*(m||1.6))h=mix(y,h,smooth(r,r*(m||1.6),d))}return h};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=ep.alt(i-L,j-L);
  for(let i=0;i<N*N;i++)mundo.hDados[i]=THREE.DataUtils.toHalfFloat(H[i]);mundo.hTex.needsUpdate=true;
  SOL.set(...c.sol).normalize();U.zen.value.setRGB(...c.zen);U.hor.value.setRGB(...c.hor);U.neb.value.setRGB(...c.neb);U.cSol.value.setRGB(...c.cor);U.nuv.value=c.nuv;
  U.cE.value.setRGB(...(ep.erva||[1,1,1]));U.cT.value.setRGB(...(ep.terra||[1,1,1]));U.cR.value.setRGB(...(ep.rocha||[1,1,1]));U.onda.value=ep.onda??1;U.agF.value.setRGB(...(ep.agua?ep.agua[0]:[.015,.16,.20]));U.agR.value.setRGB(...(ep.agua?ep.agua[1]:[.18,.50,.48]));mundo.alR.value=ep.altRelva||1;
  mundo.cena.fog.color.setRGB(...c.fog);mundo.cena.fog.density=c.dens||.0045;mares.visible=ep.semAgua!==1;
  const nor=(i,j)=>{const g=(a,b)=>H[Math.min(N-1,Math.max(0,b))*N+Math.min(N-1,Math.max(0,a))];const x=g(i-1,j)-g(i+1,j),z=g(i,j-1)-g(i,j+1),l=Math.hypot(x,2,z);return[x/l,2/l,z/l]};
  for(const{g,bi,bj,B}of terra){const p=g.attributes.position,n=g.attributes.normal;for(let j=0;j<=B;j++)for(let i=0;i<=B;i++){const k=j*(B+1)+i,a=bi*B+i,b=bj*B+j;p.array[k*3+1]=H[b*N+a];const v=nor(a,b);n.array[k*3]=v[0];n.array[k*3+1]=v[1];n.array[k*3+2]=v[2]}p.needsUpdate=n.needsUpdate=true;g.computeBoundingSphere()}
  // pintura do chão: a = caminho, rocha, areia; b = folhada, calçada, erva
  const a=T.mapa_a.image.data,b=T.mapa_b.image.data,cc=T.mapa_c.image.data,tr=(ep.trilhos||[]).map(t=>Array.isArray(t)?{p:t,l:1.6}:t),inc=(x,z)=>{const e=1.2;return Math.hypot(altura(x+e,z)-altura(x-e,z),altura(x,z+e)-altura(x,z-e))/(2*e)};
  const cd=(v)=>Math.max(0,Math.min(255,v*255))|0;
  for(let j=0;j<SP;j++)for(let i=0;i<SP;i++){const x=(i+.5)/2-L,z=(j+.5)/2-L,h=altura(x,z),s=inc(x,z),k=(j*SP+i)*4;let cam=0;for(const t of tr){const d=dPoli(x,z,t.p);cam=Math.max(cam,1-smooth(t.l*.6,t.l*1.25,d))}
    const v={cam,roc:smooth(ep.inclR?ep.inclR[0]:.75,ep.inclR?ep.inclR[1]:1.25,s),are:1-smooth(.25,ep.praia??1.3,h),fol:0,cal:0,erv:ep.cob??1,tom:null,ta:0};if(ep.pintar)ep.pintar(x,z,h,v,s);
    a[k]=cd(v.cam);a[k+1]=cd(v.roc);a[k+2]=cd(v.are);a[k+3]=255;b[k]=cd(v.fol);b[k+1]=cd(v.cal);b[k+2]=cd(v.erv*(1-v.cam)*(1-v.roc)*(1-v.are)*(1-v.cal*1.6));b[k+3]=255;const q=v.tom;if(q){cc[k]=cd(Math.sqrt(q[0]));cc[k+1]=cd(Math.sqrt(q[1]));cc[k+2]=cd(Math.sqrt(q[2]))}cc[k+3]=cd(v.ta)}
  T.mapa_a.needsUpdate=T.mapa_b.needsUpdate=T.mapa_c.needsUpdate=true;U.cF.value.setRGB(...(ep.folhas||[1,1,1]));for(const m of mundo.matFolhas)m.color.copy(m.cor0).multiply(U.cF.value);
  { // horizonte
    const g=longeM.geometry,p=g.attributes.position,co=g.attributes.color,K=longeM.K,P=longeM.P,M=K/2,E=U.cE.value,R=U.cR.value;for(let j=0;j<=K;j++)for(let i=0;i<=K;i++){const x=(i-M)*P,z=(j-M)*P,d=Math.max(Math.abs(x),Math.abs(z)),h=ep.alt(x,z)-(d<120?2.5:d<126?.02:0);p.setXYZ(j*(K+1)+i,x,h,z)}p.needsUpdate=true;g.computeVertexNormals();const n=g.attributes.normal;
    for(let k=0;k<n.count;k++){const r=smooth(.93,.72,n.getY(k)),q=.85+.5*rd(p.getX(k)*.02,p.getZ(k)*.02),ar=1-smooth(.1,2,p.getY(k));let r1=2.9*E.r*q,g1=2.75*E.g*q,b1=1.4*E.b*q;const f=(x,y,t)=>x+(y-x)*t;r1=f(r1,3.2*R.r,r);g1=f(g1,3*R.g,r);b1=f(b1,2.8*R.b,r);let L3=[f(r1,5,ar),f(g1,4.4,ar),f(b1,3.2,ar)];const lo=ep.longe&&ep.longe(p.getX(k),p.getY(k),p.getZ(k),r);if(lo){const m=T.media;L3=L3.map((v,i)=>f(v,lo[i]/m[i]*q,lo[3]))}co.setXYZ(k,...L3)}co.needsUpdate=true}
}
// plantas depois das construções, para não nascerem dentro das casas
export function plantar(ep,livres){
  const q=ep.arv||{},R=semente(q.s||7),D=[],PE=[],tr=(ep.trilhos||[]).map(t=>Array.isArray(t)?{p:t,l:1.6}:t);
  const bate=(x,z,r)=>{for(const c of mundo.colisores){if(c.length===3){if(Math.hypot(x-c[0],z-c[1])<c[2]+r)return 1}else{const dx=x-c[0],dz=z-c[1],u=dx*c[4]-dz*c[5],v=dx*c[5]+dz*c[4];if(Math.abs(u)<-c[2]+r&&Math.abs(v)<c[3]+r)return 1}}for(const p of mundo.pontes)if(Math.hypot(x-p.x,z-p.z)<p.l+r)return 1;for(const p of mundo.lajes)if(Math.hypot(x-p[0],z-p[1])<Math.max(p[2],p[3])+r)return 1;for(const p of livres)if(Math.hypot(x-p[0],z-p[1])<(p[2]||3.5)+r)return 1;return 0};
  { // sem erva dentro das construções
    const b=T.mapa_b.image.data,ap=(x,z,w,d,c,s)=>{const R=Math.hypot(w,d)+.5;for(let j=Math.max(0,(z-R+L)*2|0);j<Math.min(SP,(z+R+L)*2);j++)for(let i=Math.max(0,(x-R+L)*2|0);i<Math.min(SP,(x+R+L)*2);i++){const X=(i+.5)/2-L-x,Z=(j+.5)/2-L-z;if(Math.abs(X*c-Z*s)<w+.35&&Math.abs(X*s+Z*c)<d+.35)b[(j*SP+i)*4+2]=0}};
    for(const c of mundo.colisores)c.length===3?c[2]>.5&&ap(c[0],c[1],c[2]*.8,c[2]*.8,1,0):ap(c[0],c[1],-c[2],c[3],c[4],c[5]);for(const p of mundo.lajes)ap(p[0],p[1],p[2],p[3],p[4],p[5]);for(const p of mundo.limpos||[])ap(p[0],p[1],p[2],p[2],1,0);mundo.limpos=null;T.mapa_b.needsUpdate=true}
  const G=new Map(),ch=(x,z)=>((x/6)|0)+','+((z/6)|0);const perto=(x,z,r)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of G.get(ch(x+i*6,z+j*6))||[])if(Math.hypot(p[0]-x,p[1]-z)<r)return 1;return 0};
  const NK={carvalho1:0,carvalho2:1,castanheiro:2,betula:3,pinheiro1:4,pinheiro2:5,arbusto1:6,arbusto2:7},T_=Object.entries(q.tipos||{}),tot=T_.reduce((a,t)=>a+t[1],0),al=q.raio||190;
  for(const[k,x,z,s,r]of q.fixas||[]){D.push([NK[k],x,z,s,r||x]);mundo.colisores.push([x,z,.38*s+.1])}
  for(let i=0,n=0;n<(q.n||0)&&i<(q.n||0)*14;i++){const a=R()*6.283,d=Math.sqrt(R())*al,x=Math.cos(a)*d,z=Math.sin(a)*d;let u=R()*tot,t=0;while(t<T_.length-1&&(u-=T_[t][1])>0)t++;const k=NK[T_[t][0]],bs=k>5,s=mix(...(q.esc||[.7,1.05]),R())*(bs?1:1),h=altura(x,z);
    if(h<(q.min??.9)||q.onde&&R()>q.onde(x,z,h))continue;if(Math.hypot(altura(x+1,z)-h,altura(x,z+1)-h)>.8)continue;let ok=1;for(const t of tr)if(dPoli(x,z,t.p)<t.l+(bs?1:2.2)){ok=0;break}if(!ok||perto(x,z,bs?1.6:3.4)||bate(x,z,bs?1:2.6*s))continue;
    const c=ch(x,z);G.has(c)||G.set(c,[]);G.get(c).push([x,z]);D.push([k,x,z,s,R()*6.28]);if(!bs)mundo.colisores.push([x,z,.38*s+.1]);n++}
  const pd=ep.ped||{};for(const[x,z,s,r]of pd.fixas||[]){PE.push([(r*3|0)%3,x,z,s,r]);mundo.colisores.push([x,z,s*1.7])}
  for(let i=0,n=0;n<(pd.n||0)&&i<(pd.n||0)*12;i++){const a=R()*6.283,d=Math.sqrt(R())*120,x=Math.cos(a)*d,z=Math.sin(a)*d,s=mix(.08,pd.max||.6,R()**2.6),h=altura(x,z);if(h<(pd.min??.1)||pd.onde&&R()>pd.onde(x,z,h))continue;let ok=1;for(const t of tr)if(dPoli(x,z,t.p)<t.l+s*2){ok=0;break}if(!ok||bate(x,z,s*2))continue;PE.push([R()*3|0,x,z,s,R()*6.28]);if(s>.32)mundo.colisores.push([x,z,s*1.7]);n++}
  mundo.semear(D,PE);
}
// mapa visto de cima, desenhado a partir do próprio terreno
export function desenharMapa(){const W=500,c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d'),im=x.createImageData(W,W),a=T.mapa_a.image.data,b=T.mapa_b.image.data,d=T.mapa_c.image.data,ep=mundo.ep,E=mundo.U.cE.value,R=mundo.U.cR.value;
  const M=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)];
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const k=(j*W+i)*4,X=(i+.5)/2-L,Z=(j+.5)/2-L,h=altura(X,Z),s=altura(X-1,Z-1)-altura(X+1,Z+1);const em=Math.max(1,E.r/1.2,E.g/1.1);let q=[150*E.r/em,176*E.g/em,96*E.b/em];q=M(q,[190,205,125],Math.min(1,Math.max(0,h/40))*.4);q=M(q,[172*R.r,164*R.g,152*R.b],a[k+1]/255);if(d[k+3])q=M(q,[Math.min(250,d[k]*1.12),Math.min(250,d[k+1]*1.12),Math.min(250,d[k+2]*1.12)],d[k+3]/255);q=M(q,[236,216,164],a[k+2]/255);q=M(q,[226,202,156],a[k]/255);q=M(q,[214,206,192],b[k+1]>120?1:0);let l=1-Math.max(-.35,Math.min(.35,s*.16));if(h<0){q=M([134,190,205],[70,132,164],Math.min(1,-h/3));l=1}im.data[k]=q[0]*l;im.data[k+1]=q[1]*l;im.data[k+2]=q[2]*l;im.data[k+3]=255}
  x.putImageData(im,0,0);x.save();x.scale(2,2);x.translate(L,L);for(const p of mundo.pontes){x.save();x.translate(p.x,p.z);x.rotate(Math.atan2(p.s,p.c));x.fillStyle='#b58f60';x.fillRect(-p.l,-p.w,p.l*2,p.w*2);x.restore()}
  for(const t of mundo.itens){if(Math.abs(t.x)>L||Math.abs(t.z)>L)continue;x.fillStyle=t.k>5?'#7d9b52':'#567f42';x.beginPath();x.arc(t.x,t.z,t.k>5?.9:2.2*t.s,0,7);x.fill()}
  for(const o of mundo.colisores){if(o.length===3)continue;x.save();x.translate(o[0],o[1]);x.rotate(-Math.atan2(o[5],o[4]));x.fillStyle='rgba(40,28,18,.35)';x.fillRect(o[2]+.5,-o[3]+.5,-o[2]*2,o[3]*2);x.fillStyle=ep.corMapa||'#b5764f';x.fillRect(o[2],-o[3],-o[2]*2,o[3]*2);x.restore()}x.restore();return c}
