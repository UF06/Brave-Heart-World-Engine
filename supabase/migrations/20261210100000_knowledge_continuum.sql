-- V20: optional bounded shared public-data snapshot cache. Review on staging first.
begin;
create schema bh_knowledge;
revoke all on schema bh_knowledge from public,anon,authenticated;
grant usage on schema bh_knowledge to service_role;
create table bh_knowledge.snapshots(cache_key text primary key check(cache_key ~ '^[0-9a-f]{64}$'), payload jsonb not null check(octet_length(payload::text)<=200000), saved_at timestamptz not null default now());
alter table bh_knowledge.snapshots enable row level security;
revoke all on bh_knowledge.snapshots from public,anon,authenticated,service_role;
grant select,insert,update,delete on bh_knowledge.snapshots to service_role;
create function public.bh_knowledge_save(p_key text,p_payload jsonb) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if p_key is null or p_key !~ '^[0-9a-f]{64}$' or p_payload is null or jsonb_typeof(p_payload->'rows') is distinct from 'array' or octet_length(p_payload::text)>200000 then raise exception 'Invalid snapshot'; end if;
 perform pg_catalog.pg_advisory_xact_lock(98124020);
 insert into bh_knowledge.snapshots(cache_key,payload) values(p_key,p_payload) on conflict(cache_key) do update set payload=excluded.payload,saved_at=now();
 delete from bh_knowledge.snapshots where cache_key in (select cache_key from bh_knowledge.snapshots order by saved_at desc,cache_key offset 120);
 return true;
end $$;
create function public.bh_knowledge_read(p_key text) returns jsonb language sql security invoker set search_path='' as $$ select payload from bh_knowledge.snapshots where cache_key=p_key $$;
revoke all on function public.bh_knowledge_save(text,jsonb),public.bh_knowledge_read(text) from public,anon,authenticated;
grant execute on function public.bh_knowledge_save(text,jsonb),public.bh_knowledge_read(text) to service_role;
commit;
