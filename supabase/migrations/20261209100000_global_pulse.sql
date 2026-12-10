-- Apply after Genesis Cloud on dedicated staging only.
begin;
insert into bh_genesis.sources(id,name,url,scope,interval_ms) values('gdelt:world','GDELT / Global Pulse','https://api.gdeltproject.org/api/v2/doc/doc?query=%28climate+OR+economy+OR+science+OR+technology+OR+education+OR+biodiversity+OR+development%29&mode=ArtList&format=json&maxrecords=100&timespan=24h&sort=DateDesc','Worldwide monitored news; selected topics, max 100 per poll',900000);
-- Source metadata only; never mark an indexed report as verified.
create index if not exists observations_pulse_seen on bh_genesis.observations(source_id, (value->>'seen_at') desc, observation_key) where source_id='gdelt:world';
create function public.bh_pulse(p_offset integer default 0) returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(x) order by x.value->>'seen_at' desc,x.observation_key),'[]'::jsonb) from (select observation_key,value,first_seen,last_seen,changed_at,source_url,collection_method,verification from bh_genesis.observations where source_id='gdelt:world' order by value->>'seen_at' desc,observation_key limit 100 offset greatest(0,least(p_offset,100000))) x $$;
revoke all on function public.bh_pulse(integer) from public,anon,authenticated;
grant execute on function public.bh_pulse(integer) to service_role;
commit;
