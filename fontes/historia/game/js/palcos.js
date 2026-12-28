// Onde fica, em cada época, a ampulheta (sitio) e o espaço livre onde se passa a cena (palco: x, z, raio livre).
export const PALCOS={
 mapa:{sitio:[-76,18.5]},
 coa:{sitio:[23,33],palco:[30,-38,15]},
 antas:{sitio:[5.5,40],palco:[40,-44,17]},
 castro:{sitio:[12,46],palco:[64,2,19]},
 roma:{sitio:[4,52],palco:[-36,82,17]},
 andalus:{sitio:[7,38],palco:[-44,42,12]},
 condado:{sitio:[8,46],palco:[-62,-24,22]},
 dinis:{sitio:[7.5,46],palco:[68,-36,13]},
 avis:{sitio:[4.5,46]},
 lagos:{sitio:[5,33],palco:[-20,-4,7]},
 belem:{sitio:[6,40],palco:[-11,-37,9]},
 restauro:{sitio:[1,32]}};
export const sitioDe=id=>PALCOS[id]&&PALCOS[id].sitio;
export const fixosDe=id=>{const m=PALCOS[id];return m?[[...m.sitio,1.7],...(m.palco?[m.palco]:[])]:[]};
// alisa o chão do palco à altura que ele já tem, para as filas e as máquinas assentarem bem
const LISO={antas:15,castro:14,roma:16,andalus:9,condado:19,dinis:12};
export function alisar(ep,id){const r=LISO[id];if(!r||ep.alisado)return;ep.alisado=1;const[x,z]=PALCOS[id].palco;ep.planos=[...(ep.planos||[]),[x,z,r,Math.max(1.6,ep.relevo(x,z)),1.5]]}
