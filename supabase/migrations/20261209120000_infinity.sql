-- Additive: review and apply only to dedicated BH World Engine staging.
begin;
insert into bh_genesis.sources(id,name,url,scope,interval_ms) values('noaa:kp','NOAA SWPC / Planetary Kp','https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json','Global estimated three-hour geomagnetic index; not a local measurement',900000) on conflict(id) do nothing;
commit;
