// Atalhos para escrever perguntas. Em «u», a primeira opção é sempre a certa (o jogo baralha).
export const u=(q,op,e,dica,x={})=>({t:'uma',q,op,r:0,e,dica,...x});
export const vf=(q,fr,e,dica)=>({t:'vf',q,fr,e,dica});
export const cat=(q,cats,itens,e,dica)=>({t:'cat',q,cats,itens,e,dica});
export const ord=(q,itens,e,dica)=>({t:'ord',q,itens,e,dica});
export const lig=(q,pares,e,dica)=>({t:'lig',q,pares,e,dica});
export const sel=(q,op,e,dica)=>({t:'sel',q,op,e,dica});
export const lac=(q,txt,extra,e,dica)=>({t:'lac',q,txt,extra,e,dica});
export const esc=(q,r,e,dica,x={})=>({t:'esc',q,r,e,dica,...x});
export const leg=(fig,q,al,e,dica,extra)=>({t:'leg',fig,q,al,e,dica,extra});
export const err=(q,seg,x,op,e,dica)=>({t:'err',q,seg,x,op,e,dica});
export const proc=(q,area,objs,e)=>({t:'mundo',q,area,objs,e});
export const num=(g,dica)=>({t:'num',dica,g});
export const o=(m,n,ok,p,x,z)=>({m,n,ok,p,x,z});
const RO=[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
export const rom=n=>{let s='';for(const[v,l]of RO)while(n>=v){s+=l;n-=v}return s};
export const seculo=a=>Math.ceil(a/100);
