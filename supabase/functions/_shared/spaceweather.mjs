export const spaceJob={id:'noaa:kp',name:'NOAA SWPC / Planetary Kp',url:'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',interval:900000,scope:'Global estimated three-hour geomagnetic index; not a local measurement'};
export function normalizeSpace(data,now=Date.now()){
 if(!Array.isArray(data)||!data.length||data.length>1000)throw Error('Invalid NOAA Kp response');
 const legacy=Array.isArray(data[0]);let records=data;
 if(legacy){const [header,...body]=data;if(!header.includes('time_tag')||!header.includes('Kp'))throw Error('Missing NOAA fields');records=body.map(r=>Object.fromEntries(header.map((k,i)=>[k,r[i]])));}
 return records.map(r=>{const raw=r.time_tag;if(typeof raw!=='string'||!/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z)?$/.test(raw))throw Error('Invalid NOAA time');const time=Date.parse(raw.replace(' ','T').replace(/Z?$/,'Z'));const kp=legacy&&typeof r.Kp==='string'&&r.Kp.trim()!==''?Number(r.Kp):r.Kp;if(!Number.isFinite(time)||time>now+60000||!Number.isFinite(kp)||kp<0||kp>9)throw Error('Invalid NOAA measurement');const at=new Date(time).toISOString();return {key:at,period:'3-hour index',observed_at:at,published_at:null,source_revision_at:null,country:null,value:{kp,kind:'NOAA estimated planetary Kp; worldwide index, not local prediction'}};});
}
