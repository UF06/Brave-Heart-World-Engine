import test from 'node:test';
import assert from 'node:assert/strict';
import {contextZoom,EARTH_CONTEXT_MAX_ZOOM} from '../public/immersion-core.js';
import {createAtlas} from '../lib/atlas.mjs';
import {mediaSearch,config} from '../supabase/functions/_shared/reality.mjs';
const response=x=>new Response(JSON.stringify(x));
test('regional globe texture zoom is bounded',()=>{
 assert.equal(contextZoom(75),EARTH_CONTEXT_MAX_ZOOM);
 assert.equal(contextZoom(2.5),2.5);
 assert.equal(contextZoom(.1),.65);
});
test('latest comparable ranking year is selected within requested region',async()=>{
 const directory=[{iso3:'RWA',iso2:'RW',name:'Rwanda'},{iso3:'KEN',iso2:'KE',name:'Kenya'},{iso3:'USA',iso2:'US',name:'USA'},{iso3:'CAN',iso2:'CA',name:'Canada'}];
 const countries=directory.map(c=>({code:c.iso3,continent:['RWA','KEN'].includes(c.iso3)?'Africa':'North America'}));
 const row=(code,date)=>({countryiso3code:code,date:String(date),value:20,indicator:{id:'SP.POP.TOTL'}});
 const atlas=createAtlas({directory,countries,history:{},clock:()=>Date.parse('2026-12-11'),fetcher:async()=>response([{pages:1},[row('USA',2026),row('CAN',2026),row('RWA',2024),row('KEN',2024)]])});
 const [status,d]=await atlas.handle(new URL('https://example.com/api/atlas/rank?id=SP.POP.TOTL&year=latest&region=Africa'));
 assert.equal(status,200);assert.equal(d.year,2024);assert.equal(d.coverage,2);
});
test('empty weather coordinates do not silently become zero',async()=>{
 const atlas=createAtlas({directory:[],countries:[],history:{},env:{BH_MET_CONTACT:'https://example.com'},fetcher:async()=>{throw Error('should not fetch');}});
 const [status]=await atlas.handle(new URL('https://example.com/api/atlas/weather?lat=&lon=20'));
 assert.equal(status,400);
});
test('title lookup can find a Chinese television series in Wikidata even with TVmaze unavailable',async()=>{
 const calls=[];
 const claim=value=>({mainsnak:{datavalue:{value}}});
 const result=await mediaSearch('Example Title','chinese',config({}),{fetcher:async u=>{
  const s=String(u);calls.push(s);
  if(s.includes('tvmaze'))return new Response('',{status:503});
  if(s.includes('wbsearchentities'))return response({search:[{id:'Q123'}]});
  return response({entities:{Q123:{id:'Q123',labels:{en:{value:'Example Title'}},claims:{P31:[claim({id:'Q5398426'})],P495:[claim({id:'Q148'})]}}}});
 }});
 assert.equal(result.rows.length,1);assert.equal(result.rows[0].id,'wikidata:Q123');assert.ok(calls.some(x=>x.includes('wbsearchentities')));
});

test('archive media genres are reconstructed from existing descriptive metadata',async()=>{
 const {createReality}=await import('../lib/reality.mjs');
 const rows=[{id:'tvmaze:1',title:'Example archive series',kind:'series',isChinese:true,summary:'Historical period drama',date:'2026'}];
 const rpc=async name=>{if(name==='bh_reality_read')return {rows,sources:[{source:'GDELT',status:'ok'}]};throw Error('unexpected RPC');};
 const app=createReality({rpc,env:{VERCEL:'1'}});
 const [status,d]=await app.handle({method:'GET',headers:{}},new URL('https://example.com/api/reality/media?filter=chinese&genre=Historical&live=0'),'fixture');
 assert.equal(status,200);assert.equal(d.rows.length,1);assert.equal(d.providerAttempted,false);assert.deepEqual(d.sources,[]);
});
