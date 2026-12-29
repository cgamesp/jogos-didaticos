(() => {
 'use strict';const j=JD,app=document.querySelector('#app'),nav=document.querySelector('#nav');
 let player=null,parent=null,selected=null,message='',loading=false;
 const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
 const add=(p,...nodes)=>{p.append(...nodes.filter(Boolean));return p};
 const btn=(txt,fn,cls='')=>{const b=el('button',txt,cls);b.type='button';b.onclick=()=>run(fn);return b};
 const field=(label,name,type='text',value='')=>{const l=el('label',label),i=el('input');i.name=name;i.type=type;i.value=value;i.required=true;if(type==='password')i.minLength=8;if(type==='number')i.min=1;l.append(i);return l};
 const form=(fields,label,fn)=>{const f=el('form');f.append(...fields);const b=el('button',label);b.type='submit';f.append(b);f.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));run(()=>fn(d))};return f};
 const section=(title,...nodes)=>add(el('section',null,'panel'),el('h2',title),...nodes);
 const fmt=n=>Number(n||0).toLocaleString('pt-PT');
 async function run(fn){if(loading)return;loading=true;message='';try{await fn()}catch(e){message=e.message||String(e)}finally{loading=false;render()}}
 function route(hash){location.hash=hash;render()}
 async function refresh(){if(j.session('player')){try{player=await j.api('player','profile');for(const g of Object.keys(j.games)){const q=j.loadQueue(player.player.id,g);if(q?.dirty&&!q.conflict){try{await j.flush(player.player.id,g)}catch(e){message=e.message}}}player=await j.api('player','profile')}catch(e){player=null;j.logout('player');message=e.message}}
 if(j.session('parent')){try{parent=await j.api('parent','profile')}catch{parent=null;j.logout('parent')}}}
 function logform(role){return form([field('Nome de utilizador','username'),field('Palavra-passe','password','password')],'Entrar',async d=>{const p=await j.login(role,d.username,d.password);if(role==='parent'){parent=p;route('#pais')}else{player=p;route('');await refresh()}})}
 function setup(){return section('Ativar a conta dos pais',el('p','Usa o código de ativação privado. Escolhe um nome de utilizador e uma palavra-passe de pelo menos 8 caracteres.'),form([field('Código de ativação','code'),field('Nome de utilizador','username'),field('Palavra-passe','password','password')],'Ativar conta',async d=>{await j.setup(d.username,d.password,d.code);parent=await j.login('parent',d.username,d.password);route('#pais')}))}
 function register(){
   const username=field('Nome de utilizador','username'),pw=field('Palavra-passe','password','password'),pw2=field('Repetir palavra-passe','confirm','password');
   const u=username.querySelector('input');u.minLength=3;u.maxLength=32;u.pattern='[A-Za-z0-9][A-Za-z0-9_-]{2,31}';u.autocomplete='username';
   for(const l of [pw,pw2]){const i=l.querySelector('input');i.minLength=12;i.maxLength=128;i.autocomplete='new-password'}
   return add(el('div',null,'login'),el('h1','Criar conta dos pais'),section('Registo gratuito',el('p','Cria uma conta para gerir os jogos e os prémios da tua família. Usa um nome de utilizador sem dados pessoais.'),el('p','A palavra-passe deve ter pelo menos 12 caracteres. Guarda-a num local seguro: como não é pedido email, não existe recuperação automática da conta.','fine'),form([username,pw,pw2],'Criar conta',async d=>{if(d.password!==d.confirm)throw Error('As palavras-passe não coincidem.');await j.registerParent(d.username,d.password);j.logout('parent');j.logout('player');player=null;selected=null;parent=await j.login('parent',d.username,d.password);message='Conta criada! Cria agora uma conta de jogador e define os prémios da loja.';route('#pais')})),btn('Já tenho conta',()=>route('#pais'),'alt'))
 }
 const covers={matematica:'matematica.webp',ciencias:'ciencias.webp',historia:'historia.webp',ilha:'ilha.webp'};
 function home(){
   const root=el('div',null,'world'),hero=el('div',null,'world-hero');
   const title=add(el('div',null,'world-intro'),el('h1','O Mundo das Aventuras'));
   if(player)title.append(el('p','Olá, '+player.player.username+'!','welcome'));
   hero.append(title);
   if(player){
     const wallet=add(el('div',null,'world-wallet'),el('span','♡','heart-outline'),el('span',fmt(player.player.balance)));
     wallet.querySelector('.heart-outline').setAttribute('aria-hidden','true');
     wallet.setAttribute('aria-label',fmt(player.player.balance)+' corações');
     hero.append(wallet);
   }else{
     const enter=el('a','Entrar','btn world-enter');enter.href='#entrar';enter.onclick=e=>{e.preventDefault();focusLogin()};hero.append(enter);
   }
   root.append(hero);
   function focusLogin(){
     const login=root.querySelector('#entrar');
     if(login){login.scrollIntoView({block:'start',behavior:'smooth'});login.querySelector('input').focus({preventScroll:true})}
   }
   if(player){
     for(const [g,info] of Object.entries(j.games)){
       const q=j.loadQueue(player.player.id,g);
       if(q?.conflict){
         root.append(add(el('div',null,'status'),el('p',info.title+': há duas versões de progresso. Não será substituída nenhuma automaticamente.'),btn('Guardar uma cópia local',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(q)],{type:'application/json'}));a.download='progresso-'+g+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)},'alt')));
       }
     }
   }
   const grid=el('div',null,'game-grid');
   for(const [id,g] of Object.entries(j.games)){
     const a=el('a',null,'game-card');
     a.href=player?g.path+'?conta=1':'#entrar';
     const img=el('img',null,'game-cover');img.src='assets/portal/'+covers[id];img.alt='';img.width=800;img.height=450;img.decoding='async';
     add(a,img,el('h2',g.title,'game-title'),el('p',g.subject,'game-subject'));
     a.onclick=e=>{e.preventDefault();if(player)run(()=>j.prepare(player.player.id,id));else focusLogin()};
     grid.append(a);
   }
   root.append(grid);
   const shopLink=el('a',null,'shop-cta');shopLink.href=player?'#loja':'#entrar';
   const gift=add(el('span',null,'gift-icon'),el('span',null,'gift-bow'),el('span',null,'gift-box'));gift.setAttribute('aria-hidden','true');
   const arrow=el('span','›','shop-arrow');arrow.setAttribute('aria-hidden','true');
   add(shopLink,gift,add(el('div',null,'shop-copy'),el('h2','Loja de Prémios'),el('p','Troca os teus corações por presentes.')),arrow);
   if(!player)shopLink.onclick=e=>{e.preventDefault();focusLogin()};
   root.append(shopLink);
   if(!player){
     const login=section('Entrar como jogador',logform('player'));login.id='entrar';login.classList.add('world-login');
     const actions=add(el('div',null,'row'),btn('Área dos pais',()=>route('#pais'),'alt'),btn('Criar conta dos pais',()=>route('#registar')));
     const legacy=el('details');add(legacy,el('summary','Jogar sem conta (progresso antigo)'));for(const g of Object.values(j.games)){const a=el('a',g.title,'btn alt');a.href=g.path;legacy.append(a,document.createElement('br'))}
     root.append(login,actions,legacy);
   }
   return root;
 }
 function shop(){if(!player)return home();const root=add(el('div'),el('h1','Loja de prémios'),el('p','Os corações dos quatro jogos são teus.'),el('div','♥ '+fmt(player.player.balance)+' corações','wallet'));
 const p=section('Escolhe um presente');for(const item of player.prizes){const can=player.player.balance>=item.price,b=btn(can?'Trocar':'Faltam '+fmt(item.price-player.player.balance),async()=>{if(!confirm('Trocar '+fmt(item.price)+' corações por '+item.name+'?'))return;await j.api('player','redeem',{prize:item.id,op:j.uuid()});await refresh()});b.disabled=!can;add(p,add(el('div',null,'prize'),add(el('div'),el('strong',item.name),el('small','♥ '+fmt(item.price))),b))}if(!player.prizes.length)p.append(el('p','Ainda não há prémios. Pede aos teus pais para escolherem alguns.'));root.append(p);
 const v=section('Os teus vales');for(const x of player.vouchers)add(v,add(el('div',null,'prize'),el('strong',x.name),el('span',x.delivered_at?'Entregue':'Por entregar')));if(!player.vouchers.length)v.append(el('p','Ainda não trocaste nenhum prémio.'));root.append(v);return root}
 function parents(){
   if(!parent){return add(el('div',null,'login'),el('h1','Área dos pais'),section('Entrar como pai ou mãe',logform('parent')),btn('Criar conta dos pais',()=>route('#registar')),btn('Tenho um código de convite',()=>route('#ativar'),'alt'))}
   const root=add(el('div'),el('h1','Área dos pais'),el('p','Gerir os jogadores, a loja e o progresso.'),btn('Terminar sessão dos pais',()=>{j.logout('parent');parent=null;selected=null;route('')},'alt'));
   const players=section('Jogadores');for(const p of parent.players){players.append(add(el('div',null,'prize'),add(el('div'),el('strong',p.username),el('small','♥ '+fmt(p.balance))),btn('Gerir',async()=>{selected=await j.api('parent','player_details',{player:p.id})})))}
   players.append(form([field('Novo nome de utilizador','username'),field('Palavra-passe','password','password')],'Criar jogador',async d=>{await j.api('parent','create_player',d);await refresh();message='Jogador criado.'}));root.append(players);
   if(selected){const p=selected.player,details=section('Gerir '+p.username,el('p','Saldo: '+fmt(p.balance)+' corações'),btn('Fechar',()=>{selected=null},'alt'));
     const update=async(action,data)=>{await j.api('parent',action,{player:p.id,...data});selected=await j.api('parent','player_details',{player:p.id});await refresh()};
     details.append(form([field('Dar corações','amount','number')],'Oferecer',d=>update('gift',{amount:+d.amount,op:j.uuid()})),form([field('Nova palavra-passe','password','password')],'Alterar palavra-passe',d=>update('reset_player_password',d)),btn(p.history_all?'História: fechar épocas futuras':'História: abrir todas as épocas',()=>update('history_setting',{open:!p.history_all}),'alt'));
     const stats=el('div');for(const [id,g] of Object.entries(j.games)){const s=selected.states.find(x=>x.game===id),data=s?.state?.[g.keys[0]],n=id==='matematica'?data?.tot:id==='ilha'?data?.seen?.length:Object.keys(data?.des||{}).length;stats.append(add(el('div',null,'prize'),el('strong',g.title),el('span',s?'Desafios registados: '+(n||0):'Por começar')))}
     details.append(el('h3','Progresso'),stats,el('h3','Importar progresso antigo'),el('p','Importa uma vez, antes de jogar com a nova conta. Os dados originais ficam intactos.'));
     for(const [id,g] of Object.entries(j.games)){const st=selected.states.find(x=>x.game===id);if(st?.revision>0)continue;const f=el('form'),label=el('label',g.title+' — código (opcional)'),input=el('textarea');input.placeholder='Deixa em branco para usar o progresso deste navegador';label.append(input);f.append(label);const b=el('button','Importar');b.type='submit';f.append(b);f.onsubmit=e=>{e.preventDefault();run(async()=>{const old=j.oldState(id,input.value);if(!Object.keys(old.state).length)throw Error('Não há progresso local para importar.');const r=await j.api('parent','import_game',{player:p.id,game:id,...old});if(!r.ok)throw Error('Já existe progresso na conta.');selected=await j.api('parent','player_details',{player:p.id});await refresh();message='Progresso importado.'})};details.append(f)}
     details.append(el('h3','Vales por entregar'));for(const v of selected.vouchers.filter(x=>!x.delivered_at))details.append(add(el('div',null,'prize'),el('strong',v.name),btn('Entregue',()=>update('deliver',{voucher:v.id}))));
     root.append(details);
   }
   const prizes=section('Prémios da loja');for(const p of parent.prizes){const f=form([field('Nome','name','text',p.name),field('Preço em corações','price','number',p.price)],'Guardar',async d=>{await j.api('parent','save_prize',{id:p.id,name:d.name,price:+d.price,position:p.position});await refresh()});f.append(btn('Remover',async()=>{if(confirm('Retirar este prémio da loja?')){await j.api('parent','remove_prize',{id:p.id});await refresh()}},'alt'));prizes.append(f,el('hr'))}
   prizes.append(form([field('Novo prémio','name'),field('Preço em corações','price','number')],'Adicionar prémio',async d=>{await j.api('parent','save_prize',{name:d.name,price:+d.price,position:parent.prizes.length});await refresh()}));root.append(prizes);return root
 }
 function render(){nav.replaceChildren(btn('Jogos',()=>route(''),'alt'),btn('Loja',()=>route('#loja'),'alt'),btn('Pais',()=>route('#pais'),'alt'));if(player)nav.append(btn('Sair',()=>{j.logout('player');player=null;route('')},'alt'));app.replaceChildren();if(message)app.append(el('div',message,'status'));app.append(location.hash==='#pais'?parents():location.hash==='#ativar'?setup():location.hash==='#registar'?register():location.hash==='#loja'?shop():home())}
 addEventListener('hashchange',render);run(refresh);
})();
