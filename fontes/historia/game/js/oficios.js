// Ofícios: cada figurante faz uma tarefa da sua época. As mãos são guiadas até ao sítio certo e a ferramenta segue a mão.
import * as THREE from 'three';
import {mundo,altura,chao,dPoli} from './mundo.js';
const PI=Math.PI,V=(a=[0,0,0])=>new THREE.Vector3(...a);
// ---- ferramentas: a pega fica na origem, o cabo cresce segundo +Y e a parte que trabalha aponta para +Z
const cor=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r}),pe=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,s)=>{const m=new THREE.Mesh(g,cor(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);if(s)m.scale.set(...s);return m};
const cx=(w,h,d,c,...r)=>pe(new THREE.BoxGeometry(w,h,d),c,...r),cl=(a,b,h,c,...r)=>pe(new THREE.CylinderGeometry(a,b,h,9),c,...r),es=(r,c,...q)=>pe(new THREE.SphereGeometry(r,10,8),c,...q),to=(R,r,c,...q)=>pe(new THREE.TorusGeometry(R,r,5,18),c,...q),co=(r,h,c,...q)=>pe(new THREE.ConeGeometry(r,h,9),c,...q);
const MAD=0x8a6238,ESC=0x5e4128,FER=0x8d949a,ACO=0xc9d2d8,PED=0x8f877a,PAL=0xc79a58,BAR=0xb8683f,OUR=0xd9a93a,PAP=0xf2e6c6;
const pano=(w,h,c,x=0,y=0,z=0,rx=0)=>cx(w,h,.012,c,x,y,z,rx);
const F={
 martelo:()=>[cl(.013,.015,.38,MAD,0,.13),cx(.055,.065,.14,FER,0,.32,.01)],
 maco:()=>[cl(.014,.016,.30,MAD,0,.10),cl(.055,.05,.14,ESC,0,.27,0,PI/2)],
 tenaz:()=>[cx(.012,.5,.012,FER,.012,.2,0,0,0,.03),cx(.012,.5,.012,FER,-.012,.2,0,0,0,-.03),cx(.05,.16,.03,0xff7a2a,0,.50)],
 cinzel:()=>[cl(.012,.014,.20,FER,0,.06),cx(.03,.05,.008,ACO,0,.17)],
 pedra:()=>[es(.055,PED,0,.03,.01,0,0,0,[1,1.3,.8])],
 silex:()=>[es(.065,0xb9ab92,0,.02,.02,0,0,0,[.8,1.6,.5])],
 enxada:()=>[cl(.016,.018,1.55,MAD,0,.35),cx(.16,.02,.24,FER,0,1.10,.10)],
 machado:()=>[cl(.015,.018,.85,MAD,0,.28),cx(.03,.13,.20,ACO,0,.64,.07)],
 machadopedra:()=>[cl(.017,.020,.75,MAD,0,.22),es(.065,0x6d7a72,0,.52,.05,0,0,0,[.55,.8,1.9]),cl(.03,.03,.09,PAL,0,.52)],
 foice:()=>[cl(.015,.015,.16,MAD),pe(new THREE.TorusGeometry(.15,.012,4,16,3.6),ACO,.0,.20,.0,0,PI/2,-1.2)],
 feixe:()=>{const g=[];for(let i=0;i<14;i++)g.push(cl(.006,.006,.75,0xd6b04a,Math.cos(i*2.4)*.035,.12,Math.sin(i*2.4)*.035,Math.sin(i*2.4)*.12,0,-Math.cos(i*2.4)*.12),es(.02,0xe0b850,Math.cos(i*2.4)*.075,.50,Math.sin(i*2.4)*.075,0,0,0,[.7,1.9,.7]));return g},
 colher:()=>[cl(.013,.013,.85,MAD,0,.30),es(.05,MAD,0,.74,0,0,0,0,[1,1,.5])],
 pincel:()=>[cl(.008,.008,.20,MAD,0,.06),co(.014,.06,0x7a2a18,0,.18)],
 taca:()=>[es(.075,BAR,0,-.01,.05,0,0,0,[1,.6,1]),cl(.06,.06,.012,0x9a2f1c,0,.03,.05)],
 pena:()=>[cl(.004,.004,.26,0xf4f0e4,0,.06),cx(.035,.16,.004,0xfaf7ee,0,.13)],
 roca:()=>[cl(.010,.012,.95,MAD,0,.05),es(.075,0xf3ecdc,0,.50,0,0,0,0,[1,1.9,1])],
 fuso:()=>[cl(.003,.003,.30,0xf3ecdc,0,.15),cl(.007,.004,.24,MAD,0,.40),es(.035,0xf0e6d0,0,.38,0,0,0,0,[1,1.5,1]),cl(.03,.03,.015,ESC,0,.47)],
 lancadeira:()=>[es(.03,MAD,0,0,.03,0,0,0,[4,.8,.8])],
 flauta:()=>[cl(.011,.011,.42,MAD,0,.12)],
 baqueta:()=>[cl(.008,.008,.30,MAD,0,.10),es(.022,0xe8dcc0,0,.26)],
 trombeta:()=>[cl(.012,.012,1.0,OUR,0,.34),pe(new THREE.CylinderGeometry(.085,.014,.22,14,1,true),OUR,0,.93)],
 serra:()=>[cx(.05,.16,.04,MAD),cx(.004,.66,.11,ACO,0,.40,.02),cx(.03,.66,.03,MAD,0,.40,-.06)],
 mo:()=>[cl(.055,.055,.36,PED,0,.11,0),],
 raspador:()=>[cx(.17,.05,.05,PED,0,.0,.02)],
 lanca:()=>[cl(.013,.015,2.0,MAD,0,.25),co(.028,.18,ACO,0,1.33)],
 espada:()=>[cx(.035,.16,.03,ESC),cx(.16,.025,.035,OUR,0,.09),cx(.04,.78,.012,ACO,0,.49),es(.028,OUR,0,-.09)],
 escudo:()=>[pe(new THREE.CylinderGeometry(.27,.27,.03,22),0x8a2a24,0,0,.09,PI/2),pe(new THREE.CylinderGeometry(.20,.20,.034,20),0xd8b06a,0,0,.092,PI/2),es(.06,ACO,0,0,.11)],
 arco:()=>[pe(new THREE.TorusGeometry(.62,.014,5,24,2.2),ESC,.0,0,-.42,0,-PI/2,-1.1),cl(.003,.003,1.10,0xf3ecdc,0,0,-.14)],
 flecha:()=>[cl(.006,.006,.70,MAD,0,.32),co(.014,.05,FER,0,.69),cx(.05,.07,.004,0xf4f0e4,0,.02)],
 cana:()=>[cl(.006,.016,2.9,0xb8964e,0,1.15),cl(.003,.003,1.7,0xf0ead8,0,2.55,.80,PI/2)],
 espeto:()=>[cl(.008,.010,.85,MAD,0,.30),es(.05,0xb0763f,0,.62,0,0,0,0,[.7,2.2,.9])],
 astrolabio:()=>[to(.10,.012,OUR,0,.15,0),cx(.19,.018,.008,OUR,0,.15,0,0,0,.5),cx(.012,.19,.008,OUR,0,.15),to(.02,.005,OUR,0,.03)],
 balanca:()=>[cx(.34,.012,.012,OUR,0,-.04),cl(.002,.002,.18,OUR,.16,-.13),cl(.002,.002,.18,OUR,-.16,-.13),cl(.06,.05,.014,OUR,.16,-.22),cl(.06,.05,.014,OUR,-.16,-.22)],
 anfora:()=>[pe(new THREE.LatheGeometry([[0,-.30],[.07,-.26],[.14,-.02],[.13,.10],[.05,.22],[.05,.30],[.075,.34]].map(p=>new THREE.Vector2(...p)),14),BAR)],
 bloco:()=>[cx(.24,.32,.22,0xcfc3a8,0,.14,0)],
 tessela:()=>[cx(.035,.035,.035,0x2f6fa0,0,-.02,.02)],
 lenco:()=>[pano(.26,.20,0xfaf6ea,.10,.10,0,.2),pano(.16,.14,0xf2ead8,.24,.16,.02,-.3)],
 bandeira:()=>[cl(.014,.016,2.3,MAD,0,.70),cx(.02,.62,.92,0xf6f3ea,0,1.50,.47),cx(.024,.30,.40,0x2350a0,0,1.50,.47)],
 bandcruz:()=>[cl(.014,.016,2.3,MAD,0,.70),cx(.02,.62,.92,0xf6f3ea,0,1.50,.47),cx(.024,.62,.15,0x2456a8,0,1.50,.40),cx(.024,.15,.92,0x2456a8,0,1.50,.47)],
 cristo:()=>[cl(.014,.016,2.3,MAD,0,.70),cx(.02,.80,.66,0xf6f3ea,0,1.42,.34),cx(.024,.62,.12,0xb3202c,0,1.42,.34),cx(.024,.12,.50,0xb3202c,0,1.42,.34),cx(.026,.05,.22,0xb3202c,0,1.70,.34),cx(.026,.05,.22,0xb3202c,0,1.14,.34),cx(.026,.20,.05,0xb3202c,0,1.42,.10),cx(.026,.20,.05,0xb3202c,0,1.42,.58)],
 bandavis:()=>[cl(.014,.016,2.3,MAD,0,.70),cx(.02,.70,.80,0xb3202c,0,1.46,.41),cx(.024,.44,.50,0xf6f3ea,0,1.46,.41),cx(.028,.20,.22,0x2350a0,0,1.46,.41)],
 aguia:()=>[cl(.014,.016,2.0,MAD,0,.55),cx(.42,.42,.015,0xa32620,0,1.25,.02),es(.06,OUR,0,1.60),cx(.36,.10,.02,OUR,0,1.66)],
 rolo:()=>[cl(.018,.018,.10,PAP,0,.02)],
 tecido:()=>[pano(.34,.46,0x2f6fb0,0,-.20,.02),pano(.34,.05,OUR,0,-.40,.022)],
 fruto:()=>[es(.045,0xe8892b,0,.02,.05)],
 pao:()=>[es(.085,0xc98f4e,0,.02,.05,0,0,0,[1.2,.6,.9])],
 compasso:()=>[cx(.010,.26,.010,OUR,.03,-.10,0,0,0,.24),cx(.010,.26,.010,OUR,-.03,-.10,0,0,0,-.24),es(.016,OUR,0,.03)],
 pa:()=>[cl(.014,.016,1.35,MAD,0,.35),cx(.24,.32,.02,MAD,0,1.12)],
 corda:()=>[cl(.024,.024,.34,PAL,0,.02)],
 roupa:()=>[es(.10,0xf0e8d8,.10,0,.02,0,0,0,[1.7,.6,1])],
 cajado:()=>[cl(.014,.018,1.6,MAD,0,.0)],
 // cargas e peças apoiadas no corpo
 cesta:()=>[cl(.23,.17,.16,PAL,0,.08),to(.23,.015,ESC,0,.16,0,PI/2),...[0,1,2,3,4,5,6].map(i=>es(.07,[0xc8452e,0xe0a030,0x6f9a3a][i%3],Math.cos(i*2.4)*.05*Math.sqrt(i),.18,Math.sin(i*2.4)*.05*Math.sqrt(i)))],
 graos:()=>[cl(.23,.17,.16,PAL,0,.08),to(.23,.015,ESC,0,.16,0,PI/2),es(.20,0xe0c070,0,.13,0,0,0,0,[1,.35,1])],
 pescado:()=>[cl(.25,.19,.13,PAL,0,.07),...[0,1,2,3,4,5].map(i=>es(.05,0xb9c6cf,-.12+i*.05,.15,0,0,.4*i,0,[.6,.5,3]))],
 lenha:()=>[0,1,2,3,4,5,6].map(i=>cl(.035,.035,.8,ESC,((i%3)-1)*.075,.05+(i/3|0)*.07,0,0,0,PI/2)),
 viga:()=>[cl(.055,.065,2.3,MAD,0,0)],
 caixote:()=>[cx(.44,.30,.34,0xb98a5a),cx(.45,.04,.35,ESC,0,.10),cx(.45,.04,.35,ESC,0,-.10)],
 barril:()=>[cl(.17,.17,.46,0xb98a5a,0,0,0,0,0,PI/2),cl(.176,.176,.03,FER,.14,0,0,0,0,PI/2),cl(.176,.176,.03,FER,-.14,0,0,0,0,PI/2)],
 saco:()=>[es(.20,0xcbb58c,0,0,0,0,0,0,[1.5,.8,.9])],
 alaude:()=>[es(.17,0xb9803f,0,0,0,0,0,0,[1,1.25,.5]),cl(.03,.03,.01,0x2a1a10,0,.02,.085,PI/2),cx(.045,.48,.025,ESC,0,.42,.02),cx(.05,.14,.02,ESC,0,.68,-.04,.9)],
 tambor:()=>[cl(.17,.17,.22,0xa8402c,0,0),cl(.172,.172,.02,0xf0e6cf,0,.11),cl(.175,.175,.02,OUR,0,-.09)],
 livro:()=>[cx(.16,.02,.22,PAP,.08,0,0,0,0,.18),cx(.16,.02,.22,PAP,-.08,0,0,0,0,-.18),cx(.34,.012,.24,0x6a2a20,0,-.02)],
 edital:()=>[cx(.36,.50,.008,PAP,0,0),cl(.018,.018,.42,ESC,0,.25,0,0,0,PI/2),cl(.018,.018,.42,ESC,0,-.25,0,0,0,PI/2),...[0,1,2,3,4,5].map(i=>cx(.26,.012,.012,0x4a3a2a,0,.16-i*.055,0)),es(.035,0xb3202c,.09,-.17,0,0,0,0,[1,1,.3])],
 rede:()=>{const g=[];for(let i=0;i<8;i++){const z=.05+i*.085,y=-.02-Math.max(0,i-4)**2*.034;g.push(cl(.007,.007,.8,0xb9a06a,0,y,z,0,0,PI/2))}for(let i=0;i<9;i++)for(let j=0;j<7;j++){const z=.09+j*.085,y=-.02-Math.max(0,j+.5-4)**2*.034;g.push(cx(.010,.010,.10,0xb9a06a,-.4+i*.1,y,z,Math.max(0,j-3.5)*.24))}return g},
 bainha:()=>[cx(.04,.8,.02,ESC,0,-.35)],
};
// ---- tarefas: b apoio do corpo; f ciclos por segundo; c curva (0 suave, 1 pancada, 2 com pausas);
// A e B: D mão direita, E mão esquerda (ou distância ao longo da ferramenta), d direção da ferramenta, e direção da peça da esquerda, t inclinação, r rotação do tronco
export const TAREFAS={
 malha:{b:'passo',f:.75,c:1,m:'martelo',me:'tenaz',A:{D:[-.10,.98,.24],E:[.24,.95,.16],d:[.22,-.22,.9],e:[-.35,-.06,.9],t:.25},B:{D:[-.30,1.52,.12],E:[.24,.95,.16],d:[.1,.95,.2],e:[-.35,-.06,.9],t:.08}},
 lasca:{b:'joelho',f:1,c:1,m:'pedra',me:'silex',A:{D:[-.04,.60,.42],E:[.09,.50,.42],d:[.6,-.7,0],e:[-.2,1,0],t:.42},B:{D:[-.24,.86,.36],E:[.09,.50,.42],d:[.4,-.6,0],e:[-.2,1,0],t:.36}},
 cava:{b:'passo',f:.42,c:1,m:'enxada',A:{D:[-.08,.78,.42],E:-.36,d:[.02,-.62,.78],t:.62},B:{D:[-.12,1.28,.36],E:-.36,d:[.02,.72,.68],t:.10}},
 racha:{b:'passo',f:.45,c:1,m:'machado',A:{D:[-.06,.82,.46],E:-.12,d:[.02,-.52,.84],t:.60},B:{D:[-.10,1.52,.22],E:-.12,d:[.02,.92,-.10],t:.02}},
 derruba:{b:'passo',f:.6,c:1,m:'machadopedra',A:{D:[-.05,1.02,.42],E:-.14,d:[.25,-.10,.95],h:[1,0,0],t:.22,r:.15},B:{D:[-.42,1.34,.16],E:-.14,d:[-.55,.72,.20],h:[1,0,0],t:.10,r:-.40}},
 ceifa:{b:'passo',f:.4,c:0,m:'foice',me:'feixe',A:{D:[.02,.50,.56],E:[.26,.68,.46],d:[.8,-.1,.5],e:[.1,1,.1],t:.86,r:.10},B:{D:[-.46,.60,.44],E:[.26,.68,.46],d:[.2,-.1,.95],e:[.1,1,.1],t:.80,r:-.22}},
 moi:{b:'joelho',f:.55,c:0,m:'mo',A:{D:[-.11,.40,.40],E:[.11,.40,.40],d:[1,0,0],t:.52},B:{D:[-.11,.33,.68],E:[.11,.33,.68],d:[1,0,0],t:.86}},
 raspa:{b:'joelho',f:.6,c:0,m:'raspador',A:{D:[-.05,.20,.44],E:[.07,.22,.42],d:[0,1,.2],h:[0,0,1],t:.80},B:{D:[-.05,.17,.74],E:[.07,.19,.72],d:[0,1,.2],h:[0,0,1],t:1.04}},
 lava:{b:'joelho',f:.6,c:0,m:'roupa',A:{D:[-.10,.34,.42],E:[.10,.34,.42],d:[0,1,0],h:[0,0,1],t:.62},B:{D:[-.10,.28,.68],E:[.10,.28,.68],d:[0,1,0],h:[0,0,1],t:.92}},
 acende:{b:'joelho',f:1.7,c:0,A:{D:[-.035,.42,.40],E:[.035,.42,.52],t:.62},B:{D:[-.035,.42,.52],E:[.035,.42,.40],t:.62}},
 assa:{b:'joelho',f:.22,c:0,m:'espeto',A:{D:[-.14,.52,.34],E:[.16,.40,.26],d:[.05,-.12,.98],t:.25},B:{D:[-.10,.62,.36],E:[.16,.40,.26],d:[.12,-.18,.98],t:.32}},
 mexe:{b:'pe',f:.42,c:0,m:'colher',A:{D:[-.22,1.02,.40],E:[.20,.98,.10],d:[.22,-.95,.20],t:.26},M:{D:[-.04,1.02,.52]},B:{D:[.14,1.02,.40],E:[.20,.98,.10],d:[-.15,-.95,.20],t:.26}},
 pinta:{b:'pe',f:.28,c:0,m:'pincel',me:'taca',A:{D:[-.30,1.34,.46],E:[.20,1.06,.30],d:[0,.12,1],e:[0,1,0],t:0},M:{D:[-.10,1.55,.48]},B:{D:[.12,1.22,.48],E:[.20,1.06,.30],d:[0,.12,1],e:[0,1,0],t:.08}},
 grava:{b:'passo',f:.95,c:1,m:'pedra',me:'cinzel',A:{D:[-.03,1.20,.38],E:[.02,1.18,.44],d:[0,0,1],e:[0,-.05,1],t:.14},B:{D:[-.20,1.32,.16],E:[.02,1.18,.44],d:[0,.3,1],e:[0,-.05,1],t:.10}},
 cinzela:{b:'passo',f:.95,c:1,m:'maco',me:'cinzel',A:{D:[-.18,1.10,.24],E:[.04,1.02,.40],d:[.55,-.05,.75],e:[0,-.45,.9],t:.24},B:{D:[-.34,1.38,.08],E:[.04,1.02,.40],d:[.1,.9,.35],e:[0,-.45,.9],t:.16}},
 calafeta:{b:'passo',f:.85,c:1,m:'maco',me:'cinzel',A:{D:[-.20,1.34,.26],E:[.02,1.36,.44],d:[.45,.15,.80],e:[0,.1,1],t:.05},B:{D:[-.36,1.50,.04],E:[.02,1.36,.44],d:[.1,.95,.1],e:[0,.1,1],t:-.02}},
 mosaico:{b:'joelho',f:.4,c:2,m:'tessela',A:{D:[-.10,.12,.62],E:[.20,.22,.42],d:[0,1,0],h:[0,0,1],t:.96},B:{D:[-.30,.36,.42],E:[.20,.22,.42],d:[0,1,0],h:[0,0,1],t:.70}},
 planta:{b:'joelho',f:.35,c:0,A:{D:[-.12,.14,.58],E:[.12,.14,.58],t:.96},B:{D:[-.20,.32,.46],E:[.20,.32,.46],t:.72}},
 tece:{b:'pe',f:.35,c:2,m:'lancadeira',A:{D:[-.40,1.16,.40],E:[.34,1.10,.42],d:[0,1,0],h:[0,0,1],t:.06,r:-.12},B:{D:[.10,1.16,.44],E:[.42,1.22,.40],d:[0,1,0],h:[0,0,1],t:.06,r:.10}},
 fia:{b:'pe',f:.30,c:0,m:'fuso',me:'roca',A:{D:[-.14,1.30,.30],E:[.20,1.12,.24],d:[0,-1,0],e:[.1,1,.05],t:.03},B:{D:[-.18,.98,.30],E:[.20,1.12,.24],d:[0,-1,0],e:[.1,1,.05],t:.05}},
 escreve:{b:'senta',f:.5,c:0,m:'pena',A:{D:[-.22,.80,.40],E:[.20,.78,.36],d:[-.25,.9,-.35],t:.30},B:{D:[.02,.80,.40],E:[.20,.78,.36],d:[-.25,.9,-.35],t:.30}},
 le:{b:'senta',f:.16,c:2,x:[['livro',[0,.80,.36],[0,.86,-.5],[0,-.5,-.86]]],A:{D:[-.16,.76,.36],E:[.16,.76,.36],t:.18},B:{D:[.08,.90,.36],E:[.16,.76,.36],t:.18}},
 traca:{b:'passo',f:.3,c:0,m:'compasso',A:{D:[-.22,1.03,.44],E:[.24,.90,.36],d:[0,1,0],t:.42},M:{D:[-.06,1.03,.58]},B:{D:[.08,1.03,.44],E:[.24,.90,.36],d:[0,1,0],t:.42}},
 flauta:{b:'pe',f:.5,c:0,m:'flauta',A:{D:[-.05,1.24,.32],E:[.04,1.34,.24],d:[.12,.72,-.62],t:.02,r:-.14},B:{D:[-.05,1.28,.33],E:[.04,1.38,.25],d:[.12,.72,-.62],t:.0,r:.14}},
 alaude:{b:'senta',f:1.1,c:0,x:[['alaude',[-.04,.80,.24],[.88,.42,.0],[0,0,1]]],A:{D:[-.10,.72,.36],E:[.40,1.02,.24],t:.10,r:-.05},B:{D:[-.10,.86,.36],E:[.36,1.00,.24],t:.10,r:.05}},
 tambor:{b:'pe',f:1.0,c:0,m:'baqueta',me:'baqueta',x:[['tambor',[0,.98,.30],[0,1,.12]]],A:{D:[-.20,1.18,.18],E:[.26,1.42,.20],d:[.45,-.12,.6],e:[-.2,.7,.6]},B:{D:[-.26,1.42,.20],E:[.20,1.18,.18],d:[.2,.7,.6],e:[-.45,-.12,.6]}},
 trombeta:{b:'pe',f:.25,c:2,m:'trombeta',A:{D:[-.06,1.46,.26],E:[.08,1.34,.10],d:[0,.12,1],t:-.04,r:-.18},B:{D:[-.06,1.48,.26],E:[.08,1.36,.10],d:[0,.26,1],t:-.12,r:.18}},
 puxa:{b:'puxa',f:.42,c:0,m:'corda',A:{D:[-.10,1.02,.62],E:[-.08,1.02,.40],d:[0,.06,1],t:.10},B:{D:[-.10,.92,.30],E:[-.08,.92,.14],d:[0,.06,1],t:-.16}},
 reboca:{b:'reboca',f:.42,c:0,m:'corda',A:{D:[-.16,1.18,.34],E:[-.14,1.26,.14],d:[0,-.1,-1],t:.10},B:{D:[-.16,1.12,.42],E:[-.14,1.22,.22],d:[0,-.1,-1],t:.26}},
 serra:{b:'passo',f:.8,c:0,m:'serra',A:{D:[-.12,.98,.34],E:[.24,.84,.46],d:[0,-.28,.95],t:.40},B:{D:[-.12,1.10,.04],E:[.24,.84,.46],d:[0,-.28,.95],t:.34}},
 semeia:{b:'passo',f:.32,c:2,x:[['graos',[.24,.86,.22],[0,1,0]]],A:{D:[.10,1.04,.30],E:[.42,.96,.26],t:.12,r:.12},B:{D:[-.62,1.10,.30],E:[.42,.96,.26],t:.05,r:-.30}},
 amassa:{b:'passo',f:.65,c:0,A:{D:[-.10,.98,.30],E:[.10,.98,.30],t:.26},B:{D:[-.10,.92,.52],E:[.10,.92,.52],t:.50}},
 forno:{b:'passo',f:.24,c:2,m:'pa',A:{D:[-.10,1.02,.20],E:-.36,d:[.02,-.03,1],t:.16},B:{D:[-.10,1.02,.48],E:-.36,d:[.02,-.03,1],t:.36}},
 vende:{b:'pe',f:.24,c:2,m:'fruto',A:{D:[-.22,1.02,.36],E:[.24,.98,.34],d:[0,1,0],h:[0,0,1],t:.20},B:{D:[-.12,1.32,.52],E:[.30,1.12,.42],d:[0,1,0],h:[0,0,1],t:.06}},
 mostra:{b:'pe',f:.22,c:2,m:'tecido',A:{D:[-.20,1.18,.36],E:[.24,1.02,.32],d:[0,1,0],h:[0,0,1],t:.10},B:{D:[-.10,1.48,.46],E:[.14,1.46,.46],d:[0,1,0],h:[0,0,1],t:.0}},
 compra:{b:'pe',f:.24,c:2,x:[['cesta',[.26,.80,.12],[0,1,0]]],A:{D:[-.16,1.06,.24],E:[.28,.98,.14],t:.04},B:{D:[-.06,1.18,.50],E:[.28,.98,.14],t:.14}},
 pesa:{b:'pe',f:.35,c:0,m:'balanca',A:{D:[-.10,1.36,.40],E:[.18,1.02,.38],d:[.12,1,0],h:[0,0,1],t:.06},B:{D:[-.10,1.32,.40],E:[.18,1.12,.40],d:[-.12,1,0],h:[0,0,1],t:.10}},
 luta:{b:'passo',f:.55,c:1,m:'espada',me:'escudo',A:{D:[-.12,1.24,.44],E:[.24,1.18,.34],d:[.30,.30,.85],e:[0,1,0],he:[0,0,1],t:.12,r:.20},B:{D:[-.38,1.50,.10],E:[.20,1.24,.38],d:[-.15,.95,-.10],e:[0,1,0],he:[0,0,1],t:.0,r:-.28}},
 arco:{b:'lado',f:.26,c:1,m:'flecha',me:'arco',A:{D:[.24,1.42,.12],E:[.64,1.42,.10],d:[1,0,0],e:[0,1,0],he:[1,0,0],r:.35},B:{D:[-.14,1.44,.12],E:[.64,1.42,.10],d:[1,0,0],e:[0,1,0],he:[1,0,0],r:.20}},
 guarda:{b:'pe',f:.12,c:2,seg:1,A:{r:-.10},B:{r:.10},ca:.55},
 vigia:{b:'pe',f:.12,c:2,m:'lanca',ca:-.02,A:{D:[-.34,1.16,.20],E:[.29,.88,.05],d:[0,1,0],h:[0,0,1],r:-.12},B:{D:[-.34,1.16,.20],E:[.29,.88,.05],d:[0,1,0],h:[0,0,1],r:.12}},
 estandarte:{b:'pe',f:.3,c:0,m:'aguia',A:{D:[-.20,1.22,.26],E:-.24,d:[-.04,1,.02],h:[0,0,1],r:-.08},B:{D:[-.20,1.26,.26],E:-.24,d:[.05,1,.02],h:[0,0,1],r:.08}},
 agita:{b:'pe',f:.45,c:0,m:'bandeira',A:{D:[-.16,1.18,.30],E:-.22,d:[-.42,.95,.10],h:[-.2,0,1],r:-.16},B:{D:[-.10,1.22,.32],E:-.22,d:[.40,.95,.10],h:[-.2,0,1],r:.16}},
 mede:{b:'pe',f:.16,c:2,m:'astrolabio',A:{D:[-.06,1.62,.34],E:[.10,1.34,.30],d:[0,-1,0],h:[0,0,1],t:-.06},B:{D:[-.06,1.70,.32],E:[.04,1.52,.30],d:[0,-1,0],h:[0,0,1],t:-.14}},
 reza:{b:'joelho',f:.10,c:2,A:{D:[-.025,.72,.34],E:[.025,.72,.34],t:.08},B:{D:[-.025,.64,.38],E:[.025,.64,.38],t:.40}},
 salat:{b:'joelho',f:.09,c:2,A:{D:[-.14,.62,.26],E:[.14,.62,.26],t:.06},B:{D:[-.20,.08,.66],E:[.20,.08,.66],t:1.22}},
 rede:{b:'senta',f:.5,c:0,m:'lancadeira',x:[['rede',[0,.62,.12],[0,1,0],[0,0,1]]],A:{D:[-.08,.68,.40],E:[.14,.68,.40],d:[0,1,0],h:[0,0,1],t:.26},B:{D:[-.30,.92,.34],E:[.14,.72,.40],d:[0,1,0],h:[0,0,1],t:.20}},
 cose:{b:'senta',f:.55,c:0,x:[['roupa',[-.10,.60,.34],[0,1,0],[0,0,1]]],A:{D:[-.04,.68,.36],E:[.10,.68,.36],t:.24},B:{D:[-.34,.94,.30],E:[.10,.70,.36],t:.18}},
 oleiro:{b:'senta',f:.24,c:0,A:{D:[-.14,.70,.46],E:[.14,.70,.46],t:.26},B:{D:[-.085,.92,.46],E:[.085,.92,.46],t:.18}},
 verte:{b:'pe',f:.18,c:2,m:'anfora',A:{D:[-.14,1.08,.32],E:[.12,1.00,.32],d:[0,1,.12],t:.05},B:{D:[-.14,1.16,.38],E:[.12,1.14,.32],d:[.0,-.20,.95],t:.20}},
 assenta:{b:'passo',f:.26,c:2,m:'bloco',A:{D:[-.15,.72,.50],E:[.15,.72,.50],d:[1,0,0],t:.62},B:{D:[-.15,1.04,.34],E:[.15,1.04,.34],d:[1,0,0],t:.10}},
 aclama:{b:'pe',f:.75,c:0,m:'lenco',A:{D:[-.32,1.62,.16],E:[.30,1.50,.18],d:[0,1,0],t:.0},B:{D:[-.30,2.00,.04],E:[.34,1.92,.04],d:[-.3,1,0],t:-.08}},
 aplaude:{b:'pe',f:1.5,c:0,A:{D:[-.03,1.34,.38],E:[.03,1.34,.38],t:.0},B:{D:[-.24,1.40,.32],E:[.24,1.40,.32],t:-.02}},
 pregoa:{b:'pe',f:.2,c:2,x:[['edital',[0,1.34,.46],[0,.97,-.2],[0,0,1]]],ca:-.25,A:{D:[-.20,1.34,.42],E:[.20,1.34,.42],r:-.0},B:{D:[-.20,1.36,.42],E:[.20,1.36,.42],r:.0}},
 pesca:{b:'pe',f:.18,c:2,m:'cana',A:{D:[-.10,1.02,.34],E:-.30,d:[0,.36,.93],h:[0,-1,0],t:.0},B:{D:[-.10,1.14,.30],E:-.30,d:[0,.62,.78],h:[0,-1,0],t:-.08}},
 // quem anda leva sempre alguma coisa
 lcesta:{b:'pe',anda:1,x:[['cesta',[0,1.70,-.01],[0,1,0]]],A:{D:[-.24,1.74,.04],E:[.30,.92,.05]}},
 lpescado:{b:'pe',anda:1,x:[['pescado',[0,1.70,-.01],[0,1,0]]],A:{D:[-.24,1.72,.04],E:[.30,.92,.05]}},
 llenha:{b:'pe',anda:1,x:[['lenha',[0,1.00,.30],[0,1,0]]],A:{D:[-.20,.99,.30],E:[.20,.99,.30]}},
 lviga:{b:'pe',anda:1,x:[['viga',[-.21,1.50,.05],[0,.03,1]]],A:{D:[-.20,1.58,.22],E:[.26,.90,.05]}},
 lcaixote:{b:'pe',anda:1,x:[['caixote',[0,1.08,.36],[0,1,0]]],A:{D:[-.23,1.00,.34],E:[.23,1.00,.34]}},
 lbarril:{b:'pe',anda:1,x:[['barril',[0,1.10,.34],[0,1,0]]],A:{D:[-.20,1.00,.34],E:[.20,1.00,.34]}},
 lsaco:{b:'pe',anda:1,x:[['saco',[-.16,1.56,-.04],[0,1,0]]],A:{D:[-.28,1.52,.14],E:[.28,.90,.05],t:.12}},
 lanfora:{b:'pe',anda:1,x:[['anfora',[0,1.24,.24],[.35,.95,.0]]],A:{D:[-.12,1.08,.36],E:[.12,1.22,.36]}},
 lguarda:{b:'pe',anda:1,seg:1,A:{}},
};
// só nas cenas históricas: atirar a lança, montar a cavalo, esconder-se e dar o sinal
Object.assign(TAREFAS,{
 atira:{b:'passo',f:.42,c:1,m:'lanca',A:{D:[-.10,1.40,.50],E:[.34,1.20,.34],d:[.02,.04,1],t:.26,r:.24},B:{D:[-.40,1.66,-.02],E:[.30,1.36,.40],d:[.04,.16,1],t:-.06,r:-.34}},
 espreita:{b:'joelho',f:.16,c:2,m:'lanca',A:{D:[-.26,.62,.34],E:[.16,.50,.40],d:[.02,.30,1],t:.40},B:{D:[-.26,.70,.34],E:[.16,.54,.40],d:[.06,.36,1],t:.24}},
 monta:{b:'monta',anda:1,m:'lanca',A:{D:[-.34,1.10,.16],E:[.10,1.14,.34],d:[.02,.10,1],t:.10}},
 montaesp:{b:'monta',f:.5,c:1,m:'espada',A:{D:[-.40,1.26,.42],E:[.10,1.14,.34],d:[-.1,.25,1],t:.14},B:{D:[-.42,1.74,.08],E:[.10,1.14,.34],d:[-.1,1,-.05],t:.0}},
 montacruz:{b:'monta',anda:1,m:'bandcruz',A:{D:[-.32,1.22,.22],E:[.10,1.14,.34],d:[0,1,.05],h:[-.2,0,1],t:.04}},
 montaavis:{b:'monta',anda:1,m:'bandavis',A:{D:[-.32,1.22,.22],E:[.10,1.14,.34],d:[0,1,.05],h:[-.2,0,1],t:.04}},
 lbandeira:{b:'pe',anda:1,m:'bandeira',A:{D:[-.18,1.20,.28],E:-.22,d:[0,1,.10],h:[-.2,0,1]}},
 lcruz:{b:'pe',anda:1,m:'bandcruz',A:{D:[-.18,1.20,.28],E:-.22,d:[0,1,.10],h:[-.2,0,1]}},
 lcristo:{b:'pe',anda:1,m:'cristo',A:{D:[-.18,1.20,.28],E:-.22,d:[0,1,.10],h:[-.2,0,1]}},
 lavis:{b:'pe',anda:1,m:'bandavis',A:{D:[-.18,1.20,.28],E:-.22,d:[0,1,.10],h:[-.2,0,1]}},
 laguia:{b:'pe',anda:1,m:'aguia',A:{D:[-.18,1.20,.28],E:-.24,d:[0,1,.03],h:[0,0,1]}},
 llanca:{b:'pe',anda:1,m:'lanca',A:{D:[-.30,1.10,.24],E:[.28,1.02,.30],d:[.05,.30,1],t:.12}},
 lespada:{b:'pe',anda:1,m:'espada',me:'escudo',A:{D:[-.36,1.36,.20],E:[.24,1.18,.34],d:[-.1,.95,.25],e:[0,1,0],he:[0,0,1],t:.10}},
 livre:{b:'pe',anda:1,A:{D:[-.29,.88,.05],E:[.29,.88,.05]}},
 assina:{b:'passo',f:.5,c:0,m:'pena',A:{D:[-.20,.96,.44],E:[.22,.92,.38],d:[-.25,.9,-.35],t:.36},B:{D:[.02,.96,.44],E:[.22,.92,.38],d:[-.25,.9,-.35],t:.36}},
 aponta:{b:'pe',f:.2,c:2,A:{D:[-.34,1.36,.52],E:[.26,.92,.10],r:-.10},B:{D:[-.18,1.44,.58],E:[.26,.92,.10],r:.12}},
 empurra:{b:'reboca',f:.42,c:0,A:{D:[-.16,1.06,.46],E:[.16,1.06,.46],t:.30},B:{D:[-.16,1.02,.56],E:[.16,1.02,.56],t:.42}}});
TAREFAS.agitacruz={...TAREFAS.agita,m:'bandcruz'};TAREFAS.agitavis={...TAREFAS.agita,m:'bandavis'};
// ---- corpo
const PERNAS={
 pe:[0,{7:[0,0,.06],9:[0,0,-.06]}],
 passo:[.035,{7:[-.38,0,.05],8:[.22,0,0],9:[.30,0,-.06],10:[.18,0,0]}],
 lado:[.02,{7:[0,0,.18],9:[0,0,-.18]}],
 puxa:[.10,{7:[-.75,0,.05],8:[.40,0,0],9:[-.30,0,-.06],10:[.55,0,0]},-.10],
 reboca:[.07,{7:[-.80,0,.05],8:[.60,0,0],9:[.42,0,-.05],10:[.22,0,0]},.30],
 senta:[.42,{7:[-1.5,0,.10],8:[1.45,0,0],9:[-1.5,0,-.10],10:[1.45,0,0]}],
 monta:[0,{7:[-1.02,0,.46],8:[1.12,0,0],9:[-1.02,0,-.46],10:[1.12,0,0]}],
 joelho:['j',{7:[-.12,0,.06],8:[1.62,0,0],9:[-.12,0,-.06],10:[1.62,0,0],11:[.75,0,0],12:[.75,0,0]},.10]};
const q=new THREE.Quaternion(),qa=new THREE.Quaternion(),mx=new THREE.Matrix4();
function braco(B,i,alvo,mao,polo){ // ombro i, cotovelo i+1
  const o=B[i],c=B[i+1],S=o.getWorldPosition(V()),L1=c.position.length(),L2=mao.length(),d=alvo.clone().sub(S),D=Math.min(d.length(),(L1+L2)*.995);d.normalize();const a=(L1*L1-L2*L2+D*D)/(2*D),h=Math.sqrt(Math.max(0,L1*L1-a*a)),p=polo.clone().addScaledVector(d,-polo.dot(d)).normalize(),C=S.clone().addScaledVector(d,a).addScaledVector(p,h),W=S.clone().addScaledVector(d,D);
  const vira=(b,eixo,dir)=>{b.parent.getWorldQuaternion(q).invert();b.quaternion.setFromUnitVectors(eixo.clone().normalize(),dir.clone().normalize().applyQuaternion(q));b.updateMatrixWorld(true)};
  vira(o,c.position,C.sub(S));const E=c.getWorldPosition(V());vira(c,mao,W.clone().sub(E))}
const orienta=(o,p,d,h)=>{const y=V(d).normalize();let z=V(h||[0,-1,0]);if(Math.abs(z.dot(y)/z.length())>.96)z=V([0,0,1]);z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z);o.position.copy(p);o.quaternion.setFromRotationMatrix(mx.makeBasis(x,y,z))};
const mis=(a,b)=>a===undefined?b:typeof a==='number'?(a+b)/2:a.map((x,i)=>(x+b[i])/2);
export const nPoses=t=>TAREFAS[t].B?3:1;
// põe a personagem na tarefa; u: 0 = A, 1 = meio, 2 = B
export function posar(P,nome,u){
  const T=TAREFAS[nome],B=P.B,A=T.A,Z=T.B||A;let K=u===0?A:u===2?Z:{...Object.fromEntries(Object.keys({...A,...Z}).map(k=>[k,mis(A[k]??(k==='t'||k==='r'?0:Z[k]),Z[k]??(k==='t'||k==='r'?0:A[k]))])),...T.M};if(u===1&&!T.B)K=A;
  const[desce,pn,ax=0]=PERNAS[T.b];B[0].position.y-=desce==='j'?B[10].userData.w.y-.045:desce;for(const i in pn)B[i].rotation.set(...pn[i]);const t=K.t||0,r=K.r||0;B[0].rotation.x=ax;B[1].rotation.set(t*.75,r*.7,0);B[0].rotation.x+=t*.25;for(const i of[7,9])B[i].rotation.x-=B[0].rotation.x;B[0].rotation.y=r*.3;
  if(T.seg){B[3].rotation.set(.05,0,-.20);B[4].rotation.set(-.22,0,0);B[5].rotation.set(-.05,0,.20);B[6].rotation.set(-.22,0,0);if(P.segD){B[5].rotation.set(-.30,0,.16);B[6].rotation.set(-1.28,0,0)}if(P.segE){B[3].rotation.set(-.25,0,-.20);B[4].rotation.set(-1.18,0,0)}B[2].rotation.y=(u-1)*(T.ca||0)*(T.B?1:0)}
  const limpa=[];P.g.updateMatrixWorld(true);if(T.seg)return()=>{};
  for(const o of P.ac)if(P.segD||P.segE)if(o.parent===B[6]||o.parent===B[4]){o.visible=false;o.userData.pai=o.parent;o.removeFromParent();limpa.push(()=>{o.visible=true;o.userData.pai.add(o)})}
  const J=P.A.J,wr=s=>V([s*J.wr[0],J.wr[1],J.wr[2]]).sub(B[s<0?6:4].userData.w),mD=wr(-1),mE=wr(1);const e=J.head[1]/1.52;
  const D=V(K.D),E=typeof K.E==='number'?D.clone().addScaledVector(V(K.d).normalize(),K.E):V(K.E);
  // a mão vai além do pulso: recua o alvo do pulso para a palma ficar na pega
  const pal=(alvo,i)=>{const S=B[i].getWorldPosition(V()),d=alvo.clone().sub(S);return alvo.clone().addScaledVector(d.normalize(),-.065)};
  braco(B,5,pal(D,5),mD,V([-.55,-1,-.25]));braco(B,3,pal(E,3),mE,V([.55,-1,-.25]));
  const palma=(i,m)=>B[i].localToWorld(m.clone().addScaledVector(m.clone().normalize(),.07));const pD=palma(6,mD),pE=palma(4,mE);P.err=Math.max(pD.distanceTo(D),pE.distanceTo(E));
  const poe=(n,p,d,h)=>{const g=new THREE.Group();g.add(...F[n]());orienta(g,p,d,h);P.g.add(g);g.updateMatrixWorld(true);limpa.push(()=>g.removeFromParent())};
  if(T.m)poe(T.m,pD,K.d,K.h);if(T.me)poe(T.me,pE,K.e,K.he);for(const[n,p,d,h]of T.x||[])poe(n,V(p),d,h||[0,0,1]);
  // olhar para o trabalho
  const L=T.b==='pe'&&T.anda?V([0,1.5,3]):D.clone().add(E).multiplyScalar(.5);B[2].getWorldPosition(qv);const dx=L.x-qv.x,dy=L.y-qv.y-.08,dz=L.z-qv.z;let pitch=Math.atan2(-dy,Math.hypot(dx,Math.max(.12,dz)))*.62;if(T.ca!==undefined&&u===2)pitch=T.ca;B[2].rotation.set(Math.max(-.6,Math.min(.62,pitch-t*.9-ax*.7)),Math.max(-.5,Math.min(.5,Math.atan2(dx,Math.max(.25,dz))*.6-r)),0);
  P.g.updateMatrixWorld(true);return()=>limpa.forEach(f=>f())}
const qv=V();
// ---- objetos de cada ofício, à frente de quem trabalha (+z)
const banco=(o,x=0,z=0)=>{o.cx(.42,.06,.34,'mad',x,.43,z,{c:0xb98a5a});for(const a of[-.16,.16])for(const b of[-.12,.12])o.cl(.022,.028,.42,'mad',x+a,.21,z+b,{n:6,c:0x9a7448})};
const mesa=(o,w,d,h,z,x=0,c=0xc79a68)=>{o.cx(w,.06,d,'mad',x,h-.03,z,{c});for(const a of[-1,1])for(const b of[-1,1])o.cx(.07,h-.05,.07,'mad',x+a*(w/2-.09),(h-.05)/2,z+b*(d/2-.08),{c:0x9a7448});o.col(x,z,w,d)};
const pedraBaixa=(o,z,h=.26,w=.62,d=.56)=>o.esf(.5,'rocha',0,h-.28,z,{s:[w/.9,.62,d/.9],c:0xcfc4b0,n:12,m:8}).colR(0,z,w/2);
const lenhas=(o,x,z,n=6)=>{for(let i=0;i<n;i++)o.cl(.07,.07,.8,'mad',x+((i%3)-1+(i/3|0)*.5)*.15,.07+(i/3|0)*.13,z,{rx:PI/2,n:7,c:0x9a7448});o.colR(x,z,.35)};
const seara=(o,z0,w,d,c=0xe0b84a)=>{for(let i=0;i<w*d*22;i++){const x=(Math.sin(i*12.9898)*43758.5%1)*w/2,z=z0+Math.abs(Math.sin(i*78.233)*12543.7%1)*d,h=.72+.2*Math.sin(i*3.1);o.cl(.004,.008,h,'folha',x,h/2,z,{n:3,c,rx:.08*Math.sin(i),rz:.08*Math.cos(i*1.7)});o.esf(.022,'folha',x,h,z,{n:4,m:3,s:[1,2.6,1],c:0xecc862})}};
// leivas de terra que acompanham o terreno
const regos=(o,z0,w,d)=>{for(let i=0;i<Math.round(d/.55);i++)for(let k=0;k<w/.26;k++){const x=-w/2+.13+k*.26,z=z0+i*.55,[X,Z]=o.mundo(x,z);o.esf(.21,'taipa',x+.03*Math.sin(k*5+i),altura(X,Z)-o.b[1]+.0,z+.03*Math.sin(k*3),{n:7,m:5,s:[1,.42+.12*Math.sin(k*7+i*3),.80],c:[0xb89a7c,0xc4a688,0xa88a6c][(k*3+i)%3]})}};
const PROP={
 malha:(o,k)=>{o.cl(.20,.24,.55,'mad',0,.275,.62,{c:0x8a6a48,n:12});o.cx(.30,.16,.16,'metal',0,.72,.62,{c:0x5a6066}).add(new THREE.ConeGeometry(.07,.26,8),'metal',-.26,.75,.62,{rz:PI/2,c:0x5a6066}).cx(.16,.12,.10,'metal',0,.60,.62,{c:0x4a5056}).colR(0,.62,.3);
  o.em(...o.mundo(1.25,.45),o.b[3],()=>{for(let i=0;i<9;i++)o.esf(.24,'rocha',Math.cos(i*.7)*.42,.16+.28*(i%2),Math.sin(i*.7)*.42,{n:7,m:5,c:0xb8aa98});o.cl(.40,.42,.5,'rocha',0,.25,0,{c:0x9a8c7c});for(let i=0;i<9;i++)o.esf(.09,'luz',Math.cos(i*2.4)*.09*Math.sqrt(i),.52,Math.sin(i*2.4)*.09*Math.sqrt(i),{n:6,m:4,c:0xff7a30});o.colR(0,0,.55).tocha(0,.72,0)})},
 lasca:o=>{for(let i=0;i<16;i++)o.esf(.05,'rocha',Math.cos(i*2.4)*.12*Math.sqrt(i),.02,.55+Math.sin(i*2.4)*.09*Math.sqrt(i),{s:[1,.35,.7],n:5,m:4,c:i%3?0xc9bca6:0x8a7c6a});o.esf(.26,'rocha',.55,.10,.55,{n:9,m:6,c:0xc4b8a4})},
 cava:(o,k)=>{if(k.cova){for(let j=0;j<4;j++){const x=-1.0+(j%2)*1.7+(j>1?.4:0),z=1.05+(j>>1)*1.35;o.cl(.40,.40,.03,'liso',x,.03,z,{c:0x2a1c12,n:14});for(let i=0;i<14;i++)o.esf(.12,'liso',x+Math.cos(i*.45)*.46,.03,z+Math.sin(i*.45)*.46,{n:6,m:4,s:[1.1,.6,1.1],c:i%2?0xa88a64:0x94764f});o.cl(.0,.035,.5,'mad',x,.18,z,{n:6,c:0xc79a68})}return}regos(o,.75,1.9,2.6);for(let i=0;i<12;i++)o.esf(.09,'folha',-.75+(i%4)*.5,.12,1.05+(i/4|0)*.55,{n:6,m:4,c:0x6f9a3a})},
 racha:o=>{o.cl(.22,.26,.42,'mad',0,.21,1.02,{c:0x9a7448,n:12}).colR(0,1.02,.26);o.cl(.075,.075,.34,'mad',0,.42,1.02,{rz:PI/2,c:0xd8b07a,n:8});lenhas(o,1.0,.9);lenhas(o,-.95,1.2,5)},
 derruba:o=>{o.cl(.10,.15,1.05,'mad',.10,.52,1.02,{c:0xa08060,n:10}).cl(.02,.10,.12,'mad',.10,1.09,1.02,{c:0xe0bd88,n:10}).colR(.1,1.02,.2);o.viga([1.0,.16,1.4],[3.0,.22,2.6],.13,'mad',{c:0xa08060});for(let i=0;i<14;i++)o.cx(.07,.012,.04,'mad',-.4+(i%5)*.2,.02,.75+(i%4)*.16,{ry:i,c:0xe6c896})},
 ceifa:o=>{seara(o,.72,2.6,2.6);for(let i=0;i<3;i++)o.cl(.10,.17,.75,'colmo',-1.1-i*.42,.37,-.1+i*.35,{n:9,c:0xd6b04a})},
 moi:o=>{o.cx(.40,.14,.66,'rocha',0,.20,.60,{rx:.20,c:0xc9bca6}).cx(.46,.14,.72,'rocha',0,.05,.60,{c:0xa89a86}).colR(0,.6,.34);for(let i=0;i<10;i++)o.esf(.025,'liso',-.10+(i%4)*.06,.27-(i%3)*.012,.58+(i%3)*.07,{n:5,m:4,c:0xe6d29a});o.cesto(.55,0,.45,.18,.16);o.monte('liso',.55,.10,.45,.12,0xd9b45a,.03,18);o.pote(-.55,0,.55,1)},
 raspa:o=>{o.cx(1.5,.03,1.25,'pele',0,.055,.85,{c:0xe0bc92});o.cx(.5,.028,1.7,'pele',0,.055,.85,{c:0xe0bc92});for(const[a,b]of[[-.78,.25],[.78,.25],[-.78,1.45],[.78,1.45]])o.cl(.02,.012,.22,'mad',a,.09,b,{n:5})},
 lava:o=>{o.cx(.62,.10,.74,'rocha',0,.18,.62,{rx:.18,c:0xd8cfc0}).cx(.7,.12,.8,'rocha',0,.04,.62,{c:0xb8ae9e}).colR(0,.62,.38);o.cesto(.72,0,.35,.24,.2);for(let i=0;i<4;i++)o.esf(.13,'pano',.72+(i%2)*.12-.06,.24,.35+(i>1?.1:-.06),{s:[1.2,.6,1],c:[0xf4ead4,0x7fa6c8,0xd98a70,0xf0e2b8][i]});o.tor(.26,.03,'mad',-.68,.22,.5,{rx:PI/2,c:0x8a6238}).cl(.26,.22,.22,'mad',-.68,.11,.5,{c:0xb98a5a}).cl(.24,.24,.01,'agua',-.68,.20,.5,{c:0x5f9ab0})},
 acende:o=>{o.cx(.40,.04,.14,'mad',0,.03,.48,{c:0xb98a5a});o.cl(.010,.012,.56,'mad',0,.30,.48,{n:6,c:0x9a7448});for(let i=0;i<10;i++)o.esf(.05,'colmo',.16+Math.cos(i*2.4)*.07,.03,.62+Math.sin(i*2.4)*.07,{n:5,m:4});for(let i=0;i<8;i++)o.esf(.11,'rocha',Math.cos(i*.8)*.42,.05,1.12+Math.sin(i*.8)*.42,{n:7,m:5,c:0xbeb2a0});lenhas(o,-.72,.7,5)},
 assa:o=>{o.fogueira(0,1.02);o.colR(0,1.02,.5);for(const s of[-1,1])o.cl(.018,.02,.7,'mad',s*.62,.34,1.25,{n:5});o.cl(.012,.012,1.4,'mad',0,.68,1.25,{rz:PI/2,n:5});for(let i=0;i<4;i++)o.esf(.05,'liso',-.36+i*.24,.58,1.25,{s:[.7,2,.8],n:7,m:5,c:0xa86a3c})},
 mexe:(o,k)=>{const c=k.barro?0xa5643f:0x3a3f44;o.esf(.34,k.barro?'liso':'metal',0,.42,.62,{s:[1,.86,1],c,n:16,m:10,t:2.0,rx:PI});o.tor(.33,.03,k.barro?'liso':'metal',0,.56,.62,{rx:PI/2,c}).cl(.31,.31,.02,'liso',0,.52,.62,{c:0xb5702c});for(let i=0;i<6;i++)o.esf(.12,'rocha',Math.cos(i*1.05)*.38,.05,.62+Math.sin(i*1.05)*.38,{n:7,m:5,c:0x9a8c7c});for(let i=0;i<5;i++)o.esf(.07,'luz',Math.cos(i*1.3)*.16,.07,.62+Math.sin(i*1.3)*.16,{n:6,m:4,c:0xff7a30});o.colR(0,.62,.42);o.pote(.72,0,.45,1).cesto(-.75,0,.6,.2,.16);o.monte('liso',-.75,.1,.6,.13,0x8aa84a,.05,10)},
 pinta:o=>painel(o,0),grava:o=>painel(o,1),
 cinzela:(o,k)=>{o.cx(.9,.85,.6,'silhar',0,.42,.92,{c:0xf2e6cc}).col(0,.92,.9,.6);o.cl(.28,.34,.14,'silhar',0,.92,.92,{c:0xfaf0da}).tor(.26,.035,'silhar',0,.98,.92,{rx:PI/2,c:0xfaf0da});for(let i=0;i<8;i++){const a=i*PI/4;o.esf(.055,'silhar',Math.cos(a)*.22,1.02,.92+Math.sin(a)*.22,{n:7,m:5,c:0xfff6e2})}for(let i=0;i<14;i++)o.esf(.045,'silhar',-.7+(i%7)*.2,.02,.5-(i%3)*.12,{s:[1,.5,1],n:5,m:4,c:0xf0e4ca});o.cx(.5,.4,.4,'silhar',.85,.2,.4,{ry:.4,c:0xe6d8bc})},
 mosaico:o=>{const C=[0x2f6fa0,0xb3402c,0xf0e4c8,0x2c2a28,0xd9a93a];for(let i=-7;i<=7;i++)for(let j=0;j<15;j++){const r=Math.hypot(i,j-7);if(r>7.4||j<4&&i>1+j*.4)continue;o.cx(.085,.03,.085,'liso',i*.092,.035,.36+j*.092,{c:C[r<2?4:r<3.2?1:r<4.4?2:r<5.6?0:(i+j)%2?2:3]})}for(let k=0;k<3;k++){o.cesto(.55+k*.02,0,.28-k*.42,.13,.09);o.monte('liso',.55+k*.02,.05,.28-k*.42,.09,C[k],.02,16)}},
 planta:o=>{for(let i=0;i<9;i++)o.esf(.10,'liso',Math.cos(i*.7)*.18,.02,.60+Math.sin(i*.7)*.18,{s:[1,.5,1],n:6,m:4,c:0x6b4a30});pinhoto(o,0,.6,.75);for(const[a,b]of[[-1.1,1.5],[.1,1.8],[1.2,1.4],[1.3,.1],[-1.3,.1]]){for(let i=0;i<6;i++)o.esf(.09,'liso',a+Math.cos(i)*.12,.01,b+Math.sin(i)*.12,{s:[1,.4,1],n:5,m:4,c:0x6b4a30});pinhoto(o,a,b,.7+.25*Math.sin(a*9))}o.cesto(.62,0,.35,.18,.16);pinhoto(o,.62,.35,.45)},
 tece:o=>{for(const s of[-1,1])o.cx(.08,1.9,.08,'mad',s*.72,.95,.66,{c:0x9a7448,rx:.04}).cx(.10,.08,.6,'mad',s*.72,.04,.66,{c:0x9a7448});for(const y of[1.78,.42])o.cl(.045,.045,1.6,'mad',0,y,.66,{rz:PI/2,c:0xb98a5a,n:8});for(let i=0;i<30;i++)o.cl(.004,.004,1.36,'pano',-.58+i*.04,1.10,.62,{n:3,c:0xf4ead4});const C=[0xb3402c,0xf0e2c0,0x2f6fa0,0xe0a83a,0xf0e2c0];for(let i=0;i<12;i++)o.cx(1.2,.045,.022,'pano',0,.50+i*.045,.615,{c:C[i%5]});o.col(0,.66,1.6,.3)},
 fia:o=>{o.cesto(.55,0,.35,.22,.2);for(let i=0;i<7;i++)o.esf(.10,'pano',.55+Math.cos(i*2.4)*.05*Math.sqrt(i),.22,.35+Math.sin(i*2.4)*.05*Math.sqrt(i),{n:8,m:6,c:0xf4eee0})},
 escreve:(o,k)=>{banco(o);mesa(o,1.0,.55,.74,.58);o.cx(.36,.012,.26,'liso',-.06,.752,.50,{c:0xf6ecd0});for(let i=0;i<5;i++)o.cx(.24,.004,.008,'liso',-.06,.760,.42+i*.035,{c:0x4a3a2a});o.cl(.035,.04,.07,'liso',.34,.775,.62,{c:0x2a2622});for(let i=0;i<3;i++)o.cx(.24,.06,.18,'liso',-.36,.77+i*.06,.68,{ry:i*.2,c:[0x7a2a20,0x2f4a70,0x5a6a34][i]})},
 le:o=>{banco(o);o.cl(.05,.05,.02,'liso',.55,.44,.2)&&0;o.cx(.3,.44,.3,'mad',.6,.22,.1,{c:0x9a7448});for(let i=0;i<3;i++)o.cx(.24,.06,.18,'liso',.6,.47+i*.06,.1,{ry:i*.25,c:[0x2f4a70,0x7a2a20,0x5a6a34][i]})},
 traca:o=>{mesa(o,1.5,.85,.88,.78);o.cx(1.1,.012,.66,'liso',0,.89,.74,{c:0xf2e4c0});const L=[[-.4,.55],[-.2,.62],[-.24,.8],[-.05,.92],[.1,.8],[.22,.86],[.4,.7]];for(let i=0;i<L.length-1;i++)o.viga([L[i][0],.9,L[i][1]],[L[i+1][0],.9,L[i+1][1]],.008,'liso',{c:0x2f6f8a,n:4});for(let i=0;i<8;i++){const a=i*PI/4;o.viga([.3,.9,.56],[.3+Math.cos(a)*.12,.9,.56+Math.sin(a)*.12],.004,'liso',{c:0xb3402c,n:3})}o.cl(.02,.02,.5,'liso',-.62,.91,.9,{rz:PI/2,ry:.6,c:0xf6ecd0}).esf(.10,'metal',.62,1.0,.98,{c:0xc9a24a})},
 alaude:o=>banco(o),cose:o=>{banco(o);o.cesto(.5,0,.3,.18,.16);o.monte('pano',.5,.12,.3,.1,0xb3402c,.05,8)},
 tambor:0,
 puxa:0,
 serra:o=>{for(const s of[-1,1]){o.viga([s*.6-.02,0,.36],[s*.6,.78,.60],.03,'mad',{c:0x9a7448});o.viga([s*.6-.02,0,.86],[s*.6,.78,.62],.03,'mad',{c:0x9a7448})}o.cx(1.9,.13,.22,'mad',0,.80,.62,{c:0xe0bd88}).col(0,.62,1.9,.4);for(let i=0;i<14;i++)o.cx(.08,.012,.05,'mad',-.3+(i%5)*.14,.02,.3+(i%4)*.14,{ry:i,c:0xf0d8a8});for(let i=0;i<4;i++)o.cx(1.8,.05,.2,'mad',0,.03+i*.055,1.35,{c:0xd8b07a,ry:.04*i})},
 semeia:o=>regos(o,.8,2.6,3.2),
 amassa:o=>{mesa(o,1.3,.65,.84,.66);for(let i=0;i<3;i++)o.esf(.12,'liso',-.42+i*.0,.90,.62+i*.0,{s:[1.2,.6,1],c:0xf0dfba});o.esf(.13,'liso',0,.89,.58,{s:[1.5,.5,1.1],c:0xf4e6c6});for(let i=0;i<4;i++)o.esf(.10,'liso',.30+(i%2)*.2,.90,.54+(i>>1)*.22,{s:[1.3,.75,1],c:0xc98f4e});o.saco(.95,0,.3,.9,0xe6dcc4)},
 forno:o=>{o.cl(.85,.95,.85,'pedra',0,.42,1.95,{n:16}).esf(.85,'cal',0,.85,1.95,{n:16,m:8,t:PI/2,s:[1,.85,1],c:0xe6c8a0}).colR(0,1.95,.95);o.cx(.62,.44,.3,'liso',0,1.02,1.20,{c:0x2a1c14}).cx(.5,.10,.31,'luz',0,.86,1.20,{c:0xff7a30}).cx(.9,.08,.4,'pedra',0,.80,1.08);mesa(o,.9,.5,.8,.5,1.15);for(let i=0;i<5;i++)o.esf(.11,'liso',.85+i*.15,.87,.42+(i%2)*.18,{s:[1.2,.7,1],c:0xc98f4e});lenhas(o,-1.25,1.1)},
 vende:(o,k)=>{o.em(...o.mundo(0,.85),o.b[3]+PI,()=>o.banca(2.2,...(k.cores||[0xb3402c,0xf4ead4]),()=>0));for(let i=0;i<3;i++){o.cesto(-.68+i*.68,.93,.85,.24,.12);o.monte('liso',-.68+i*.68,1.0,.85,.18,[0xe8892b,0xb3402c,0x7fa63a][i],.05,16)}},
 mostra:(o,k)=>{o.em(...o.mundo(0,.85),o.b[3]+PI,()=>o.banca(2.2,...(k.cores||[0x2f6fa0,0xf4ead4]),()=>0));for(let i=0;i<5;i++)o.cl(.07,.07,.56,'pano',-.78+i*.38,1.0,.85,{rx:PI/2,c:[0xb3202c,0x2f6fa0,0xe0a83a,0x3f7f45,0x7a3f8a][i]}).cl(.07,.07,.56,'pano',-.6+i*.30,1.12,.85,{rx:PI/2,c:[0xf0e2c0,0xb8562c,0x274a7a,0xd98a9a,0xf4ead4][i]})},
 pesa:(o,k)=>{o.em(...o.mundo(0,.85),o.b[3]+PI,()=>o.banca(2.2,...(k.cores||[0xe0a83a,0xf4ead4]),()=>0));for(let i=0;i<4;i++){o.saco(-.78+i*.52,.93,.85,.5,0xd8c49a);o.monte('liso',-.78+i*.52,1.16,.85,.06,[0x5a3420,0xd98a2a,0x8a3a24,0x2c2420][i],.022,14)}},
 arco:o=>{o.em(...o.mundo(8.5,.1),o.b[3]-PI/2,()=>{o.cl(.62,.62,.22,'colmo',0,1.25,0,{rx:PI/2,n:20,c:0xe0c080});for(const[r,c]of[[.5,0xf4ead4],[.36,0x2f6fa0],[.22,0xb3202c],[.08,0xe0a83a]])o.cl(r,r,.23+.02*(.6-r),'liso',0,1.25,0,{rx:PI/2,n:20,c});for(const s of[-1,1])o.viga([s*.5,0,-.3],[s*.25,1.5,-.12],.04,'mad');o.colR(0,0,.5);for(const[a,b]of[[.12,1.35],[-.1,1.2],[.02,1.1]])o.cl(.008,.008,.6,'mad',a,b,.38,{rx:PI/2,n:4})})},
 mede:o=>{o.cx(.6,.8,.45,'mad',.75,.4,.3,{c:0xb98a5a}).colR(.75,.3,.35).cl(.02,.02,.5,'liso',.75,.83,.3,{rz:PI/2,c:0xf6ecd0}).esf(.12,'metal',.75,.93,.36,{c:0xc9a24a})},
 salat:o=>{o.cx(.85,.025,1.5,'pano',0,.05,.42,{c:0x8a2430}).cx(.62,.03,1.24,'pano',0,.05,.42,{c:0xd8a848}).cx(.5,.034,1.1,'pano',0,.05,.42,{c:0x274a7a})},
 rede:o=>{banco(o);o.cesto(.62,0,.2,.26,.2).monte('colmo',.62,.12,.2,.18,0xb9a06a,.06,12);for(let i=0;i<5;i++)o.cl(.05,.05,.04,'mad',-.5+Math.cos(i)*.14,.03,.5+Math.sin(i)*.14,{c:0xd8a060})},
 oleiro:o=>{banco(o);o.cl(.30,.30,.05,'mad',0,.58,.54,{n:20,c:0x9a7448}).cl(.045,.05,.55,'mad',0,.28,.54,{c:0x7a5a38}).cl(.42,.42,.06,'mad',0,.10,.54,{n:20,c:0x9a7448}).colR(0,.54,.4);o.lat([[0,0],[.10,0],[.125,.12],[.10,.24],[.06,.31],[.085,.35]],'liso',0,.605,.54,{c:0xb8683f});for(let i=0;i<5;i++)o.pote(.85+(i%2)*.36,0,-.1+i*.26,.8+.2*(i%3),[0xb8683f,0xa5643f,0xc98a5a][i%3]);o.esf(.2,'liso',-.65,.10,.4,{c:0x8a5638,s:[1.2,.7,1]})},
 verte:(o,k)=>{o.lat([[0,0],[.22,0],[.34,.3],[.30,.55],[.20,.66],[.24,.72]],'liso',0,0,.86,{c:0xa5643f}).colR(0,.86,.34);for(let i=0;i<3;i++)o.anfora(.75+i*.34,0,.55+(i%2)*.2,.9)},
 assenta:(o,k)=>{for(let j=0;j<3;j++)for(let i=0;i<(j===2?2:5);i++)o.cx(.44,.22,.34,'silhar',-1.1+i*.46+(j%2)*.2-(j===2?.12:0),.11+j*.225,.78,{c:(k.cor||[0xf0e4ca,0xe4d6b8,0xf6ecd6])[(i+j)%3]});o.col(-.1,.78,2.5,.4);for(let i=0;i<5;i++)o.cx(.4,.24,.3,'silhar',1.35+(i%2)*.35,.12+(i>2?.24:0),-.3+(i%3)*.4,{ry:i*.4,c:(k.cor||[0xe6d8bc])[0]});o.cl(.30,.26,.2,'mad',-1.2,.10,-.1,{c:0x9a7448}).cl(.27,.27,.02,'liso',-1.2,.20,-.1,{c:0xe8e0d0})},
 calafeta:0,
 pregoa:o=>{o.cx(1.3,.34,1.1,'mad',0,.0,0,{c:0xb98a5a})},
 pesca:o=>{o.cesto(.6,0,.1,.22,.18);for(let i=0;i<5;i++)o.esf(.05,'metal',.6-.1+i*.05,.20,.1,{s:[.6,.5,2.6],ry:i*.5,c:0xb9c6cf,n:7,m:5})},
};
const pinhoto=(o,x,z,h)=>{o.cl(.014,.02,h*.5,'mad',x,h*.25,z,{n:5,c:0x8a6a48});for(let i=0;i<4;i++)o.add(new THREE.ConeGeometry(.20*h*(1.25-i*.24),.34*h,8),'folha',x,h*(.42+i*.17),z,{c:i%2?0x4f8a3c:0x3f7a34})};
function painel(o,g){ // laje de xisto com animais pintados ou gravados
  o.add(new THREE.DodecahedronGeometry(1.0,1),'rocha',0,1.0,1.42,{s:[1.35,1.35,.55],c:0xc8a88c});o.cx(2.0,2.1,.5,'rocha',0,.95,1.26,{rx:-.10,c:0xd2b498}).col(0,1.4,2.3,1.0);
  o.placa(0,1.32,.90,1.7,1.25,(q,W,H)=>{q.clearRect(0,0,W,H);q.lineJoin=q.lineCap='round';const boi=(x,y,s,e)=>{q.save();q.translate(x,y);q.scale(s*e,s);q.beginPath();q.moveTo(-92,-6);q.quadraticCurveTo(-60,-44,-6,-34);q.quadraticCurveTo(38,-52,72,-32);q.lineTo(108,-14);q.quadraticCurveTo(114,2,96,6);q.lineTo(70,4);q.quadraticCurveTo(62,30,48,34);q.lineTo(46,74);q.lineTo(38,74);q.lineTo(34,38);q.quadraticCurveTo(-20,46,-56,32);q.lineTo(-62,74);q.lineTo(-70,74);q.lineTo(-76,28);q.quadraticCurveTo(-98,20,-92,-6);q.moveTo(76,-32);q.quadraticCurveTo(84,-66,112,-60);q.moveTo(66,-34);q.quadraticCurveTo(66,-68,90,-74);if(g){q.strokeStyle='#f6ead6';q.lineWidth=7;q.stroke()}else{q.fillStyle='rgba(150,48,24,.92)';q.fill();q.strokeStyle='#3a1c12';q.lineWidth=6;q.stroke()}q.restore()};boi(W*.32,H*.36,1.15,1);boi(W*.70,H*.66,.95,-1);if(!g){q.fillStyle='rgba(150,48,24,.9)';for(const[a,b]of[[.12,.8],[.86,.2]]){q.beginPath();q.arc(W*a,H*b,20,0,7);q.fill();for(let i=0;i<5;i++){q.save();q.translate(W*a,H*b);q.rotate(-.9+i*.42);q.fillRect(-5,-48,10,36);q.restore()}}}},{transp:1,ry:PI,rx:0});}
// grupos: quem está em cada ofício, relativo ao sítio
const GRUPO={vende:[['vende',0,0,0],['compra',.25,2.05,PI]],mostra:[['mostra',0,0,0],['compra',-.3,2.05,PI]],pesa:[['pesa',0,0,0],['compra',.3,2.05,PI]],luta:[['luta',0,0,0,0],['luta',0,1.25,PI,.5]]};
const RAIO={malha:1.7,pinta:1.9,grava:1.9,vende:2.3,mostra:2.3,pesa:2.3,arco:1.4,forno:2.2,derruba:1.6,cava:1.8,ceifa:1.8,semeia:1.9,assenta:1.8,serra:1.5,traca:1.4,tece:1.3,planta:1.5,assa:1.5,luta:1.6},CZ={vende:.9,mostra:.9,pesa:.9,luta:.6,ceifa:.9,cava:.9,semeia:1.2,forno:1,pinta:.8,grava:.8};
const quina=(c,x,z)=>{if(c.length===3)return Math.hypot(x-c[0],z-c[1])-c[2];const dx=x-c[0],dz=z-c[1],a=Math.abs(dx*c[4]-dz*c[5])+c[2],b=Math.abs(dx*c[5]+dz*c[4])-c[3];return Math.max(a,b)<0?Math.max(a,b):Math.hypot(Math.max(a,0),Math.max(b,0))};
// cena: [ofício, x, z, ângulo, tipo | [tipos], opções]; escolhe o sítio livre mais perto e constrói os objetos
export function arrumarOficios(ep,o,lista,fixos){
  const col=mundo.colisores.slice(),usados=[],gente=[];ep.livre0=ep.livre0||ep.livre||[];
  for(const[n,x0,z0,a,tp,k={}]of lista){const R=k.r??RAIO[n]??1.1,cz=CZ[n]??.4;let bom=null,alt=null,mq=-1e9;
    if(k.fixo)bom=[x0,z0];else for(let i=0;i<420&&!bom;i++){const r=.42*Math.sqrt(i)*1.0,x=x0+Math.cos(i*2.4)*r,z=z0+Math.sin(i*2.4)*r,X=x+Math.sin(a)*cz,Z=z+Math.cos(a)*cz;let s=1e9;
      for(const c of col)s=Math.min(s,quina(c,X,Z)-R);for(const f of fixos)s=Math.min(s,Math.hypot(X-f[0],Z-f[1])-R-(f[2]||1.9)*.55);for(const u of usados)s=Math.min(s,Math.hypot(X-u[0],Z-u[1])-R-u[2]);for(const t of ep.trilhos||[])s=Math.min(s,dPoli(X,Z,t.p)-(t.l||1.4)-R*.72);
      const y=chao(X,Z);let dy=0;for(let j=0;j<6;j++)dy=Math.max(dy,Math.abs(chao(X+Math.cos(j)*R,Z+Math.sin(j)*R)-y));if(y<.2&&!k.agua)s-=9;s-=Math.max(0,dy-.16*R-.12)*12;if(s>=0)bom=[x,z];else if(s>mq){mq=s;alt=[x,z]}}bom=bom||alt;
    const[x,z]=bom;if(mundo.avisoOf&&Math.hypot(x-x0,z-z0)>5)console.log('ofício longe',ep.id,n,x0,z0,'->',x.toFixed(1),z.toFixed(1));usados.push([x+Math.sin(a)*cz,z+Math.cos(a)*cz,R]);const y=k.y??chao(x,z);if(PROP[n]&&!k.nu)o.em(x,z,a,()=>PROP[n](o,k),0,y);
    const L=GRUPO[n]||[[n,0,0,0]],C=Math.cos(a),S=Math.sin(a);L.forEach(([t,dx,dz,da,fa],i)=>{const X=x+dx*C+dz*S,Z=z-dx*S+dz*C;gente.push([Array.isArray(tp)?tp[i%tp.length]:tp,t,X,Z,a+da,{sempre:1,fa,y:n==='pregoa'?y+.17:k.y,of:1,l:k.l}]);if(!k.l)mundo.colisores.push([X,Z,.30])})}
  ep.livre=[...ep.livre0,...usados];mundo.limpos=usados.map(([x,z,R])=>[x,z,R*.72]);mundo.oficios=usados.map((u,i)=>[lista[i][0],...u]);return gente}
