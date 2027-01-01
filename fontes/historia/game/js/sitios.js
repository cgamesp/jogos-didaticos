// Sítios livres e acessíveis para os dois vestígios novos e para o impostor de cada época (escolhidos com ferr/sitios.cjs).
import {CENAS} from './epoca.js';
export const SITIOS={
 mapa:[[-42,11],[-51,-31],[-76,-8]],coa:[[-4,14],[-8,33],[-18,-10]],antas:[[-25,-13],[14,-1],[-10,-2]],
 castro:[[-7,-4],[-36,9],[-20,24]],roma:[[-17,24],[13,14],[-3,3]],andalus:[[29,33],[2,16],[27,6]],
 condado:[[-3,20],[-5,41],[1,-4]],dinis:[[-21,5],[-42,-2],[0,2]],avis:[[-20,-11],[-17,10],[-1,1]],
 lagos:[[-7,6],[5,19],[10,-15]],belem:[[2,24],[-16,27],[-9,5]],restauro:[[6,-30],[-16,28],[-25,6]]};
for(const id in SITIOS)if(CENAS[id])CENAS[id].vest.push(...SITIOS[id]);
