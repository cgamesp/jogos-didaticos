begin;
create table public.jd_setup_tokens (
 token_hash bytea primary key, 
 expires_at timestamptz not null,
 used boolean not null default false
);
alter table public.jd_setup_tokens enable row level security;
revoke all on public.jd_setup_tokens from public,anon,authenticated;
grant select,insert,update,delete on public.jd_setup_tokens to service_role;
create function public.jd_claim_setup(p_code text) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 update public.jd_setup_tokens set used=true where token_hash=extensions.digest(p_code,'sha256') and not used and expires_at>now();
 return found;
end $$;
create function public.jd_release_setup(p_code text) returns void language sql security invoker set search_path='' as $$
 update public.jd_setup_tokens set used=false where token_hash=extensions.digest(p_code,'sha256') and expires_at>now();
$$;
revoke all on function public.jd_claim_setup(text),public.jd_release_setup(text) from public,anon,authenticated;
grant execute on function public.jd_claim_setup(text),public.jd_release_setup(text) to service_role;
commit;
