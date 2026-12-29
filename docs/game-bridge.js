/* Ativado só quando o jogador entra através do portal. Não altera as chaves antigas. */
(() => {
  const j=window.JD, game=Object.keys(j.games).find(g=>location.pathname.includes('/'+j.games[g].path));
  if(!game||new URLSearchParams(location.search).get('conta')!=='1')return;
  const launch=j.read(j.launchKey,sessionStorage),s=j.session('player');
  if(!launch||launch.game!==game||launch.id!==s?.user?.id){location.replace('../');return}
  const id=launch.id,keys=j.games[game].keys,q=j.loadQueue(id,game);
  if(!q||q.conflict||q.launchId!==launch.launchId){location.replace('../');return}
  // Carrega saldo partilhado no jogo; não usa nem modifica o antigo localStorage.
  const balanceKey=game==='matematica'?keys[0]:game==='ilha'?keys[1]:null;
  if(balanceKey&&q.state[balanceKey])q.state[balanceKey].h=q.balance;
  if(game==='historia'&&q.state[keys[0]])q.state[keys[0]].todas=q.history_all;
  j.saveQueue(id,game,q);
  let events=[],busy=false,timer,conflict=false,status;
  const nativeGet=Storage.prototype.getItem,nativeSet=Storage.prototype.setItem,nativeRemove=Storage.prototype.removeItem;
  const isGame=(obj,k)=>obj===localStorage&&keys.includes(k);
  Storage.prototype.getItem=function(k){if(isGame(this,k)){const v=j.loadQueue(id,game)?.state[k];return v==null?null:JSON.stringify(v)}return nativeGet.call(this,k)};
  Storage.prototype.setItem=function(k,v){
    if(!isGame(this,k))return nativeSet.call(this,k,v);
    const q=j.loadQueue(id,game);if(!q||q.launchId!==launch.launchId){if(status)status.textContent='Outra sessão abriu este jogo. Volta ao portal.';throw Error('Outra sessão abriu este jogo.');}
    const data=JSON.parse(v);if(k===balanceKey){delete data.pin;if(game==='matematica'){delete data.pres;delete data.prem;data.vales=[]}else{data.items=[];data.history=[]}}
    if(game==='historia')data.todas=q.history_all;
    q.state[k]=data;q.events.push(...events.filter(e=>!q.events.some(x=>x.id===e.id)));events=[];q.version++;q.dirty=true;j.saveQueue(id,game,q);schedule();
  };
  Storage.prototype.removeItem=function(k){if(isGame(this,k))return;return nativeRemove.call(this,k)};
  function schedule(){clearTimeout(timer);timer=setTimeout(sync,900)}
  async function sync(){if(busy||conflict||j.loadQueue(id,game)?.launchId!==launch.launchId)return;busy=true;try{
      const next=await j.flush(id,game);if(status)status.textContent=next?.dirty?'A guardar…':'Guardado ✓';
      if(next?.dirty)schedule();
    }catch(e){if(status)status.textContent=e.message;conflict=!!j.loadQueue(id,game)?.conflict}
    finally{busy=false}
  }
  function award(id,amount){if(amount>0&&Number.isInteger(amount)&&amount<=100)events.push({id:String(id).slice(0,230),amount})}
  let leaving=false;
  async function go(section=''){
    if(leaving)return;leaving=true;clearTimeout(timer);
    // Para a renderização dos mundos 3D antes de sincronizar e libertar a página.
    try{window.jogo?.parar?.();window.world?.stop?.()}catch{}
    await Promise.race([sync(),new Promise(r=>setTimeout(r,2500))]);
    location.href='../'+section
  }
  async function spend(item,amount){await sync();return j.api('player','spend_cosmetic',{item,amount})}
  window.JDGame={award,go,spend,balance:()=>j.loadQueue(id,game)?.balance||0,historyAll:q.history_all};
  document.addEventListener('DOMContentLoaded',()=>{
    const bar=document.createElement('div');bar.style.cssText='position:fixed;bottom:8px;left:8px;z-index:2147483640;display:flex;align-items:center;gap:6px;max-width:95vw;background:#142b36;color:white;border:1px solid #fff9;border-radius:12px;padding:5px;font:600 12px system-ui;box-shadow:0 2px 8px #0005';
    for(const [label,target] of [['Jogos',''],['♥ Loja','#loja'],['Pais','#pais']]){const b=document.createElement('button');b.textContent=label;b.style.cssText='padding:8px;border-radius:7px;border:0;background:#f7f5e9;color:#142b36;font:inherit;cursor:pointer';b.onclick=()=>go(target);bar.append(b)}
    status=document.createElement('span');status.textContent='Conta ligada';status.setAttribute('role','status');bar.append(status);document.body.append(bar);
    window.addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(document.hidden)sync()});setInterval(sync,10000);
  });
})();
