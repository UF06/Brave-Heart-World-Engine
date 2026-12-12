import test from 'node:test';import assert from 'node:assert/strict';
import {tilePoint,geoPoint,tileURL,visibleTiles} from '../public/horizon-core.js';
import {normalizeOpenMeteo,openMeteoURL} from '../lib/forecast-fallback.mjs';
import {normalizeWiki,createHorizon} from '../lib/horizon.mjs';
import {feedImage} from '../supabase/functions/_shared/reality.mjs';
test('viewport tile URLs wrap longitude, cap NASA zoom, and keep polar bounds',()=>{
 const p=tilePoint(-1.95,30.06,12),g=geoPoint(p.x,p.y,12);assert.ok(Math.abs(g.lat+1.95)<1e-6&&Math.abs(g.lon-30.06)<1e-6);
 assert.equal(tileURL('map',3,-1,2),'https://tile.openstreetmap.org/3/7/2.png');
 assert.match(tileURL('satellite',9,1,2,'2026-12-10'),/GoogleMapsCompatible_Level9\/9\/2\/1\.jpg$/);
 assert.throws(()=>tileURL('satellite',10,1,2,'2026-12-10'));
 const tiles=visibleTiles(84,179,5,1024,470);assert.ok(tiles.length<=15&&tiles.every(t=>t.y>=0&&t.y<32));
});
test('fallback forecast respects UTC and does not invent issuance or absent fields',()=>{
 const d=normalizeOpenMeteo({hourly:{time:['2026-12-11T12:00'],temperature_2m:[22],wind_speed_10m:[2]}});
 assert.equal(d.issuedAt,null);assert.equal(d.rows[0].time,'2026-12-11T12:00:00Z');assert.equal(d.rows[0].wind,2);assert.equal(d.rows[0].humidity,null);
 assert.equal(new URL(openMeteoURL(0,0)).searchParams.get('wind_speed_unit'),'ms');
});
test('reference query preserves source, rejects unsupported language and uses safe text',()=>{
 const x=normalizeWiki({pages:[{title:'Jupiter',description:'Planet',key:'Jupiter'},{title:'',key:'x'}]},'en');
 assert.equal(x.length,1);assert.equal(x[0].url,'https://en.wikipedia.org/wiki/Jupiter');assert.throws(()=>normalizeWiki({pages:[]},'evil'));
});
test('federated reference results distinguish provider failure and empty match',async()=>{
 const handle=createHorizon({fetcher:async u=>{if(String(u).includes('zh.wikipedia'))throw Error('offline');return new Response(JSON.stringify({pages:[{title:'Earth',description:'Planet',key:'Earth'}]}));}});
 const [status,result]=await handle(new URL('http://localhost/api/horizon?q=earth&lang=zh&scope=reference'));
 assert.equal(status,200);assert.equal(result.groups[0].state,'unavailable');assert.equal(result.groups[1].rows[0].title,'Earth');
 const [bad]=await handle(new URL('http://localhost/api/horizon?q=x'));assert.equal(bad,400);
});
test('RSS extracts actual image enclosures only',()=>{
 assert.equal(feedImage('<enclosure type="audio/mpeg" url="https://media.site.com/a.mp3"/>'),null);
 assert.equal(feedImage('<enclosure type="image/jpeg" url="https://media.site.com/a.jpg"/>'),'https://media.site.com/a.jpg');
 assert.equal(feedImage('<media:thumbnail url="javascript:alert(1)"/>'),null);
});

test('portrait lookup only accepts a unique Nobel identity and an attributed open image',async()=>{
 const {laureatePortrait}=await import('../lib/portrait.mjs');
 const fetcher=async u=>{const url=new URL(u);if(url.hostname==='query.wikidata.org')return new Response(JSON.stringify({results:{bindings:[{person:{value:'http://www.wikidata.org/entity/Q1'},image:{value:'http://commons.wikimedia.org/wiki/Special:FilePath/Test.jpg'}}]}}));return new Response(JSON.stringify({query:{pages:{1:{imageinfo:[{thumburl:'https://upload.wikimedia.org/test.jpg',extmetadata:{Artist:{value:'Author'},LicenseShortName:{value:'CC BY 4.0'}}}]}}}}));};
 const r=await laureatePortrait('6',{fetcher});assert.equal(r.artist,'Author');assert.equal(r.license,'CC BY 4.0');await assert.rejects(()=>laureatePortrait('6 OR 1=1',{fetcher}));
});
