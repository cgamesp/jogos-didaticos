// A vida de cada época: cor do chão, hora do dia, tempo que faz, fundo construído e multidões.
import * as THREE from 'three';
import {mundo,altura,smooth,mix,rd,fbm,dPoli,dentro} from './mundo.js';
import {povoar,roda,fila,solto,casario,fumos,tempo} from './gente.js';
import {arrumarOficios} from './oficios.js';
import {animal} from './objetos.js';
import {casco,caravela,nau,bote,fenicio} from './navios.js';
const PI=Math.PI,H=Math.hypot;
const tinta=(v,c,a)=>{if(a>0){v.tom=c;v.ta=Math.min(1,a)}},campo=(x,z,x0,z0,w,d,a=0)=>{const c=Math.cos(a),s=Math.sin(a),u=(x-x0)*c-(z-z0)*s,q=(x-x0)*s+(z-z0)*c;return Math.min(w/2-Math.abs(u),d/2-Math.abs(q))};
const lanca=(o,x,z,h=2.9,a=.0,c=0xb8bec4)=>{const y=altura(x,z);o.b=[0,0,0,0];o.viga([x,y,z],[x+Math.sin(a)*.25,y+h,z+Math.cos(a)*.25],.018,'mad',{n:4}).add(new THREE.ConeGeometry(.045,.26,4),'metal',x+Math.sin(a)*.26,y+h+.1,z+Math.cos(a)*.26,{c})};
const MODA={};
// ---------------- 1. mapa vivo: pergaminho antigo e viajantes de todas as épocas
MODA.mapa={
  ceu:{sol:[-.50,.50,.52],zen:[.30,.42,.50],hor:[.92,.84,.66],neb:[1.0,.92,.74],cor:[1.0,.80,.50],nuv:.28,fog:[.80,.74,.60],dens:.0026,luz:[1,.90,.70],int:3.3,hem:.7,amb:.55},
  cob:.22,erva:[1.5,1.05,.62],agua:[[.03,.17,.20],[.22,.46,.42]],folhas:[1.05,.95,.72],longe:(x,y,z)=>[.60,.46,.26,y>.4?.9:0],
  pintar(x,z,h,v){const n=rd(x*.22,z*.22);tinta(v,h>5.4?[.42,.29,.17]:h>3.4?[.58,.42,.24]:[.70,.50,.26],(.92-.25*n)*smooth(.2,.8,h))},
  obra(o){caravela(o,-96,30,2.4);nau(o,-92,-34,.6);nau(o,-88,66,1.8);caravela(o,58,40,.3);bote(o,-84,14,1);
    // serpente marinha dos mapas antigos
    o.b=[-97,0,8,.5];for(let i=0;i<4;i++)o.tor(2.3-i*.38,.62-i*.11,'liso',i*4.1-2,-.45,0,{arc:PI,c:i%2?0x2f7a62:0x3a8f70,m:10,n:22});o.viga([-5.2,-.6,0],[-6.6,3.0,0],.55,'liso',{r2:.42,c:0x3a8f70,n:12}).esf(.75,'liso',-7.2,3.3,0,{s:[1.6,.85,.95],c:0x3a8f70});for(const s of[-1,1])o.esf(.16,'liso',-7.3,3.75,s*.45,{c:0xfff3c0}).esf(.08,'liso',-7.42,3.80,s*.53,{c:0x201810}).viga([-6.6,3.8,s*.3],[-6.1,4.7,s*.5],.09,'liso',{r2:.02,c:0xd9a23a});for(let i=0;i<6;i++)o.add(new THREE.ConeGeometry(.22,.7,5),'liso',-6.0+i*.18,3.2-i*.55,0,{c:0xd9a23a,rz:-.9});
    // castelinhos do mapa
    for(const[x,z,c]of[[-52,8,0xe8d8b4],[-58,-32,0xd8cbb4],[-30,18,0xe0b890],[-8,-14,0xe8d8b4],[14,14,0xd8b088],[30,-10,0xe8d8b4],[-44,-14,0xe0c8a0],[-20,-26,0xe8d8b4]]){if(altura(x,z)<.6)continue;o.em(x,z,x,()=>{o.cx(2.6,1.5,2.6,'silhar',0,.5,0,{c});for(const a of[-1,1])for(const b of[-1,1])o.cl(.42,.46,2.4,'silhar',a*1.3,.9,b*1.3,{c,n:10}).cl(.02,.55,.8,'telha',a*1.3,2.5,b*1.3,{n:10});o.cx(1.1,2.9,1.1,'silhar',0,1.2,0,{c}).colR(0,0,1.7)})}},
  oficios:()=>[['mosaico',-59,6,-1.5,'f_romana'],['tece',-60,14,-2,'f_aldea'],['escreve',-59,21,-1.6,'f_frade'],['semeia',-72,24,1.4,'f_povo'],['luta',-60,29,-1.6,'f_soldado'],['mede',-81,10,-1.4,'f_marinheiro'],['alaude',-75,4,.9,'f_mouro'],['lasca',-70,31,1.4,'f_cacador'],['guarda',-66,-5,.6,'f_legiao'],['pregoa',-78,21,1.2,'f_fidalgo']],
  rotas:[['f_mulher lcesta',[[-67.5,18],[-66,22],[-64,28]],1],['f_marinheiro lcaixote',[[-69,10],[-66,2],[-60,-8]],1]]};
// ---------------- 2. Vale do Côa: frio da última Idade do Gelo
MODA.coa={
  ceu:{sol:[-.66,.30,.42],zen:[.26,.36,.52],hor:[.84,.80,.80],neb:[.96,.84,.78],cor:[1.0,.68,.46],nuv:.72,fog:[.72,.75,.80],dens:.0074,luz:[1,.86,.74],int:2.7,hem:1.0,amb:.7},
  cob:.42,erva:[1.25,1.0,.72],altRelva:.8,folhas:[.72,.82,.86],agua:[[.06,.16,.20],[.34,.46,.50]],longe:(x,y,z,r)=>[.80,.86,.96,.95*(1-.5*r)],arv:{n:170,tipos:{pinheiro2:7,betula:2}},
  pintar(x,z,h,v,s){const n=fbm(x*.09,z*.09,3),q=smooth(.02,.16,n+smooth(4,13,h)*.7-smooth(.7,1.4,s)*.35-(H(x-16,z-20)<11?.4:0));tinta(v,[.86,.91,.98],q*(1-v.cam*.5));v.erv*=1-q;if(q<.4)tinta(v,[.40,.31,.21],.55)},
  obra(o){const pele=(x,z,r,s)=>o.em(x,z,r,()=>{const n=9;for(let i=0;i<n;i++){const a=i/n*PI*2+.17,b=(i+1)/n*PI*2+.17,R=1.75*s,A=2.9*s,p=a=>[Math.cos(a)*R,0,Math.sin(a)*R],t=a=>[Math.cos(a)*.16,A,Math.sin(a)*.16];if(i!==2)o.quad(p(b),p(a),t(a),t(b),'pele',{c:[0xffffff,0xe6d2b8,0xd2b490][i%3]});o.viga(p(a),[Math.cos(a)*-.25,A+.5,Math.sin(a)*-.25],.035,'mad',{n:5})}o.colR(0,0,1.7*s)});
    for(const[x,z,r,s]of[[33,14,.6,1.2],[35,24,-.8,1.1],[17,38,2.6,1.2],[4,40,2.0,1.1],[24,-2,-.4,1.1],[14,4,1.1,1.0],[38,36,-2,1.2],[27,31,2.5,1.05]])pele(x,z,r,s);
    o.em(26,14,0,()=>o.fogueira(0,0));o.em(7,34,0,()=>o.fogueira(0,0));
    for(const[k,L]of[['auroque',[[44,-28,1],[48,-24,.6],[39,-30,1.6],[52,-32,2],[46,-36,.8]]],['cavalo',[[16,-62,1.9],[22,-66,1.7],[28,-60,2.1],[34,-65,1.8],[40,-58,2],[12,-68,1.6],[46,-64,2.2]]],['cabra',[[-36,-4,.7],[-38,2,2.4],[-41,-12,1],[-37,-18,2]]]])for(const[x,z,r]of L)animal(o,k,x,z,r)},
  oficios:()=>[['raspa',21,37,-2,'f_cacador'],['lasca',15,30,1.2,'f_cacador'],['acende',26,26,-1.4,'f_cacador'],['assa',18,17,-1.2,'f_cacador'],['pinta',3,16,-2.6,'f_cacador'],['grava',8,-10,1.9,'f_cacador'],['lasca',-6,6,.8,'f_cacador'],['grava',-3,-29,-2.3,'f_cacador'],['guarda',-9,-9,-1.6,'f_cacador'],['raspa',7,-22,-1.6,'f_cacador']],
  rotas:[['f_cacador llenha',[[30,44],[20,30],[12,14],[4,-6]],1],['f_cacador lguarda',[[4,-6],[2,-20],[5,-34]],1,1.2]],fumo:[[17,21,8,.9],[26,14,8,.8],[7,34,8,.8]],tempo:'neve'};
// ---------------- 3. Antas: searas douradas ao pôr do sol
MODA.antas={
  ceu:{sol:[-.74,.27,.34],zen:[.20,.24,.44],hor:[1.0,.66,.40],neb:[1.15,.72,.38],cor:[1.6,.72,.26],nuv:.46,fog:[.86,.60,.40],dens:.0050,luz:[1,.70,.40],int:4.0,hem:.7,amb:.6},
  cob:.95,erva:[3.5,1.18,.42],altRelva:1.55,terra:[1.35,.9,.62],folhas:[.95,.85,.62],longe:(x,y,z)=>[.52,.34,.12,.85],
  pintar(x,z,h,v){const L=[[24,34,26,20,.2],[40,-34,26,26,.4],[-46,14,20,30,-.2],[-44,-34,30,20,.1],[30,64,34,22,0],[-34,62,34,24,.2]];let i=0;for(const f of L){i++;const d=campo(x,z,...f);if(d>0){const r=Math.sin((x*Math.cos(f[4]+1)+z*Math.sin(f[4]+1))*4)*.5+.5;tinta(v,i%3===0?[.24,.12,.06]:i%2?[.72,.46,.13]:[.62,.42,.14],smooth(0,1.2,d)*(.75+.25*r));if(i%3===0)v.erv=0;return}}tinta(v,[.56,.36,.14],.45)},
  obra(o){const cab=(x,z,r,R)=>o.em(x,z,r,()=>{const n=14;for(let i=1;i<n;i++){const a=i/n*PI*2;o.cx(R*.48,1.6,.22,'cal',Math.sin(a)*R,.7,Math.cos(a)*R,{ry:a,c:0xb48a60})}o.cl(R*.93,R*.93,1.8,'janela',0,.6,0,{c:0x241a14,n:14}).cl(.16,R+.65,2.5,'colmo',0,2.65,0,{n:20}).colR(0,0,R+.15)});
    for(const[x,z,r,R]of[[18,40,-2,2.3],[-22,42,2,2.4],[-14,45,2.6,2.2],[13,46,-2.6,2.1],[-25,24,1.6,2.1],[-21,15,1.2,2.0],[28,42,-2,2.2],[-34,46,2.2,2.2],[-38,24,1.4,2.2]])cab(x,z,r,R);
    // paliçada da aldeia
    for(let i=0;i<120;i++){const a=.32+i/119*(PI*2-.64),x=-3+Math.sin(a)*41,z=37+Math.cos(a)*22;if(z<23&&Math.abs(x)<40||z<30)continue;const y=altura(x,z),h=1.9+.3*Math.sin(i*7);o.b=[0,0,0,0];o.viga([x,y-.2,z],[x,y+h,z],.13,'mad',{r2:.05,n:6});if(i%3===0)mundo.colisores.push([x,z,1.2])}
    // arrastar uma pedra grande sobre troncos
    o.em(-35,17,0,()=>{o.lat([[0,0],[.8,.1],[.95,1.4],[.85,3.2],[.5,4.3],[0,4.6]],'rocha',0,.85,2.3,{n:10,rx:-PI/2,s:[1,1,.75],c:0xe4dccd});for(let i=0;i<7;i++)o.cl(.17,.17,2.8,'mad',0,.17,2.4-i*1.15,{rz:PI/2});o.col(0,0,2.2,5);for(const s of[-1,1])o.viga([s*.5,1,-2],[s*.75,1.05,-15],.035,'colmo',{n:5,c:0xe0c890})});
    for(let i=0;i<8;i++)animal(o,'ovelha',30+(i%4)*2.4+i*.3,4+(i>>2)*2.6,i*1.7)},
  oficios:()=>[['ceifa',9,20,-2,'f_aldea'],['ceifa',14,20,-2.4,'f_aldea'],['moi',-7,27,1.3,'f_aldea'],['tece',7,46,-1.9,'f_aldea'],['mexe',-6,38,1.3,'f_aldea',{barro:1}],['derruba',-13,13,1.4,'f_aldea'],['raspa',7,8,-1.6,'f_cacador'],['semeia',-7,1,1.6,'f_aldea'],['grava',-8,-19,-2.4,'f_aldea'],['lasca',6,-12,-1.3,'f_cacador'],...[10.5,7.5,4.5].flatMap(z=>[['reboca',-34.2,z,PI,'f_aldea',{fixo:1}],['reboca',-35.8,z-1,PI,'f_aldea',{fixo:1}]])],
  rotas:[['f_aldea llenha',[[2,48],[0,40],[-2,26],[-1,6]],1],['f_aldea lcesta',[[-1,4],[14,-2],[27,-10]],1]],fumo:[[-5,26,9,.9],[18,40,8,.7,3.5],[-22,42,8,.7,3.5]],tempo:'poalha'};
// ---------------- 4. Castro: névoa e chuva miúda do noroeste
MODA.castro={
  ceu:{sol:[-.50,.55,.50],zen:[.30,.36,.42],hor:[.58,.64,.68],neb:[.70,.75,.78],cor:[.35,.35,.35],nuv:1.25,fog:[.55,.62,.66],dens:.0125,luz:[.86,.93,1],int:1.75,hem:1.5,amb:.95},
  cob:.55,erva:[.46,.72,.62],altRelva:.85,terra:[.66,.62,.42],rocha:[.80,.86,.86],folhas:[.55,.74,.62],agua:[[.03,.10,.12],[.16,.27,.28]],ped:{n:190,max:1.7},longe:(x,y,z)=>[.13,.17,.13,.8],
  pintar(x,z,h,v){const n=fbm(x*.07+4,z*.07,3);if(H(x-4,z+22)<27)tinta(v,[.27,.23,.19],.9);else if(n>.07)tinta(v,[.20,.12,.17],smooth(.07,.17,n)*.7);else if(n<-.10)tinta(v,[.34,.35,.34],.8)},
  obra(o){const casa=(x,z,r,R)=>o.em(x,z,r,()=>{const n=16;for(let i=1;i<n;i++){const a=i/n*PI*2;o.cx(R*.42,2,.42,'xisto',Math.sin(a)*R,.8,Math.cos(a)*R,{ry:a})}o.cx(1.5,.24,.55,'xisto',0,1.9,R*.98,{c:0xe0d8cc}).cl(R*.9,R*.9,2,'janela',0,.7,0,{c:0x1c1714,n:16}).cl(.12,R+.55,2.3,'colmo',0,2.95,0,{n:22,c:0xb8a890}).colR(0,0,R+.25)});
    for(const[x,z,r,R]of[[26.5,-15,-1.6,1.6],[-3,-31,.3,2.0],[-15,-34,.9,2.0],[21,-34,-1,2],[1,-13,.2,1.7],[24,24,-1.2,2.2],[27,33,-1.6,2.3],[20,42,-1.7,2.1],[-8,24,1.4,2.2],[-14,30,1.5,2],[-4,50,2,2.3],[33,17,-1.2,2.2],[29,48,-2,2.2],[-18,18,1.2,2.1],[36,38,-1.8,2.3]])casa(x,z,r,R);
    fenicio(o,-64,10,.9);fenicio(o,-72,50,-.2);bote(o,-40,24,1);bote(o,-37,50,2)},
  oficios:()=>[['racha',16,50,-1.6,'f_lusitano'],['cava',6,46,-1.7,'f_aldea'],['luta',12,33,-1.2,'f_lusitano'],['assenta',0,30,1.3,'f_lusitano'],['mostra',-23,40,2.6,['f_marinheiro','f_lusitano']],['malha',9,-3,-1.7,'f_lusitano'],['fia',-1,-6,1.5,'f_aldea'],['moi',0,-18,1.4,'f_aldea'],['mexe',9,-26,-1.4,'f_aldea',{barro:1}],['tece',0,-31,1.2,'f_aldea']],
  rotas:[['f_marinheiro lanfora',[[9,42],[-10,40],[-24,36.5]],1],['f_lusitano lguarda',[[10,44],[6,28],[4,12],[4,0]],1],['f_aldea lcesta',[[4,-4],[4,-20],[4,-36]],1]],fumo:[[6.5,-24,9,.9],[21,-16,8,.8,3.6],[-15,-34,8,.8,3.6],[24,24,8,.8,3.6],[-8,24,8,.8,3.6],[-4,50,8,.8,3.6],[14,-38,8,.8,3.6]],fumoCor:[.56,.58,.60],tempo:'chuva'};
// ---------------- 5. Roma: cidade grande e cheia
MODA.roma={
  ceu:{sol:[-.42,.72,.42],zen:[.07,.24,.66],hor:[.62,.80,.98],neb:[.90,.93,.95],cor:[1,.82,.58],nuv:.30,fog:[.66,.74,.82],dens:.0036,luz:[1,.95,.84],int:3.9,hem:.7,amb:.6},
  cob:.10,erva:[1.1,1,.6],terra:[1.3,1.12,.9],folhas:[.9,1,.8],agua:[[.03,.17,.18],[.20,.40,.34]],arv:{n:90,onde:(x,z)=>z>50?.5:H(x,z)>108?.6:0},longe:(x,y,z)=>[.44,.40,.22,.7],
  pintar(x,z,h,v){if(h>1.8&&z<34)v.cal=1;else if(z>46&&h>1.8)tinta(v,[.66,.52,.33],.85)},
  obra(o){ // anfiteatro
    const C=[-62,-46],n=26,R=17;for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=(i+.5)/n*PI*2;o.em(C[0]+Math.sin(a)*R,C[1]+Math.cos(a)*R*.86,Math.atan2(Math.sin(a),Math.cos(a)*1.16),()=>{o.parede(R*2*PI/n*.98,4.4,1.1,'silhar',0,j*4.5,0,[[0,.2,2.3,3.3,'volta',j?'janela':0,0x6a5a48]],{c:0xf3e4c8});o.cx(R*2*PI/n,.4,1.5,'silhar',0,j*4.5+4.5,.1,{c:0xfff2da});if(!j)o.col(0,0,4.3,1.4)},0,2.4)}
    for(const x of[-9.5,9.5])for(let i=0;i<3;i++)o.em(x*(1+.0*i),13-i*5.4-0,0,()=>{});
    // colunatas do fórum
    for(const s of[-1,1])o.em(s*17.5,-29,0,()=>{for(let i=0;i<8;i++)o.coluna(4.6,.28,'marm',0,0,-8.4+i*2.4,{cor:1});o.cx(1.1,.6,18.6,'marm',0,4.9,0).cx(4,.25,18.8,'telha',s*1.7,5.5,0,{rz:-s*.22}).cx(.5,5,18.6,'cal',s*3.6,2.4,0,{c:0xe8a878}).cx(.55,1.4,18.7,'liso',s*3.58,.7,0,{c:0x9a3324}).col(s*3.6,0,.6,18.6);for(let i=0;i<8;i++)o.colR(0,-8.4+i*2.4,.4)});
    // estátuas
    for(const[x,z]of[[-6.6,-19],[6.6,-19],[-4.4,1.6],[5.2,-7.5]])o.em(x,z,0,()=>{o.cx(1.1,1.5,1.1,'marm',0,.7,0).cl(.22,.34,1.15,'marm',0,2.05,0,{n:10}).cl(.27,.22,.65,'marm',0,2.9,0,{n:10}).esf(.17,'marm',0,3.42,0,{s:[.9,1.15,1]}).viga([.24,3.1,0],[.62,3.5,.2],.07,'marm').viga([-.24,3.1,0],[-.4,2.5,.1],.07,'marm').colR(0,0,.7)});
    for(let i=0;i<7;i++)for(const s of[-1,1])o.em(s*5.6,50+i*3.4,0,()=>o.cipreste(0,0,6.5+(i%2)));
    for(const[x,z]of[[-8,54],[9,56],[-9,62]])o.em(x,z,0,()=>o.cx(2.4,2.6,1.6,'marm',0,1.1,0).agua2(2.6,1.8,.7,'marm',0,2.4,0).col(0,0,2.5,1.8))},
  casas:['romana',{x0:-116,x1:116,z0:-112,z1:30,passo:14.2,s:4,onde:(x,z)=>H(x+62,(z+46)*1.1)<25||Math.abs(x)<15&&z>-54||Math.abs(x)<44&&Math.abs(z+3)<6?0:x>38&&x<50&&z>-42&&z<24?0:.93}],casas2:['romana',{x0:-100,x1:100,z0:56,z1:110,passo:17,s:9,onde:(x,z)=>Math.abs(x)<14?0:.45}],
  oficios:()=>[['estandarte',4.5,24,-.2,'f_legiao'],['verte',-4,20,1.4,'f_romana'],['vende',5,3,-1.5,['f_romana','f_povo']],['mosaico',-7,6,1.2,'f_povo'],['oleiro',14,-3,-1.2,'f_povo'],['cinzela',-9,-9,1.2,'f_povo'],['pregoa',8,-22,-.6,'f_romana'],['assenta',-14,-26,1.2,'f_povo'],['malha',24,-7,-.6,'f_povo'],['flauta',-5,-15,.8,'f_romana'],['forno',30,6,-1.4,'f_povo']],
  rotas:[['f_legiao lguarda',[[0,50],[0,30],[0,8],[0,-20]],2,1.2],['f_povo lanfora',[[-30,-3],[-10,-3],[12,-3],[36,-3]],1],['f_romana lcesta',[[-1,-20],[-1,0],[-1,26]],1]],fumo:[[-40,-60,14,1.3,8],[70,-30,14,1.3,8]]};
// ---------------- 6. al-Andalus: medina branca em terra vermelha
MODA.andalus={
  ceu:{sol:[-.38,.80,.40],zen:[.05,.25,.70],hor:[.70,.84,.96],neb:[1,.93,.78],cor:[1.1,.84,.52],nuv:.06,fog:[.84,.76,.64],dens:.0040,luz:[1,.94,.78],int:4.3,hem:.75,amb:.6},
  cob:.07,erva:[1.2,1.05,.5],terra:[1.75,.92,.60],rocha:[1.4,.78,.55],folhas:[1,1.05,.75],arv:{n:120,onde:(x,z)=>H(x,z)>104||z>60?.6:0},longe:(x,y,z)=>[.58,.30,.17,.85],
  pintar(x,z,h,v){if(campo(x,z,34,33,24,20)>0||campo(x,z,28,28,12,9)>0){tinta(v,[.40,.17,.09],.8);return}tinta(v,[.60,.25,.11],.95)},
  obra(o){for(const[x,z,h]of[[-52,-26,13],[48,-34,14],[62,18,12],[-58,30,12]])o.em(x,z,.2,()=>{o.cx(3.2,h,3.2,'cal',0,h/2-.6,0).cx(3.5,.5,3.5,'mourisco',0,h-1.4,0).cx(1.6,2.2,1.6,'cal',0,h+.6,0).esf(.95,'cal',0,h+1.7,0,{t:PI/2}).cl(.03,.04,1.2,'metal',0,h+3,0,{c:0xd9a93a,n:6}).col(0,0,3.4,3.4)});
    for(const[x,z,h]of[[-24,-24,8],[25,-26,8],[-40,2,9],[40,-4,8],[-30,36,8],[14,44,8],[-12,40,7.5],[52,36,9],[-6,30,7]])o.em(x,z,0,()=>o.palmeira(0,0,h));
    // toldos do suq por cima da rua
    const C=[0xc9482f,0xf4e4c0,0x2f8a7a,0xd99a2a];for(let i=0;i<5;i++){const z=19+i*2.9,x=i<2?1.6:2.8;const y=altura(x,z);o.b=[0,0,0,0];for(const s of[-1,1]){o.viga([x+s*3.1,y-.2,z],[x+s*3.1,y+3.6,z],.06,'mad');o.colR(x+s*3.1,z,.12)}for(let k=0;k<6;k++)o.quad([x-3.1+k*1.033,y+3.55-.32*Math.sin(k/6*PI),z-1.1],[x-2.067+k*1.033,y+3.55-.32*Math.sin((k+1)/6*PI),z-1.1],[x-2.067+k*1.033,y+3.45-.32*Math.sin((k+1)/6*PI),z+1.1],[x-3.1+k*1.033,y+3.45-.32*Math.sin(k/6*PI),z+1.1],'pano',{c:C[(i+k%2)%4]})}
    for(const[x,z,r]of[[6.4,20,-1.4],[7.4,30,-1.5],[-3.6,26,1.5]])o.em(x,z,r,()=>o.banca(2.6,C[(x*3|0)&3],0xf4e4c0,()=>{for(let k=0;k<4;k++)o.pote(-.9+k*.55,.92,.1,.8,[0xa5643f,0x2f8a7a,0xf0e6d0,0x3a5f9e][k])}));for(let i=0;i<3;i++)animal(o,'cavalo',-14+i*2.2,36+(i%2)*2,i+.5)},
  casas:['moura',{x0:-112,x1:112,z0:-108,z1:48,passo:8.6,s:5,onde:(x,z)=>H(x*.9,z+55)<29||H(x,z-3)<20||Math.abs(x)<9&&z<0&&z>-44||campo(x,z,36,24,34,34)>-4?0:.92}],
  oficios:()=>[['oleiro',9,24,-1.5,'f_mouro'],['tece',-4,35,1.5,'f_moura'],['mostra',-6,20,1.4,['f_mouro','f_moura']],['pesa',7,-3,-1.2,['f_mouro','f_moura']],['alaude',-5,-8,1.2,'f_mouro'],['salat',-14,16,2,'f_mouro'],['cava',25,26,-2.6,'f_mouro'],['lava',24,12,.4,'f_moura'],['escreve',5,-12,-1.4,'f_mouro'],['assenta',6,-31,-1.3,'f_mouro',{cor:[0xc8785a,0xb8694c,0xd48a68]}],['vigia',-5,-36,.2,'f_mouro']],
  rotas:[['f_moura lanfora',[[2,42],[3,28],[0,14],[0,6]],1],['f_mouro lsaco',[[0,-6],[-1,-20],[0,-36]],1],['f_moura lcesta',[[2,10],[18,14],[28,17]],1]],tempo:'po'};
// ---------------- 7. Condado: outono de tempestade e campos de guerra
MODA.condado={
  ceu:{sol:[-.66,.32,.52],zen:[.16,.19,.28],hor:[.70,.56,.50],neb:[.90,.62,.46],cor:[1.35,.62,.30],nuv:1.05,fog:[.46,.44,.46],dens:.0072,luz:[1,.76,.56],int:2.9,hem:.9,amb:.75},
  cob:.45,erva:[1.05,.82,.50],altRelva:.9,terra:[.72,.62,.55],folhas:[2.3,.86,.34],longe:(x,y,z)=>[.30,.20,.09,.85],
  pintar(x,z,h,v){const l=smooth(24,14,H(x+25,z-26))+smooth(22,12,H(x-19,z-32)),n=fbm(x*.09,z*.09,3);if(l>.1)tinta(v,[.25,.17,.11],l*.95),v.erv*=1-l;else tinta(v,n>.02?[.44,.24,.09]:[.30,.27,.12],.6)},
  obra(o){const t=(L,a,b)=>L.forEach(([x,z,r,w])=>o.em(x,z,r,()=>o.tenda(w,w,w*.8,a,b)));t([[-38,28,.6,4.6],[-28,38,1.6,4.4],[-20,42,2,4.2],[-41,18,.8,4.2],[-37,38,1.2,4.6],[-46,32,.7,4.4],[-12,44,2.4,4.2],[-32,12,.4,4.2]],0xb8342e,0xf0dfb0);t([[33,36,-1,4.6],[36,24,-.9,4.2],[18,46,-2.2,4.2],[40,32,-1.1,4.6],[33,45,-1.4,4.4],[42,18,-.8,4.2]],0x2f62ae,0xf2ede0);
    for(const[x,z]of[[-31,25],[-25,35],[-16,36],[25,38],[31,30],[20,41]])o.em(x,z,0,()=>o.fogueira(0,0));for(const[x,z]of[[-6,-13],[6,-13],[-3.4,2],[4.8,2]]){o.em(x,z,0,()=>o.tocha(0,2.2,0).cl(.04,.05,2,'mad',0,1,0,{n:6}))}
    const est=(x0,z0,x1,z1,n)=>{for(let i=0;i<n;i++){const u=i/(n-1),x=mix(x0,x1,u),z=mix(z0,z1,u),y=altura(x,z);o.b=[0,0,0,0];o.viga([x,y-.2,z],[x+.05*Math.sin(i*5),y+1.9+.25*Math.sin(i*3),z],.12,'mad',{r2:.03,n:6});if(i%3===0)mundo.colisores.push([x,z,.8])}};est(-50,8,-24,4,40);est(24,18.5,47,12,34);
    for(const[k,x,z,r]of[['cavalo',35,29,1],['cavalo',37,27.4,.4],['cavalo',23,37.5,2],['cavalo',-35,33,1],['cavalo',-33,34.6,.5],['cavalo',-22,36.5,-1],['cavalo',10,6,2.6],['cavalo',-9,13,1.4]])animal(o,k,x,z,r)},
  oficios:()=>[['cava',9,50,-1.8,'f_povo'],['racha',-3,45,1.6,'f_povo'],['malha',8,37,-1.8,'f_povo'],['mexe',-6,34,1.6,'f_mulher'],['luta',8,21,-1.4,'f_soldado'],['agitacruz',-7,17,1.4,'f_soldado'],['arco',-9,3,.9,'f_soldado'],['tambor',7,1,-1.2,'f_soldado'],['reza',16,3,1.2,'f_frade'],['assenta',-6,-22,1.2,'f_povo'],['guarda',4.6,-11,-.3,'f_soldado']],
  rotas:[['f_soldado lguarda',[[4,56],[2,40],[0,22],[2,6],[0,-10]],2],['f_povo llenha',[[1,24],[-12,22],[-18,22]],1]],
  fumo:[[-25,26,10,1],[-31,25,10,1],[20,28,10,1],[25,38,10,1],[-16,36,10,1],[-1,-41,10,1.3,21]],fumoCor:[.40,.37,.36],tempo:'fagulha'};
// ---------------- 8. D. Dinis: manhã de primavera, vila e feira cheias
MODA.dinis={
  ceu:{sol:[-.46,.66,.46],zen:[.10,.36,.76],hor:[.66,.86,.96],neb:[.94,.96,.92],cor:[1,.88,.62],nuv:.55,fog:[.66,.80,.84],dens:.0034,luz:[1,.96,.84],int:3.7,hem:.85,amb:.62},
  cob:.9,erva:[.70,.98,.55],altRelva:.8,folhas:[.85,1.25,.6],arv:{onde:(x,z)=>H(x,z+4)<52?0:x>58||z<-60?1:.16},longe:(x,y,z)=>[.20,.34,.08,.8],
  pintar(x,z,h,v){if(H(x,z+4)<44&&z>-42){tinta(v,[.70,.52,.32],.9);v.erv=0;return}const L=[[-50,58,34,26,.2],[48,46,30,34,-.2],[-66,16,26,36,0],[72,-6,30,40,.1]];let i=0;for(const f of L){i++;const d=campo(x,z,...f);if(d>0){const r=Math.sin((x*Math.cos(f[4])-z*Math.sin(f[4]))*3.1);tinta(v,r>0?[.46,.28,.15]:i%2?[.26,.42,.10]:[.72,.62,.16],.9);v.erv*=r>0?0:.8;return}}},
  obra(o){ // vinhas
    for(const[X,Z,a]of[[-50,58,.2],[48,46,-.2]])for(let i=-5;i<=5;i++)for(let j=-6;j<=6;j++){const u=i*2.03+.5,w=j*1.9,c=Math.cos(a),s=Math.sin(a),x=X+u*c+w*s,z=Z-u*s+w*c;o.em(x,z,0,()=>{o.viga([0,0,0],[.04,.7,0],.05,'mad',{n:5});for(let k=0;k<4;k++)o.esf(.30,'folha',.18*Math.sin(k*2+i),.8+.16*k,.2*Math.cos(k*3+j),{s:[1,.7,1],n:6,m:4,c:[0x6fae3a,0x4f8f2c,0x88c04a][(i+j+k+20)%3]})})}
    // grinaldas de bandeirinhas na feira
    const C=[0xb8342e,0x2f62ae,0xe0a83a,0x3f8f45,0xf4ead0];for(let q=0;q<6;q++){const a=q*PI/6+.2,p=[Math.sin(a)*16,Math.cos(a)*16],r=[-p[0],-p[1]];const y0=altura(...p)+4.6,y1=altura(...r)+4.6;o.b=[0,0,0,0];if(Math.abs(p[0])>4||q)for(const t of[p,r]){o.viga([t[0],y0-5,t[1]],[t[0],y0,t[1]],.06,'mad');o.colR(t[0],t[1],.15)}let u=null;for(let i=0;i<=26;i++){const t=i/26,P=[mix(p[0],r[0],t),mix(y0,y1,t)-1.0*Math.sin(t*PI)+.15*q*0,mix(p[1],r[1],t)];if(u){o.viga(u,P,.012,'mad',{n:3});const m=[(u[0]+P[0])/2,(u[1]+P[1])/2,(u[2]+P[2])/2];o.tri([[u[0],u[1],u[2]],[P[0],P[1],P[2]],[m[0],m[1]-.5,m[2]]],'pano',{c:C[(i+q)%5]})}u=P}}},
  casas:['medieval',{x0:-54,x1:56,z0:-38,z1:44,passo:9.4,s:6,onde:(x,z)=>H(x,z)<21||H(x+26,z+22)<17?0:.9}],casas2:['medieval',{x0:-110,x1:110,z0:-110,z1:-52,passo:17,s:8,onde:()=>.35}],
  oficios:()=>[['planta',-6,46,1.4,'f_povo'],['cava',10,45,-1.6,'f_povo'],['forno',9,28,-1.6,'f_mulher'],['malha',-6,27,1.4,'f_povo'],['alaude',5,14,-1.4,'f_povo'],['fia',-4,8,1.2,'f_mulher'],['pesa',14,-2,-.6,['f_povo','f_mulher']],['cinzela',-13,-15,-1.6,'f_povo'],['escreve',-19,-7,2.6,'f_frade'],['ceifa',44,3,.5,'f_povo'],['pregoa',5,-16,-.8,'f_povo'],['guarda',-5,-35,.4,'f_soldado']],
  rotas:[['f_mulher lcesta',[[4,54],[2,38],[0,20],[0,6]],1],['f_povo lsaco',[[4,4],[20,4],[36,7.5]],1],['f_frade lcaixote',[[0,-4],[-14,-10],[-22,-13]],1]],fumo:[[28,-8,9,.8,7],[-20,28,9,.8,5],[21,-24,9,.8,8]],tempo:'petala'};
// ---------------- 9. Aljubarrota: pó, calor e dois exércitos
MODA.avis={
  ceu:{sol:[-.62,.42,.48],zen:[.42,.42,.44],hor:[.98,.80,.54],neb:[1.1,.86,.54],cor:[1.4,.82,.36],nuv:.30,fog:[.88,.70,.46],dens:.0092,luz:[1,.82,.55],int:3.7,hem:.85,amb:.7},
  cob:.38,erva:[2.6,1.75,.80],altRelva:.75,terra:[1.6,1.22,.85],folhas:[1.15,.92,.55],arv:{n:130},longe:(x,y,z)=>[.60,.44,.21,.9],
  pintar(x,z,h,v){const n=fbm(x*.08,z*.08,3);tinta(v,n>.0?[.66,.49,.27]:[.52,.37,.19],.85);if(Math.abs(x)<34&&z>-16&&z<16)v.erv*=.25},
  obra(o){const B=[0xb3202c,0x2f7d3a,0x2f62ae,0xe0a83a,0xf2ead2],pend=(x,z,c,h=5,s=1)=>{const y=altura(x,z);o.b=[0,0,0,0];o.viga([x,y,z],[x,y+h,z],.035,'mad',{n:5}).tri([[x,y+h,z],[x,y+h-1.1,z],[x+1.9*s,y+h-.55,z+.1]],'pano',{c})};
    for(let i=0;i<20;i++){const x=-40+i*4.2;if(Math.abs(x)<5)continue;pend(x,-10.5-(i%3),B[i%5],4.6+(i%3)*.5)}for(let i=0;i<26;i++)pend(-52+i*4.2,79+(i%3)*2,[0xe0a83a,0xf2ead2,0x7a2a7a,0xb3202c][i%4],5.4,-1);
    [[-34,-36,.8],[-40,-26,.9],[-8,-54,.2],[18,-48,-.3],[30,-42,-.6],[-22,-48,.4],[34,-28,-.8]].forEach(([x,z,r],i)=>o.em(x,z,r,()=>o.tenda(4.6,4.6,3.9,B[i%3],0xf2ead2)));
    for(let i=0;i<12;i++)o.em(-54+i*10,94+(i%2)*7,0,()=>o.tenda(5,5,4,i%2?0xc98a2a:0x8a2a4a,0xf0e2c0));for(let i=0;i<14;i++)animal(o,'cavalo',-40+i*6.2,74.5+(i%2)*1.6,PI+.1*Math.sin(i));for(const[x,z]of[[26,-14],[28,-16],[-30,-14],[-33,-15]])animal(o,'cavalo',x,z,x>0?-.4:.4)},
  oficios:()=>[['cava',-9,20,1.4,'f_povo',{cova:1}],['cava',8,19,-1.6,'f_soldado',{cova:1}],['trombeta',-5,30,.2,'f_soldado'],...[-19,-15,-11,11,15].map(x=>['arco',x,-6.5,-PI/2,'f_soldado',{nu:1,fixo:1}]),['guarda',-7.5,-6.5,0,'f_soldado',{fixo:1}],['guarda',7.5,-6.5,0,'f_soldado',{fixo:1}],['agitavis',4.5,-15,-.2,'f_soldado'],['tambor',-5,-17,.4,'f_soldado'],['malha',10,-24,-1.4,'f_povo'],['mexe',-6,-29,1.2,'f_mulher'],['forno',-3,-43,1.4,'f_mulher'],['reza',17,-26,1.4,'f_frade']],
  povo:()=>[...fila(['f_soldado'],'pe',-30,71.5,30,71.5,20,1,PI,{d:1.9,l:1})],
  rotas:[['f_soldado lguarda',[[0,58],[2,40],[-1,20],[0,2]],2,1.3],['f_povo lsaco',[[2,-26],[12,-30],[20,-28]],1]],
  lancas:(()=>{const L=[];for(let i=0;i<56;i++)L.push([-55+i*2,71.2]);return L})(),fumo:[[-10,-18,10,1],[-44,60,16,2.6],[40,62,16,2.6],[0,92,18,3]],fumoCor:[.78,.66,.48],tempo:'po'};
// ---------------- 10. Lagos: praia clara, mar azul e estaleiros
MODA.lagos={
  ceu:{sol:[-.52,.70,.38],zen:[.05,.30,.78],hor:[.58,.86,1.0],neb:[.92,.97,1],cor:[1,.90,.66],nuv:.22,fog:[.66,.84,.94],dens:.0032,luz:[1,.97,.86],int:4.1,hem:.85,amb:.65},
  cob:.10,erva:[1.2,1.1,.6],terra:[1.8,1.45,1.0],folhas:[1,1,.7],agua:[[.00,.22,.36],[.10,.66,.68]],longe:(x,y,z)=>[.68,.52,.32,.85],rocha:[1.9,1.15,.62],
  pintar(x,z,h,v){tinta(v,z<-36&&x<20?[.80,.50,.24]:[.80,.58,.33],.95);if(x<14||z<-36)v.erv=0},
  obra(o){ // falésias douradas no mar
    for(const[x,z,r,h]of[[-34,-44,4,9],[-44,-50,3,11],[-26,-60,5,12],[-52,-40,2.2,7],[-62,-56,3.4,9]]){o.b=[x,-2.5,z,x];o.lat([[0,0],[r*1.1,0],[r*.9,h*.4],[r*1.05,h*.6],[r*.85,h*.9],[r*.4,h],[0,h*1.02]],'rocha',0,0,0,{n:11,c:0xe8a860,e:5,s:[1,1,.8]})}
    // segundo casco no estaleiro
    o.em(-14,-34,.9,()=>{const L=11;o.viga([-L/2,.5,0],[L/2,.5,0],.15,'mad').viga([L/2,.5,0],[L/2+1.6,3,0],.14,'mad');for(let i=0;i<10;i++){const x=-L/2+.5+i*(L-1)/9,t=x/(L/2),b=1.8*Math.sqrt(1-.72*t*t);for(const s of[-1,1]){let p=[x,.55,0];for(let k=1;k<=5;k++){const u=k/5,q=[x,.65+2.2*u*u,s*b*Math.pow(Math.sin(u*PI/2),.65)];o.viga(p,q,.07,'mad',{n:5,c:0xe8c898});p=q}}}for(const s of[-1,1])for(let i=0;i<4;i++)o.viga([-4+i*2.6,0,s*2.6],[-4+i*2.6,1.8,s*1.6],.07,'mad',{n:5});o.col(0,0,11.5,4)});
    {const y0=altura(-20.6,15.5);o.em(-20.6,15.5,0,()=>casco(o,{L:4.6,B:1.7,H:.55,cala:.3,pop:.2,pro:.35,c:0x9a6a40}),0,y0+.26)}o.em(-15.4,15.55,0,()=>{const h=(x)=>altura(x-15.4,15.5)-o.b[1];let p=[-3.2,h(-3.2)+.62,0];for(const q of[[-.9,h(-.9)+1.03,0],[.9,h(.9)+1.03,0],[2.7,h(2.7)+1.02,0],[4.2,h(4.2)+.3,.2]]){o.viga(p,q,.022,'colmo',{c:0xffe0a0,n:6});p=q}});
    // redes e peixe a secar
    for(const[x,z,r]of[[-19,24.5,.3],[-13,31,.5]])o.em(x,z,r,()=>{for(const s of[-1,0,1])o.viga([s*1.8,0,0],[s*1.8,1.9,0],.05,'mad');o.viga([-1.9,1.8,0],[1.9,1.8,0],.035,'mad').quad([-1.8,.35,.15],[1.8,.35,.15],[1.8,1.78,0],[-1.8,1.78,0],'colmo',{c:0x9ab0a0});for(let i=0;i<9;i++)o.esf(.09,'metal',-1.6+i*.4,1.6,.1,{s:[.6,1.7,.3],c:0xc8d0d4,n:6,m:5});o.col(0,0,3.8,.3)});
    caravela(o,-58,-14,.4);caravela(o,-68,42,2.2);caravela(o,-96,8,1.2);bote(o,-24,30,1);bote(o,-28,18,2.4);bote(o,-27,-12,.7);bote(o,-34,34,.2)},
  casas:['algarve',{x0:20,x1:116,z0:-100,z1:110,passo:9.6,s:7,onde:(x,z)=>x<40&&Math.abs(z)<46?.25:z<-52&&x<30?0:.92}],casas2:['algarve',{x0:-14,x1:20,z0:44,z1:104,passo:10,s:3,onde:(x,z)=>.85}],
  oficios:()=>[['rede',4,41,1.3,'f_marinheiro'],['cose',1,29,1.4,'f_mulher'],['traca',11,16,-1.7,'f_fidalgo'],['mede',-17,1,-1.5,'f_marinheiro'],['pesca',-25,7,-1.5,'f_marinheiro',{fixo:1}],['serra',-4,-13,-1.2,'f_marinheiro'],['calafeta',-12,-17.2,-2.6,'f_marinheiro',{fixo:1}],['calafeta',-8,-19.3,-2.6,'f_marinheiro',{fixo:1}],['malha',3,-22,1.2,'f_povo'],['vende',13,2,-1.6,['f_mulher','f_povo']],...[0,1,2].map(i=>['puxa',-15.6+i*1.7,15.5,-PI/2,'f_marinheiro',{fixo:1}])],
  rotas:[['f_mulher lpescado',[[10,52],[8,38],[6,20],[4,4]],1],['f_marinheiro lviga',[[4,4],[-8,6],[-15,6]],1],['f_marinheiro lbarril',[[6,-10],[12,-30],[14,-40]],1]],fumo:[[-4,-27,9,1]]};
// ---------------- 11. Belém: fim de tarde dourado no Tejo
MODA.belem={
  ceu:{sol:[-.82,.24,.26],zen:[.26,.26,.46],hor:[1.15,.66,.36],neb:[1.3,.74,.34],cor:[1.9,.80,.28],nuv:.62,fog:[.92,.62,.44],dens:.0040,luz:[1,.68,.38],int:4.3,hem:.75,amb:.65},
  cob:.08,erva:[1.3,1,.6],terra:[1.6,1.2,.85],folhas:[1.1,.85,.6],agua:[[.10,.14,.20],[.42,.34,.28]],longe:(x,y,z)=>[.46,.32,.18,.8],
  pintar(x,z,h,v){if(x>-6&&Math.abs(z)<46&&h>1.6)v.cal=1;else tinta(v,[.80,.60,.38],.9)},
  obra(o){nau(o,-62,-20,.9);nau(o,-48,56,2.2);nau(o,-92,20,1.4);caravela(o,-60,34,1.9);caravela(o,-84,64,.8);caravela(o,-46,-46,2.6);nau(o,-108,-14,2);for(const[x,z,r]of[[-22,34,1],[-24,8,2.2],[-28,14,.3],[-20,-26,1.3],[-30,30,2.7],[-24,44,.6]])bote(o,x,z,r);
    // guindaste de roda e cargas
    o.em(-9,8,.0,()=>{o.viga([-.9,0,-.9],[0,5.6,0],.13,'mad').viga([.9,0,-.9],[0,5.6,0],.13,'mad').viga([0,0,1.2],[0,5.6,0],.13,'mad').viga([1.6,4.0,0],[-4.2,6.9,0],.13,'mad').viga([-4.1,6.8,0],[-4.1,2.6,0],.025,'colmo').caixote(-4.1,1.8,0,.9).colR(0,0,1.3)});
    for(const[x,z]of[[-7,13],[-9,-1],[-5,-14],[-8,33],[-3,38]])o.em(x,z,x,()=>o.caixote(0,0,0,.9).caixote(1,0,.1,.8,.4).caixote(.4,.72,0,.7,.2).barril(-1,0,.2).barril(-.9,0,-.7).saco(.2,0,1).saco(.9,0,1.1).colR(0,.1,1.4))},
  casas:['lisboa',{x0:46,x1:118,z0:-112,z1:112,passo:11.6,s:5,onde:()=>.9}],casas2:['lisboa',{x0:-4,x1:46,z0:-110,z1:110,passo:12,s:2,onde:(x,z)=>Math.abs(z)<52||x<4&&z<0?0:.88}],
  oficios:()=>[['rede',5,47,1.3,'f_marinheiro'],['vende',16,42,-1.6,['f_mulher','f_povo']],['escreve',2,30,1.4,'f_fidalgo'],['pesa',15,14,-1.5,['f_marinheiro','f_fidalgo']],['mede',-9,26,-1.5,'f_marinheiro'],['serra',2,16,1.3,'f_marinheiro'],['cinzela',26,8,1.6,'f_povo'],['cinzela',26,-6,1.6,'f_povo'],['assenta',25,-19,1.5,'f_povo'],['mostra',13,-3,-1.5,['f_marinheiro','f_mulher']],['traca',2,-20,1.4,'f_fidalgo'],['reza',26,1,1.6,'f_frade']],
  rotas:[['f_marinheiro lcaixote',[[-10,24],[-8,8],[-9,-8]],1],['f_marinheiro lbarril',[[8,-6],[-6,-10],[-13,-13]],1],['f_mulher lpescado',[[12,54],[10,42],[8,20],[8,0]],1]],fumo:[[60,-30,12,1.1,12],[64,30,12,1.1,12],[20,-58,12,1,11]],tempo:'poalha'};
// ---------------- 12. Terreiro do Paço: inverno e povo na rua
MODA.restauro={
  ceu:{sol:[-.52,.34,.62],zen:[.24,.32,.46],hor:[.74,.80,.88],neb:[.88,.90,.94],cor:[.8,.78,.74],nuv:.95,fog:[.70,.76,.84],dens:.0056,luz:[.94,.95,1],int:2.6,hem:1.15,amb:.85},
  cob:0,erva:[.7,.8,.7],folhas:[.7,.75,.6],agua:[[.05,.12,.18],[.22,.32,.38]],arv:{n:30,onde:(x,z)=>z<-88?.4:0},longe:(x,y,z)=>[.36,.34,.27,.8],
  pintar(x,z,h,v){if(h>1.8)v.cal=1},
  obra(o){ // castelo de São Jorge na colina
    const c=[26,-92],P=[];for(let i=0;i<=9;i++){const a=i/9*PI*2;P.push([c[0]+Math.sin(a)*21,c[1]+Math.cos(a)*13])}const y=Math.max(...P.map(p=>altura(...p)));for(let i=0;i<9;i++){const[a,b]=P[i],[d,e]=P[i+1],l=H(d-a,e-b);o.em((a+d)/2,(b+e)/2,-Math.atan2(e-b,d-a),()=>{o.cx(l,16,1.6,'pedra',0,0,0,{c:0xe8d8b8});o.ameias(l,8,1.6,'pedra','q',0xe8d8b8)},0,y);o.em(a,b,0,()=>{o.cx(5,20,5,'pedra',0,1.6,0,{c:0xf0e0c0});for(const s of[-1,1])for(const t of[-1,1])o.cx(1.2,1,1.2,'pedra',s*1.9,12,t*1.9,{c:0xf0e0c0})},0,y)}
    o.em(...c,0,()=>{o.cx(9,26,8,'pedra',0,3,0,{c:0xf0e0c0});o.bandeira(0,18,0,6,4,(q,W,HH)=>{q.fillStyle='#f6f3ea';q.fillRect(0,0,W,HH);q.fillStyle='#b3202c';q.fillRect(W*.3,HH*.15,W*.4,HH*.6);q.fillStyle='#f6f3ea';q.fillRect(W*.37,HH*.24,W*.26,HH*.42);q.fillStyle='#2350a0';for(const[a,b]of[[.5,.3],[.42,.42],[.5,.42],[.58,.42],[.5,.54]])q.fillRect(W*a-W*.025,HH*b,W*.05,HH*.08)},{mastro:10,my:14})},0,y);
    // colchas nas janelas da praça
    const C=[0xb3202c,0x2f62ae,0xe0a83a,0x3f7f45,0xf4ead0];for(let i=0;i<7;i++)o.em(28.7,24-i*7.2,-PI/2,()=>o.quad([-1,3.7,.35],[1,3.7,.35],[1,5.1,.3],[-1,5.1,.3],'pano',{c:C[i%5]}));for(let i=0;i<5;i++)o.em(-23.5+i*1.0+(i>2?36:0),-38.5,0,()=>{});nau(o,-50,82,.4,{gal:1});caravela(o,-24,62,2);bote(o,2,50.5,1);bote(o,32,51,.2);
    for(const[x,z]of[[-10,-14],[12,-14],[-10,16],[16,26]])o.em(x,z,0,()=>{for(let i=0;i<3;i++){const a=i*PI*2/3;o.viga([Math.cos(a)*.35,0,Math.sin(a)*.35],[Math.cos(a)*.22,1.1,Math.sin(a)*.22],.03,'metal',{c:0x3a3632})}o.cl(.42,.28,.35,'metal',0,1.15,0,{c:0x3a3632}).tocha(0,1.5,0).colR(0,0,.5)})},
  casas:['lisboa',{x0:-116,x1:116,z0:-114,z1:36,passo:11.4,s:8,onde:(x,z)=>x>-46&&x<41&&z>-50||x<-20&&z>16||H((x-26)*.62,z+92)<16?0:.96}],
  oficios:()=>[['pregoa',-3,-9,.2,'f_fidalgo'],['agita',4,-7,-.4,'f_povo'],['aclama',-6,-2,2.6,'f_povo'],['aclama',1,-1,-2.9,'f_mulher'],['aplaude',-2,.5,PI,'f_povo'],['tambor',-9,-14,.8,'f_soldado'],['trombeta',9,-14,-.6,'f_soldado'],['guarda',-3.6,-26,0,'f_soldado'],['guarda',3.6,-26,0,'f_soldado'],['assa',11,25,-1.5,'f_mulher'],['vende',-2,24,1.2,['f_mulher','f_povo']],['escreve',-14,-8,1.3,'f_frade'],['verte',11,3,-1.6,'f_mulher'],['fia',-9,20,1.2,'f_mulher']],
  rotas:[['f_mulher lcesta',[[6,36],[1,26],[-3,12],[-1,3]],1],['f_povo lbarril',[[24,32],[14,20],[12,14],[22,6]],1]],fumo:[[-40,-60,12,1.1,12],[12,-58,12,1.1,12],[52,-28,12,1.1,12],[52,8,12,1.1,12],[-30,-58,12,1.1,12],[36,-62,12,1.1,14]],fumoCor:[.62,.64,.68]};

export function vestirCenas(C){for(const id in MODA){const m=MODA[id],c=C[id];if(!c)continue;const p0=c.pintar,o0=c.obra;for(const k of['cob','erva','terra','rocha','altRelva','folhas','agua','longe'])if(k in m)c[k]=m[k];c.ceu={...c.ceu,...m.ceu};if(m.arv)c.arv={...c.arv,...m.arv};if(m.ped)c.ped={...c.ped,...m.ped};c.moda=m;
  c.pintar=(x,z,h,v,s)=>{p0&&p0(x,z,h,v,s);m.pintar&&m.pintar(x,z,h,v,s)};c.obra=o=>{o0.call(c,o);m.obra&&m.obra(o)}}}
export function vidaAntes(ep,o,fixos){const m=ep.moda;if(!m)return;if(m.oficios)m.gente=arrumarOficios(ep,o,m.oficios(),fixos);for(const k of['casas','casas2'])if(m[k])casario(ep,o,m[k][0],{...m[k][1],fixos});for(const[x,z]of m.lancas||[])lanca(o,x,z);if(m.fumo)fumos(o,m.fumo,m.fumoCor);if(m.tempo)tempo(o,m.tempo)}
export async function vidaDepois(ep,o,fixos){const m=ep.moda;if(m)await povoar(ep,o,[...(m.gente||[]),...(m.povo?m.povo():[])],m.rotas,fixos)}
