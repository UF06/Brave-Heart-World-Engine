-- Additive, apply only to dedicated staging after the two previous migrations.
begin;
insert into bh_genesis.sources(id,name,url,scope,interval_ms) values('nasa:eonet','NASA / Natural event tracker','https://eonet.gsfc.nasa.gov/api/v3/events?status=all&days=30&limit=100','Worldwide curated natural events; latest 100 within 30 days; not exhaustive',900000) on conflict(id) do nothing;
commit;
