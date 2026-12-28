// Lê os ficheiros .bin do jogo: cabeçalho JSON seguido de malhas quantizadas.
import * as THREE from 'three';
// os dados binários viajam como texto base64, que qualquer visitante consegue abrir
// a rede de um tablet falha às vezes: tenta três vezes antes de desistir
async function texto(url){for(let i=0;;i++)try{const r=await fetch(url);if(!r.ok)throw Error('Falhou '+url+' '+r.status);return await r.text()}catch(e){if(i>1)throw e;await new Promise(f=>setTimeout(f,600*(i+1)))}}
export async function lerBin(url){const t=await texto(url.replace(/\.bin$/,'.txt'));if(Uint8Array.fromBase64)return Uint8Array.fromBase64(t).buffer;const s=atob(t),n=s.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=s.charCodeAt(i);return a.buffer}
export async function lerMalhas(url){
  const buf=await lerBin(url);
  const n=new DataView(buf).getUint32(0,true), cab=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))), b=4+n, out={};
  for(const [k,h] of Object.entries(cab.m)){
    const g=new THREE.BufferGeometry();
    // posições em coordenadas reais (a quantização é só para o ficheiro)
    const q=new Uint16Array(buf,b+h.p,h.nv*4), p=new Float32Array(h.nv*3), s=h.s/65535;
    for(let i=0;i<h.nv;i++){p[i*3]=q[i*4]*s+h.lo[0];p[i*3+1]=q[i*4+1]*s+h.lo[1];p[i*3+2]=q[i*4+2]*s+h.lo[2];}
    g.setAttribute('position',new THREE.BufferAttribute(p,3));
    const nn=new Int8Array(buf,b+h.n,h.nv*4), nf=new Float32Array(h.nv*3);
    for(let i=0;i<h.nv;i++){nf[i*3]=nn[i*4]/127;nf[i*3+1]=nn[i*4+1]/127;nf[i*3+2]=nn[i*4+2]/127;}
    g.setAttribute('normal',new THREE.BufferAttribute(nf,3));
    if(h.u!==undefined)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(buf,b+h.u,h.nv*2),2));
    if(h.c!==undefined){const c=new Uint8Array(buf,b+h.c,h.nv*4),cf=new Float32Array(h.nv*3),t=new THREE.Color();
      for(let i=0;i<h.nv;i++){t.setRGB(c[i*4]/255,c[i*4+1]/255,c[i*4+2]/255,THREE.SRGBColorSpace);cf[i*3]=t.r;cf[i*3+1]=t.g;cf[i*3+2]=t.b;}
      g.setAttribute('color',new THREE.BufferAttribute(cf,3));}
    if(h.w!==undefined){g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(buf,b+h.w,h.nv*4),4,true));
      g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(buf,b+h.j,h.nv*4),4));}
    g.setIndex(new THREE.BufferAttribute(h.i32?new Uint32Array(buf,b+h.i,h.ni):new Uint16Array(buf,b+h.i,h.ni),1));
    out[k]={geo:g,mat:h.mat,ex:h.ex};
  }
  out.__meta=cab.meta; return out;
}
