-- V18: apply to dedicated staging project only, after prior five migrations.
begin;
create schema bh_reality;
revoke all on schema bh_reality from public,anon,authenticated;
grant usage on schema bh_reality to service_role;
create table bh_reality.news_items(id text primary key, payload jsonb not null, collected_at timestamptz not null default now(), check(octet_length(payload::text)<=16000));
create table bh_reality.media_items(id text primary key, payload jsonb not null, collected_at timestamptz not null default now(), check(octet_length(payload::text)<=16000));
create table bh_reality.update_state(id boolean primary key default true check(id), last_attempt timestamptz,last_success timestamptz,lease_until timestamptz,sources jsonb not null default '[]');
insert into bh_reality.update_state(id) values(true);
create table bh_reality.ui_settings(owner uuid primary key references auth.users(id) on delete cascade, settings jsonb not null check(octet_length(settings::text)<=20000), updated_at timestamptz not null default now());
create table bh_reality.security_history(id bigint generated always as identity primary key, owner uuid not null references auth.users(id) on delete cascade, entry jsonb not null check(octet_length(entry::text)<=4096), created_at timestamptz not null default now());
create index reality_news_time on bh_reality.news_items(collected_at desc);
create index reality_media_time on bh_reality.media_items(collected_at desc);
create index reality_security_owner on bh_reality.security_history(owner,created_at desc);
alter table bh_reality.news_items enable row level security;
alter table bh_reality.media_items enable row level security;
alter table bh_reality.update_state enable row level security;
alter table bh_reality.ui_settings enable row level security;
alter table bh_reality.security_history enable row level security;
revoke all on all tables in schema bh_reality from public,anon,authenticated,service_role;
grant select,insert,update,delete on all tables in schema bh_reality to service_role;
grant usage,select on all sequences in schema bh_reality to service_role;
create function public.bh_reality_claim(p_force boolean default false) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 update bh_reality.update_state set lease_until=now()+interval '3 minutes',last_attempt=now() where id and (lease_until is null or lease_until<now()) and (last_attempt is null or last_attempt<now()-(case when p_force then interval '1 minute' else interval '24 hours' end));
 return found;
end $$;
create function public.bh_reality_save(p_news jsonb,p_media jsonb,p_sources jsonb,p_success boolean,p_finish boolean default false) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if jsonb_typeof(p_news)<>'array' or jsonb_typeof(p_media)<>'array' or jsonb_array_length(p_news)>500 or jsonb_array_length(p_media)>500 or octet_length(p_sources::text)>30000 then raise exception 'Invalid collection';end if;
 perform pg_catalog.pg_advisory_xact_lock(98124018);
 insert into bh_reality.news_items(id,payload,collected_at) select x->>'id',x,now() from jsonb_array_elements(p_news) x where length(x->>'id') between 1 and 100 on conflict(id) do update set payload=excluded.payload,collected_at=excluded.collected_at;
 insert into bh_reality.media_items(id,payload,collected_at) select x->>'id',x,now() from jsonb_array_elements(p_media) x where length(x->>'id') between 1 and 100 on conflict(id) do update set payload=excluded.payload,collected_at=excluded.collected_at;
 delete from bh_reality.news_items where id in(select id from bh_reality.news_items order by collected_at desc,id offset 1500);
 delete from bh_reality.media_items where id in(select id from bh_reality.media_items order by collected_at desc,id offset 1000);
 update bh_reality.update_state set last_success=case when p_success then now() else last_success end,sources=p_sources,lease_until=case when p_finish then null else lease_until end where id;
 return true;
end $$;
create function public.bh_reality_read(p_kind text,p_query text,p_category text,p_filter text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare records jsonb; state bh_reality.update_state%rowtype;
begin
 if length(p_query)>150 or p_kind not in ('news','media') then raise exception 'Invalid query';end if;
 select * into state from bh_reality.update_state where id;
 if p_kind='news' then
 select coalesce(jsonb_agg(payload order by collected_at desc),'[]') into records from (select payload,collected_at from bh_reality.news_items where (p_category in ('','All') or payload->>'category'=p_category) and (p_query='' or position(lower(p_query) in lower(concat_ws(' ',payload->>'title',payload->>'summary',payload->>'source')))>0) order by collected_at desc limit 100) x;
 else
 select coalesce(jsonb_agg(payload order by collected_at desc),'[]') into records from (select payload,collected_at from bh_reality.media_items where (p_query='' or position(lower(p_query) in lower(concat_ws(' ',payload->>'title',payload->>'summary',payload->>'network')))>0) and (p_filter='all' or p_filter='chinese' and payload->>'isChinese'='true' and payload->>'kind'='series' or p_filter=payload->>'kind' or p_filter='netflix' and lower(payload->>'network')='netflix' or p_filter='studio:'||(payload->>'studio')) order by collected_at desc limit 100) x;
 end if;
 return jsonb_build_object('rows',records,'lastUpdated',state.last_success,'lastAttempt',state.last_attempt,'sources',state.sources);
end $$;
create function public.bh_reality_settings_get(p_owner uuid) returns jsonb language sql security invoker set search_path='' as $$ select settings from bh_reality.ui_settings where owner=p_owner $$;
create function public.bh_reality_settings_set(p_owner uuid,p_settings jsonb) returns boolean language plpgsql security invoker set search_path='' as $$ begin insert into bh_reality.ui_settings(owner,settings) values(p_owner,p_settings) on conflict(owner) do update set settings=excluded.settings,updated_at=now();return true;end $$;
create function public.bh_reality_security_get(p_owner uuid) returns jsonb language sql security invoker set search_path='' as $$ select coalesce(jsonb_agg(entry order by created_at desc),'[]') from (select entry,created_at from bh_reality.security_history where owner=p_owner order by created_at desc limit 100) x $$;
create function public.bh_reality_security_add(p_owner uuid,p_entry jsonb) returns boolean language plpgsql security invoker set search_path='' as $$ begin perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_owner::text));insert into bh_reality.security_history(owner,entry) values(p_owner,p_entry);delete from bh_reality.security_history where owner=p_owner and id in(select id from bh_reality.security_history where owner=p_owner order by created_at desc,id desc offset 100);return true;end $$;
revoke all on function public.bh_reality_claim(boolean),public.bh_reality_save(jsonb,jsonb,jsonb,boolean,boolean),public.bh_reality_read(text,text,text,text),public.bh_reality_settings_get(uuid),public.bh_reality_settings_set(uuid,jsonb),public.bh_reality_security_get(uuid),public.bh_reality_security_add(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.bh_reality_claim(boolean),public.bh_reality_save(jsonb,jsonb,jsonb,boolean,boolean),public.bh_reality_read(text,text,text,text),public.bh_reality_settings_get(uuid),public.bh_reality_settings_set(uuid,jsonb),public.bh_reality_security_get(uuid),public.bh_reality_security_add(uuid,jsonb) to service_role;
commit;
