// A ordem dos níveis é também a ordem do progresso guardado: só acrescentar no fim.
import {mapa,coa,antas} from './n1.js';
import {castro,roma,andalus} from './n2.js';
import {condado,dinis,avis} from './n3.js';
import {lagos,belem,restauro} from './n4.js';
import {u} from './base.js';
import {NOVOS,IMPOSTOR} from './novos.js';
mapa.rel.push(
 u('Que linha imaginária separa o hemisfério ocidental do oriental?',['Meridiano de Greenwich','Equador','Trópico de Câncer','Pirenéus'],'O equador separa o norte do sul.'),
 u('«Hoje está a chover em Braga.» Isto é…',['o estado do tempo','o clima','o relevo','a vegetação'],'O clima é o tempo habitual de um lugar, estudado durante cerca de 30 anos.'),
 u('O norte e o noroeste da Península, com muita chuva, chamam-se…',['Ibéria húmida','Ibéria seca','Meseta','al-Andalus'],'O resto, mais seco, é a Ibéria seca.'),
 u('Um rio que nasce em Espanha e tem a foz em Portugal, como o Douro, é…',['luso-espanhol','só português','só espanhol','um oceano'],'O Mondego nasce e desagua em Portugal: é português.'),
 u('Qual é a vantagem do planisfério em relação ao globo?',['Mostra toda a Terra de uma só vez','Tem a forma da Terra','Não deforma nada','É redondo'],'E é mais fácil de guardar. Mas deforma os continentes.'),
 u('Como se chama o grande planalto do centro da Península?',['Meseta','Algarve','Pirenéus','Côa'],'Ocupa quase metade da Península Ibérica.'));
export const NIVEIS=[mapa,coa,antas,castro,roma,andalus,condado,dinis,avis,lagos,belem,restauro];
// vestígios novos no fim da lista e impostor do tempo
for(const n of NIVEIS){NOVOS[n.id].forEach((e,i)=>n.enigmas.push({id:`${n.id}.v${4+i}`,novo:1,...e}));n.imp={id:n.id+'.i',...IMPOSTOR[n.id]}}
