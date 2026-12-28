// O Vale: terreno, vegetação, água, céu e edifícios.
import * as THREE from 'three';
import {lerMalhas,lerBin} from './malhas.js';
const A='assets/', L=260, N=261;
export const mundo={cena:null,alturas:null,mapa:null,tempo:{value:0},caudal:{value:0},verde:{value:0},colisores:[],pontes:[],L};
const TL=new THREE.TextureLoader();
const tex=(n,srgb=true,rep=true)=>new Promise((ok)=>TL.load(A+n+'.webp',t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;ok(t)},undefined,()=>ok(new THREE.Texture())));
export const smooth=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
export function altura(x,z){
  const H=mundo.alturas;let u=(x+L)/2,v=(z+L)/2;u=Math.min(N-1.001,Math.max(0,u));v=Math.min(N-1.001,Math.max(0,v));
  const i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i;
  // mesma triangulação da malha (diagonal de (0,1) a (1,0))
  const h00=H[k],h10=H[k+1],h01=H[k+N],h11=H[k+N+1];
  return a+b<1? h00+(h10-h00)*a+(h01-h00)*b : h11+(h01-h11)*(1-a)+(h10-h11)*(1-b);
}
export function chao(x,z){ // altura onde se caminha (inclui pontes)
  let h=altura(x,z);
  for(const p of mundo.pontes){const dx=x-p.x,dz=z-p.z,u=dx*p.c+dz*p.s,v=-dx*p.s+dz*p.c;if(Math.abs(v)<p.w&&Math.abs(u)<p.l){const y=p.h+Math.cos(u/p.l*Math.PI/2)*p.arco;if(y>h-.6)h=Math.max(h,y);}}
  return h;
}
export function nivelRio(x,z){let m=1e9,l=0;const R=mundo.mapa.rio;for(let i=0;i<R.length;i++){const d=(R[i][0]-x)**2+(R[i][1]-z)**2;if(d<m){m=d;l=R[i][2]}}return[Math.sqrt(m),l]}
export function agua(x,z){ // nível da água neste ponto (ou -99)
  if(z>150&&altura(x,z)<0)return 0;
  if(Math.hypot(x-122,z-128)<17)return 2.3;
  const[d,l]=nivelRio(x,z);if(d<6&&z<200)return l-.62+mundo.caudal.value*.42;return -99;
}
export const RUIDO=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.25+vn(p*4.1+3.)*.125+vn(p*8.2)*.0625;}`;

// cor do chão em cada zona: x, z, raio interior, raio exterior | cor | força na erva, força na rocha/terra
const TINTA=[[-88,86,20,48,.95,.80,.36,.62,.1],[-140,-122,30,70,.34,.47,.17,.78,.3],[115,124,24,50,.38,.66,.27,.7,.1],[140,-88,30,62,1.30,.92,.62,.5,.62],[-128,-8,20,46,.80,.47,.28,.80,.45],[22,2,16,44,.46,.80,.34,.6,0.],[168,48,16,46,.88,.72,.40,.75,.15],[-130,110,18,46,.62,.86,.36,.6,0.],[-14,-142,14,40,.36,.62,.40,.7,.35]];
const TGLSL=`const int NT=${TINTA.length};uniform vec4 zP[NT];uniform vec3 zC[NT];uniform vec2 zF[NT];vec4 tinta(vec2 w,float r){vec4 o=vec4(0.);for(int i=0;i<NT;i++){float d=distance(w,zP[i].xy)+(r-.45)*22.;float k=1.-smoothstep(zP[i].z,zP[i].w,d);if(k>o.a)o=vec4(zC[i],k);}return o;}vec2 tintaF(vec2 w){vec2 f=vec2(0.);float m=1e9;for(int i=0;i<NT;i++){float d=distance(w,zP[i].xy)-zP[i].w;if(d<m){m=d;f=zF[i];}}return f;}`;
const TU=()=>({zP:{value:TINTA.map(t=>new THREE.Vector4(t[0],t[1],t[2],t[3]))},zC:{value:TINTA.map(t=>new THREE.Vector3(t[4],t[5],t[6]))},zF:{value:TINTA.map(t=>new THREE.Vector2(t[7],t[8]))}});
mundo.horiz={value:new THREE.Color(0xb4c9d8)};mundo.horizF={value:0};

export async function criarMundo(cena,q,progresso){
  mundo.cena=cena;mundo.q=q;
  const passo=(()=>{let n=0;return()=>progresso(++n/7)})();
  const [mapa,hb,pb]=await Promise.all([fetch(A+'mapa.json').then(r=>r.json()),lerBin(A+'alturas.bin'),lerBin(A+'plantas.bin')]);
  mundo.mapa=mapa;const U=new Uint16Array(hb);mundo.alturas=Float32Array.from(U,v=>v/400-20);passo();
  const hf=new Uint16Array(N*N);for(let i=0;i<N*N;i++)hf[i]=THREE.DataUtils.toHalfFloat(mundo.alturas[i]);
  mundo.hTex=new THREE.DataTexture(hf,N,N,THREE.RedFormat,THREE.HalfFloatType);mundo.hTex.minFilter=mundo.hTex.magFilter=THREE.LinearFilter;mundo.hTex.needsUpdate=true;
  const T={};await Promise.all(['erva','terra','rocha','areia','folhada','muro','telha','madeira'].map(async n=>T[n]=await tex(n)).concat(['terra_n','rocha_n','muro_n','telha_n','madeira_n','agua_n'].map(async n=>T[n]=await tex(n,false)),['mapa_a','mapa_b'].map(async n=>{T[n]=await tex(n,false,false);T[n].flipY=false;T[n].needsUpdate=true})));
  mundo.tex=T;passo();
  ceu(cena);terreno(cena,T);passo();
  await vegetacao(cena,new Float32Array(pb),T);passo();
  relva(cena,T,await tex('tufo'),await tex('flores',true,false));passo();
  aguas(cena,T);passo();
  edificios(cena,T);passo();
}
export const SOL=new THREE.Vector3(-.52,.56,.46).normalize();
function ceu(cena){
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:mundo.tempo,sol:{value:SOL},hz:mundo.horiz,hf:mundo.horizF},
    vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader:`varying vec3 d;uniform float t,hf;uniform vec3 sol,hz;${RUIDO}
    float f5(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);float mu=max(dot(n,sol),0.);
      vec3 c=mix(vec3(.60,.76,.90),vec3(.10,.27,.62),pow(y,.48));c=mix(c,vec3(.86,.89,.90),exp(-y*9.)*.75);
      c+=vec3(1.,.78,.5)*(pow(mu,8.)*.13+pow(mu,90.)*.35)+vec3(1.,.93,.8)*smoothstep(.9994,.9998,mu)*12.;
      if(n.y>.015){vec2 p=n.xz/(n.y+.09)*1.15+vec2(t*.004,0.);float a=f5(p),b=f5(p+sol.xz*.14);float k=smoothstep(.47,.74,a);float lz=clamp(1.-(b-.36)*1.7,0.,1.);
        vec3 nu=mix(vec3(.55,.62,.73),vec3(1.12,1.08,1.02),lz);nu+=vec3(1.,.8,.55)*pow(mu,6.)*.3;c=mix(c,nu,k*smoothstep(.015,.2,n.y)*.94);}
      c=mix(c,hz*1.05,hf*exp(-y*3.2));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const s=new THREE.Mesh(new THREE.SphereGeometry(500,40,24),m);s.frustumCulled=false;s.renderOrder=-10;cena.add(s);mundo.ceu=s;
  cena.fog=new THREE.FogExp2(0xb4c9d8,.0034);
}
function terreno(cena,T){
  const mat=new THREE.MeshStandardMaterial({roughness:.96,metalness:0,normalMap:T.terra_n});
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,TU(),{tE:{value:T.erva},tT:{value:T.terra},tR:{value:T.rocha},tRn:{value:T.rocha_n},tA:{value:T.areia},tF:{value:T.folhada},mA:{value:T.mapa_a},mB:{value:T.mapa_b},uV:mundo.verde});
    s.vertexShader='varying vec3 vP;varying vec3 vN2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vN2=normal;');
    s.fragmentShader='varying vec3 vP;varying vec3 vN2;uniform sampler2D tE,tT,tR,tRn,tA,tF,mA,mB;uniform float uV;vec3 gRn;float gRk;'+RUIDO+TGLSL+'\n'+s.fragmentShader
     .replace('#include <map_fragment>',`
      vec2 w=vP.xz,mu=(w+${L}.)/${2*L}.;vec3 a=texture2D(mA,mu).rgb,b=texture2D(mB,mu).rgb;float q=fb(w*.11),q2=fb(w*.9);
      vec3 er=texture2D(tE,w*.19).rgb*.6+texture2D(tE,w.yx*.047).rgb*.5;er*=mix(vec3(2.1,2.25,1.15),vec3(3.0,2.75,1.35),smoothstep(.3,.62,q))*1.2;
      vec3 te=texture2D(tT,w*.24).rgb*mix(2.7,3.9,q2)*vec3(1.0,1.06,.96);
      vec3 ar=texture2D(tA,w*.13).rgb*(.8+.35*q2);vec3 fo=texture2D(tF,w*.3).rgb*(.75+.6*q);
      vec3 bl=pow(abs(vN2),vec3(4.));bl/=bl.x+bl.y+bl.z;float rs=.11;
      vec3 ro=texture2D(tR,vP.zy*rs).rgb*bl.x+texture2D(tR,vP.xz*rs).rgb*bl.y+texture2D(tR,vP.xy*rs).rgb*bl.z;ro*=.72+.65*fb(vP.xz*.05+vP.y*.09);
      float br=(1.-clamp(uV,0.,1.));vec3 qu=mix(texture2D(tT,w*.2).rgb*.62,vec3(.14,.125,.115),q2*.7);
      vec3 c=mix(er,fo,b.r);c=mix(c,mix(er*1.05,qu,br),b.g*mix(.65,1.,q2));
      float ps=smoothstep(.25,.62,a.r+(q2-.45)*.6);c=mix(c,te,ps);c=mix(c,ar,smoothstep(.3,.7,a.b+(q2-.45)*.5));
      gRk=smoothstep(.32,.62,a.g+(q2-.45)*.7);c=mix(c,ro,gRk);
      gRn=(texture2D(tRn,vP.zy*rs).xyz*bl.x+texture2D(tRn,vP.xz*rs).xyz*bl.y+texture2D(tRn,vP.xy*rs).xyz*bl.z)*2.-1.;
      vec4 tz=tinta(w,q);vec2 tf=tintaF(w);float lu=dot(c,vec3(.32,.55,.13));c=mix(c,lu*1.75*tz.rgb,tz.a*mix(tf.x,tf.y,clamp(max(ps,gRk),0.,1.)));
      diffuseColor.rgb=c;`)
     .replace('#include <normal_fragment_maps>',`vec3 mn=mix(texture2D(normalMap,vP.xz*.3).xyz*2.-1.,gRn*vec3(1.4,1.4,1.),gRk);vec3 wn=normalize(normalize(vN2)+vec3(mn.x,0.,-mn.y)*.75);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
     .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
  };mat.normalMap=T.terra_n;
  // aos blocos, para só desenhar os visíveis
  const H=mundo.alturas,B=52,Q=5;const nor=(i,j)=>{const g=(a,b)=>H[Math.min(N-1,Math.max(0,b))*N+Math.min(N-1,Math.max(0,a))];const v=[g(i-1,j)-g(i+1,j),4,g(i,j-1)-g(i,j+1)],l=Math.hypot(...v);return[v[0]/l,v[1]/l,v[2]/l]};
  for(let bj=0;bj<Q;bj++)for(let bi=0;bi<Q;bi++){const p=[],n=[],u=[],ix=[];
    for(let j=0;j<=B;j++)for(let i=0;i<=B;i++){const a=bi*B+i,b=bj*B+j;p.push(a*2-L,H[b*N+a],b*2-L);n.push(...nor(a,b));u.push(a,b)}
    for(let j=0;j<B;j++)for(let i=0;i<B;i++){const k=j*(B+1)+i;ix.push(k,k+B+1,k+1,k+1,k+B+1,k+B+2)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);
    const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=false;cena.add(m)}
}
// ---- vegetação: perto, árvores completas; longe, imagens
const IMP=[[7.97,9.66],[12.69,13.3],[10.56,12.88],[6.85,12.09],[9.87,14.02],[4.68,9.47],[2.83,1.97],[2.15,1.72]];
const NOMES=['carvalho1','carvalho2','castanheiro','betula','pinheiro1','pinheiro2','arbusto1','arbusto2'];
async function vegetacao(cena,D,T){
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
      vento(lm,1);
      J=new THREE.InstancedMesh(g,lm,I.instanceMatrix.count);J.castShadow=!bush;J.receiveShadow=true;J.count=0;J.frustumCulled=false;cena.add(J);
      if(!bush)J.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:folha[l.mat],alphaTest:.42});
    }
    tipos.push({I,J,n:0,max:I.instanceMatrix.count});
  }
  // clareiras: na colina do vento, na encosta e na pedreira há poucas árvores altas
  const LIMPA=[[168,48,46,1],[-128,-8,40,.86],[135,-85,40,.7],[-88,88,24,.6],[-124,110,24,.7]];const tira=(x,z,i)=>LIMPA.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]&&((i*.618)%1)<q[3]);
  const itens=[],pedras=[[],[],[]];
  for(let i=0;i<D.length;i+=5){const k=D[i],x=D[i+1],z=D[i+2],s=D[i+3],r=D[i+4],y=altura(x,z);if(k<6&&tira(x,z,i))continue;
    if(k>=20){pedras[k-20].push([x,y,z,s,r]);if(s>.32)mundo.colisores.push([x,z,s*1.9]);continue}
    const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y-.12,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),r),new THREE.Vector3(s,s*(1+((i*7)%10-5)*.02),s));
    itens.push({k,x,z,y,s,r,m});if(k<6||k===8)mundo.colisores.push([x,z,.38*s+.1]);}
  mundo.itens=itens;
  // longe
  const at=await tex('longe',true,false);const im=itens.filter(t=>t.k<8),g=new THREE.InstancedBufferGeometry();
  const p=[],u=[],lado=[],ix=[];for(let j=0;j<2;j++){for(const[a,b]of[[-.5,0],[.5,0],[.5,1],[-.5,1]]){p.push(j?0:a,b,j?-a:0);u.push(a+.5,b);lado.push(j)}ix.push(j*4,j*4+1,j*4+2,j*4,j*4+2,j*4+3)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('lado',new THREE.Float32BufferAttribute(lado,1));g.setIndex(ix);
  const a1=new Float32Array(im.length*4),a2=new Float32Array(im.length*4);im.forEach((t,i)=>{a1.set([t.x,t.y-.12,t.z,t.r],i*4);a2.set([IMP[t.k][0]*t.s,IMP[t.k][1]*t.s,t.k,.82+((i*13)%10)*.036],i*4)});
  g.setAttribute('i1',new THREE.InstancedBufferAttribute(a1,4));g.setAttribute('i2',new THREE.InstancedBufferAttribute(a2,4));g.instanceCount=im.length;
  mundo.raio={value:mundo.q.raio};mundo.foco={value:new THREE.Vector3()};
  const mm=new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{}]),
    vertexShader:`attribute float lado;attribute vec4 i1,i2;uniform vec3 foco;uniform float raio;varying vec2 vU;varying float vL;varying vec3 vC;
    #include <fog_pars_vertex>
    void main(){float c=cos(i1.w),s=sin(i1.w);vec3 p=position*vec3(i2.x,i2.y,i2.x);p.xz=mat2(c,-s,s,c)*p.xz;vec3 wp=p+i1.xyz;float d=distance(i1.xz,foco.xz);float lim=i2.z>5.5?raio*.6:raio;
      if(d<lim||(i2.z>5.5&&d>150.))wp=vec3(0.,-900.,0.);float q=i2.z*2.+lado;vec2 cel=vec2(mod(q,4.),floor(q/4.));vU=vec2((cel.x+uv.x*.996+.002)/4.,1.-(cel.y+1.-uv.y*.996-.002)/4.);
      vL=i2.w;vec3 n=normalize(vec3(p.x,p.y*.25,p.z)+.001);vC=vec3(.62)+.5*max(dot(n,normalize(vec3(-.52,.56,.46))),0.);
      vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,fragmentShader:`uniform sampler2D at;varying vec2 vU;varying float vL;varying vec3 vC;
    #include <common>
    #include <fog_pars_fragment>
    void main(){vec4 c=texture2D(at,vU);if(c.a<.45)discard;gl_FragColor=vec4(c.rgb*vL*vC*1.45*vec3(1.05,1.,.86),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`});Object.assign(mm.uniforms,{at:{value:at},foco:mundo.foco,raio:mundo.raio});
  // no material de shader, o nevoeiro entra depois da conversão de cor: usa a cor já convertida
  mm.fragmentShader=mm.fragmentShader.replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','#include <fog_fragment>\n#include <tonemapping_fragment>');
  const im2=new THREE.Mesh(g,mm);im2.frustumCulled=false;cena.add(im2);
  // rochedos
  const pt=await tex('pedra1'),pn=await tex('pedra1_n',false);pt.flipY=pn.flipY=false;pt.needsUpdate=pn.needsUpdate=true;mundo.matPedra=new THREE.MeshStandardMaterial({map:pt,normalMap:pn,roughness:.95,color:new THREE.Color(2.3,2.2,2.1)});
  const o=new THREE.Object3D(),RO=[];pedras.forEach((l,i)=>{const mk=(g,n)=>{const R=new THREE.InstancedMesh(g,mundo.matPedra,n);R.castShadow=R.receiveShadow=true;R.frustumCulled=false;cena.add(R);return R};
    RO.push({l:l.map(([x,y,z,s,r])=>{o.position.set(x,y-.1*s,z);o.rotation.set((r%1-.5)*.5,r,0);o.scale.set(s,s*.8,s);o.updateMatrix();return{x,z,s,m:o.matrix.clone()}}),a:mk(PD['pedra'+(i+1)].geo,60),b:mk(PD['pedra'+(i+1)+'l'].geo,l.length)});RO[i].b.castShadow=false});
  let ux=1e9,uz=1e9;
  mundo.atualizarArvores=(x,z,forcar)=>{if(!forcar&&Math.hypot(x-ux,z-uz)<4)return;ux=x;uz=z;mundo.foco.value.set(x,0,z);for(const t of tipos)t.n=0;const r=mundo.raio.value;
    for(const t of itens){const lim=t.k===8?130:t.k>5?r*.6:r;const d=Math.hypot(t.x-x,t.z-z);if(d>lim)continue;const q=tipos[t.k];if(q.n>=q.max)continue;q.I.setMatrixAt(q.n,t.m);if(q.J)q.J.setMatrixAt(q.n,t.m);q.n++}
    for(const q of RO){let a=0,b=0;for(const p of q.l){const d=Math.hypot(p.x-x,p.z-z);if(d<30&&a<60)q.a.setMatrixAt(a++,p.m);else if(d<70+p.s*260)q.b.setMatrixAt(b++,p.m)}q.a.count=a;q.b.count=b;q.a.instanceMatrix.needsUpdate=q.b.instanceMatrix.needsUpdate=true}
    for(const t of tipos){t.I.count=t.n;t.I.instanceMatrix.needsUpdate=true;t.I.visible=t.n>0;if(t.J){t.J.count=t.n;t.J.instanceMatrix.needsUpdate=true;t.J.visible=t.n>0}}};
}
function relva(cena,T,tufo,flores){
  const fazer=(n,lado,geo,mapa,cor,flor)=>{const g=new THREE.InstancedBufferGeometry();g.index=geo.index;g.attributes.position=geo.attributes.position;g.attributes.uv=geo.attributes.uv;
    const a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([Math.random()*lado,Math.random()*lado,Math.random(),Math.random()],i*4);g.setAttribute('i1',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;
    const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:true,lights:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,THREE.UniformsLib.lights,{}]),
    vertexShader:`attribute vec4 i1;uniform vec3 foco,pj;uniform float uT,uV;uniform sampler2D hT,mB,mA;varying vec2 vU;varying vec3 vC;varying float vA;${RUIDO}${TGLSL}
    #include <common>
    #include <fog_pars_vertex>
    #include <shadowmap_pars_vertex>
    float alt(vec2 w){vec2 u=(w+${L}.)/2.;vec2 i=floor(u),f=fract(u);float a=texelFetch(hT,ivec2(i),0).r,b=texelFetch(hT,ivec2(i)+ivec2(1,0),0).r,c=texelFetch(hT,ivec2(i)+ivec2(0,1),0).r,d=texelFetch(hT,ivec2(i)+ivec2(1,1),0).r;return f.x+f.y<1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}
    void main(){float S=${lado.toFixed(1)};vec2 w=i1.xy+S*floor((foco.xz-i1.xy)/S+.5);vec2 mu=(w+${L}.)/${2*L}.;vec3 b=texture2D(mB,mu).rgb;float cob=max(0.,b.b-b.g*(1.-uV)*.95);
      float d=distance(w,foco.xz)/(S*.5);float man=fb(w*.11);${flor?'cob*=smoothstep(.40,.56,vn(w*.16+4.))*step(i1.z,.8);':''}
      float e=step(i1.w*.9+.05,cob)*(1.-smoothstep(.72,1.,d));float s=${flor?'(.10+.07*i1.z)':'mix(.20,.42,i1.z)*(.55+.9*man)'}*e;
      float an=i1.z*40.;mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an));vec3 p=position;p.xz=R*p.xz;p*=s*vec3(${flor?'1.':'1.25'},1.,${flor?'1.':'1.25'});float y0=alt(w);
      float v=sin(uT*1.7+w.x*.35+w.y*.2)+.5*sin(uT*3.3+w.x*.9);p.xz+=vec2(.09,.05)*v*p.y*(${flor?'.8':'1.'});
      vec2 q=w-pj.xz;float dq=length(q);if(dq<.8&&abs(pj.y-y0)<1.)p.xz+=normalize(q+.001)*(.8-dq)*p.y*1.6,p.y*=.55+.45*dq/.8;
      vec4 worldPosition=vec4(w.x+p.x,y0+p.y-.03,w.y+p.z,1.);if(e<.5)worldPosition.y=-900.;
      vU=uv;${flor?'float fk=floor(fract(i1.z*7.3+vn(w*.05)*2.)*3.);vU.x=(uv.x+fk)/3.;':''}vA=uv.y;
      vC=mix(vec3(.20,.31,.075),vec3(.37,.40,.13),smoothstep(.3,.62,man))*(.75+.55*i1.w);vec4 tz=tinta(w,man);vC=mix(vC,tz.rgb*dot(vC,vec3(.32,.55,.13))*1.75,tz.a*tintaF(w).x);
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
    Object.assign(m.uniforms,TU(),{foco:mundo.focoR,pj:mundo.pj,uT:mundo.tempo,uV:mundo.verde,hT:{value:mundo.hTex},mB:{value:T.mapa_b},mA:{value:T.mapa_a},mapa:{value:mapa}});
    const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;cena.add(o);return o};
  mundo.focoR={value:new THREE.Vector3()};mundo.pj={value:new THREE.Vector3()};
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
    }`,fragmentShader:`varying vec3 vW;varying vec2 vU;varying float vQ;uniform sampler2D nT,hT;uniform float uT,cau;uniform vec3 sol;${RUIDO}
    #include <common>
    #include <fog_pars_fragment>
    void main(){float h=texture2D(hT,((vW.xz+${L}.)/2.+.5)/${N}.).r;float pr=vW.y-h;${rio?'':'if(pr<-.02)discard;'}
      vec2 f=${rio?'vec2(vU.x*.7,vU.y*.55-uT*.55)':'vW.xz*.11'};
      vec3 a=texture2D(nT,f+vec2(uT*.012,0.)).xyz*2.-1.,b=texture2D(nT,f*2.3+vec2(-uT*.02,uT*.016)).xyz*2.-1.;vec3 n=normalize(vec3((a.xy+b.xy)*${rio?'.34':'.22'},1.).xzy);
      vec3 v=normalize(cameraPosition-vW);float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);r.y=abs(r.y);
      vec3 ce=mix(vec3(.62,.74,.83),vec3(.12,.30,.60),pow(r.y,.5));ce=mix(ce,vec3(1.),smoothstep(.5,.75,fb(r.xz/(r.y+.15)*1.6+uT*.01))*.45);
      float tu=${rio?'(1.-cau)':'0.'};vec3 fu=mix(${rio?'vec3(.07,.21,.19)':'vec3(.015,.16,.20)'},vec3(.30,.24,.13),tu*.8);vec3 ra=mix(${rio?'vec3(.22,.36,.27)':'vec3(.18,.50,.48)'},vec3(.40,.33,.2),tu*.8);
      vec3 c=mix(ra,fu,smoothstep(0.,${rio?'.9':'3.2'},pr));c=mix(c,ce,clamp(fr*1.1,0.,.9));c+=vec3(1.,.9,.7)*pow(max(dot(r,sol),0.),260.)*2.2;
      float es=0.;${rio?'es=(.35+.65*cau)*smoothstep(.16,.75,vQ)*smoothstep(.40,.66,fb(vec2(vU.x*3.,vU.y*1.1-uT*2.6)));es=max(es,smoothstep(.10,.0,pr)*.5*smoothstep(.4,.6,fb(vW.xz*2.+uT*.3)));'
        :'float on=sin(pr*5.5-uT*1.1+fb(vW.xz*.25)*5.);es=vW.z>140.?smoothstep(1.1,.1,pr)*smoothstep(.45,.95,on*.5+.5)*smoothstep(.3,.55,fb(vW.xz*1.4)):0.;es=max(es,vW.z>140.?smoothstep(.12,.02,pr)*.7:0.);'}
      c=mix(c,vec3(.95),es*.9);float al=clamp(smoothstep(-.02,${rio?'.55':'1.5'},pr)*.75+.22+fr*.5+es,0.,.97);${rio?'al*=smoothstep(0.,.06,min(vU.x,1.-vU.x)*1.);':''}
      gl_FragColor=vec4(c,al);
      #include <fog_fragment>
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});Object.assign(m.uniforms,{nT:{value:T.agua_n},hT:{value:mundo.hTex},uT:mundo.tempo,cau:mundo.caudal,sol:{value:SOL}});return m};
  const mar=new THREE.PlaneGeometry(900,330,1,1).rotateX(-Math.PI/2);mar.setAttribute('queda',new THREE.Float32BufferAttribute(new Float32Array(4),1));mar.translate(0,0,312);const mm=mat(false);cena.add(new THREE.Mesh(mar,mm));
  const ch=new THREE.CircleGeometry(17.5,40).rotateX(-Math.PI/2);ch.setAttribute('queda',new THREE.Float32BufferAttribute(new Float32Array(42),1));ch.translate(122,2.3,128);cena.add(new THREE.Mesh(ch,mm));
  const R=mundo.mapa.rio.filter(p=>p[1]<206),p=[],u=[],q=[],ix=[];let s=0;
  R.forEach((c,i)=>{const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;if(i)s+=Math.hypot(c[0]-R[i-1][0],c[1]-R[i-1][1]);const w=.5+4.1*smooth(-1,9,i);
    const de=(a[2]-b[2])/l;for(let k=0;k<=4;k++){const o=(k/4-.5)*2*w;p.push(c[0]-dz/l*o,c[2]-.62,c[1]+dx/l*o);u.push(k/4,s/6);q.push(de*1.6)}
    if(i)for(let k=0;k<4;k++){const e=(i-1)*5+k;ix.push(e,e+5,e+1,e+1,e+5,e+6)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('queda',new THREE.Float32BufferAttribute(q,1));g.setIndex(ix);const r=new THREE.Mesh(g,mat(true));r.frustumCulled=false;cena.add(r);
  // bloco de granito de onde brota a água
  [[-9.0,-141.5,.62,.4],[-7.2,-141.9,.5,1.7],[-10.4,-140.2,.45,2.6],[-5.7,-140.6,.34,.9],[-9.3,-137.9,.3,3.3],[-4.6,-138.6,.24,5]].forEach(([x,z,k,a],i)=>{const m=new THREE.Mesh(mundo.pedras['pedra'+(1+i%3)].geo,mundo.matPedra);m.scale.set(k,k*.85,k);m.rotation.y=a;m.position.set(x,altura(x,z)+k*.3,z);m.castShadow=m.receiveShadow=true;cena.add(m);mundo.colisores.push([x,z,k*1.5])});
}
// ---- construções
function edificios(cena,T){
  const S=(m,n,c=0xffffff,r=.9)=>new THREE.MeshStandardMaterial({map:m,normalMap:n||null,color:c,roughness:r});
  const muro=S(T.muro,T.muro_n,0xf4efe6),telha=S(T.telha,T.telha_n),mad=S(T.madeira,T.madeira_n,0xffffff),madE=S(T.madeira,T.madeira_n,0x8a5a3a),branco=new THREE.MeshStandardMaterial({color:0xf0ebdf,roughness:.9,normalMap:T.terra_n}),
    vidro=new THREE.MeshStandardMaterial({color:0xbfe0e6,transparent:true,opacity:.28,roughness:.05,metalness:.1,side:2,depthWrite:false}),metal=new THREE.MeshStandardMaterial({color:0xe9ecee,roughness:.4,metalness:.3}),janela=new THREE.MeshStandardMaterial({color:0x2c3a44,roughness:.15,metalness:.4}),
    verde=new THREE.MeshStandardMaterial({color:0x2f5a46,roughness:.6}),escuro=new THREE.MeshStandardMaterial({color:0x3b3a38,roughness:.7}),latao=new THREE.MeshStandardMaterial({color:0xc9a45c,roughness:.35,metalness:.7});
  mundo.mats={muro,telha,mad,madE,branco,vidro,metal,janela,verde,escuro,latao};
  const cx=(w,h,d,m,x,y,z,esc=1.6)=>{const g=new THREE.BoxGeometry(w,h,d);const u=g.attributes.uv,f=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const[a,b]=f[i>>2];u.setXY(i,u.getX(i)*a/esc,u.getY(i)*b/esc)}const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
  const cl=(r1,r2,h,m,x,y,z,n=12)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
  mundo.cx=cx;mundo.cl=cl;
  const por=(g,x,z,r=0,dy=0,col=0)=>{g.position.set(x,altura(x,z)+dy,z);g.rotation.y=r;cena.add(g);if(col)mundo.colisores.push([x,z,col]);return g};
  mundo.por=por;
  const colCaixa=(x,z,r,w,d)=>mundo.colisores.push([x,z,-w/2,d/2,Math.cos(r),Math.sin(r)]);
  const telhado=(g,w,d,y,h,b=.45)=>{const a=Math.atan2(h,d/2),c=Math.hypot(h,d/2)+b;for(const s of[-1,1]){const o=cx(w+b*2,.16,c,telha,0,0,0,2.2);o.rotation.x=s*a;o.position.set(0,y+h/2-Math.sin(a)*b/2+.05,s*(d/4+Math.cos(a)*b/2));g.add(o)}
    const sh=new THREE.Shape([new THREE.Vector2(-d/2,0),new THREE.Vector2(d/2,0),new THREE.Vector2(0,h)]);for(const s of[-1,1]){const gg=new THREE.ShapeGeometry(sh),uv=gg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/1.6,uv.getY(i)/1.6);const o=new THREE.Mesh(gg,muro.clone());o.material.side=2;o.position.set(s*(w/2-.01),y,0);o.rotation.y=Math.PI/2;g.add(o)}};
  const jan=(g,x,y,z,r,w=.9,h=1.1)=>{const j=new THREE.Group();j.add(cx(w+.24,h+.24,.12,branco,0,0,0),cx(w,h,.14,janela,0,0,.01),cx(.06,h,.18,branco,0,0,.01),cx(w,.06,.18,branco,0,0,.01));j.position.set(x,y,z);j.rotation.y=r;g.add(j)};
  const porta=(g,x,z,r,c=madE)=>{const j=new THREE.Group();j.add(cx(1.34,2.3,.12,muro,0,1.15,0),cx(1.05,2.1,.16,c,0,1.05,.02,1),cx(1.7,.2,.6,muro,0,.02,.3));j.position.set(x,0,z);j.rotation.y=r;g.add(j)};
  const casa=(x,z,r,w,d,h,cal)=>{const g=new THREE.Group();g.add(cx(w,h+1.2,d,cal?branco:muro,0,h/2-.6,0,1.9));if(cal)for(const a of[-1,1])for(const b of[-1,1])g.add(cx(.42,h+1.2,.42,muro,a*(w/2-.17),h/2-.6,b*(d/2-.17)));telhado(g,w,d,h,d*.28);porta(g,-w*.18,d/2,0,cal?verde:madE);jan(g,w*.25,h*.56,d/2,0);jan(g,w/2,h*.56,0,Math.PI/2);jan(g,-w/2,h*.56,0,-Math.PI/2);jan(g,w*.2,h*.56,-d/2,Math.PI);
    g.add(cx(.7,1.5,.7,muro,w*.28,h+d*.28,-d*.12));por(g,x,z,r);colCaixa(x,z,r,w+.7,d+.7);return g};
  // aldeia da avó
  const avo=casa(-64,64,.5,8.5,6,3.3,true);casa(-75,78,1.5,7,5.4,3.1,false);casa(-60,92,2.9,7.5,5.6,3.2,false);casa(-38,86,-1.9,6.6,5,3,true);
  { // espigueiro
    const g=new THREE.Group();for(const a of[-1.9,0,1.9])for(const b of[-.55,.55]){g.add(cl(.13,.2,1.1,muro,a,.55,b,8),cl(.34,.34,.1,muro,a,1.13,b,12))}g.add(cx(4.8,.18,1.5,muro,0,1.27,0),cx(4.5,1.5,1.2,mad,0,2.1,0,1));for(let i=-2;i<=2;i++)for(const s of[-1,1])g.add(cx(.14,1.6,.12,muro,i*1.1,2.1,s*.62));telhado(g,4.7,1.5,2.86,.55,.2);por(g,-44,68,.3,0,0);colCaixa(-44,68,.3,5,1.9)}
  { // fonte e mesa da avó
    const g=new THREE.Group();g.add(cx(2.4,.7,1.5,muro,0,.3,0),cx(2,.1,1.1,new THREE.MeshStandardMaterial({color:0x3c6f78,roughness:.05,metalness:.3}),0,.63,0),cx(1.5,2,.4,muro,0,.9,-.85),cl(.04,.04,.4,latao,0,1.1,-.5).rotateX(1.57));por(g,-55,66,.4,0,1.5);
    const m=new THREE.Group();m.add(cx(2,.08,1,mad,0,.78,0));for(const a of[-.85,.85])for(const b of[-.38,.38])m.add(cx(.08,.78,.08,mad,a,.39,b));m.add(cx(.42,.06,.3,madE,-.4,.85,.1),cl(.09,.07,.14,branco,.4,.89,.1));for(const s of[-1,1])m.add(cx(1.9,.06,.34,mad,0,.45,s*.85),cx(.07,.45,.3,mad,-.7,.22,s*.85),cx(.07,.45,.3,mad,.7,.22,s*.85));por(m,-50.5,77.5,-.4,0,1.25)}
  // cercas
  const cerca=(P)=>{for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/2.2);for(let k=0;k<n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,x2=a[0]+(b[0]-a[0])*(k+1)/n,z2=a[1]+(b[1]-a[1])*(k+1)/n,y=altura(x,z),y2=altura(x2,z2);cena.add(cl(.06,.07,1.25,mad,x,y+.5,z,7));for(const h of[.45,.88]){const s=l/n,v=cx(Math.hypot(s,y2-y),.09,.04,mad,(x+x2)/2,(y+y2)/2+h,(z+z2)/2);v.rotation.set(0,-Math.atan2(z2-z,x2-x),Math.atan2(y2-y,s),'YXZ');cena.add(v)}}}};
  cerca([[-160,-4],[-136,-4]]);cerca([[-136,15],[-160,15],[-160,-4]]);
  { // horta: camalhões e couves
    const cv=new THREE.MeshStandardMaterial({color:0x6f9a55,roughness:.8,side:2}),gl=new THREE.SphereGeometry(.28,9,6,0,6.3,0,1.5),I=new THREE.InstancedMesh(gl,cv,150),o=new THREE.Object3D();let n=0;for(let i=0;i<6;i++)for(let j=0;j<11;j++){for(let k=0;k<2;k++){const x=-157+i*3.6+(Math.sin(i*9+j*7))*.1,z=-1.5+j*1.45;o.position.set(x,altura(x,z)+.05+k*.1,z);o.rotation.set(.2*k,j+k*2,.1);const s=.8+.4*Math.abs(Math.sin(i*3+j*5));o.scale.set(s*(1.15-k*.4),s*(.7+k*.5),s*(1.15-k*.4));o.updateMatrix();I.setMatrixAt(n++,o.matrix)}}I.count=n;I.castShadow=I.receiveShadow=true;I.frustumCulled=false;cena.add(I)}
  { // moinho de água
    const x=24.2,z=-6,r=.12,g=new THREE.Group();g.add(cx(6,4.6,6.4,muro,0,1.4,0,1.9));telhado(g,6,6.4,3.7,1.7);porta(g,-3,1,-Math.PI/2);jan(g,-3,2.2,-1.6,-Math.PI/2,.6,.7);jan(g,0,2.2,3.2,0,.6,.7);
    const w=new THREE.Group();for(const s of[-.45,.45]){const a=new THREE.Mesh(new THREE.TorusGeometry(2.05,.09,6,30),madE);a.position.z=s;a.castShadow=true;w.add(a);for(let i=0;i<4;i++){const b=cx(4.1,.12,.08,madE,0,0,s);b.rotation.z=i*Math.PI/4;w.add(b)}}for(let i=0;i<14;i++){const a=i/14*6.283,b=cx(.06,.55,.9,mad,Math.cos(a)*2.05,Math.sin(a)*2.05,0);b.rotation.z=a+1.57;w.add(b)}w.add(cl(.13,.13,1.6,escuro,0,0,0).rotateX(1.57));w.position.set(3.85,.6,-.3);w.rotation.y=Math.PI/2;g.add(w);mundo.roda=w;por(g,x,z,r,.2);colCaixa(x,z,r,6.8,7.2)}
  { // turbina eólica e estação meteorológica
    const g=new THREE.Group();g.add(cl(.34,.75,19,metal,0,9.2,0,20),cx(1.1,1.1,2.8,metal,0,19,.2));const h=new THREE.Group();h.add(new THREE.Mesh(new THREE.SphereGeometry(.55,16,12),metal));for(let i=0;i<3;i++){const s=new THREE.Shape();s.moveTo(-.18,0);s.quadraticCurveTo(-.55,2,-.12,8.2);s.lineTo(.06,8.2);s.quadraticCurveTo(.2,3,.18,0);const b=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false}),metal);b.castShadow=true;const p=new THREE.Group();p.add(b);p.rotation.z=i*2.094;h.add(p)}h.position.set(0,19,1.8);g.add(h);mundo.helice=h;por(g,180,40,-.9,-.4,1.2);
    const e=new THREE.Group();for(const a of[-.35,.35])for(const b of[-.35,.35])e.add(cl(.04,.04,1.2,metal,a,.6,b,6));e.add(cx(.95,.8,.95,metal,0,1.6,0));for(let i=0;i<5;i++)e.add(cx(1.02,.04,1.02,branco,0,1.28+i*.15,0));e.add(cx(1.2,.06,1.2,metal,0,2.05,0),cl(.03,.03,2.4,metal,.9,1.2,0,6));const an=new THREE.Group();for(let i=0;i<3;i++){const b=cx(.42,.025,.025,escuro,.21,0,0),c=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),escuro);c.position.set(.44,0,0);const p=new THREE.Group();p.add(b,c);p.rotation.y=i*2.094;an.add(p)}an.position.set(.9,2.45,0);e.add(an);mundo.anemo=an;por(e,172,54,.3,0,.8);casa(176,60,-2.5,5,4.2,2.7,true)}
  { // estufa-laboratório
    const g=new THREE.Group(),w=9,d=5.4,h=2.5;g.add(cx(w,.7,.25,muro,0,.3,d/2),cx(w,.7,.25,muro,0,.3,-d/2),cx(.25,.7,d,muro,-w/2,.3,0));for(const s of[-1,1])g.add(cx(.25,.7,d/2-.8,muro,w/2,.3,s*(d/4+.4)));
    for(let i=0;i<=6;i++){const x=-w/2+i*w/6;for(const s of[-1,1]){g.add(cx(.07,h,.07,branco,x,h/2,s*d/2));const t=cx(.06,.06,Math.hypot(d/2,1.3),branco,x,h+.65,s*d/4);t.rotation.x=s*Math.atan2(1.3,d/2);g.add(t)}}
    for(const s of[-1,1]){const v=new THREE.Mesh(new THREE.PlaneGeometry(w,h),vidro);v.position.set(0,h/2,s*d/2);g.add(v);const t=new THREE.Mesh(new THREE.PlaneGeometry(w,Math.hypot(d/2,1.3)),vidro);t.position.set(0,h+.65,s*d/4);t.rotation.x=s*(Math.atan2(1.3,d/2)-Math.PI/2);g.add(t);g.add(cx(w,.07,.07,branco,0,h,s*d/2))}g.add(cx(w,.08,.08,branco,0,h+1.3,0));
    g.add(cx(6.5,.08,1,mad,-.6,.85,-1.6),cx(6.5,.08,1,mad,-.6,.85,1.6));const fo=new THREE.MeshStandardMaterial({color:0x4d8a3c,roughness:.7,side:2}),va=new THREE.MeshStandardMaterial({color:0xb5623c,roughness:.9});for(let i=0;i<8;i++)for(const s of[-1,1]){const x=-3.6+i*.85;g.add(cl(.17,.12,.26,va,x,1.02,s*1.6,12));for(let k=0;k<6;k++){const f=new THREE.Mesh(new THREE.SphereGeometry(.14,6,4),fo);f.scale.set(.5,.12,1.5);f.position.set(x+Math.cos(k)*.1,1.25+k*.05,s*1.6+Math.sin(k)*.1);f.rotation.set(-.5,k*1.05,0,'YXZ');f.castShadow=true;g.add(f)}}
    por(g,-140,104,.4);colCaixa(-140,104,.4,9.6,6)}
  { // passadiço do charco
    for(let i=0;i<13;i++){const x=113.5+i*.62,z=116+i*.36;const t=cx(.56,.07,2.2,mad,x,2.95,z,1);t.rotation.y=-.527;cena.add(t);if(i%4===0)for(const s of[-1,1])cena.add(cl(.07,.07,2.6,mad,x+s*.52,2.1,z-s*.9,7))}mundo.pontes.push({x:117.2,z:118.15,c:Math.cos(.527),s:Math.sin(.527),w:1.15,l:4.3,h:2.99,arco:0});
    const jm=new THREE.MeshStandardMaterial({color:0x7f9a4a,roughness:.8,side:2}),jt=new THREE.MeshStandardMaterial({color:0x6b432a,roughness:1}),A1=new THREE.InstancedMesh(new THREE.ConeGeometry(.02,1.9,4),jm,260),A2=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.045,.2,3,7),jt,90),o=new THREE.Object3D();let a=0,b=0;
    for(let i=0;i<1400&&a<260;i++){const t=i*2.399,r=10+((i*37)%60)/10,x=122+Math.cos(t)*r,z=128+Math.sin(t)*r,h=altura(x,z);if(h>2.32||h<1.75||Math.sin(t*1)*1<-.2&&Math.cos(t)<.1)continue;o.position.set(x,h+.9,z);o.rotation.set(Math.sin(i)*.12,0,Math.cos(i*3)*.12);o.scale.setScalar(.7+(i%5)*.11);o.updateMatrix();A1.setMatrixAt(a++,o.matrix);if(i%3===0&&b<90){o.position.y+=.7*o.scale.x;o.updateMatrix();A2.setMatrixAt(b++,o.matrix)}}A1.count=a;A2.count=b;for(const m of[A1,A2]){m.castShadow=true;m.frustumCulled=false;cena.add(m)}
    const nf=new THREE.CircleGeometry(.36,14,.25,5.8).rotateX(-Math.PI/2),I=new THREE.InstancedMesh(nf,new THREE.MeshStandardMaterial({color:0x4f8a45,roughness:.45,side:2}),46);for(let i=0;i<46;i++){const t=i*2.4,r=2+((i*29)%80)/11;o.position.set(122+Math.cos(t)*r,2.32,128+Math.sin(t)*r);o.rotation.set(0,i,0);o.scale.setScalar(.6+(i%4)*.2);o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.receiveShadow=true;I.frustumCulled=false;cena.add(I)}
  // pontes
  const ponte=(x,z,r,l,h)=>{const c=Math.cos(r),s=Math.sin(r);const p={x,z,c,s,w:1.35,l:l/2,h,arco:.55};mundo.pontes.push(p);const g=new THREE.Group(),n=Math.round(l/.42);for(let i=0;i<n;i++){const u=-l/2+(i+.5)*l/n,y=Math.cos(u/(l/2)*Math.PI/2)*.55;const t=cx(l/n*.93,.09,2.7,mad,u,y-.05,0,1);t.rotation.z=-Math.sin(u/(l/2)*Math.PI/2)*.55*Math.PI/l;g.add(t);if(i%4===1)for(const a of[-1,1])g.add(cl(.05,.06,1.15,mad,u,y+.5,a*1.27,7))}
    for(const a of[-1,1])for(let i=0;i<8;i++){const u0=-l/2+i*l/8,u1=u0+l/8,f=u=>Math.cos(u/(l/2)*Math.PI/2)*.55,q=cx(Math.hypot(l/8,f(u1)-f(u0))+.05,.08,.07,mad,(u0+u1)/2,(f(u0)+f(u1))/2+1,a*1.27);q.rotation.z=Math.atan2(f(u1)-f(u0),l/8);g.add(q)}
    for(const e of[-1,1])g.add(cx(1.6,2.6,3,muro,e*(l/2-.1),-1.35,0));g.position.set(x,h,z);g.rotation.y=-r;cena.add(g)};
  ponte(30,35,-.12,14,4.9);ponte(36,110,.05,14,2.5);
  { // máquina e blocos da pedreira
    const bl=S(T.rocha,T.rocha_n,0xffffff);for(const[x,z,r]of[[122,-104,.3],[124.4,-103,.5],[123,-103.6,.1],[150,-72,.8],[152,-71,.2]]){const h=x===123?2.3:.9;const b=cx(2.1,1.3,1.4,bl,x,altura(x,z)+h-.35,z,2);b.rotation.y=r;cena.add(b);mundo.colisores.push([x,z,1.3])}}
  // praia: barco
  { const g=new THREE.Group(),az=new THREE.MeshStandardMaterial({color:0x2f6f9c,roughness:.6,side:2}),h=new THREE.SphereGeometry(1,20,10,0,6.3,1.57,1.57);h.scale(2.6,.85,.95);const b=new THREE.Mesh(h,az);b.castShadow=true;const f=new THREE.Mesh(h.clone().scale(.93,.86,.9),mad);f.material=mad.clone();f.material.side=1;g.add(b,f);const t=new THREE.Mesh(new THREE.TorusGeometry(1,.045,6,40).scale(2.6,.95,1).rotateX(1.57),branco);g.add(t,cx(.35,.06,1.6,mad,.6,-.15,0),cx(.35,.06,1.7,mad,-.6,-.15,0));g.rotation.set(0,.6,.12);const y=altura(-52,186);g.position.set(-52,y+.62,186);cena.add(g);mundo.colisores.push([-52,186,1.6])}
}
export function colidir(p,r){ // empurra p para fora dos obstáculos
  for(const c of mundo.colisores){const dx=p.x-c[0],dz=p.z-c[1];
    if(c.length===3){if(Math.abs(dx)>c[2]+r||Math.abs(dz)>c[2]+r)continue;const d=Math.hypot(dx,dz),m=c[2]+r;if(d<m&&d>1e-4){p.x+=dx/d*(m-d);p.z+=dz/d*(m-d)}}
    else{const w=-c[2],d=c[3],u=dx*c[4]-dz*c[5],v=dx*c[5]+dz*c[4],a=w+r-Math.abs(u),b=d+r-Math.abs(v);if(a>0&&b>0){let du=0,dv=0;if(a<b)du=a*Math.sign(u);else dv=b*Math.sign(v);p.x+=du*c[4]+dv*c[5];p.z+=-du*c[5]+dv*c[4]}}}
}
export function atualizarMundo(dt,cam,jog){
  mundo.tempo.value+=dt;mundo.ceu.position.copy(cam.position);
  mundo.focoR.value.copy(jog);mundo.pj.value.copy(jog);mundo.atualizarArvores(cam.position.x,cam.position.z);
  if(mundo.roda)mundo.roda.rotation.z-=dt*(.15+.75*mundo.caudal.value);if(mundo.helice)mundo.helice.rotation.z-=dt*.9;if(mundo.anemo)mundo.anemo.rotation.y+=dt*4;
}
