begin;
create table public.jd_registration_windows (
 bucket text not null check(length(bucket) between 6 and 64),
 hour_start timestamptz not null,
 attempts integer not null check(attempts between 1 and 300),
 primary key(bucket,hour_start)
);
create index jd_registration_windows_hour on public.jd_registration_windows(hour_start);
alter table public.jd_registration_windows enable row level security;
revoke all on public.jd_registration_windows from public,anon,authenticated;
grant select,insert,update,delete on public.jd_registration_windows to service_role;
create function public.jd_allow_public_registration(p_bucket text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare h timestamptz := date_trunc('hour',now());
begin
 if p_bucket is null or p_bucket !~ '^[0-9a-f]{64}$' then return false; end if;
 delete from public.jd_registration_windows where hour_start<h-interval '24 hours';
 insert into public.jd_registration_windows(bucket,hour_start,attempts) values(p_bucket,h,1)
 on conflict(bucket,hour_start) do update set attempts=jd_registration_windows.attempts+1 where jd_registration_windows.attempts<8;
 if not found then return false; end if;
 insert into public.jd_registration_windows(bucket,hour_start,attempts) values('global',h,1)
 on conflict(bucket,hour_start) do update set attempts=jd_registration_windows.attempts+1 where jd_registration_windows.attempts<300;
 return found;
end $$;
revoke all on function public.jd_allow_public_registration(text) from public,anon,authenticated;
grant execute on function public.jd_allow_public_registration(text) to service_role;
commit;
