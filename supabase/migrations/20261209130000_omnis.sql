-- V9 review/apply only to the dedicated staging project after the four prior migrations.
begin;
create table bh_genesis.lab_observations (
 id text primary key check(id ~ '^[0-9a-f]{64}$'),
 kind text not null check(kind in ('satellite','space','terrain','weather','marine')),
 passport jsonb not null,
 data jsonb not null,
 archived_at timestamptz not null default now(),
 check(octet_length(data::text)<=250000), check(octet_length(passport::text)<=16000)
);
alter table bh_genesis.lab_observations enable row level security;
revoke all on bh_genesis.lab_observations from public,anon,authenticated,service_role;
grant select,insert on bh_genesis.lab_observations to service_role;
create index lab_observations_time on bh_genesis.lab_observations(archived_at);
create function public.bh_archive_lab(p_id text,p_kind text,p_passport jsonb,p_data jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
begin
 if p_id is null or p_id !~ '^[0-9a-f]{64}$' or p_kind not in ('satellite','space','terrain','weather','marine') or p_kind is null or p_passport is null or p_data is null or jsonb_typeof(p_passport)<>'object' or jsonb_typeof(p_data)<>'object' or octet_length(p_data::text)>250000 or octet_length(p_passport::text)>16000 then raise exception 'Invalid archive record'; end if;
 perform pg_catalog.pg_advisory_xact_lock(94100219);
 if exists(select 1 from bh_genesis.lab_observations where id=p_id) then return jsonb_build_object('id',p_id,'status','existing'); end if;
 if (select count(*) from bh_genesis.lab_observations)>=1000 or (select count(*) from bh_genesis.lab_observations where archived_at>=now()-interval '24 hours')>=50 then return jsonb_build_object('status','capacity'); end if;
 insert into bh_genesis.lab_observations(id,kind,passport,data) values(p_id,p_kind,p_passport,p_data);
 return jsonb_build_object('id',p_id,'status','saved');
end $$;
revoke all on function public.bh_archive_lab(text,text,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.bh_archive_lab(text,text,jsonb,jsonb) to service_role;
commit;
