const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function tilePoint(lat,lon,z){
 if(![lat,lon,z].every(Number.isFinite)||!Number.isInteger(z)||z<0||z>19)throw Error('Invalid location or zoom');
 const n=2**z,r=clamp(lat,-85.05112878,85.05112878)*Math.PI/180;
 return {x:((lon+180)/360*n%n+n)%n,y:clamp((1-Math.asinh(Math.tan(r))/Math.PI)/2*n,0,n-1e-9)};
}
export function geoPoint(x,y,z){
 const n=2**z;return {lat:Math.atan(Math.sinh(Math.PI*(1-2*clamp(y,0,n)/n)))*180/Math.PI,lon:((x/n*360)%360+360)%360-180};
}
export function tileURL(layer,z,x,y,day){
 if(!Number.isInteger(z)||z<0||z>(layer==='satellite'?9:19)||!Number.isInteger(x)||!Number.isInteger(y)||y<0||y>=2**z)throw Error('Invalid tile');
 const n=2**z;x=((x%n)+n)%n;
 if(layer==='map')return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
 if(layer!=='satellite'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day)))throw Error('Invalid satellite day');
 return `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/${day}/GoogleMapsCompatible_Level9/${z}/${y}/${x}.jpg`;
}
export function visibleTiles(lat,lon,z,w,h){
 const {x,y}=tilePoint(lat,lon,z),left=x*256-w/2,top=y*256-h/2,n=2**z,out=[];
 for(let row=Math.floor(top/256);row<=Math.floor((top+h-1)/256);row++){
  if(row<0||row>=n)continue;
  for(let col=Math.floor(left/256);col<=Math.floor((left+w-1)/256);col++)out.push({x:col,y:row,left:col*256-left,top:row*256-top});
 }return out;
}
