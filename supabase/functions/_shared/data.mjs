import {spaceJob,normalizeSpace} from './spaceweather.mjs';
import {eonetJob,normalizeEonet} from './eonet.mjs';
import {newsJob,normalizeNews} from './news.mjs';
import {countries} from './countries.mjs';
export {countries};
const day=86400000;
const wb=['SP.POP.TOTL','NY.GDP.PCAP.CD','SP.DYN.LE00.IN','AG.LND.FRST.ZS','IT.NET.USER.ZS','EN.ATM.CO2E.PC','EG.ELC.ACCS.ZS','SP.URB.TOTL.IN.ZS'];
const names=['Population','GDP per capita','Life expectancy','Forest coverage','Internet adoption','CO2 emissions per capita','Electricity access','Urban population'];
const by3=new Map(countries.map(c=>[c.iso3,c]));by3.set('XKX',{iso2:'XK',iso3:'XKX',name:'Kosovo (World Bank designation)'});
const by2=new Map(countries.map(c=>[c.iso2,c]));by2.set('XK',by3.get('XKX'));
export const jobs=[{id:'usgs',name:'USGS / Earthquakes',url:'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson',interval:60000,scope:'Worldwide earthquake feed'},...wb.map((i,n)=>({id:'wb:'+i,name:'World Bank / '+names[n],url:`https://api.worldbank.org/v2/country/all/indicator/${i}?format=json&mrnev=1&per_page=400`,interval:day,scope:'Reporting countries and territories'})),{id:'nasa',name:'NASA / Exoplanet discoveries',url:'https://exoplanetarchive.ipac.caltech.edu/TAP/sync?'+new URLSearchParams({query:'select disc_year,count(*) as n from pscomppars where disc_year is not null group by disc_year order by disc_year',format:'json'}),interval:day,scope:'Confirmed exoplanet archive'},{id:'gbif:world',name:'GBIF / Worldwide occurrence index',url:'https://api.gbif.org/v1/occurrence/search?limit=0&facet=country&facetLimit=300',interval:day,scope:'Worldwide occurrence index; reported country facets only'},eonetJob,newsJob,spaceJob];
const iso=v=>new Date(v).toISOString();
const finite=Number.isFinite;
const safeCount=v=>Number.isSafeInteger(v)&&v>=0;
export function normalize(job,data,now=Date.now()){
 const currentYear=new Date(now).getUTCFullYear();
 const annual=(key,year,value,country=null)=>({key,period:String(year),observed_at:null,published_at:null,source_revision_at:null,country,value});
 const validYear=y=>Number.isInteger(y)&&y>=1800&&y<=currentYear;
 let rows;
 if(job.id==='usgs'){
  if(data?.type!=='FeatureCollection'||!Array.isArray(data.features))throw Error('Invalid earthquake collection');
  rows=data.features.filter(f=>f?.properties?.type==='earthquake').map(f=>{const p=f.properties,c=f.geometry?.coordinates;if(typeof f.id!=='string'||!f.id||!Array.isArray(c)||c.length<3||!c.slice(0,3).every(finite)||Math.abs(c[0])>180||Math.abs(c[1])>90||!finite(p.time)||!finite(p.updated)||p.time<0||p.time>now+60000||p.updated<p.time||p.updated>now+60000||!finite(p.mag))throw Error('Invalid earthquake record');return {key:f.id,period:null,observed_at:iso(p.time),published_at:null,source_revision_at:iso(p.updated),country:null,value:{place:String(p.place||'Unknown'),magnitude:p.mag,lon:c[0],lat:c[1],depth:c[2],status:String(p.status||'unknown'),event_url:typeof p.url==='string'&&p.url.startsWith('https://earthquake.usgs.gov/')?p.url:null}};});
 }else if(job.id.startsWith('wb:')){
  if(!Array.isArray(data?.[1])||Number(data[0]?.pages)!==1)throw Error('Invalid or incomplete World Bank response');
  rows=data[1].filter(r=>r.value!==null&&by3.has(r.countryiso3code)).map(r=>{const year=Number(r.date),c=by3.get(r.countryiso3code);if(!finite(r.value)||!validYear(year)||r.indicator?.id!==job.id.slice(3))throw Error('Invalid indicator record');return annual(c.iso3+':'+year,year,{country:c.iso3,year,value:r.value},c.iso2);});
 }else if(job.id==='nasa'){
  if(!Array.isArray(data))throw Error('Invalid NASA response');rows=data.map(r=>{if(!validYear(r.disc_year)||!safeCount(r.n))throw Error('Invalid NASA discovery count');return annual(String(r.disc_year),r.disc_year,{year:r.disc_year,count:r.n});});
 }else if(job.id==='gbif:world'){
  const facet=data?.facets?.find(f=>String(f.field).toUpperCase()==='COUNTRY');if(!safeCount(data?.count)||!Array.isArray(facet?.counts)||facet.counts.length>=300)throw Error('Invalid or potentially truncated GBIF country breakdown');
  const period=iso(now).slice(0,10);const build=(key,count,country)=>({key:key+':'+period,period,observed_at:null,published_at:null,source_revision_at:null,country,value:{country:country||'WORLD',count,kind:'Indexed occurrence records, not species or living individuals',as_of_collection:true}});
  rows=[build('WORLD',data.count,null)];let sum=0;for(const r of facet.counts){const c=String(r.name).toUpperCase();if(!safeCount(r.count))throw Error('Invalid GBIF count');sum+=r.count;if(by2.has(c))rows.push(build(c,r.count,c));}if(sum>data.count)throw Error('Country counts exceed worldwide total');
 }else if(job.id===eonetJob.id){rows=normalizeEonet(data,now);
 }else if(job.id===spaceJob.id){rows=normalizeSpace(data,now);
 }else if(job.id===newsJob.id){rows=normalizeNews(data,now);
 }else throw Error('Unknown job');
 if(rows.length>10000||new Set(rows.map(r=>r.key)).size!==rows.length)throw Error('Oversized or duplicate source records');return rows;
}
export async function digest(value){const bytes=new TextEncoder().encode(typeof value==='string'?value:JSON.stringify(value));const h=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(h),b=>b.toString(16).padStart(2,'0')).join('');}
export async function readPayload(response,limit=3000000){if(!response.ok)throw Error('Upstream HTTP '+response.status);const reader=response.body?.getReader();if(!reader)throw Error('No response body');const decoder=new TextDecoder();let text='',size=0;try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();throw Error('Source response exceeds limit');}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();return JSON.parse(text);}finally{reader.releaseLock();}}
