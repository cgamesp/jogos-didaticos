const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),crypto=require('node:crypto');
class Storage{constructor(){this.m=new Map}getItem(k){return this.m.get(k)||null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}}
const localStorage=new Storage,sessionStorage=new Storage;
const fake={console,Storage,localStorage,sessionStorage,crypto:crypto.webcrypto,URLSearchParams,AbortController,setTimeout,clearTimeout,setInterval:()=>0,location:{pathname:'/jogos-didaticos/matematica/',search:'?conta=1',replace(){}},window:null,document:{addEventListener(){}},fetch:async(url,init)=>({ok:true,json:async()=>({ok:true,revision:1,balance:3})})};fake.window=fake;
vm.createContext(fake);vm.runInContext(fs.readFileSync('docs/portal-client.js','utf8'),fake);
const j=fake.JD,k='cancao-perdida-v1',id='test',old={v:1,h:14,ja:{a:'abcd'},vales:[{n:'Livro',c:20,ok:1}]};
localStorage.setItem(k,JSON.stringify(old));
const m=j.oldState('matematica');assert.equal(m.balance,14);assert.equal(m.vouchers[0].name,'Livro');assert.equal(m.state[k].ja.a,'abcd');assert.equal(JSON.parse(localStorage.getItem(k)).h,14);
j.write('jd.session.player',{user:{id},access_token:'test',expires_at:9999999999},sessionStorage);j.write(j.launchKey,{id,game:'matematica',launchId:'a'},sessionStorage);
j.saveQueue(id,'matematica',{launchId:'a',revision:0,state:{[k]:{v:1,h:0}},balance:0,events:[],dirty:false,version:0});
vm.runInContext(fs.readFileSync('docs/game-bridge.js','utf8'),fake);assert.equal(JSON.parse(localStorage.getItem(k)).h,0);
fake.JDGame.award('des:1',3);localStorage.setItem(k,JSON.stringify({v:1,h:3}));assert.equal(j.loadQueue(id,'matematica').events[0].amount,3);assert.equal(JSON.parse(localStorage.m.get(k)).h,14);
j.flush(id,'matematica').then(async q=>{assert.equal(q.balance,3);assert.equal(q.dirty,false);assert.equal(q.events.length,0);const k2='valeNascente.v1';localStorage.setItem(k2,JSON.stringify({v:1,des:{'a.0.0':{t:1}}}));let prompted=false;fake.confirm=()=>{prompted=true;return false};fake.fetch=async()=>({ok:true,json:async()=>({revision:0,imported:false,state:{},balance:3,history_all:true})});await j.prepare(id,'ciencias');assert.equal(prompted,true);assert.equal(j.loadQueue(id,'ciencias'),null);assert.ok(JSON.parse(localStorage.getItem(k2)).des['a.0.0']);console.log('Portal: importação, aviso antes de iniciar, isolamento de dados e sincronização passaram.');process.exit()}).catch(e=>{console.error(e);process.exit(1)});
