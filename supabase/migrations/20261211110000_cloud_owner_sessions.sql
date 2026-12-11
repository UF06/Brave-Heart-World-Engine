begin;
create schema bh_owner;
revoke all on schema bh_owner from public, anon, authenticated;
grant usage on schema bh_owner to service_role;
create table bh_owner.sessions (
 token_hash text primary key check(token_hash ~ '^[a-f0-9]{64}$'),
 config_hash text not null check(config_hash ~ '^[a-f0-9]{64}$'),
 created_at timestamptz not null default clock_timestamp(),
 expires_at timestamptz not null
);
create table bh_owner.login_limit (id boolean primary key default true check(id), started_at timestamptz not null, attempts integer not null);
alter table bh_owner.sessions enable row level security;
alter table bh_owner.login_limit enable row level security;
revoke all on all tables in schema bh_owner from public, anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema bh_owner to service_role;
create function public.bh_owner_attempt() returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 insert into bh_owner.login_limit as l(id,started_at,attempts) values(true,clock_timestamp(),1)
 on conflict(id) do update set attempts=case when l.started_at <= clock_timestamp()-interval '15 minutes' then 1 else least(l.attempts+1,26) end, started_at=case when l.started_at <= clock_timestamp()-interval '15 minutes' then clock_timestamp() else l.started_at end returning attempts into n;
 return n<=25;
end $$;
create function public.bh_owner_issue(p_token text,p_config text) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 perform pg_catalog.pg_advisory_xact_lock(98124027);
 delete from bh_owner.sessions where expires_at<=clock_timestamp() or config_hash<>p_config;
 delete from bh_owner.sessions where token_hash in (select token_hash from bh_owner.sessions order by created_at desc,token_hash offset 7);
 insert into bh_owner.sessions(token_hash,config_hash,expires_at) values(p_token,p_config,clock_timestamp()+interval '8 hours');
 return true;
end $$;
create function public.bh_owner_check(p_token text,p_config text) returns boolean language sql security invoker set search_path='' as $$ select exists(select 1 from bh_owner.sessions where token_hash=p_token and config_hash=p_config and expires_at>clock_timestamp()) $$;
create function public.bh_owner_revoke(p_token text) returns boolean language plpgsql security invoker set search_path='' as $$ begin delete from bh_owner.sessions where token_hash=p_token;return true;end $$;
revoke all on function public.bh_owner_attempt(),public.bh_owner_issue(text,text),public.bh_owner_check(text,text),public.bh_owner_revoke(text) from public,anon,authenticated;
grant execute on function public.bh_owner_attempt(),public.bh_owner_issue(text,text),public.bh_owner_check(text,text),public.bh_owner_revoke(text) to service_role;
commit;
