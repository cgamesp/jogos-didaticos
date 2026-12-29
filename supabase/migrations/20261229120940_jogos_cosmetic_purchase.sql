begin;
create function public.jd_spend(p_player uuid,p_item text,p_amount integer)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare b bigint;
begin
 if p_item is null or length(p_item) not between 1 and 150 or p_amount is null or p_amount not between 1 and 1000 then raise exception 'invalid purchase'; end if;
 select balance into strict b from public.jd_players where id=p_player for update;
 if exists(select 1 from public.jd_ledger where player_id=p_player and event_key='cosmetic:'||p_item) then return jsonb_build_object('ok',true,'balance',b); end if;
 if b<p_amount then return jsonb_build_object('ok',false,'balance',b); end if;
 insert into public.jd_ledger(player_id,event_key,delta,source) values(p_player,'cosmetic:'||p_item,-p_amount,'camarim');
 update public.jd_players set balance=balance-p_amount where id=p_player returning balance into b;
 return jsonb_build_object('ok',true,'balance',b);
end $$;
revoke all on function public.jd_spend(uuid,text,integer) from public,anon,authenticated;
grant execute on function public.jd_spend(uuid,text,integer) to service_role;
commit;
