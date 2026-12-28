const {abre}=require('./t1.cjs');(async()=>{const W=+process.argv[2],H=+process.argv[3],tq=+process.argv[4],pre=process.argv[5];
const d={};for(let m=0;m<2;m++)for(let i=0;i<4;i++)d[`avo.${m}.${i}`]={t:1,s:5,d:'2026-12-25'};
const save={v:1,menina:'Ana',cao:'Pompom',des:d,mis:{'avo.0':1,'avo.1':1},ini:{'avo.0':1,'avo.1':1},enig:{},col:{},vis:{avo:1},bol:30,ganhas:30,usa:{pelo:'laranja'},tem:{},tempo:900,seg:'',pos:null,fim:0,dias:['2026-12-25'],op:{som:false,musica:false,qual:'baixa'}};
const{b,p}=await abre({width:W,height:H},{toque:tq,save});await p.evaluate(()=>document.querySelector('#titulo .principal').click());await p.waitForTimeout(900);await p.anda(1);
console.log(await p.evaluate(()=>JSON.stringify([jogo.E.aberto(),J.obj&&J.obj.r.id,J.obj&&J.obj.txt,jogo.E.nD()])));
let i=0;for(const id of ['quinta.0.2','quinta.1.1','quinta.2.1','quinta.2.2','quinta.3.0','quinta.4.2','quinta.4.4','quinta.5.3']){await p.evaluate(async id=>{const x=[...jogo.E.todos()].find(x=>x.id===id);jogo.treinar([x])},id);await p.waitForTimeout(300);await p.foto(`/tmp/${pre}${i++}.jpg`);await p.evaluate(()=>document.querySelector('#painel .fecha').click());await p.waitForTimeout(150)}
await p.evaluate(()=>document.querySelectorAll('#menu .mb')[0].click());await p.waitForTimeout(500);await p.foto(`/tmp/${pre}8.jpg`);
console.log('erros',p.erros.length);await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
