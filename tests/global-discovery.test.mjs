import test from 'node:test';
import assert from 'node:assert/strict';
import {mediaIntent,matchesMedia,orderMedia,orderNews,imageUrl} from '../supabase/functions/_shared/discovery.mjs';
import {mediaSearch,config,tvRecord,gdelt,parseFeed,wikiRecord} from '../supabase/functions/_shared/reality.mjs';
import {createAtlas} from '../lib/atlas.mjs';
const response=x=>new Response(JSON.stringify(x));
test('natural-language query extracts release year, origin and series intent without a literal title',()=>{
 const i=mediaIntent('2027 Chinese drama series','all',new Date('2026-12-11'));assert.equal(i.year,2027);assert.equal(i.country,'CN');assert.equal(i.kind,'series');assert.equal(i.title,'');assert.equal(i.future,true);
 assert.ok(matchesMedia({kind:'series',isChinese:true,date:'2027'},i));assert.ok(!matchesMedia({kind:'series',isChinese:true,date:'2026-12-01'},i));assert.ok(!matchesMedia({kind:'series',country:'JP',date:'2027'},i));
 assert.equal(mediaIntent('"2027"').year,null);
});
test('structured year/country queries hit dated Wikidata discovery, preserve year precision and separate sources',async()=>{
 const calls=[];const x=await mediaSearch('2027 Chinese drama series','all',config({}),{fetcher:async u=>{calls.push(String(u));if(String(u).includes('sparql'))return response({results:{bindings:[{item:{value:'http://www.wikidata.org/entity/Q123'}}]}});return response({entities:{Q123:{id:'Q123',labels:{en:{value:'Fixture future series'}},claims:{P31:[{mainsnak:{datavalue:{value:{id:'Q5398426'}}}}],P495:[{mainsnak:{datavalue:{value:{id:'Q148'}}}}],P580:[{mainsnak:{datavalue:{value:{time:'+2027-00-00T00:00:00Z',precision:9}}}}]}}}});}});
 assert.equal(x.rows.length,1);assert.equal(x.rows[0].date,'2027');assert.ok(decodeURIComponent(calls[0]).includes('wd:Q148'));assert.ok(decodeURIComponent(calls[0]).includes('2027-01-01'));
});
test('artwork uses provider URLs only; unsafe protocols and IP literals excluded',async()=>{
 assert.equal(imageUrl('http://example.com/a.jpg'),null);assert.equal(imageUrl('https://127.0.0.1/a'),null);assert.equal(imageUrl('https://user:pass@cdn.example.com/a'),null);assert.equal(imageUrl('javascript:alert(1)'),null);
 const tv=tvRecord({id:1,name:'Example',image:{medium:'https://static.tvmaze.com/test.jpg'}});assert.equal(tv.image,'https://static.tvmaze.com/test.jpg');
 const rss=await parseFeed('<rss><item><title>Example story</title><link>https://example.com/a</link><media:thumbnail url="https://cdn.example.com/a.jpg"/></item></rss>',{source:'Publisher',category:'World',feedUrl:'https://example.com/rss'});assert.equal(rss[0].image,'https://cdn.example.com/a.jpg');
 const news=await gdelt('World','example',{fetcher:async()=>response({articles:[{url:'https://example.com/a',title:'News',domain:'example.com',socialimage:'https://cdn.example.com/a.jpg',seendate:'20261211T100000Z'}]})});assert.equal(news[0].image,'https://cdn.example.com/a.jpg');assert.equal(news[0].published,null);
});
test('news excludes old, undated and future records; orders by real dates',()=>{
 const now=Date.parse('2026-12-11T12:00:00Z');const rows=[{title:'Old',published:'2007-01-01'},{title:'Recent',indexed:'2026-12-10'},{title:'Newest',published:'2026-12-11T11:00:00Z'},{title:'Unknown'},{title:'Future',published:'2027-01-01'}];assert.deepEqual(orderNews(rows,7,now).map(r=>r.title),['Newest','Recent']);
});
test('duplicates prefer richer artwork and preserve different release years',()=>{
 const rows=[{id:'a',title:'Example',kind:'series',date:'2026'},{id:'b',title:'Example',kind:'series',date:'2026',image:'https://cdn.example.com/a.jpg'},{id:'c',title:'Example',kind:'series',date:'2027'}];assert.deepEqual(new Set(orderMedia(rows,{title:''}).map(r=>r.id)),new Set(['b','c']));
});
test('latest ranking selects a common reported year, not a sparse newest year or a mixed-year table',async()=>{
 const directory=[{iso3:'RWA',iso2:'RW',name:'Rwanda'},{iso3:'KEN',iso2:'KE',name:'Kenya'},{iso3:'UGA',iso2:'UG',name:'Uganda'}];
 const row=(code,date,value)=>({countryiso3code:code,date:String(date),value,indicator:{id:'SP.POP.TOTL'}});
 const raw=[{pages:1},[row('RWA',2026,1),row('RWA',2025,10),row('KEN',2025,20),row('UGA',2025,30)]];
 const a=createAtlas({directory,countries:[],history:{},clock:()=>Date.parse('2026-12-11'),fetcher:async()=>response(raw)});const [status,d]=await a.handle(new URL('https://example.com/api/atlas/rank?id=SP.POP.TOTL&year=latest'));assert.equal(status,200);assert.equal(d.year,2025);assert.equal(d.coverage,3);assert.ok(d.rows.every(r=>r.year===2025));
});
