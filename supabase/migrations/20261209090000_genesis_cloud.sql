-- Apply only to a dedicated BH World Engine staging project first.
begin;
create schema if not exists bh_genesis;
revoke all on schema bh_genesis from public, anon, authenticated;
grant usage on schema bh_genesis to service_role;
create table bh_genesis.sources (
 id text primary key, name text not null, url text not null check (url like 'https://%'), scope text not null,
 interval_ms bigint not null check(interval_ms>=60000), next_due timestamptz not null default now(),
 last_attempt timestamptz, last_success timestamptz, lease_until timestamptz, lease_token uuid,
 failures integer not null default 0, error text, snapshot_hash text, count integer not null default 0
);
create table bh_genesis.snapshots (
 source_id text references bh_genesis.sources(id), hash text not null, fetched_at timestamptz not null, payload jsonb not null,
 primary key(source_id,hash)
);
create table bh_genesis.observations (
 source_id text references bh_genesis.sources(id), observation_key text not null, country text, period text,
 observed_at timestamptz, published_at timestamptz, source_revision_at timestamptz,
 value jsonb not null, value_hash text not null, snapshot_hash text not null,
 first_seen timestamptz not null, last_seen timestamptz not null, changed_at timestamptz not null,
 source_url text not null, collection_method text not null default 'Scheduled HTTPS API request',
 verification text not null default 'provider-reported; not independently verified',
 primary key(source_id,observation_key)
);
create index observations_country on bh_genesis.observations(source_id,country,changed_at desc);
create table bh_genesis.revisions (
 id bigint generated always as identity primary key, source_id text not null, observation_key text not null,
 collected_at timestamptz not null, record jsonb not null,
 foreign key(source_id,observation_key) references bh_genesis.observations(source_id,observation_key)
);
create index revisions_key on bh_genesis.revisions(source_id,observation_key,id desc);
create table bh_genesis.runs (
 id bigint generated always as identity primary key, source_id text references bh_genesis.sources(id),
 attempted_at timestamptz not null, finished_at timestamptz not null, status text not null check(status in ('ok','error')),
 count integer not null, detail text
);
create function bh_genesis.ms(t timestamptz) returns bigint language sql immutable strict set search_path='' as $$ select (extract(epoch from t)*1000)::bigint $$;
create function public.bh_claim(p_source text) returns uuid language plpgsql security invoker set search_path='' as $$
declare tok uuid:=gen_random_uuid(); claimed uuid;
begin
 update bh_genesis.sources set lease_token=tok,lease_until=now()+interval '3 minutes',last_attempt=now()
 where id=p_source and next_due<=now() and (lease_until is null or lease_until<=now()) returning lease_token into claimed;
 return claimed;
end $$;
create function public.bh_finish(p_source text,p_token uuid,p_collected timestamptz,p_hash text,p_payload jsonb,p_rows jsonb,p_error text) returns boolean language plpgsql security invoker set search_path='' as $$
declare s bh_genesis.sources%rowtype; r jsonb; prev bh_genesis.observations%rowtype; current_row bh_genesis.observations%rowtype; n integer; rev timestamptz;
begin
 select * into s from bh_genesis.sources where id=p_source for update;
 if not found or s.lease_token is distinct from p_token or p_token is null or s.lease_until<=now() then raise exception 'Invalid or expired collection lease'; end if;
 if p_collected is null or p_collected< s.last_attempt-interval '5 minutes' or p_collected>now()+interval '1 minute' then raise exception 'Invalid collection timestamp'; end if;
 if p_error is not null then
  update bh_genesis.sources set failures=failures+1,error=left(p_error,200),next_due=now()+make_interval(secs=>least(86400,interval_ms/1000*power(2,least(failures,5)))::double precision),lease_token=null,lease_until=null where id=p_source;
  insert into bh_genesis.runs(source_id,attempted_at,finished_at,status,count,detail) values(p_source,s.last_attempt,now(),'error',0,left(p_error,200));
 else
  if p_hash is null or p_hash !~ '^[a-f0-9]{64}$' or p_payload is null or jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows)>10000 then raise exception 'Invalid collection payload'; end if;
  n:=jsonb_array_length(p_rows);
  insert into bh_genesis.snapshots values(p_source,p_hash,p_collected,p_payload) on conflict(source_id,hash) do update set fetched_at=excluded.fetched_at;
  for r in select value from jsonb_array_elements(p_rows) loop
   if coalesce(r->>'key','')='' or coalesce(r->>'hash','') !~ '^[a-f0-9]{64}$' or r->'value' is null then raise exception 'Invalid observation'; end if;
   select * into prev from bh_genesis.observations where source_id=p_source and observation_key=r->>'key';
   rev:=(r->>'source_revision_at')::timestamptz;
   if found and prev.source_revision_at is not null and (rev is null or rev<prev.source_revision_at) then continue; end if;
   if found and prev.value_hash=r->>'hash' then
    update bh_genesis.observations set last_seen=greatest(last_seen,p_collected) where source_id=p_source and observation_key=r->>'key';
   else
    insert into bh_genesis.observations(source_id,observation_key,country,period,observed_at,published_at,source_revision_at,value,value_hash,snapshot_hash,first_seen,last_seen,changed_at,source_url)
    values(p_source,r->>'key',r->>'country',r->>'period',(r->>'observed_at')::timestamptz,(r->>'published_at')::timestamptz,rev,r->'value',r->>'hash',p_hash,p_collected,p_collected,p_collected,s.url)
    on conflict(source_id,observation_key) do update set country=excluded.country,period=excluded.period,observed_at=excluded.observed_at,published_at=excluded.published_at,source_revision_at=excluded.source_revision_at,value=excluded.value,value_hash=excluded.value_hash,snapshot_hash=excluded.snapshot_hash,last_seen=excluded.last_seen,changed_at=excluded.changed_at
    returning * into current_row;
    insert into bh_genesis.revisions(source_id,observation_key,collected_at,record) values(p_source,r->>'key',p_collected,to_jsonb(current_row));
   end if;
  end loop;
  update bh_genesis.sources set last_success=p_collected,next_due=now()+make_interval(secs=>(interval_ms/1000)::double precision),failures=0,error=null,snapshot_hash=p_hash,count=n,lease_token=null,lease_until=null where id=p_source;
  insert into bh_genesis.runs(source_id,attempted_at,finished_at,status,count,detail) values(p_source,s.last_attempt,now(),'ok',n,'Validated source response');
  -- Bounded raw snapshot retention, not a complete permanent raw archive. Normalized revisions remain.
  delete from bh_genesis.snapshots where source_id=p_source and hash not in (select hash from bh_genesis.snapshots where source_id=p_source order by fetched_at desc limit 3);
 end if;
 delete from bh_genesis.runs where id not in (select id from bh_genesis.runs order by id desc limit 1000);
 return true;
end $$;
create function public.bh_status() returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('serverTime',bh_genesis.ms(now()),'total',(select count(*) from bh_genesis.observations),'snapshots',(select count(*) from bh_genesis.snapshots),
 'sources',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'source',url,'scope',scope,'interval',interval_ms,'last_attempt',bh_genesis.ms(last_attempt),'last_success',bh_genesis.ms(last_success),'next_due',bh_genesis.ms(next_due),'lease_until',bh_genesis.ms(lease_until),'failures',failures,'error',error,'count',count) order by id) from bh_genesis.sources),'[]'::jsonb),
 'runs',coalesce((select jsonb_agg(to_jsonb(x) order by x.time desc) from (select source_id,bh_genesis.ms(finished_at) as time,status,count,detail from bh_genesis.runs order by id desc limit 25)x),'[]'::jsonb)) $$;
create function public.bh_archive(p_source text,p_offset integer default 0,p_country text default null) returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(x) order by x.changed_at desc,x.observation_key),'[]'::jsonb) from (select observation_key,country,period,observed_at,published_at,source_revision_at,value,first_seen,last_seen,changed_at,source_url,collection_method,verification,value_hash,snapshot_hash from bh_genesis.observations where source_id=p_source and (p_country is null or country=p_country) order by changed_at desc,observation_key limit 100 offset greatest(0,least(p_offset,100000))) x $$;
create function public.bh_passport(p_source text,p_key text) returns jsonb language sql stable security invoker set search_path='' as $$
 select to_jsonb(o)||jsonb_build_object('provider',s.name,'scope',s.scope,'interval_ms',s.interval_ms,'raw_snapshot_retained',exists(select 1 from bh_genesis.snapshots b where b.source_id=o.source_id and b.hash=o.snapshot_hash),'revisions',coalesce((select jsonb_agg(to_jsonb(x) order by x.id desc) from (select id,collected_at,record from bh_genesis.revisions where source_id=p_source and observation_key=p_key order by id desc limit 50)x),'[]'::jsonb)) from bh_genesis.observations o join bh_genesis.sources s on s.id=o.source_id where o.source_id=p_source and o.observation_key=p_key $$;
create function public.bh_snapshot(p_source text) returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('data',b.payload,'source',s.url,'fetchedAt',bh_genesis.ms(s.last_success),'stale',s.error is not null or now()>s.last_success+make_interval(secs=>(s.interval_ms/500)::double precision),'persistent',true,'collectionMethod','Scheduled HTTPS API request','snapshotHash',b.hash) from bh_genesis.sources s join bh_genesis.snapshots b on b.source_id=s.id and b.hash=s.snapshot_hash where s.id=p_source $$;
-- Explicitly restrict new objects; no changes to other projects or existing schemas.
insert into bh_genesis.sources(id,name,url,scope,interval_ms) values
('usgs','USGS / Earthquakes','https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson','Worldwide earthquake feed',60000),
('wb:SP.POP.TOTL','World Bank / Population','https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=400','Reporting countries and territories',86400000),
('wb:NY.GDP.PCAP.CD','World Bank / GDP per capita','https://api.worldbank.org/v2/country/all/indicator/NY.GDP.PCAP.CD?format=json&mrnev=1&per_page=400','Reporting countries and territories',86400000),
('wb:SP.DYN.LE00.IN','World Bank / Life expectancy','https://api.worldbank.org/v2/country/all/indicator/SP.DYN.LE00.IN?format=json&mrnev=1&per_page=400','Reporting countries and territories',86400000),
('wb:AG.LND.FRST.ZS','World Bank / Forest coverage','https://api.worldbank.org/v2/country/all/indicator/AG.LND.FRST.ZS?format=json&mrnev=1&per_page=400','Reporting countries and territories',86400000),
('wb:IT.NET.USER.ZS','World Bank / Internet adoption','https://api.worldbank.org/v2/country/all/indicator/IT.NET.USER.ZS?format=json&mrnev=1&per_page=400','Reporting countries and territories',86400000),
('wb:EN.ATM.CO2E.PC','World Bank / CO2 emissions per capita','https://api.worldbank.org/v2/country/all/indicator/EN.ATM.CO2E.PC?format=json&mrnev=1&per_page=400','Reporting countries and territories',86400000),
('wb:EG.ELC.ACCS.ZS','World Bank / Electricity access','https://api.worldbank.org/v2/country/all/indicator/EG.ELC.ACCS.ZS?format=json&mrnev=1&per_page=400','Reporting countries and territories',86400000),
('wb:SP.URB.TOTL.IN.ZS','World Bank / Urban population','https://api.worldbank.org/v2/country/all/indicator/SP.URB.TOTL.IN.ZS?format=json&mrnev=1&per_page=400','Reporting countries and territories',86400000),
('nasa','NASA / Exoplanet discoveries','https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+disc_year%2Ccount%28*%29+as+n+from+pscomppars+where+disc_year+is+not+null+group+by+disc_year+order+by+disc_year&format=json','Confirmed exoplanet archive',86400000),
('gbif:world','GBIF / Worldwide occurrence index','https://api.gbif.org/v1/occurrence/search?limit=0&facet=country&facetLimit=300','Worldwide occurrence index; reported country facets only',86400000);
alter table bh_genesis.sources enable row level security;
alter table bh_genesis.snapshots enable row level security;
alter table bh_genesis.observations enable row level security;
alter table bh_genesis.revisions enable row level security;
alter table bh_genesis.runs enable row level security;
revoke all on all tables in schema bh_genesis from public,anon,authenticated,service_role;
revoke all on all sequences in schema bh_genesis from public,anon,authenticated,service_role;
grant select,insert,update,delete on all tables in schema bh_genesis to service_role;
grant usage,select on all sequences in schema bh_genesis to service_role;
revoke all on function bh_genesis.ms(timestamptz) from public,anon,authenticated;
grant execute on function bh_genesis.ms(timestamptz) to service_role;
revoke all on function public.bh_claim(text),public.bh_finish(text,uuid,timestamptz,text,jsonb,jsonb,text),public.bh_status(),public.bh_archive(text,integer,text),public.bh_passport(text,text),public.bh_snapshot(text) from public,anon,authenticated;
grant execute on function public.bh_claim(text),public.bh_finish(text,uuid,timestamptz,text,jsonb,jsonb,text),public.bh_status(),public.bh_archive(text,integer,text),public.bh_passport(text,text),public.bh_snapshot(text) to service_role;
commit;
