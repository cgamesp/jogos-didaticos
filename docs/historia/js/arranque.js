// Corre antes do jogo, em JavaScript antigo: completa o que falta nos Safari mais velhos
// e avisa no ecrã de carregamento quando o jogo não chega a arrancar.
(function(){
  var A=Array.prototype,T=CanvasRenderingContext2D.prototype,erros=window.__erros=[];
  function at(n){n=Math.trunc(n)||0;if(n<0)n+=this.length;return this[n]}
  [A,String.prototype,Object.getPrototypeOf(Int8Array.prototype)].forEach(function(p){if(!p.at)Object.defineProperty(p,'at',{value:at,writable:true,configurable:true})});
  if(!T.roundRect)T.roundRect=function(x,y,w,h,r){
    if(r&&r.length!==undefined)r=r[0];r=Math.min(r||0,Math.abs(w)/2,Math.abs(h)/2);
    this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
  function nota(m){m=String(m||'').slice(0,160);if(m&&erros.length<6&&erros.indexOf(m)<0)erros.push(m)}
  function mostra(t){
    var c=document.querySelector('#carga .cx');if(!c||window.__pronto)return;
    c.innerHTML='';var a=document.createElement('strong'),b=document.createElement('button'),d=document.createElement('small');
    a.textContent=t;b.type='button';b.className='bt principal';b.textContent='Recarregar';b.addEventListener('click',function(){location.reload()});
    d.textContent=(erros.length?erros.join(' | '):'Sem mensagem de erro')+' | '+(navigator.userAgent.match(/(OS [\d_]+|Version\/[\d.]+)/g)||[]).join(' ');
    c.appendChild(a);c.appendChild(b);c.appendChild(d)}
  window.__mostraErro=mostra;
  addEventListener('error',function(e){
    var s=e.target&&e.target.tagName==='SCRIPT';nota(s?'Falhou '+e.target.getAttribute('src'):e.message&&e.message+' '+String(e.filename||'').split('/').pop()+':'+e.lineno);
    if(s||!window.__vivo)mostra('O jogo não conseguiu abrir neste aparelho.')},true);
  addEventListener('unhandledrejection',function(e){nota(e.reason&&e.reason.message||e.reason)});
  // sem avanço na barra durante 45 s: deixa de fingir que está a carregar
  var ult='',n=0,rel=setInterval(function(){
    if(window.__pronto||!document.querySelector('#barra'))return clearInterval(rel);
    var i=document.querySelector('#barra i'),v=i?i.style.width:'';if(document.hidden||v!==ult){ult=v;n=0}else if(++n>=45){clearInterval(rel);nota('Parou em '+(v||'0%'));mostra('O jogo está a demorar demasiado a abrir.')}},1000);
})();
