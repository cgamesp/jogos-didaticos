// Jogos Didáticos - API do portal. A chave privilegiada nunca sai desta função.
const base = Deno.env.get("SUPABASE_URL")!;
const pick = (name:string, fallback:string) => {
  try { const x=JSON.parse(Deno.env.get(name)||"{}").default; if(x) return x; } catch {}
  return Deno.env.get(fallback)||"";
};
const admin=pick("SUPABASE_SECRET_KEYS","SUPABASE_SERVICE_ROLE_KEY");
const pub=pick("SUPABASE_PUBLISHABLE_KEYS","SUPABASE_ANON_KEY");
const suffix="@players.example.com";
const games=new Set(["matematica","ciencias","historia","ilha"]);
const ident=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
class HttpError extends Error { status:number; constructor(status:number,message:string) { super(message); this.status=status; } }
const check=(v:unknown,msg="Pedido inválido.")=>{if(!v)throw new HttpError(400,msg);};
const uuid=(v:unknown)=>{check(typeof v==="string"&&ident.test(v));return v as string;};
const game=(v:unknown)=>{check(typeof v==="string"&&games.has(v));return v as string;};
const integer=(v:unknown,min:number,max:number)=>{check(typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max);return v as number;};
const name=(v:unknown,max=100)=>{check(typeof v==="string"&&v.trim().length>0&&v.trim().length<=max);return (v as string).trim();};
const state=(v:unknown)=>{check(v&&typeof v==="object"&&!Array.isArray(v)&&JSON.stringify(v).length<4000000);return v;};
const eq=(v:string)=>"eq."+encodeURIComponent(v);
const cors=(origin:string|null)=>({
  "Access-Control-Allow-Origin": origin==="https://cgamesp.github.io"||/^http:\/\/localhost(?::\d+)?$/.test(origin||"")||/^http:\/\/127\.0\.0\.1(?::\d+)?$/.test(origin||"")?origin!: "https://cgamesp.github.io",
  "Vary":"Origin","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store"
});
async function fetchJSON(path:string, method="GET", body?:unknown, actor?:string) {
 const key=actor?pub:admin;
 const headers:Record<string,string>={"apikey":key,"Content-Type":"application/json","Prefer":"return=representation"};
 if(actor)headers.Authorization=actor;
 else if(key.startsWith("eyJ"))headers.Authorization="Bearer "+key;
 const r=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
 const text=await r.text(); let data:any=null; try {data=JSON.parse(text);}catch{}
 if(!r.ok) {
   if(actor) throw new HttpError(401,"Sessão inválida ou expirada.");
   console.error("API",path.split("?")[0],r.status);
   const duplicate=r.status===409||["email_exists","user_already_exists"].includes(data?.error_code||data?.code);
   throw new HttpError(duplicate?409:400,duplicate?"Já existe um registo com estes dados.":"Não foi possível terminar a operação.");
 }
 return data;
}
const table=(path:string,method="GET",body?:unknown)=>fetchJSON("/rest/v1/"+path,method,body);
const rpc=(fn:string,body:unknown)=>table("rpc/"+fn,"POST",body);
const one=(data:any)=>Array.isArray(data)?data[0]||null:null;
const playerById=async(id:string)=>one(await table("jd_players?id="+eq(id)));
const parentById=async(id:string)=>one(await table("jd_parents?id="+eq(id)));
// O limite é persistente e guarda apenas uma identificação pseudonimizada da origem,
// não o IP nem a palavra-passe. O limite global também protege contra origens variadas.
async function registrationBucket(req:Request) {
 const ip=(req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]||"unknown").trim().slice(0,128);
 const enc=new TextEncoder();
 const k=await crypto.subtle.importKey("raw",enc.encode(admin),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const mac=await crypto.subtle.sign("HMAC",k,enc.encode("jd-signup:"+ip));
 return Array.from(new Uint8Array(mac),b=>b.toString(16).padStart(2,"0")).join("");
}
async function createParent(username:string,password:string,invited:boolean) {
 let created:string|null=null;
 try {
   const u=await fetchJSON("/auth/v1/admin/users","POST",{email:username+"@parents.example.com",password,email_confirm:true});
   created=uuid(u.id||u.user?.id);
   if(invited)await rpc("jd_init_parent",{p_id:created});
   else await table("jd_parents","POST",{id:created});
 } catch(e) {
   if(created){try{await fetchJSON("/auth/v1/admin/users/"+created,"DELETE");}catch{}}
   throw e;
 }
}

async function details(player:any, full=false) {
 const q=await Promise.all([
  table("jd_game_state?player_id="+eq(player.id)+"&select="+(full?"*":"game,revision,imported,updated_at")),
  table("jd_prizes?parent_id="+eq(player.parent_id)+"&active=eq.true&order=position.asc"),
  table("jd_vouchers?player_id="+eq(player.id)+"&order=redeemed_at.desc")
 ]);
 return {player,states:q[0],prizes:q[1],vouchers:q[2]};
}
Deno.serve(async(req:Request)=>{
 const headers=cors(req.headers.get("origin"));
 const respond=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return respond({error:"Método inválido."},405);
 try {
 const raw=await req.text(); check(raw.length<5000000);const a=JSON.parse(raw);
 if(a.action==="register_parent"){
   const username=name(a.username,32).toLowerCase();check(/^[a-z0-9][a-z0-9_-]{2,31}$/.test(username),"Usa 3–32 letras sem acentos, algarismos, hífen ou sublinhado.");
   const password=a.password;check(typeof password==="string"&&password.length>=12&&password.length<=128,"A palavra-passe deve ter entre 12 e 128 caracteres.");
   if(!await rpc("jd_allow_public_registration",{p_bucket:await registrationBucket(req)}))throw new HttpError(429,"Foram efetuadas demasiadas tentativas. Tenta novamente mais tarde.");
   try {await createParent(username,password,false);}
   catch(e){if(e instanceof HttpError&&e.status===409)throw new HttpError(409,"Nome de utilizador indisponível.");throw e;}
   return respond({ok:true});
 }
 if(a.action==="setup_parent"){
   const code=a.code;check(typeof code==="string"&&code.length>=24&&code.length<=150,"Código de ativação inválido.");
   const username=name(a.username,32).toLowerCase();check(/^[a-z0-9][a-z0-9_-]{2,31}$/.test(username),"Usa 3–32 letras sem acentos, algarismos, hífen ou sublinhado.");
   const password=a.password;check(typeof password==="string"&&password.length>=8&&password.length<=128,"A palavra-passe deve ter pelo menos 8 caracteres.");
   if(!await rpc("jd_claim_setup",{p_code:code}))throw new HttpError(403,"Código de ativação inválido, expirado ou já utilizado.");
   try {await createParent(username,password,true);return respond({ok:true});}
   catch(e){await rpc("jd_release_setup",{p_code:code});throw e;}
 }
 const token=req.headers.get("authorization");
 if(!token||!token.startsWith("Bearer ")||token.slice(7).split(".").length!==3)throw new HttpError(401,"Inicia sessão.");
 const u=await fetchJSON("/auth/v1/user","GET",undefined,token);
 const id=uuid(u.id);
 if(!u.email_confirmed_at)throw new HttpError(403,"Confirma primeiro o endereço de correio eletrónico.");
 const p=await playerById(id);
 const parent=p?null:await parentById(id);
 const requireParent=()=>{if(!parent)throw new HttpError(403,"Apenas os pais podem realizar esta operação.");};
 const requirePlayer=()=>{if(!p)throw new HttpError(403,"Inicia sessão como jogador.");};
 const own=async(target:unknown)=>{requireParent();const row=await playerById(uuid(target));if(!row||row.parent_id!==id)throw new HttpError(403,"Jogador não autorizado.");return row;};
 switch(a.action) {
 case "profile":
   if(p)return respond({role:"player",...await details(p)});
   if(parent)return respond({role:"parent",players:await table("jd_players?parent_id="+eq(id)+"&order=created_at.asc"),prizes:await table("jd_prizes?parent_id="+eq(id)+"&active=eq.true&order=position.asc")});
   return respond({role:"unregistered"});
 case "init_parent": throw new HttpError(403,"É necessário um código de ativação dos pais.");
 case "create_player": {
   requireParent(); const username=name(a.username,32).toLowerCase();check(/^[a-z0-9][a-z0-9_-]{2,31}$/.test(username),"Usa 3–32 letras sem acentos, algarismos, hífen ou sublinhado.");
   const password=a.password;check(typeof password==="string"&&password.length>=8&&password.length<=128,"A palavra-passe deve ter pelo menos 8 caracteres.");
   if(one(await table("jd_players?username="+eq(username))))throw new HttpError(409,"Nome de utilizador indisponível.");
   const user=await fetchJSON("/auth/v1/admin/users","POST",{email:username+suffix,password,email_confirm:true});
   const uid=uuid(user.id||user.user?.id);
   try {const player=one(await table("jd_players","POST",{id:uid,parent_id:id,username}));return respond({player});}
   catch(e){try{await fetchJSON("/auth/v1/admin/users/"+uid,"DELETE");}catch{}throw e;}
 }
 case "reset_player_password": {
   const row=await own(a.player);const password=a.password;check(typeof password==="string"&&password.length>=8&&password.length<=128,"A palavra-passe deve ter pelo menos 8 caracteres.");
   await fetchJSON("/auth/v1/admin/users/"+row.id,"PUT",{password});return respond({ok:true});
 }
 case "player_details": return respond(await details(await own(a.player),true));
 case "get_game": {
   requirePlayer();const g=game(a.game);const saved=one(await table("jd_game_state?player_id="+eq(id)+"&game="+eq(g)));
   return respond({state:saved?.state||{},revision:saved?.revision||0,balance:p.balance,imported:!!saved?.imported,history_all:p.history_all});
 }
 case "sync": {
   requirePlayer();const g=game(a.game);check(Array.isArray(a.events)&&a.events.length<=500);
   return respond(await rpc("jd_sync",{p_player:id,p_game:g,p_revision:integer(a.revision,0,Number.MAX_SAFE_INTEGER),p_state:state(a.state),p_events:a.events,p_op:uuid(a.op)}));
 }
 case "import_game": {
   const row=await own(a.player);const g=game(a.game);check(Array.isArray(a.vouchers)&&a.vouchers.length<=500);
   const result=await rpc("jd_import",{p_parent:id,p_player:row.id,p_game:g,p_state:state(a.state),p_balance:integer(a.balance,0,1000000),p_vouchers:a.vouchers});
   if(result.ok&&g==="historia"&&typeof a.state?.["fioDoTempo.v1"]?.todas==="boolean")await table("jd_players?id="+eq(row.id),"PATCH",{history_all:a.state["fioDoTempo.v1"].todas});
   return respond(result);
 }
 case "gift": {
   const row=await own(a.player);
   return respond(await rpc("jd_gift",{p_parent:id,p_player:row.id,p_amount:integer(a.amount,1,1000000),p_op:uuid(a.op)}));
 }
 case "history_setting": {
   const row=await own(a.player);check(typeof a.open==="boolean");await table("jd_players?id="+eq(row.id),"PATCH",{history_all:a.open});return respond({ok:true});
 }
 case "save_prize": {
   requireParent();const body={name:name(a.name),price:integer(a.price,1,1000000),position:integer(a.position??0,0,10000)};
   const data=a.id?await table("jd_prizes?id="+eq(uuid(a.id))+"&parent_id="+eq(id)+"&active=eq.true","PATCH",body):await table("jd_prizes","POST",{...body,parent_id:id});
   check(one(data),"Prémio não encontrado.");return respond({prize:one(data)});
 }
 case "remove_prize": {
   requireParent();await table("jd_prizes?id="+eq(uuid(a.id))+"&parent_id="+eq(id),"PATCH",{active:false});return respond({ok:true});
 }
 case "spend_cosmetic": {
   requirePlayer();return respond(await rpc("jd_spend",{p_player:id,p_item:name(a.item,150),p_amount:integer(a.amount,1,1000)}));
 }
 case "redeem": {
   requirePlayer();return respond(await rpc("jd_redeem",{p_player:id,p_prize:uuid(a.prize),p_op:uuid(a.op)}));
 }
 case "deliver": {
   const row=await own(a.player);await table("jd_vouchers?id="+eq(uuid(a.voucher))+"&player_id="+eq(row.id)+"&delivered_at=is.null","PATCH",{delivered_at:new Date().toISOString()});return respond({ok:true});
 }
 default:throw new HttpError(400,"Operação desconhecida.");
 }
 }catch(e){if(e instanceof HttpError)return respond({error:e.message},e.status);console.error("Pedido falhou",e instanceof Error?e.name:"unknown");return respond({error:"Não foi possível concluir o pedido."},400);}
});
