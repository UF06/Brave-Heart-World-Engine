import {createHash} from 'node:crypto';
import {memo} from './guard.mjs';
import {spaceJob,normalizeSpace} from '../supabase/functions/_shared/spaceweather.mjs';
const cache=memo({ttl:300000,capacity:48});
const layers={terra:'MODIS_Terra_CorrectedReflectance_TrueColor',aqua:'MODIS_Aqua_CorrectedReflectance_TrueColor'};
const variables=['temperature_2m','relative_humidity_2m','precipitation','cloud_cover','wind_speed_10m'];
const marineVars=['wave_height','wave_period','wave_direction'];
export function coordinate(u){const read=(key,limit)=>{const v=u.searchParams.get(key);if(v===null||!/^[-+]?\d+(?:\.\d{1,5})?$/.test(v)||Math.abs(Number(v))>limit)throw Error('Invalid coordinates');return Math.round(Number(v)*1000)/1000;};return {lat:read('lat',90),lon:read('lon',180)};}
export function validDay(day,now=Date.now()){if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;const date=new Date(day+'T00:00:00Z');return Number.isFinite(+date)&&date.toISOString().slice(0,10)===day&&day>='2002-07-01'&&+date<=now;}
export function terrainGrid(lat,lon){const points=[];for(let y=0;y<7;y++)for(let x=0;x<7;x++){const a=Math.max(-90,Math.min(90,lat+(3-y)*.025)),b=((lon+(x-3)*.025+540)%360)-180;points.push({lat:+a.toFixed(5),lon:+b.toFixed(5)});}return points;}
export function requestSpec(u,{now=Date.now(),preview=false}={}){
 const kind=u.pathname.split('/').at(-1);
 if(kind==='satellite'){const day=u.searchParams.get('date'),layer=u.searchParams.get('layer')||'terra';if(!validDay(day,now)||!Object.hasOwn(layers,layer))throw Error('Invalid date or satellite layer');const url='https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?'+new URLSearchParams({SERVICE:'WMS',VERSION:'1.1.1',REQUEST:'GetMap',LAYERS:layers[layer],STYLES:'',SRS:'EPSG:4326',BBOX:'-180,-90,180,90',WIDTH:'1024',HEIGHT:'512',FORMAT:'image/jpeg',TIME:day});return {kind,url,day,layer,provider:'NASA EOSDIS GIBS'};}
 if(kind==='space')return {kind,url:spaceJob.url,provider:'NOAA SWPC'};
 if(!['weather','terrain','marine'].includes(kind))throw Error('Unsupported Infinity query');
 if(!preview)throw Error('Open-Meteo preview disabled; enable only for eligible non-commercial use');
 const {lat,lon}=coordinate(u);const spec={kind,lat,lon,provider:'Open-Meteo'};
 if(kind==='terrain'){if(Math.abs(lat)>89.9)throw Error('Terrain grid unavailable near poles');const points=terrainGrid(lat,lon);return {...spec,points,url:'https://api.open-meteo.com/v1/elevation?'+new URLSearchParams({latitude:points.map(p=>p.lat).join(','),longitude:points.map(p=>p.lon).join(',')})};}
 if(kind==='weather')return {...spec,url:'https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:String(lat),longitude:String(lon),current:variables.join(','),timezone:'GMT',forecast_days:'1'})};
 return {...spec,url:'https://marine-api.open-meteo.com/v1/marine?'+new URLSearchParams({latitude:String(lat),longitude:String(lon),hourly:marineVars.join(','),timezone:'GMT',forecast_days:'1'})};
}
async function bounded(r,limit){if(!r.ok||!r.body)throw Error('Upstream HTTP '+r.status);const reader=r.body.getReader();const chunks=[];let n=0;try{for(;;){const {value,done}=await reader.read();if(done)break;n+=value.length;if(n>limit){await reader.cancel();throw Error('Upstream response too large');}chunks.push(Buffer.from(value));}return Buffer.concat(chunks);}finally{reader.releaseLock();}}
const numeric=(v)=>typeof v==='number'&&Number.isFinite(v);
const utc=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?Z?$/.test(s)&&Number.isFinite(Date.parse(s.replace(/Z?$/,'Z')))?new Date(s.replace(/Z?$/,'Z')).toISOString():null;
export function decodeData(spec,bytes,contentType,now=Date.now()){
 if(spec.kind==='satellite'){if(!/^image\/jpeg\b/i.test(contentType)||bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes.at(-2)!==255||bytes.at(-1)!==217)throw Error('No valid satellite JPEG returned');return {image:'data:image/jpeg;base64,'+bytes.toString('base64'),requestedDate:spec.day,layer:spec.layer,note:'Requested imagery day, not exact acquisition time. Clouds and coverage gaps may be present.'};}
 const x=JSON.parse(bytes.toString('utf8'));
 if(spec.kind==='space')return {records:normalizeSpace(x,now).sort((a,b)=>a.observed_at.localeCompare(b.observed_at))};
 if(spec.kind==='terrain'){if(!Array.isArray(x.elevation)||x.elevation.length!==49||!x.elevation.every(v=>v===null||numeric(v))||!x.elevation.some(numeric))throw Error('Invalid elevation grid');return {points:spec.points.map((p,i)=>({...p,elevation:x.elevation[i]})),note:'Copernicus DEM GLO-90 (2021 release); sampled grid, not current surface or full-resolution terrain'};}
 const validCoord=numeric(x.latitude)&&numeric(x.longitude)&&Math.abs(x.latitude)<=90&&Math.abs(x.longitude)<=180;if(!validCoord||x.utc_offset_seconds!==0)throw Error('Invalid model location/timezone');
 const fields=spec.kind==='weather'?variables:marineVars,source=spec.kind==='weather'?x.current:x.hourly,units=spec.kind==='weather'?x.current_units:x.hourly_units;if(!source||!units)throw Error('Missing model data');
 if(spec.kind==='weather'){const time=utc(source.time);if(!time||!fields.some(k=>numeric(source[k])))throw Error('Invalid current model data');return {time,modelLat:x.latitude,modelLon:x.longitude,values:fields.map(k=>({name:k,value:numeric(source[k])?source[k]:null,unit:String(units[k]||'')})),note:'Numerical weather model estimate, not a station observation'};}
 if(!Array.isArray(source.time)||!source.time.length||source.time.length>48||!fields.every(k=>Array.isArray(source[k])&&source[k].length===source.time.length))throw Error('Invalid marine series');const rows=source.time.map((t,i)=>({time:utc(t),values:fields.map(k=>({name:k,value:numeric(source[k][i])?source[k][i]:null,unit:String(units[k]||'')}))}));if(rows.some(r=>!r.time)||!rows.some(r=>r.values.some(v=>v.value!==null)))throw Error('Marine data unavailable for location');return {modelLat:x.latitude,modelLon:x.longitude,rows,note:'Numerical wave forecast; model grid may be offshore of selected coordinates. Not for navigation.'};
}
export async function infinityResponse(u,{fetcher=fetch,preview=process.env.BH_OPEN_METEO_PREVIEW==='1',clock=Date.now,cacheFn=cache}={}){
 let spec;try{spec=requestSpec(u,{preview,now:clock()});}catch(e){return [400,{error:e.message}];}
 try{const out=await cacheFn(spec.url,async()=>{const r=await fetcher(spec.url,{redirect:'error',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'BH-World-Engine/8'}});const bytes=await bounded(r,spec.kind==='satellite'?3000000:400000);const collectedAt=new Date(clock()).toISOString();return {data:decodeData(spec,bytes,r.headers.get('content-type')||'',clock()),passport:{provider:spec.provider,sourceUrl:spec.url,collectedAt,collectionMethod:'On-demand HTTPS request; memory cache',requestedLocation:spec.lat==null?null:{lat:spec.lat,lon:spec.lon},requestedDate:spec.day||null,publicationDate:null,sha256:createHash('sha256').update(bytes).digest('hex'),persistent:false,evidenceStatus:'Provider response; not independently verified'}};});return [200,out];}catch{return [503,{error:'Provider unavailable or invalid response; no substitute values.',source:spec.url}];}
}
