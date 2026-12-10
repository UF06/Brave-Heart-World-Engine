import {createHash} from 'node:crypto';
import {memo} from './guard.mjs';
import {coordinate,validDay} from './infinity.mjs';
const cached=memo({ttl:3600000,capacity:16});
export const moonURL='https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_2k.jpg';
export const moonReference='https://svs.gsfc.nasa.gov/4720/';
export function imageSpec(u,now=Date.now()){
 const kind=u.pathname.split('/').at(-1);
 if(kind==='moon')return {kind,url:moonURL,provider:'NASA SVS / LRO LROC',reference:moonReference,period:'2025 color composite',bounds:null};
 if(kind!=='regional')throw Error('Unknown imagery request');
 const {lat,lon}=coordinate(u),day=u.searchParams.get('date'),scale=Number(u.searchParams.get('span')||2);
 if(!validDay(day,now)||!([.5,2,8,20].includes(scale)))throw Error('Invalid date or region span');
 // Clip rather than wrap at the date line; disclose the actual bounds.
 const bounds=[Math.max(-180,lon-scale/2),Math.max(-90,lat-scale/2),Math.min(180,lon+scale/2),Math.min(90,lat+scale/2)].map(x=>+x.toFixed(5));
 const layer=u.searchParams.get('layer')||'terra';if(!['terra','aqua'].includes(layer))throw Error('Invalid satellite layer');
 const width=1024,height=Math.max(256,Math.min(1024,Math.round(width*(bounds[3]-bounds[1])/(bounds[2]-bounds[0]))));
 const query=new URLSearchParams({SERVICE:'WMS',VERSION:'1.1.1',REQUEST:'GetMap',LAYERS:`MODIS_${layer==='terra'?'Terra':'Aqua'}_CorrectedReflectance_TrueColor`,STYLES:'',SRS:'EPSG:4326',BBOX:bounds.join(','),WIDTH:String(width),HEIGHT:String(height),FORMAT:'image/jpeg',TIME:day});
 return {kind,url:'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?'+query,provider:'NASA EOSDIS GIBS',reference:'https://www.earthdata.nasa.gov/data/projects/gibs',period:day,bounds,width,height,layer};
}
export async function imageryResponse(u,{fetcher=fetch,clock=Date.now,cache=cached}={}){
 let spec;try{spec=imageSpec(u,clock());}catch(e){return [400,{error:e.message}];}
 try{const value=await cache(spec.url,async()=>{const r=await fetcher(spec.url,{redirect:'error',signal:AbortSignal.timeout(15000),headers:{Accept:'image/jpeg','User-Agent':'BH-World-Engine/24'}});if(!r.ok||!r.body||!/^image\/jpeg\b/i.test(r.headers.get('content-type')||''))throw Error('Unexpected image response');let n=0;const chunks=[];for await(const b of r.body){n+=b.length;if(n>2500000)throw Error('Image too large');chunks.push(b);}const raw=Buffer.concat(chunks);if(n<4||raw[0]!==255||raw[1]!==216||raw.at(-2)!==255||raw.at(-1)!==217)throw Error('Invalid JPEG');return {image:'data:image/jpeg;base64,'+raw.toString('base64'),bounds:spec.bounds,period:spec.period,passport:{provider:spec.provider,sourceUrl:spec.url,reference:spec.reference,observationPeriod:spec.period,collectedAt:new Date(clock()).toISOString(),sha256:createHash('sha256').update(raw).digest('hex'),collectionMethod:'On-demand HTTPS retrieval; bounded memory cache',note:spec.kind==='moon'?'LRO-derived color composite optimized for visualization; not a live image or elevation measurement.':'Requested imagery day, not exact acquisition time; clouds, resolution and coverage gaps vary. Not street-level imagery.'}};});return [200,value];}catch{return [503,{error:'Authentic imagery unavailable. No substitute image will be presented as real.',source:spec.reference}];}
}
export function releaseAssessment(status,jobs,now=Date.now()){
 const sources=Array.isArray(status?.sources)?status.sources:[],map=new Map(sources.map(r=>[r.id,r]));
 const checks=jobs.map(j=>{const s=map.get(j.id),stamp=s?.last_success,ms=typeof stamp==='string'?Date.parse(stamp):NaN;return {id:j.id,registered:!!s,successful:Number.isFinite(ms)&&ms<=now,latestSuccess:Number.isFinite(ms)&&ms<=now?stamp:null};});
 return {registered:checks.filter(x=>x.registered).length,successful:checks.filter(x=>x.successful).length,expected:checks.length,allHaveSuccessfulRun:checks.length>0&&checks.every(x=>x.successful),checks,note:'Recorded successful runs only; does not certify fresh observations, schedules, access controls or production readiness.'};
}
