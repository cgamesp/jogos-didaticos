const X=require('/home/user/jogo/desafios4.js');let bad=0;const B={1:13,2:11,3:13,4:13,5:12,6:13,7:12,8:12},txt=s=>String(s).replace(/<[^>]+>/g,' ');
for(const i in X.I)X.I[i].p.slice(B[i]).forEach((f,j)=>{for(const d of[1,2,3]){const ms=new Set();let n=0,err=new Set();for(let t=0;t<3000;t++){let c;try{c=f(d)}catch(e){err.add(e.message);continue}
const w=c.w,all=JSON.stringify([c.t,c.x,c.fig||'',w,c.h,c.s]);if(/undefined|NaN|null[^,\]}]|Infinity|\d\.\d{3,}(?=[^\d]* (cm|m|€|h))/.test(all.replace(/"fig".*?svg>/g,'')))err.add('texto '+all.match(/.{30}(undefined|NaN|null|Infinity).{10}/)?.[0]);
if(!c.t||!c.x||c.h.length!==2||!c.s)err.add('campos');
if(w.k==='num')w.f.forEach(q=>{if(q.k==='num'&&(!(q.a>=0)||String(q.a).length>7&&!q.tol))err.add('num '+q.l+' '+q.a);if(q.k==='opt'&&!(q.a>=0&&q.a<q.o.length&&new Set(q.o).size===q.o.length))err.add('opt '+q.l+q.o);if(q.k==='list'&&!q.a.length)err.add('lista');if(q.k==='num'&&q.err){const m=q.err(q.a);if(m)err.add('err na certa '+q.l+' '+q.a)}});
if(w.k==='pick'&&!w.items.some(x=>x.ok))err.add('pick');ms.add(txt(c.x)+(c.fig||'')+JSON.stringify(w));}
console.log(i,j,'d'+d,ms.size,[...err].slice(0,4).join(' || '));if(err.size)bad++;}
const c=f(3);console.log('   ',c.t,'::',txt(c.x).slice(0,330),'\n    >',(c.w.f||c.w.items).map(q=>c.w.f?txt(q.l)+'='+(q.k==='opt'?q.o[q.a]:q.k==='frac'?q.n+'/'+q.d:q.a):(q.ok?'V ':'F ')+q.h).join(' ; '),'\n    s',txt(c.s))});
console.log('maus',bad,'total',X.conta);
