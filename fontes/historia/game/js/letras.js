// Inscrições gravadas ou pintadas.
export function texto(o,x,y,z,w,h,t,cor='#3a2a1c',ry=0,f='serif'){o.placa(x,y,z,w,h,(q,W,H)=>{q.clearRect(0,0,W,H);q.fillStyle=cor;q.font=`800 ${H*.8}px ${f}`;q.textAlign='center';q.textBaseline='middle';q.fillText(t,W/2,H*.54,W*.96)},{transp:1,ry})}
