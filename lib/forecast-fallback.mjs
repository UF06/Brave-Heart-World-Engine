export function normalizeOpenMeteo(x){
 const h=x?.hourly;
 if(!Array.isArray(h?.time)||!Array.isArray(h?.temperature_2m))throw Error('Invalid forecast response');
 const at=(k,i)=>typeof h[k]?.[i]==='number'&&Number.isFinite(h[k][i])?h[k][i]:null;
 const labels={0:'clear',1:'mainly clear',2:'partly cloudy',3:'overcast',45:'fog',48:'rime fog',51:'light drizzle',53:'drizzle',55:'heavy drizzle',61:'light rain',63:'rain',65:'heavy rain',71:'light snow',73:'snow',75:'heavy snow',80:'light showers',81:'showers',82:'heavy showers',95:'thunderstorm'};
 const rows=h.time.slice(0,100).flatMap((t,i)=>{const time=typeof t==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(t)?t+':00Z':null;const temp=at('temperature_2m',i);if(!time||!Number.isFinite(Date.parse(time))||temp===null)return [];return [{time,temp,humidity:at('relative_humidity_2m',i),wind:at('wind_speed_10m',i),direction:at('wind_direction_10m',i),cloud:at('cloud_cover',i),symbol:labels[at('weather_code',i)]||null,precip:at('precipitation',i),interval:null}];});
 if(!rows.length)throw Error('No forecast rows');return {issuedAt:null,rows};
}
export function openMeteoURL(lat,lon){
 const u=new URL('https://api.open-meteo.com/v1/forecast');
 u.search=new URLSearchParams({latitude:String(lat),longitude:String(lon),hourly:'temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,cloud_cover,weather_code,precipitation',timezone:'GMT',wind_speed_unit:'ms',forecast_days:'5'});
 return u.href;
}
