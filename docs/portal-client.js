/* Portal de jogos. Apenas chave pública; acesso privado mediado pela API. */
(() => {
  'use strict';
  const base='https://rrlgjefncgwpexfhikqb.supabase.co', key='sb_publishable_kM_dEM8mnEs8YCpM0tmV3A_yMmCX_dF';
  const games={
    matematica:{title:'A Canção Perdida',subject:'Matemática',path:'matematica/',keys:['cancao-perdida-v1'],symbol:'♫',color:'#b33478'},
    ciencias:{title:'O Vale da Nascente Velha',subject:'Ciências Naturais',path:'ciencias/',keys:['valeNascente.v1'],symbol:'🌿',color:'#286a52'},
    historia:{title:'O Fio do Tempo',subject:'História e Geografia',path:'historia/',keys:['fioDoTempo.v1'],symbol:'🏺',color:'#9a5728'},
    ilha:{title:'Ilha do Farol',subject:'Matemática e construção',path:'ilha-do-farol/',keys:['ilha-farol-rpg-2','ilha-farol-rpg-2-familia','ilha-farol-5-v1'],symbol:'🏝️',color:'#226ba0'}
  };
  const read=(k,storage=localStorage)=>{try{return JSON.parse(storage.getItem(k)||'null')}catch{return null}};
  const write=(k,x,storage=localStorage)=>storage.setItem(k,JSON.stringify(x));
  const uuid=()=>crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=crypto.getRandomValues(new Uint8Array(1))[0]&15;return (c==='x'?r:(r&3)|8).toString(16)});
  const sessionKey=role=>'jd.session.'+role;
  const session=role=>read(sessionKey(role),sessionStorage);
  async function req(path,body,token){
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),12000);
    try{
      const r=await fetch(base+path,{method:'POST',headers:{apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body),signal:c.signal});
      const data=await r.json();if(!r.ok)throw Error(data.error_description||data.message||data.error||'Não foi possível concluir o pedido.');return data;
    }finally{clearTimeout(timer)}
  }
  async function login(role,username,password){
    const email=username.trim().toLowerCase()+'@'+(role==='parent'?'parents':'players')+'.example.com';
    const s=await req('/auth/v1/token?grant_type=password',{email,password});
    write(sessionKey(role),s,sessionStorage);
    try {const p=await api(role,'profile');if(p.role!==role)throw Error('Conta não autorizada.');return p}
    catch(e){logout(role);throw e}
  }
  function logout(role){sessionStorage.removeItem(sessionKey(role))}
  async function api(role,action,data={}){
    let s=session(role);if(!s)throw Error('Inicia sessão.');
    if(s.expires_at<Date.now()/1000+60){s=await req('/auth/v1/token?grant_type=refresh_token',{refresh_token:s.refresh_token});write(sessionKey(role),s,sessionStorage)}
    return req('/functions/v1/jogos',{action,...data},s.access_token)
  }
  const queueKey=(id,game)=>'jd.queue.'+id+'.'+game, launchKey='jd.launch';
  function loadQueue(id,game){return read(queueKey(id,game))}
  function saveQueue(id,game,q){write(queueKey(id,game),q)}
  async function flush(id,game){
    let q=loadQueue(id,game);if(!q||!q.dirty)return q;
    if(q.conflict)throw Error('Há progresso diferente noutro dispositivo. O progresso local está guardado; pede ajuda aos pais.');
    if(!q.inflight){q.inflight={op:uuid(),state:q.state,events:q.events,revision:q.revision,version:q.version};saveQueue(id,game,q)}
    const sent=q.inflight,r=await api('player','sync',{game,op:sent.op,state:sent.state,events:sent.events,revision:sent.revision});
    q=loadQueue(id,game);
    if(!q||q.inflight?.op!==sent.op)return q;
    if(!r.ok){q.conflict=true;saveQueue(id,game,q);throw Error('Conflito de progresso: a cópia local ficou guardada.')}
    q.revision=r.revision;q.balance=r.balance;q.events=q.events.filter(e=>!sent.events.some(x=>x.id===e.id));q.dirty=q.version!==sent.version;q.inflight=null;saveQueue(id,game,q);return q;
  }
  async function prepare(id,game){
    const old=loadQueue(id,game);if(old?.dirty){await flush(id,game);if(loadQueue(id,game)?.dirty)throw Error('Ainda há progresso por sincronizar. Tenta novamente.')}
    const r=await api('player','get_game',{game});
    if(!r.revision&&!r.imported&&games[game].keys.some(k=>read(k))){
      if(!confirm('Existe progresso antigo deste jogo neste navegador. Cancela e pede aos teus pais para o importarem na área dos Pais. Escolhe OK apenas se quiseres começar do zero nesta conta. Os dados antigos não serão apagados.'))return;
    }
    const launchId=uuid();const q={launchId,revision:r.revision,state:r.state||{},balance:r.balance,history_all:r.history_all,events:[],dirty:false,version:0};
    saveQueue(id,game,q);write(launchKey,{id,game,launchId},sessionStorage);
    logout('parent');location.href=games[game].path+'?conta=1';
  }
  function oldState(game,code=''){
    const result={};for(const k of games[game].keys){const v=read(k);if(v)result[k]=v}
    if(code.trim()){
      let s=code.trim().replace(/\s/g,''),m=s.match(/^(VALE1|FIO1)\.([A-Za-z0-9+/]+)\.([a-z0-9]+)$/);
      if(m){let h=7;for(const c of m[2])h=(h*31+c.charCodeAt(0))%65521;if(h.toString(36)!==m[3]||(game==='ciencias'?m[1]!=='VALE1':game==='historia'?m[1]!=='FIO1':true))throw Error('Código de progresso inválido.');s=m[2]}
      else if(game!=='matematica')throw Error('Código de progresso inválido.');
      const v=JSON.parse(decodeURIComponent(escape(atob(s))));if(v.v!==1)throw Error('Código inválido.');
      result[games[game].keys[0]]=v;
    }
    const w=game==='matematica'?result[games[game].keys[0]]:game==='ilha'?result[games[game].keys[1]]:null;
    const balance=Math.max(0,Number(w?.h)||0),vouchers=(game==='matematica'?w?.vales:game==='ilha'?w?.history:[])||[];
    const safe=JSON.parse(JSON.stringify(result));if(game==='matematica'&&safe[games[game].keys[0]]){const v=safe[games[game].keys[0]];delete v.pin;delete v.pres;v.vales=[];delete v.prem}if(game==='ilha'&&safe[games[game].keys[1]]){const v=safe[games[game].keys[1]];delete v.pin;v.history=[];v.items=[]}
    return {state:safe,balance,vouchers:vouchers.map(v=>({name:v.n||v.label,price:v.c||v.price,delivered:!!(v.ok||v.done)}))};
  }
  window.JD={games,read,write,uuid,session,login,logout,api,setup:(username,password,code)=>req('/functions/v1/jogos',{action:'setup_parent',username,password,code}),registerParent:(username,password)=>req('/functions/v1/jogos',{action:'register_parent',username,password}),prepare,loadQueue,saveQueue,flush,oldState,launchKey};
})();
