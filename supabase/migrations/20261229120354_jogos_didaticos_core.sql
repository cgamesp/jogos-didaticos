begin;
create table public.jd_parents (
 id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
create table public.jd_players (
 id uuid primary key references auth.users(id) on delete cascade,
 parent_id uuid not null references public.jd_parents(id) on delete restrict,
 username text not null unique check (username ~ '^[a-z0-9][a-z0-9_-]{2,31}$'),
 balance bigint not null default 0 check(balance >= 0),
 created_at timestamptz not null default now()
);
create index jd_players_parent on public.jd_players(parent_id);
create table public.jd_game_state (
 player_id uuid not null references public.jd_players(id) on delete cascade,
 game text not null check(game in ('matematica','ciencias','historia','ilha')),
 state jsonb not null default '{}'::jsonb check(jsonb_typeof(state)='object'),
 revision bigint not null default 0 check(revision >= 0),
 last_op uuid,
 imported boolean not null default false,
 updated_at timestamptz not null default now(),
 primary key(player_id,game)
);
create table public.jd_ledger (
 player_id uuid not null references public.jd_players(id) on delete cascade,
 event_key text not null check(length(event_key) between 1 and 300),
 delta integer not null check(delta <> 0),
 source text not null,
 created_at timestamptz not null default now(),
 primary key(player_id,event_key)
);
create table public.jd_prizes (
 id uuid primary key default gen_random_uuid(),
 parent_id uuid not null references public.jd_parents(id) on delete cascade,
 name text not null check(length(name) between 1 and 100),
 price integer not null check(price between 1 and 1000000),
 active boolean not null default true,
 position integer not null default 0
);
create index jd_prizes_parent on public.jd_prizes(parent_id);
create table public.jd_vouchers (
 id uuid primary key default gen_random_uuid(),
 player_id uuid not null references public.jd_players(id) on delete cascade,
 prize_id uuid references public.jd_prizes(id) on delete set null,
 name text not null check(length(name) between 1 and 100),
 price integer not null check(price between 1 and 1000000),
 redeemed_at timestamptz not null default now(),
 delivered_at timestamptz,
 unique(player_id,id)
);
create index jd_vouchers_player on public.jd_vouchers(player_id);
alter table public.jd_parents enable row level security;
alter table public.jd_players enable row level security;
alter table public.jd_game_state enable row level security;
alter table public.jd_ledger enable row level security;
alter table public.jd_prizes enable row level security;
alter table public.jd_vouchers enable row level security;
revoke all on public.jd_parents,public.jd_players,public.jd_game_state,public.jd_ledger,public.jd_prizes,public.jd_vouchers from anon, authenticated, public;
grant select,insert,update,delete on public.jd_parents,public.jd_players,public.jd_game_state,public.jd_ledger,public.jd_prizes,public.jd_vouchers to service_role;

create function public.jd_init_parent(p_id uuid) returns void language plpgsql security invoker set search_path = '' as $$
begin
  if exists(select 1 from public.jd_players where id=p_id) then raise exception 'not a parent'; end if;
  insert into public.jd_parents(id) values(p_id) on conflict do nothing;
  if found then
    insert into public.jd_prizes(parent_id,name,price,position) values
      (p_id,'Livro de Um Diário do Banana',200,0),
      (p_id,'Ida ao Jumpers',500,1),
      (p_id,'Viagem à Coreia do Sul',10000,2);
  end if;
end $$;

create function public.jd_sync(p_player uuid,p_game text,p_revision bigint,p_state jsonb,p_events jsonb,p_op uuid)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare c public.jd_game_state; b bigint; e jsonb; k text; a integer; credited integer:=0;
begin
  if p_game not in ('matematica','ciencias','historia','ilha') or p_state is null or jsonb_typeof(p_state)<>'object' or octet_length(p_state::text)>4000000 or p_events is null or jsonb_typeof(p_events)<>'array' or jsonb_array_length(p_events)>500 or p_op is null then raise exception 'invalid sync'; end if;
  select balance into strict b from public.jd_players where id=p_player for update;
  insert into public.jd_game_state(player_id,game) values(p_player,p_game) on conflict do nothing;
  select * into strict c from public.jd_game_state where player_id=p_player and game=p_game for update;
  if c.last_op=p_op then return jsonb_build_object('ok',true,'revision',c.revision,'balance',b,'credited',0); end if;
  if c.revision<>p_revision then return jsonb_build_object('ok',false,'conflict',true,'revision',c.revision,'balance',b,'state',c.state); end if;
  for e in select value from jsonb_array_elements(p_events) loop
    k:=e->>'id'; a:=(e->>'amount')::integer;
    if k is null or length(k) not between 1 and 230 or a is null or a not between 1 and 100 then raise exception 'invalid reward'; end if;
    insert into public.jd_ledger(player_id,event_key,delta,source) values(p_player,'earn:'||p_game||':'||k,a,p_game) on conflict do nothing;
    if found then credited:=credited+a; end if;
  end loop;
  update public.jd_players set balance=balance+credited where id=p_player returning balance into b;
  update public.jd_game_state set state=p_state,revision=revision+1,last_op=p_op,updated_at=now() where player_id=p_player and game=p_game returning revision into c.revision;
  return jsonb_build_object('ok',true,'revision',c.revision,'balance',b,'credited',credited);
end $$;

create function public.jd_import(p_parent uuid,p_player uuid,p_game text,p_state jsonb,p_balance integer,p_vouchers jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare b bigint; c public.jd_game_state; v jsonb; n text; a integer;
begin
  if p_game not in ('matematica','ciencias','historia','ilha') or p_balance is null or p_balance not between 0 and 1000000 or (p_game not in ('matematica','ilha') and p_balance<>0) or p_state is null or jsonb_typeof(p_state)<>'object' or octet_length(p_state::text)>4000000 or p_vouchers is null or jsonb_typeof(p_vouchers)<>'array' or jsonb_array_length(p_vouchers)>500 then raise exception 'invalid import'; end if;
  select balance into strict b from public.jd_players where id=p_player and parent_id=p_parent for update;
  insert into public.jd_game_state(player_id,game) values(p_player,p_game) on conflict do nothing;
  select * into strict c from public.jd_game_state where player_id=p_player and game=p_game for update;
  if c.imported or c.revision<>0 then return jsonb_build_object('ok',false,'conflict',true,'revision',c.revision,'balance',b); end if;
  if p_balance>0 then
    insert into public.jd_ledger(player_id,event_key,delta,source) values(p_player,'migration:'||p_game,p_balance,'migration');
  end if;
  for v in select value from jsonb_array_elements(p_vouchers) loop
    n:=v->>'name'; a:=(v->>'price')::integer;
    if n is null or length(n) not between 1 and 100 or a not between 1 and 1000000 then raise exception 'invalid voucher'; end if;
    insert into public.jd_vouchers(player_id,name,price,delivered_at) values(p_player,n,a,case when v->>'delivered'='true' then now() else null end);
  end loop;
  update public.jd_game_state set imported=true,state=p_state,revision=1,updated_at=now() where player_id=p_player and game=p_game;
  update public.jd_players set balance=balance+p_balance where id=p_player returning balance into b;
  return jsonb_build_object('ok',true,'revision',1,'balance',b);
end $$;

create function public.jd_gift(p_parent uuid,p_player uuid,p_amount integer,p_op uuid)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare b bigint;
begin
  if p_amount is null or p_amount not between 1 and 1000000 or p_op is null then raise exception 'invalid gift'; end if;
  select balance into strict b from public.jd_players where id=p_player and parent_id=p_parent for update;
  insert into public.jd_ledger(player_id,event_key,delta,source) values(p_player,'gift:'||p_op,p_amount,'pais') on conflict do nothing;
  if found then update public.jd_players set balance=balance+p_amount where id=p_player returning balance into b; end if;
  return jsonb_build_object('balance',b);
end $$;

create function public.jd_redeem(p_player uuid,p_prize uuid,p_op uuid)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare b bigint; owner_id uuid; p public.jd_prizes; v public.jd_vouchers;
begin
  if p_op is null then raise exception 'invalid redemption'; end if;
  select balance,parent_id into strict b,owner_id from public.jd_players where id=p_player for update;
  select * into v from public.jd_vouchers where id=p_op and player_id=p_player;
  if found then return jsonb_build_object('ok',true,'balance',b,'voucher',to_jsonb(v)); end if;
  select * into strict p from public.jd_prizes where id=p_prize and parent_id=owner_id and active;
  if b<p.price then return jsonb_build_object('ok',false,'balance',b,'reason','insufficient'); end if;
  insert into public.jd_vouchers(id,player_id,prize_id,name,price) values(p_op,p_player,p.id,p.name,p.price) returning * into v;
  insert into public.jd_ledger(player_id,event_key,delta,source) values(p_player,'redeem:'||p_op,-p.price,'loja');
  update public.jd_players set balance=balance-p.price where id=p_player returning balance into b;
  return jsonb_build_object('ok',true,'balance',b,'voucher',to_jsonb(v));
end $$;

revoke all on function public.jd_init_parent(uuid),public.jd_sync(uuid,text,bigint,jsonb,jsonb,uuid),public.jd_import(uuid,uuid,text,jsonb,integer,jsonb),public.jd_gift(uuid,uuid,integer,uuid),public.jd_redeem(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.jd_init_parent(uuid),public.jd_sync(uuid,text,bigint,jsonb,jsonb,uuid),public.jd_import(uuid,uuid,text,jsonb,integer,jsonb),public.jd_gift(uuid,uuid,integer,uuid),public.jd_redeem(uuid,uuid,uuid) to service_role;
commit;
