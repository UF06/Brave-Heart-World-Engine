import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {upstream} from './sources.mjs';
const minute=60000, day=86400000;
const indicators=['SP.POP.TOTL','NY.GDP.PCAP.CD','SP.DYN.LE00.IN','AG.LND.FRST.ZS','IT.NET.USER.ZS','EN.ATM.CO2E.PC','EG.ELC.ACCS.ZS','SP.URB.TOTL.IN.ZS'];
export const jobs=[{id:'usgs',name:'USGS / Earthquakes',path:'/api/quakes?window=day',interval:minute},...indicators.map(i=>({id:'wb:'+i,name:'World Bank / '+i,path:'/api/global?indicator='+i,interval:day})),{id:'nasa',name:'NASA / Exoplanet discoveries',path:'/api/exoplanets',interval:day},{id:'gbif',name:'GBIF / Rwanda occurrence index',path:'/api/biodiversity?country=RW',interval:day}];
const asURL=p=>new URL(p,'http://localhost');
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const finite=Number.isFinite;
export function normalize(job,data,now){
 if(job.id==='usgs'){
  if(data?.type!=='FeatureCollection'||!Array.isArray(data.features))throw Error('Invalid earthquake collection');
  return data.features.filter(f=>f?.properties?.type==='earthquake').map(f=>{const p=f.properties,c=f.geometry?.coordinates;if(typeof f.id!=='string'||!Array.isArray(c)||c.length<3||!c.slice(0,3).every(finite)||Math.abs(c[0])>180||Math.abs(c[1])>90||!finite(p.time)||!finite(p.updated)||p.time<0||p.time>now+minute||!finite(p.mag))throw Error('Malformed earthquake observation');return {key:f.id,observed:p.time,revision:p.updated,value:{place:String(p.place||'Unknown'),magnitude:p.mag,lon:c[0],lat:c[1],depth:c[2],status:String(p.status||'unknown')}};});
 }
 if(job.id.startsWith('wb:')){if(!Array.isArray(data?.[1])||Number(data[0]?.pages)>1)throw Error('Invalid or incomplete indicator response');return data[1].filter(r=>r.value!==null&&/^[A-Z]{3}$/.test(r.countryiso3code||'')).map(r=>{if(!finite(r.value)||!/^\d{4}$/.test(String(r.date))||+r.date<1800||+r.date>new Date(now).getUTCFullYear()||r.indicator?.id!==job.id.slice(3))throw Error('Malformed indicator observation');return {key:r.countryiso3code+':'+r.date,observed:Date.UTC(+r.date,0,1),revision:now,value:{country:r.countryiso3code,year:+r.date,value:r.value}};});}
 if(job.id==='nasa'){if(!Array.isArray(data))throw Error('Invalid discovery response');return data.map(r=>{if(!Number.isInteger(r.disc_year)||r.disc_year<1900||r.disc_year>new Date(now).getUTCFullYear()||!Number.isInteger(r.n)||r.n<0)throw Error('Malformed discovery record');return {key:String(r.disc_year),observed:Date.UTC(r.disc_year,0,1),revision:now,value:{year:r.disc_year,count:r.n}};});}
 if(job.id==='gbif'){if(!Number.isInteger(data?.count)||data.count<0)throw Error('Invalid occurrence count');return [{key:'RW:'+new Date(now).toISOString().slice(0,10),observed:now,revision:now,value:{country:'RW',count:data.count,kind:'occurrence records, not species'}}];}throw Error('Unknown source');
}
export function createEngine(file,{fetcher=fetch,clock=Date.now}={}){
 if(file!==':memory:')mkdirSync(dirname(file),{recursive:true});const db=new DatabaseSync(file);db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS source_state(id TEXT PRIMARY KEY, last_attempt INTEGER, last_success INTEGER, next_due INTEGER NOT NULL DEFAULT 0, failures INTEGER NOT NULL DEFAULT 0,error TEXT, snapshot_hash TEXT, count INTEGER NOT NULL DEFAULT 0); CREATE TABLE IF NOT EXISTS snapshots(id INTEGER PRIMARY KEY,source_id TEXT NOT NULL, collected INTEGER NOT NULL, hash TEXT NOT NULL,payload TEXT NOT NULL); CREATE INDEX IF NOT EXISTS snapshots_source ON snapshots(source_id,id DESC); CREATE TABLE IF NOT EXISTS observations(source_id TEXT NOT NULL, observation_key TEXT NOT NULL, observed INTEGER NOT NULL, revision INTEGER NOT NULL, value TEXT NOT NULL, first_seen INTEGER NOT NULL,last_seen INTEGER NOT NULL,PRIMARY KEY(source_id,observation_key)); CREATE TABLE IF NOT EXISTS runs(id INTEGER PRIMARY KEY,source_id TEXT NOT NULL, time INTEGER NOT NULL,status TEXT NOT NULL,count INTEGER NOT NULL,detail TEXT);`);
 for(const j of jobs)db.prepare('INSERT OR IGNORE INTO source_state(id) VALUES(?)').run(j.id);
 let busy=false, timer=null, closed=false;
 const state=id=>db.prepare('SELECT * FROM source_state WHERE id=?').get(id);
 const status=()=>({scheduler:timer?'running':'stopped',busy,serverTime:clock(),sources:jobs.map(j=>({...state(j.id),name:j.name,interval:j.interval,source:upstream(asURL(j.path))})),total:db.prepare('SELECT count(*) n FROM observations').get().n,snapshots:db.prepare('SELECT count(*) n FROM snapshots').get().n,runs:db.prepare('SELECT source_id,time,status,count,detail FROM runs ORDER BY id DESC LIMIT 25').all()});
 async function collect(j){const before=state(j.id), now=clock();db.prepare('UPDATE source_state SET last_attempt=? WHERE id=?').run(now,j.id);try{
  const url=upstream(asURL(j.path));const res=await fetcher(url,{signal:AbortSignal.timeout(10000),redirect:'error',headers:{accept:'application/json'}});if(!res.ok)throw Error('Upstream HTTP '+res.status);const text=await res.text();if(text.length>12000000)throw Error('Response exceeds size limit');const payload=JSON.parse(text);const rows=normalize(j,payload,clock());const h=hash(payload);const end=clock();db.exec('BEGIN');try{
   if(before.snapshot_hash!==h)db.prepare('INSERT INTO snapshots(source_id,collected,hash,payload) VALUES(?,?,?,?)').run(j.id,end,h,text);
   const up=db.prepare(`INSERT INTO observations VALUES(?,?,?,?,?,?,?) ON CONFLICT(source_id,observation_key) DO UPDATE SET observed=excluded.observed, revision=excluded.revision,value=excluded.value,last_seen=excluded.last_seen WHERE excluded.revision>=observations.revision`);
   for(const r of rows)up.run(j.id,r.key,r.observed,r.revision,JSON.stringify(r.value),end,end);
   db.prepare('UPDATE source_state SET last_success=?,next_due=?,failures=0,error=NULL,snapshot_hash=?,count=? WHERE id=?').run(end,end+j.interval,h,rows.length,j.id);
   db.prepare('INSERT INTO runs(source_id,time,status,count,detail) VALUES(?,?,?,?,?)').run(j.id,end,'ok',rows.length,before.snapshot_hash===h?'Unchanged snapshot':'Updated snapshot');
   db.prepare('DELETE FROM snapshots WHERE source_id=? AND id NOT IN (SELECT id FROM snapshots WHERE source_id=? ORDER BY id DESC LIMIT 30)').run(j.id,j.id);
   db.exec('DELETE FROM runs WHERE id NOT IN (SELECT id FROM runs ORDER BY id DESC LIMIT 1000)');db.exec('COMMIT');
  }catch(e){db.exec('ROLLBACK');throw e;}
 }catch(e){const end=clock(),fail=before.failures+1,delay=Math.min(day,Math.max(minute,j.interval)*2**Math.min(fail-1,5));const detail=String(e.message||'Collection failed').slice(0,200);db.prepare('UPDATE source_state SET failures=?,error=?,next_due=? WHERE id=?').run(fail,detail,end+delay,j.id);db.prepare('INSERT INTO runs(source_id,time,status,count,detail) VALUES(?,?,?,?,?)').run(j.id,end,'error',0,detail);db.exec('DELETE FROM runs WHERE id NOT IN (SELECT id FROM runs ORDER BY id DESC LIMIT 1000)');}}
 async function tick(){if(busy||closed)return;busy=true;try{for(const j of jobs){if(closed)break;if(state(j.id).next_due<=clock())await collect(j);}}finally{busy=false;}}
 function start(){if(timer||closed)return;timer=setInterval(()=>void tick().catch(console.error),15000);timer.unref();void tick().catch(console.error);}
 function stop(){if(timer)clearInterval(timer);timer=null;}
 function snapshot(u){const j=jobs.find(j=>upstream(asURL(j.path))===upstream(u)&&upstream(u));if(!j)return null;const s=state(j.id);const row=db.prepare('SELECT payload FROM snapshots WHERE source_id=? ORDER BY id DESC LIMIT 1').get(j.id);return row?{data:JSON.parse(row.payload),source:upstream(asURL(j.path)),fetchedAt:s.last_success,stale:!!s.error||clock()-s.last_success>j.interval*2,persistent:true}:null;}
 function observations(id){if(!jobs.some(j=>j.id===id))return null;return db.prepare('SELECT observation_key,observed,revision,value,first_seen,last_seen FROM observations WHERE source_id=? ORDER BY observed DESC,observation_key LIMIT 500').all(id).map(r=>({...r,value:JSON.parse(r.value)}));}
 return {start,stop,tick,status,snapshot,observations,close(){stop();if(busy)throw Error('Collection active');closed=true;db.close();}};
}
