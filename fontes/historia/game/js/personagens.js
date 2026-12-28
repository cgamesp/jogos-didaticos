// Personagens: esqueleto, animação, olhos e o pelo do cão.
import * as THREE from 'three';
import {lerMalhas} from './malhas.js';
import {adornar} from './adornos.js';
const V=a=>new THREE.Vector3(...a), lin=h=>new THREE.Color(h);
function iris(cor){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#f7f3ee';x.fillRect(0,0,256,256);const g=x.createRadialGradient(128,128,40,128,128,128);g.addColorStop(0,'rgba(180,120,110,0)');g.addColorStop(1,'rgba(180,120,110,.35)');x.fillStyle=g;x.fillRect(0,0,256,256);
  const b=lin(cor),hex=(m)=>'#'+b.clone().multiplyScalar(m).getHexString();x.fillStyle=hex(.28);x.beginPath();x.arc(128,128,76,0,7);x.fill();x.fillStyle=hex(.95);x.beginPath();x.arc(128,128,68,0,7);x.fill();for(let i=0;i<120;i++){const a=i*2.4;x.strokeStyle=i%2?hex(1.7):hex(.55);x.globalAlpha=.5;x.lineWidth=1.6;x.beginPath();x.moveTo(128+Math.cos(a)*26,128+Math.sin(a)*26);x.lineTo(128+Math.cos(a)*(54+i%12),128+Math.sin(a)*(54+i%12));x.stroke()}x.globalAlpha=1;
  const s=x.createLinearGradient(0,66,0,140);s.addColorStop(0,'rgba(10,5,0,.65)');s.addColorStop(1,'rgba(10,5,0,0)');x.fillStyle=s;x.beginPath();x.arc(128,128,76,0,7);x.fill();
  x.fillStyle='#070505';x.beginPath();x.arc(128,128,33,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(108,104,13,0,7);x.fill();x.globalAlpha=.6;x.beginPath();x.arc(148,150,6,0,7);x.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const MAT={metal:()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.30,metalness:.85}),manto:()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,side:2}),malha:()=>aneis(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.55})),pele:()=>new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.52,sheen:.35,sheenColor:0xff9a7a,sheenRoughness:.5}),cabelo:()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.46}),roupa:()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}),couro:()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55}),plastico:()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28})};
// cota de malha: anéis desenhados no próprio material
const aneis=m=>{m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vB,vN2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vN2=normal;');s.fragmentShader='varying vec3 vB,vN2;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec2 q=(abs(vN2.z)>.6?vB.xy:vB.zy)/vec2(.0125,.0105);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;float r=length(f*vec2(1.,1.1));float a=smoothstep(.12,.0,abs(r-.36));diffuseColor.rgb*=mix(.34,1.25,a)*(.85+.3*f.y);}`)};return m};
// brasões nas sobrevestes: [cor, meia altura, meia largura do braço, pontas floridas, centro y]
// barras e galões ao longo da roupa
const barras=(m,k,b,pad)=>{if(k!=='camisola'&&k!=='saia')pad=null;if(!b&&!pad)return m;const C=q=>{const c=new THREE.Color(q||'#000');return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`},n=x=>Number(x).toFixed(4);const ap=(e,c)=>`diffuseColor.rgb=mix(diffuseColor.rgb,${c}*(.86+.28*step(.5,fract((vB.x+vB.z)*46.))*step(.5,fract(vB.y*60.))),clamp(${e},0.,1.));`;let g='',gp='';if(pad){const c=C(pad[2]),y=n(pad[1]);gp=pad[0]===1?`diffuseColor.rgb=mix(diffuseColor.rgb,${c},smoothstep(.50,.62,sin(vB.y*${y})));`:`diffuseColor.rgb=mix(diffuseColor.rgb,${c},.5*smoothstep(.45,.6,sin(vB.y*${y}))+.5*smoothstep(.45,.6,sin((abs(vN2.z)>.6?vB.x:vB.z)*${y})));`}
  if(!b);else if(k==='camisola')g=ap(`max((1.-smoothstep(-.001,.001,length(vec3(abs(vB.x),vB.yz)-vec3(${b.slice(0,3).map(n)}))-${n(b[3])}))*step(.02,abs(vB.x)),1.-smoothstep(-.001,.001,length((vB-vec3(${b.slice(4,7).map(n)}))*vec3(1.,.8,1.))-${n(b[7])}))`,C(b[8]))+(b[9]?ap('(1.-smoothstep(.0035,.0045,abs(vB.x)))*step(0.,vB.z)',C(b[9])):'');
  else if(k==='saia')g=(b[2]?ap('(1.-smoothstep(.36,.37,abs(atan(vB.x,vB.z))))',C(b[2])):'')+ap(`1.-smoothstep(-.001,.001,vB.y-${n(b[0])})`,C(b[1]));
  else g=ap(`max(smoothstep(-.004,.004,abs(atan(vB.x,-vB.z))-${n(b[0])}),max(1.-smoothstep(-.001,.001,vB.y-${n(b[1])}),smoothstep(-.001,.001,vB.y-${n(b[2])})))*step(0.,dot(vN2.xz,vB.xz+vec2(0.,.01)))`,C(b[3]));
  g=gp+g;const o=m.onBeforeCompile,ant=m.userData.ant;m.onBeforeCompile=s=>{if(ant)ant(s);const v=s.vertexShader.includes('varying vec3 vB');if(!v)s.vertexShader='varying vec3 vB,vN2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vN2=normal;');s.fragmentShader=(v?'':'varying vec3 vB,vN2;\n')+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{'+g+'}')};m.customProgramCacheKey=()=>k+g;return m};
const BRASAO={afonso:['#2456a8',.135,.024,0,1.235],nuno:['#c0202c',.120,.013,1,1.235],avis:['#2f7d3a',.082,.009,1,.955]};
const brasao=(m,k)=>{const b=BRASAO[k];if(!b)return m;m.onBeforeCompile=s=>{s.uniforms.cb={value:new THREE.Color(b[0])};s.vertexShader='varying vec3 vB,vN2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vN2=normal;');s.fragmentShader='uniform vec3 cb;varying vec3 vB,vN2;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec2 q=abs(vec2(vB.x,vB.y-${b[4].toFixed(3)}));if(q.y>q.x)q=q.yx;float L=${b[1].toFixed(3)},w=${b[2].toFixed(3)};float d=max(q.x-L,q.y-w*(1.+${b[3]?'.6':'.0'}*q.x/L));${b[3]?'d=min(d,length(q-vec2(L*.90,w*2.6))-w*1.5);d=min(d,length(q-vec2(L*1.08,0.))-w*1.5);':''}
  diffuseColor.rgb=mix(diffuseColor.rgb,cb,(1.-smoothstep(-.0015,.0015,d))*step(.25,abs(vN2.z)));}`)};return m};
let tecido=null;function texTecido(){if(tecido)return tecido;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const d=x.createImageData(64,64);for(let j=0;j<64;j++)for(let i=0;i<64;i++){const k=(j*64+i)*4,a=Math.sin(i*Math.PI/2)*.5,b=Math.sin(j*Math.PI/2)*.5;d.data[k]=128+a*60;d.data[k+1]=128+b*60;d.data[k+2]=235;d.data[k+3]=255}x.putImageData(d,0,0);tecido=new THREE.CanvasTexture(c);tecido.wrapS=tecido.wrapT=THREE.RepeatWrapping;return tecido}
function pintarRosto(A,nome){ // boca, sobrancelhas, sardas e sombras, projetadas de frente
  const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');const E=1024/.28,X=a=>512+a*E,Y=b=>512-b*E;if(nome==='menina')return rostoMenina(c,x,X,Y,A);if(A.olho)return rostoHist(c,x,X,Y,A);const F={menina:['#4a2a1a',1.25,1],avo:['#c9c4bb',.7,0],geologa:['#1d120d',1.05,0],agricultor:['#a39c90',1.5,0],engenheira:['#130d0a',1.05,0],meteo:['#8a431f',1.35,0],vigilante:['#241810',1.5,0],biologa:['#a06f34',.95,1],cientista:['#2c1a15',1,0]}[nome]||['#3e2216',1,0];
  const pe=lin(A.pele),h=(r,g,b)=>'#'+pe.clone().multiply(new THREE.Color(r,g,b)).getHexString();
  const blur=(px,f)=>{x.save();x.filter=`blur(${px}px)`;f();x.restore()};
  // sombra das pálpebras
  for(const s of[1,-1]){blur(9,()=>{x.strokeStyle=h(.62,.42,.38);x.globalAlpha=nome==='menina'?.16:.4;x.lineWidth=9;x.beginPath();x.moveTo(X(.014*s),Y(.012));x.quadraticCurveTo(X(.042*s),Y(.034),X(.071*s),Y(.010));x.stroke()});
    // nariz
    blur(4,()=>{x.fillStyle=h(.38,.20,.16);x.globalAlpha=.75;x.beginPath();x.ellipse(X(.0072*s),Y(-.0425),13,7,-.35*s,0,7);x.fill()});
    // sobrancelha
    const w=F[1];x.strokeStyle=F[0];x.lineCap='round';for(let i=0;i<64;i++){const t=i/63,px=.017+t*.050,py=.037+.0115*Math.sin(t*2.2)-.0085*t*t+((i*7)%5-2)*.0005*w,e=(t<.2?.55+t*2.2:1.05-.75*(t-.2)/.8)*w;x.globalAlpha=.78;x.lineWidth=5.5*e;x.beginPath();x.moveTo(X(px*s),Y(py-.0016*e));x.lineTo(X((px+.0062)*s),Y(py+.0030*e*(1-t)));x.stroke()}x.globalAlpha=1}
  // boca
  const by=-.0685,L=F[2]||A.pestanas?1:.55,la=nome==='menina'?'#cf6f68':nome==='engenheira'?'#8f403c':nome==='avo'?'#b9635f':'#bd6058';
  blur(3,()=>{x.fillStyle=la;x.globalAlpha=.78*L;x.beginPath();x.moveTo(X(-.0265),Y(by+.0030));x.quadraticCurveTo(X(-.010),Y(by+.0105),X(0),Y(by+.0068));x.quadraticCurveTo(X(.010),Y(by+.0105),X(.0265),Y(by+.0030));x.quadraticCurveTo(X(0),Y(by-.0190),X(-.0265),Y(by+.0030));x.fill()});
  blur(1.5,()=>{x.strokeStyle=h(.32,.12,.10);x.lineWidth=5.5;x.globalAlpha=.9;x.lineCap='round';x.beginPath();x.moveTo(X(-.0285),Y(by+.0052));x.quadraticCurveTo(X(-.012),Y(by-.0022),X(0),Y(by-.0012));x.quadraticCurveTo(X(.012),Y(by-.0022),X(.0285),Y(by+.0052));x.stroke()});
  blur(6,()=>{x.fillStyle='#fff';x.globalAlpha=.22*L;x.beginPath();x.ellipse(X(0),Y(by-.0075),34,7,0,0,7);x.fill();x.fillStyle=h(.6,.36,.3);x.globalAlpha=.5;for(const s of[1,-1]){x.beginPath();x.ellipse(X(.0305*s),Y(by+.0060),8,9,0,0,7);x.fill()}x.globalAlpha=.32;x.beginPath();x.ellipse(X(0),Y(by-.0195),46,9,0,0,7);x.fill()});
  if(nome==='menina'||nome==='biologa'){let r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<70;i++){const a=(R()+R()+R()-1.5)*.062,b=-.026+(R()+R()-1)*.013;if(Math.abs(a)<.010&&b<-.03)continue;x.fillStyle=h(.66,.42,.30);x.globalAlpha=.35+.35*R();x.beginPath();x.arc(X(a),Y(b),2+R()*2.4,0,7);x.fill()}}
  if(nome==='avo'||nome==='agricultor'){blur(3,()=>{x.strokeStyle=h(.62,.44,.38);x.globalAlpha=.5;x.lineWidth=5;for(const s of[1,-1]){x.beginPath();x.moveTo(X(.021*s),Y(-.040));x.quadraticCurveTo(X(.036*s),Y(-.055),X(.038*s),Y(-.074));x.stroke();for(const k of[-1,0,1]){x.beginPath();x.moveTo(X(.071*s),Y(-.006+k*.005));x.lineTo(X(.086*s),Y(-.006+k*.012));x.stroke()}}for(const k of[0,1,2]){x.beginPath();x.moveTo(X(-.038),Y(.056+k*.010));x.quadraticCurveTo(X(0),Y(.060+k*.010),X(.038),Y(.056+k*.010));x.stroke()}})}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.premultiplyAlpha=true;t.anisotropy=4;return t}
function rostoMenina(c,x,X,Y,A){ // olhos amendoados, sobrancelhas escuras e sorriso aberto
  const pe=lin(A.pele),h=(r,g,b)=>'#'+pe.clone().multiply(new THREE.Color(r,g,b)).getHexString(),blur=(px,f)=>{x.save();x.filter=`blur(${px}px)`;f();x.restore()},K=1024/.28;
  for(const s of[1,-1]){
    const P=(t,k)=>{const d=-.0205+.041*t,e=1-(d/.0205)**2;return[X((.0375+d)*s),Y(-.004+.09*d+k*e)]};
    blur(7,()=>{x.strokeStyle=h(.62,.42,.38);x.globalAlpha=.42;x.lineWidth=7;x.beginPath();for(let i=0;i<=20;i++)x.lineTo(...P(i/20,.0180));x.stroke();x.globalAlpha=.10;x.lineWidth=7;x.beginPath();for(let i=0;i<=20;i++)x.lineTo(...P(i/20,-.0125));x.stroke()});
    x.fillStyle='#1c110d';x.globalAlpha=.95;x.beginPath();for(let i=0;i<=24;i++)x.lineTo(...P(i/24,.0112));for(let i=24;i>=0;i--){const q=P(i/24,.0112),t=i/24;q[1]-=2+7*Math.sin(Math.min(1,t*1.1)*Math.PI*.62);q[0]+=s*(t>.9?(t-.9)*90:0);x.lineTo(...q)}x.fill();
    x.lineCap='round';x.strokeStyle='#1c110d';for(let i=0;i<13;i++){const t=.30+.70*i/12,q=P(t,.0116);x.globalAlpha=.8;x.lineWidth=2;x.beginPath();x.moveTo(q[0],q[1]-3);x.quadraticCurveTo(q[0]+s*(t-.4)*8,q[1]-9,q[0]+s*(t-.35)*22,q[1]-13);x.stroke()}
    blur(1.5,()=>{x.globalAlpha=.35;x.strokeStyle='#5a3226';x.lineWidth=2.5;x.beginPath();for(let i=6;i<=24;i++)x.lineTo(...P(i/24,-.0094));x.stroke()});
    blur(3,()=>{x.fillStyle=h(.40,.20,.16);x.globalAlpha=.65;x.beginPath();x.ellipse(X(.0066*s),Y(-.0395),10,5,-.3*s,0,7);x.fill()});
    blur(8,()=>{x.strokeStyle=h(.7,.45,.4);x.globalAlpha=.40;x.lineWidth=6;x.beginPath();x.moveTo(X(.018*s),Y(-.040));x.quadraticCurveTo(X(.034*s),Y(-.050),X(.038*s),Y(-.066));x.stroke()});
    // sobrancelha farta e escura
    blur(3,()=>{x.strokeStyle='#3a241a';x.globalAlpha=.80;x.lineWidth=21;x.beginPath();x.moveTo(X(.0185*s),Y(.0290));x.quadraticCurveTo(X(.042*s),Y(.0385),X(.0640*s),Y(.0245));x.stroke()});
    x.strokeStyle='#26160f';for(let i=0;i<110;i++){const t=i/109,px=.0165+t*.048,py=.0285+.0070*Math.sin(t*Math.PI*.80)-.0085*t*t*t,e=(t<.15?.75+t*1.6:1-.72*Math.max(0,t-.35)/.65),j=((i*37)%11-5)/5*.0026*e;x.globalAlpha=.80;x.lineWidth=4;x.beginPath();x.moveTo(X(px*s),Y(py+j-.001*e));x.lineTo(X((px+.0045)*s),Y(py+j+.0026*e*(1-1.5*t)));x.stroke()}x.globalAlpha=1}
  // sorriso
  const L=.0295,yc=-.0600,q=(a,b,m)=>{x.moveTo(X(-L),Y(yc));x.quadraticCurveTo(X(0),Y(a),X(L),Y(yc));x.quadraticCurveTo(X(0),Y(b),X(-L),Y(yc))};
  blur(6,()=>{x.fillStyle=h(.6,.36,.3);x.globalAlpha=.45;x.beginPath();x.ellipse(X(0),Y(-.0885),40,7,0,0,7);x.fill();for(const s of[1,-1]){x.beginPath();x.ellipse(X(.0315*s),Y(-.0590),6,10,0,0,7);x.fill()}});
  blur(1.6,()=>{x.fillStyle='#cf6f6b';x.globalAlpha=.88;x.beginPath();x.moveTo(X(-L-.001),Y(yc+.0008));x.bezierCurveTo(X(-.015),Y(-.0590),X(-.006),Y(-.0585),X(0),Y(-.0612));x.bezierCurveTo(X(.006),Y(-.0585),X(.015),Y(-.0590),X(L+.001),Y(yc+.0008));x.quadraticCurveTo(X(0),Y(-.1085),X(-L-.001),Y(yc+.0008));x.fill()});
  x.save();x.globalAlpha=1;x.beginPath();q(-.0705,-.0945);x.clip();x.fillStyle='#5a2320';x.fillRect(0,0,1024,1024);x.fillStyle='#fbf7ef';x.beginPath();q(-.0700,-.0905);x.fill();x.strokeStyle='#b9a596';x.globalAlpha=.5;x.lineWidth=1.6;for(const a of[0,.0066,-.0066,.0126,-.0126,.0177,-.0177,.022,-.022]){x.beginPath();x.moveTo(X(a),Y(-.055));x.lineTo(X(a*1.02),Y(-.09));x.stroke()}
  x.filter='blur(4px)';x.strokeStyle='#4a1c1a';x.globalAlpha=.55;x.lineWidth=6;x.beginPath();x.moveTo(X(-L),Y(yc));x.quadraticCurveTo(X(0),Y(-.0705),X(L),Y(yc));x.stroke();x.restore();
  blur(4,()=>{x.fillStyle='#fff';x.globalAlpha=.30;x.beginPath();x.ellipse(X(0),Y(-.0815),22,3.5,0,0,7);x.fill()});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.premultiplyAlpha=true;t.anisotropy=8;return t}
function rostoHist(c,x,X,Y,A){ // rosto pintado das figuras históricas: pálpebras, sobrancelhas, lábios e rugas
  const pe=lin(A.pele),e=A.olho,F=A.fem,K=A.cara||{},cab=lin(A.sob||'#3a261a'),h=(r,g,b)=>'#'+pe.clone().multiply(new THREE.Color(r,g,b)).getHexString(),blur=(px,f)=>{x.save();x.filter=`blur(${px}px)`;f();x.restore()};x.lineCap='round';
  for(const s of[1,-1]){const P=(t,k)=>{const d=e.w*(2*t-1),q=1-(2*t-1)**2;return[X((e.x+d)*s),Y(e.y+e.sl*d+k*q)]};
    blur(9,()=>{x.fillStyle=h(.60,.42,.38);x.globalAlpha=F?.34:.42;x.beginPath();for(let i=0;i<=20;i++)x.lineTo(...P(i/20,.0195));for(let i=20;i>=0;i--)x.lineTo(...P(i/20,.0085));x.fill();x.globalAlpha=.30;x.beginPath();for(let i=0;i<=20;i++)x.lineTo(...P(i/20,-.0075));for(let i=20;i>=0;i--)x.lineTo(...P(i/20,-.0155));x.fill()});
    blur(2,()=>{x.strokeStyle=h(.42,.25,.2);x.globalAlpha=.7;x.lineWidth=4;x.beginPath();for(let i=1;i<=20;i++)x.lineTo(...P(i/20,.0150));x.stroke()});
    x.fillStyle='#1c110d';x.globalAlpha=.9;x.beginPath();for(let i=0;i<=24;i++)x.lineTo(...P(i/24,e.up-.0003));for(let i=24;i>=0;i--){const q=P(i/24,e.up-.0003),t=i/24;q[1]-=(F?2.5:1.4)+(F?5.5:2.4)*Math.sin(Math.min(1,t*1.1)*Math.PI*.62);q[0]+=F?s*(t>.88?(t-.88)*75:0):0;x.lineTo(...q)}x.fill();
    blur(1.5,()=>{x.globalAlpha=.45;x.strokeStyle='#4a2a20';x.lineWidth=2.4;x.beginPath();for(let i=3;i<=22;i++)x.lineTo(...P(i/24,-e.lo-.0004));x.stroke()});
    blur(3,()=>{x.fillStyle=h(.34,.18,.15);x.globalAlpha=.75;x.beginPath();x.ellipse(X(.0080*s),Y(-.0425),9,5,-.3*s,0,7);x.fill()});
    blur(7,()=>{x.strokeStyle=h(.62,.42,.38);x.globalAlpha=.30+.35*(K.rugas||0);x.lineWidth=6;x.beginPath();x.moveTo(X(.017*s),Y(-.040));x.quadraticCurveTo(X(.031*s),Y(-.050),X(.034*s),Y(-.068));x.stroke()});
    if(K.rugas)blur(2.5,()=>{x.strokeStyle=h(.55,.38,.32);x.globalAlpha=.45*K.rugas;x.lineWidth=3;for(const k of[-1,0,1]){x.beginPath();x.moveTo(X(.055*s),Y(-.003+k*.004));x.lineTo(X(.068*s),Y(-.004+k*.010));x.stroke()}});
    const W=F?.62:1.15,ex='#'+cab.clone().multiplyScalar(.55).getHexString();blur(3,()=>{x.strokeStyle=ex;x.globalAlpha=.55;x.lineWidth=17*W;x.beginPath();x.moveTo(X(.0140*s),Y(K.serio?.0205:.0225));x.quadraticCurveTo(X(.036*s),Y(F?.0325:.0295),X(.0565*s),Y(.0190));x.stroke()});
    x.strokeStyle=ex;for(let i=0;i<110;i++){const t=i/109,px=.0130+t*.045,py=(K.serio?.0198:.0220)+.0080*Math.sin(t*Math.PI*.78)-.0085*t*t*t,q=(t<.15?.75+t*1.6:1-.72*Math.max(0,t-.35)/.65),j=((i*37)%11-5)/5*.0024*q*W;x.globalAlpha=.8;x.lineWidth=3.4;x.beginPath();x.moveTo(X(px*s),Y(py+j-.001*q));x.lineTo(X((px+.0045)*s),Y(py+j+.0026*q*(1-1.5*t)));x.stroke()}x.globalAlpha=1}
  if(K.rugas)blur(3,()=>{x.strokeStyle=h(.6,.42,.36);x.globalAlpha=.40*K.rugas;x.lineWidth=4;for(const k of[0,1,2]){x.beginPath();x.moveTo(X(-.036),Y(.046+k*.011));x.quadraticCurveTo(X(0),Y(.050+k*.011),X(.036),Y(.046+k*.011));x.stroke()}});
  const L=F?'#b9504e':h(.80,.52,.46),yc=-.0665,w=F?.0215:.0235;
  blur(1.6,()=>{x.fillStyle=L;x.globalAlpha=F?.85:.6;x.beginPath();x.moveTo(X(-w),Y(yc+.0015));x.bezierCurveTo(X(-.012),Y(yc+.0075),X(-.004),Y(yc+.0085),X(0),Y(yc+.0062));x.bezierCurveTo(X(.004),Y(yc+.0085),X(.012),Y(yc+.0075),X(w),Y(yc+.0015));x.quadraticCurveTo(X(0),Y(yc-.0215),X(-w),Y(yc+.0015));x.fill()});
  blur(1.4,()=>{x.strokeStyle=h(.30,.12,.10);x.globalAlpha=.85;x.lineWidth=4;x.beginPath();const u=K.serio?.0005:.0032;x.moveTo(X(-w-.0015),Y(yc+u));x.quadraticCurveTo(X(-.010),Y(yc-.0014),X(0),Y(yc-.0006));x.quadraticCurveTo(X(.010),Y(yc-.0014),X(w+.0015),Y(yc+u));x.stroke()});
  blur(6,()=>{x.fillStyle=h(.6,.38,.32);x.globalAlpha=.34;x.beginPath();x.ellipse(X(0),Y(-.0855),36,6,0,0,7);x.fill()});
  if(K.pintura){x.strokeStyle=K.pintura;x.globalAlpha=.75;x.lineWidth=9;for(const s of[1,-1])for(const k of[0,1]){x.beginPath();x.moveTo(X(.030*s),Y(-.026-k*.011));x.lineTo(X(.064*s),Y(-.020-k*.011));x.stroke()}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.premultiplyAlpha=true;t.anisotropy=8;return t}
const fiosCabelo=m=>{m.roughness=.5;m.onBeforeCompile=s=>{s.vertexShader='varying vec2 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=uv;');s.fragmentShader='varying vec2 vR;float h1(float n){return fract(sin(n*127.1)*43758.5);}float n1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat fi=n1(vR.x*90.)*.45+n1(vR.x*260.+vR.y*3.)*.35+n1(vR.x*620.)*.2;diffuseColor.rgb*=mix(.45,1.75,fi)*mix(vec3(1.),vec3(1.25,1.08,.92),smoothstep(.45,1.,vR.y));')};return m};
const coracoes=m=>{m.onBeforeCompile=s=>{s.uniforms.cc={value:m.userData.cc=new THREE.Color('#3a1d24')};s.vertexShader='varying vec3 vB,vN2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vN2=normal;');s.fragmentShader='uniform vec3 cc;varying vec3 vB,vN2;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec2 q=abs(vN2.z)>.45?vec2(vB.x+(vN2.z<0.?.31:0.),vB.y):vec2(vB.z+.7*sign(vN2.x),vB.y);q/=vec2(.074,.066);float l=floor(q.y);q.x+=.5*mod(l,2.);vec2 i=vec2(floor(q.x),l),f=fract(q)-.5;float a=(fract(sin(dot(i,vec2(12.9,78.2)))*43758.5)-.5)*1.1;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f*vec2(.074,.066)/.0125;f.y+=.12;f.x=abs(f.x);float d=length(f-vec2(.42,.42))-.52;vec2 g=f-vec2(0.,-.95);float tri=max(dot(f-vec2(.42,.42),normalize(vec2(1.,-.86)))-.50,max(-f.y-.95,f.y-.55));tri=max(tri,f.x-1.);d=min(d,tri);diffuseColor.rgb=mix(diffuseColor.rgb,cc,1.-smoothstep(-.05,.06,d));}`)};return m};
export async function criarPessoa(nome){
  const M=await lerMalhas('assets/p_'+nome+'.bin'),A=M.__meta,J=A.J;delete M.__meta;
  const B=[],mk=(pai,p,n)=>{const b=new THREE.Bone();b.name=n;b.userData.w=p.clone();b.position.copy(p);if(pai!==null)b.position.sub(B[pai].userData.w),B[pai].add(b);B.push(b);return b};
  const e=a=>V([-a[0],a[1],a[2]]);
  mk(null,V(J.hip),'anca');mk(0,V(J.spine),'tronco');mk(1,V(J.neck),'cabeca');mk(1,V(J.sh),'bracoE');mk(3,V(J.el),'antebracoE');mk(1,e(J.sh),'bracoD');mk(5,e(J.el),'antebracoD');
  mk(0,V(J.th),'coxaE');mk(7,V(J.kn),'pernaE');mk(0,e(J.th),'coxaD');mk(9,e(J.kn),'pernaD');mk(8,V(J.an),'peE');mk(10,e(J.an),'peD');mk(2,V(A.rabo||[0,A.H[1]+.07,A.H[2]-.13]),'rabo');
  const g=new THREE.Group();g.add(B[0]);const sk=new THREE.Skeleton(B);g.updateMatrixWorld(true);sk.calculateInverses();
  const cache={},rosto=pintarRosto(A,nome);
  for(const[k,m]of Object.entries(M)){let mt=cache[m.mat]||(cache[m.mat]=(MAT[m.mat]||MAT.roupa)());if(nome==='menina'&&m.mat==='cabelo')mt=cache.fios||(cache.fios=fiosCabelo(MAT.cabelo()));if(nome==='menina'&&k==='camisola')mt=coracoes(MAT.roupa());if(k==='sobre')mt=brasao(MAT.roupa(),A.emb);if(m.mat==='sobre'&&k!=='sobre')mt=MAT.roupa();if((A.band&&A.band[k])||A.pad)mt=barras((MAT[m.mat]||MAT.roupa)(),k,(A.band||{})[k],A.pad);if(k==='cabeca'){mt=MAT.pele();mt.onBeforeCompile=s=>{s.uniforms.tR={value:rosto};s.vertexShader='varying vec2 vR;varying float vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=uv;vF=smoothstep(.0,.035,position.z);');s.fragmentShader='varying vec2 vR;varying float vF;uniform sampler2D tR;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{vec4 r=texture2D(tR,vR);diffuseColor.rgb=mix(diffuseColor.rgb,r.rgb/max(r.a,.001),r.a*vF);}')}}const s=new THREE.SkinnedMesh(m.geo,mt);s.bind(sk,new THREE.Matrix4());s.castShadow=true;s.receiveShadow=true;s.frustumCulled=false;s.name=k;g.add(s)}
  // olhos, pálpebras e óculos presos à cabeça
  const H=V(A.H).sub(V(J.neck)),hs=A.hs,cab=B[2],o=new THREE.Group();o.position.copy(H);o.scale.setScalar(hs);cab.add(o);
  const hi=A.olho,me=nome==='menina'||!!hi,r=hi?hi.r:me?.0240:.0236,ot=iris(A.olhos),om=new THREE.MeshPhysicalMaterial({map:ot,roughness:.12,clearcoat:1,clearcoatRoughness:.05}),og=new THREE.SphereGeometry(r,28,20);
  // projeta a íris de frente
  const u=og.attributes.uv,p=og.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,.5+p.getX(i)/r*.5*(hi?1.02:me?1.12:1)*(p.getZ(i)>0?1:3),.5+p.getY(i)/r*.5*(hi?1.02:me?1.12:1));
  const pm=new THREE.MeshStandardMaterial({color:lin(A.pele).multiply(new THREE.Color(.97,.89,.86)),roughness:.6}),ci=new THREE.MeshStandardMaterial({color:0x1c120d,roughness:.8,side:2});const olhos=[],pal=[];
  for(const s of[1,-1]){const x=(hi?hi.x:me?.0375:.0410)*s,y=hi?hi.y:-.004,z=hi?hi.z:me?.0665:.0728;const e=new THREE.Mesh(og,om);e.position.set(x,y,z);o.add(e);olhos.push(e);
    const P=new THREE.Group();P.position.set(x,y,z);const l=new THREE.Mesh(new THREE.SphereGeometry(r*(hi?1.04:me?1.02:1.055),28,12,0,Math.PI*2,0,Math.PI/2),pm);P.add(l);
    // pestanas: faixa curva na margem da pálpebra
    const n=18,vp=[],ix=[],L=nome==='menina'?.0044:A.pestanas?.0058:.0030;for(let i=0;i<=n;i++){const a=(-.42+1.84*i/n-.0)*Math.PI/1.0*.5+ .0,c=Math.cos(a+.21-.0),q=Math.sin(a+.21);const R=r*1.06,ab=(s>0?c:-c);const k=(.5+.9*Math.max(0,s*ab));vp.push(ab*R,0,q*R, ab*(R+L*.7*k),.0018+L*.45*k,q*(R+L*k));if(i<n){const t=i*2;ix.push(t,t+1,t+2,t+2,t+1,t+3)}}
    const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(vp,3));cg.setIndex(ix);cg.computeVertexNormals();if(!me)P.add(new THREE.Mesh(cg,ci));o.add(P);pal.push(P);
    const b=new THREE.Mesh(new THREE.SphereGeometry(r*1.045,24,10,0,Math.PI*2,Math.PI/2,Math.PI/2),pm);b.position.set(x,y,z);b.rotation.x=.50;if(!me)o.add(b);}
  if(A.oculos){const m=new THREE.MeshStandardMaterial({color:0x3a2a22,roughness:.35,metalness:.3}),v=new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.12,roughness:.02,depthWrite:false});for(const s of[1,-1]){const a=new THREE.Mesh(new THREE.TorusGeometry(.030,.0021,8,30),m);a.position.set(.0410*s,-.006,.1105);a.rotation.y=.16*s;const d=new THREE.Mesh(new THREE.CircleGeometry(.029,24),v);d.position.copy(a.position);d.rotation.copy(a.rotation);const h=new THREE.Mesh(new THREE.CylinderGeometry(.0018,.0018,.11,6).rotateX(Math.PI/2),m);h.position.set(.0905*s,.001,.052);h.lookAt(new THREE.Vector3(.112*s,.004,-.004));h.rotation.set(0,-.36*s+Math.PI,0);o.add(a,d,h)}const p=new THREE.Mesh(new THREE.TorusGeometry(.011,.0019,6,12,Math.PI),m);p.position.set(0,-.006,.113);o.add(p)}
  const P={g,B,olhos,pal,cab,A,t:Math.random()*9,pisca:2+Math.random()*3,fase:0,vel:0,acenar:0,falar:0,olhar:null,rab:{x:0,z:0,vx:0,vz:0,ry:0},alt:J.head[1]+.13};
  P.sk=sk;P.cabO=o;P.ac=[];if(A.ac)adornar(P,A.ac);P.anima=(dt,vel,mais={})=>animaPessoa(P,dt,vel,mais);return P;
}
const Q=new THREE.Vector3();
function animaPessoa(P,dt,vel,m){
  const B=P.B;P.t+=dt;P.vel+=(vel-P.vel)*Math.min(1,dt*9);const v=P.vel,a=Math.min(1,v/1.6),c=Math.min(1,Math.max(0,(v-2.4)/2.6)),t=P.t;
  P.fase+=dt*(v<.05?0:(4.2+v*1.75));const f=P.fase,s=Math.sin(f),k=Math.cos(f);
  const pas=a*(.55+.35*c),ab=.30;
  B[0].position.y=P.y0??(P.y0=B[0].position.y);B[0].position.y+=-.012*a+Math.abs(k)*.028*a*(1+c*1.2)-.006;
  B[0].rotation.set(.03*a+.10*c,s*.09*a,k*.03*a);B[1].rotation.set(.04*a+.12*c+Math.sin(t*1.7)*.010,-s*.16*a,0);
  B[7].rotation.x=-s*pas-.05*c;B[9].rotation.x=s*pas-.05*c;
  B[8].rotation.x=Math.max(0,Math.cos(f)*(-1))*(.7+.7*c)*a*0+ (.12+Math.max(0,Math.sin(f+2.2))*(.85+.55*c))*a;B[10].rotation.x=(.12+Math.max(0,Math.sin(f+2.2+Math.PI))*(.85+.55*c))*a;
  B[11].rotation.x=-B[7].rotation.x*.35-.12*a*Math.max(0,s);B[12].rotation.x=-B[9].rotation.x*.35-.12*a*Math.max(0,-s);
  const br=s*(.42+.35*c)*a;B[3].rotation.set(br,0,-ab*.75+Math.sin(t*1.7)*.012);B[5].rotation.set(-br,0,ab*.75-Math.sin(t*1.7)*.012);
  B[4].rotation.set(-.16-.10*a-1.15*c,0,0);B[6].rotation.set(-.16-.10*a-1.15*c,0,0);
  P.falar=Math.max(0,P.falar-dt);P.acenar=Math.max(0,P.acenar-dt);
  if(P.falar>0){const g=Math.min(1,P.falar);B[6].rotation.x-=g*(.75+.35*Math.sin(t*3.1));B[5].rotation.x-=g*.25;B[4].rotation.x-=g*.35*(1+Math.sin(t*2.3+1));}
  if(P.acenar>0){const g=Math.min(1,P.acenar*2);B[5].rotation.set(-.2*g,0,ab*.75+(-2.35-ab*.75)*g);B[6].rotation.set(-.2,0,(-.45+Math.sin(t*10)*.42)*g);}
  if(P.segD){B[5].rotation.set(-.30,0,.16);B[6].rotation.set(-1.28+Math.sin(t*1.7)*.01,0,0)}if(P.segE){B[3].rotation.set(-.25,0,-.20);B[4].rotation.set(-1.18,0,0)}if(P.segD&&!P.segE&&P.falar>0){const g=Math.min(1,P.falar);B[4].rotation.x-=g*(.75+.35*Math.sin(t*3.1));B[3].rotation.x-=g*.25}
  if(m.sentado){B[0].position.y-=.40;B[7].rotation.x=B[9].rotation.x=-1.45;B[8].rotation.x=B[10].rotation.x=1.4}
  let hy=Math.sin(t*.6)*.10*(1-a),hx=Math.sin(t*.9)*.03;
  if(P.olhar){Q.copy(P.olhar);P.g.worldToLocal(Q);const d=Math.hypot(Q.x,Q.z);hy=THREE.MathUtils.clamp(Math.atan2(Q.x,Q.z),-1.0,1.0);hx=THREE.MathUtils.clamp(-Math.atan2(Q.y-P.A.H[1],d),-.5,.45)}
  if(P.falar>0){hx+=Math.sin(t*5.3)*.035;hy+=Math.sin(t*2.1)*.05}
  P.hy=(P.hy||0)+(hy-(P.hy||0))*Math.min(1,dt*5);P.hx=(P.hx||0)+(hx-(P.hx||0))*Math.min(1,dt*5);
  P.cab.rotation.set(P.hx-B[1].rotation.x*.7-B[0].rotation.x*.5,P.hy-B[1].rotation.y*.7,Math.sin(t*.5)*.02);
  // rabo de cavalo com inércia
  const r=P.rab,ax=(-.10-.35*c-.18*a+Math.abs(k)*.22*a-r.x)*70,az=((-s*.28*a-(m.vira||0)*.5)-r.z)*60;r.vx+=(ax-r.vx*7)*dt;r.vz+=(az-r.vz*6)*dt;r.x+=r.vx*dt;r.z+=r.vz*dt;if(P.A.rabo)B[13].rotation.set(THREE.MathUtils.clamp((r.x+.1)*.45,-.35,.12),0,THREE.MathUtils.clamp(r.z*.4,-.25,.1));else B[13].rotation.set(r.x,0,THREE.MathUtils.clamp(r.z,-.8,.8));
  P.pisca-=dt;if(P.pisca<-.16)P.pisca=1.8+Math.random()*4;const fe=P.pisca<0?Math.sin(Math.min(1,-P.pisca/.16)*Math.PI):0;const ab2=P.A.pestanas?-.66:-.54;for(const q of P.pal)q.rotation.x=ab2+fe*1.25;for(const q of P.olhos)q.rotation.set(P.olhar?-.02:Math.sin(t*.7)*.04,Math.sin(t*.43)*.10*(P.olhar?.2:1),0);
}
// ------ lulu da Pomerânia: pelo em camadas
export async function criarCao(camadas=22){
  const M=await lerMalhas('assets/cao.bin');delete M.__meta;const U={uT:{value:0},vento:{value:new THREE.Vector3()},cor:{value:new THREE.Color(1,1,1)},br:{value:new THREE.Vector2(1,.45)}}; // br: brancura do corpo e da cabeça
  const mat=(L,dens,cb)=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.FrontSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{L:{value:L}});
      s.vertexShader='uniform float L,uT;uniform vec3 vento;varying float vK;varying vec3 vB;varying float vC;\n'+s.vertexShader.replace('#include <begin_vertex>',`float cam=float(gl_InstanceID)/${(camadas-1).toFixed(1)};vK=cam;vB=position;vC=uv.x;float cp=L*uv.x;vec3 cai=vec3(0.,-.34,-.12)+vento;vec3 transformed=position+normal*cp*cam+cai*cp*cam*cam*.8+vec3(sin(uT*2.+position.x*30.),0.,cos(uT*1.7+position.y*30.))*cp*cam*cam*.05;`);
      s.fragmentShader='uniform vec3 cor;uniform vec2 br;varying float vK;varying vec3 vB;varying float vC;\nvec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        {vec3 q=vB*${dens.toFixed(1)};vec3 i=floor(q),f=fract(q);float d=9.;float al=0.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c=-1;c<=1;c++){vec3 o=vec3(float(a),float(b),float(c));vec3 r=h3(i+o);vec3 w=o+r-f;float e=dot(w,w);if(e<d){d=e;al=r.x;}}
        float clump=.5+.5*sin(vB.x*70.+sin(vB.y*60.)*2.+vB.z*50.);float alt=mix(.55,1.,al)*mix(.80,1.,clump);
        if(vK>0.&&(vC<.02||vK>alt||sqrt(d)>mix(.72,.18,vK/alt)))discard;
        float bw=br.${cb?'y':'x'}*step(.12,vC);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.93,.925),bw);
        diffuseColor.rgb*=cor*mix(.66+.16*bw,1.10,pow(vK,.75)*step(.12,vC)+(1.-step(.12,vC))*.85)*mix(.86,1.14,al);}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        totalEmissiveRadiance+=vec3(.085,.09,.105)*br.x*step(.12,vC);`);};m.customProgramCacheKey=()=>`cao${dens}${cb}`;return m};
  const parte=(n,L,dens)=>{const b=M[n].geo,g=new THREE.InstancedBufferGeometry();g.index=b.index;for(const k in b.attributes)g.setAttribute(k,b.attributes[k]);g.instanceCount=camadas;const o=new THREE.Mesh(g,mat(L,dens,n==='cabeca'));o.frustumCulled=false;
    const sm=new THREE.Mesh(b,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));sm.castShadow=true;sm.frustumCulled=false;sm.scale.setScalar(1.35);const G=new THREE.Group();G.add(o,sm);o.receiveShadow=false;return G};
  const g=new THREE.Group(),c=new THREE.Group();g.add(c);const corpo=parte('corpo',.046,330);c.add(corpo);
  const cab=new THREE.Group();cab.scale.setScalar(1.14);cab.position.set(0,.292,.080);cab.add(parte('cabeca',.036,400));c.add(cab);
  const cau=new THREE.Group();cau.position.set(0,.268,-.130);cau.add(parte('cauda',.056,290));c.add(cau);
  const P=[];for(const[n,x,z]of[['pernaF',.040,.068],['pernaF',-.040,.068],['pernaT',.042,-.105],['pernaT',-.042,-.105]]){const p=new THREE.Group();p.position.set(x,.127,z);p.add(parte(n,.022,400));c.add(p);P.push(p)}
  const pr=new THREE.MeshPhysicalMaterial({color:0x120a07,roughness:.08,clearcoat:1}),nz=new THREE.MeshStandardMaterial({color:0x17110f,roughness:.32}),li=new THREE.MeshStandardMaterial({color:0xd9606a,roughness:.45}),br=new THREE.MeshBasicMaterial({color:0xffffff});
  for(const s of[1,-1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.0120,20,14),pr);e.position.set(.0275*s,.0495,.0565);const b=new THREE.Mesh(new THREE.SphereGeometry(.0021,8,6),br);b.position.set(.0275*s+.0032,.0540,.0662);cab.add(e,b)}
  const n=new THREE.Mesh(new THREE.SphereGeometry(.0098,16,12),nz);n.scale.set(1.1,.78,.75);n.position.set(0,.0365,.0800);cab.add(n);
  const lg=new THREE.Mesh(new THREE.SphereGeometry(.0088,14,8),li);lg.scale.set(1,.28,1.9);lg.position.set(0,.0150,.070);lg.rotation.x=.42;cab.add(lg);
  // boquinha: risca fina colada ao focinho
  {const F=(x,y)=>new THREE.Vector3(x,y,.0503+.031*Math.sqrt(Math.max(0,1-(x/.0225)**2-((y-.030)/.0185)**2))),tb=pts=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,.0008,6),nz);const l=[];for(const s of[1,-1]){const q=[];for(let i=0;i<=8;i++){const t=i/8;q.push(F(s*.0150*t,.0232-.0040*Math.sin(t*Math.PI*.9)+.0012*t))}l.push(tb(q))}l.push(tb([F(0,.0310),F(0,.0270),F(0,.0232)]));cab.add(...l)}
  // lenço ao pescoço
  const len=new THREE.Mesh(new THREE.TorusGeometry(.081,.0085,10,36),new THREE.MeshStandardMaterial({color:0xc8503c,roughness:.7}));len.rotation.x=1.25;len.position.set(0,.246,.070);const pt=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.004,20).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:0xe9b949,roughness:.3,metalness:.7}));pt.position.set(0,.220,.158);c.add(len,pt);
  const C={g,c,cab,cau,P,lg,len,U,t:0,fase:0,vel:0,modo:'',feliz:0,late:0};
  C.anima=(dt,vel)=>{C.t+=dt;C.vel+=(vel-C.vel)*Math.min(1,dt*10);const v=C.vel,a=Math.min(1,v/1.2),k=Math.min(1,Math.max(0,(v-2)/3)),t=C.t;C.fase+=dt*(6+v*4.2)*(v>.05?1:0);const f=C.fase;U.uT.value=t;U.vento.value.set(0,-.05*Math.sin(f*2)*a,-.55*k-.2*a);
    const s=C.modo==='senta'?1:0;C.s=(C.s||0)+(s-(C.s||0))*Math.min(1,dt*7);const S=C.s;
    c.position.y=Math.abs(Math.sin(f))*.026*a*(1+k)+(C.salto||0);c.rotation.x=-S*.52+Math.sin(f)*.07*k;c.position.z=-S*.03;c.position.y-=S*.018;c.rotation.z=Math.sin(f)*.03*a;
    const am=.75*a+.35*k;P[0].rotation.x=Math.sin(f)*am+S*.50;P[1].rotation.x=Math.sin(f+(k>.5?.5:Math.PI))*am+S*.50;P[2].rotation.x=Math.sin(f+(k>.5?Math.PI:Math.PI))*am-S*.95;P[3].rotation.x=Math.sin(f+(k>.5?Math.PI+.5:0))*am-S*.95;
    for(const i of[2,3]){P[i].position.y=.127-S*.050;P[i].position.z=-.105+S*.05}for(const i of[0,1])P[i].position.y=.127+S*.0;
    const w=C.feliz>0||v<.1?1:.6;cau.rotation.z=Math.sin(t*(C.feliz>0?17:8))*.38*w;cau.rotation.x=.25*k;C.feliz=Math.max(0,C.feliz-dt);
    let hx=S*.42+Math.sin(t*1.1)*.05,hy=Math.sin(t*.53)*.25*(1-a),hz=Math.sin(t*.37)*.10*(1-a);if(C.modo==='fareja'){hx=.75+Math.sin(t*9)*.07;hy=Math.sin(t*2)*.4}
    if(C.olhar){const q=C.olhar.clone();g.worldToLocal(q);hy=THREE.MathUtils.clamp(Math.atan2(q.x,q.z),-1,1);hx=S*.42-THREE.MathUtils.clamp(Math.atan2(q.y-.3,Math.hypot(q.x,q.z)),-.3,.75);hz=Math.sin(t*.8)*.16}
    C.late=Math.max(0,C.late-dt);if(C.late>0)hx-=Math.abs(Math.sin(C.late*14))*.25;
    cab.rotation.x+=(hx-cab.rotation.x)*Math.min(1,dt*8);cab.rotation.y+=(hy-cab.rotation.y)*Math.min(1,dt*6);cab.rotation.z+=(hz-cab.rotation.z)*Math.min(1,dt*6);lg.position.y=.0150+Math.sin(t*11)*.0012;lg.scale.z=1.9+.3*Math.sin(t*11);lg.visible=C.feliz>0||k>.35};
  return C;
}
export async function lerBichos(){const M=await lerMalhas('assets/bichos.bin');delete M.__meta;const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72}),mo=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.25,clearcoat:.6,clearcoatRoughness:.3});const o={};for(const k in M)o[k]=()=>{const q=new THREE.Mesh(M[k].geo,k==='ra'||k==='minhoca'?mo:m);q.castShadow=q.receiveShadow=true;return q};return o}

// troca a roupa da menina pela da época (null: a roupa de hoje)
export async function vestirEpoca(P,nome){
  if(P.roupa===nome)return;P.roupa=nome;for(const o of P.extra||[])o.removeFromParent();P.extra=[];for(const o of P.ac)o.removeFromParent();P.ac=[];
  const base=['camisola','calcas','maos','pernas','botas','mochila'];P.g.traverse(o=>{if(o.isSkinnedMesh&&base.includes(o.name)&&!o.epoca)o.visible=!nome});if(!nome)return;
  const M=await lerMalhas('assets/v_'+nome+'.bin');if(P.roupa!==nome)return;const A=M.__meta;delete M.__meta;
  for(const[k,m]of Object.entries(M)){const mt=k==='sobre'?brasao(MAT.roupa(),A.emb):barras((MAT[m.mat]||MAT.roupa)(),k,(A.band||{})[k],A.pad);const s=new THREE.SkinnedMesh(m.geo,mt);s.bind(P.sk,new THREE.Matrix4());s.castShadow=s.receiveShadow=true;s.frustumCulled=false;s.name=k;s.epoca=nome;P.g.add(s);P.extra.push(s)}
  adornar(P,A.ac||[]);
}
