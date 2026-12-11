import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {cloudStatus} from '../lib/cloud-status.mjs';
import {createReality} from '../lib/reality.mjs';
import {fetch as ownerFetch} from './owner-fixture.mjs';
import server from '../server.mjs';
const response=x=>new Response(JSON.stringify(x));
test('status distinguishes missing, empty and unavailable archives without returning credentials',async()=>{
 const x=await cloudStatus(null,{VERCEL:'1',SUPABASE_SERVICE_ROLE_KEY:'test-secret'});assert.equal(x.archives.news.state,'not_configured');assert.equal(x.configuration.ownerSessions,'Supabase persistent');assert.ok(!JSON.stringify(x).includes('test-secret'));
 const y=await cloudStatus(async(name,a)=>{if(name==='bh_status')return {sources:[]};if(a.p_kind==='news')return {rows:[],sources:[]};throw Error('db offline');},{BH_MET_CONTACT:'configured'});assert.equal(y.archives.news.state,'empty');assert.equal(y.archives.media.state,'unavailable');assert.equal(y.configuration.weatherContactConfigured,true);
});
test('empty news archive triggers a live attempt in auto mode; archive-only mode does not',async()=>{
 let reads=0,calls=0,saves=0;const rpc=async(name)=>{if(name==='bh_reality_read'){reads++;return {rows:[],sources:[]};}if(name==='bh_reality_save'){saves++;return true;}throw Error('unexpected');};const r=createReality({rpc,env:{VERCEL:'1'},fetcher:async()=>{calls++;return response({articles:[]});}});const req={method:'GET',headers:{}};await r.handle(req,new URL('https://example.test/api/reality/news?q=test&live=0'),'x');assert.equal(calls,0);await r.handle(req,new URL('https://example.test/api/reality/news?q=test&live=auto'),'x');assert.ok(calls>0);assert.equal(saves,1);assert.ok(reads>=3);
});
test('Netflix filter rejects unrelated TVmaze search results; empty archive never becomes fake records',async()=>{
 const rpc=async(name)=>name==='bh_reality_read'?{rows:[],sources:[]}:true;const r=createReality({rpc,env:{VERCEL:'1'},fetcher:async()=>response([{show:{id:1,name:'Fixture title',network:{name:'Other network'},genres:['Drama']}},{show:{id:2,name:'Fixture title two',webChannel:{name:'Netflix'},genres:['Drama']}}])});const [status,d]=await r.handle({method:'GET',headers:{}},new URL('https://example.test/api/reality/media?filter=netflix&q=fixture&live=1'),'x');assert.equal(status,200);assert.deepEqual(d.rows.map(x=>x.id),['tvmaze:2']);
});
test('explicit function-only deploy config; status and bundled data are private on Node',async()=>{
 const cfg=JSON.parse(await fs.readFile(new URL('../vercel.json',import.meta.url)));assert.equal(cfg.builds.length,1);assert.equal(cfg.builds[0].use,'@vercel/node');assert.ok(cfg.builds[0].config.includeFiles.includes('public/**'));assert.equal(cfg.routes[0].dest,'/server.mjs');await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const base='http://127.0.0.1:'+server.address().port;for(const path of ['/api/owner/status','/api/health','/data/history.json','/cloud-ascension.js'])assert.equal((await globalThis.fetch(base+path)).status,401);const r=await globalThis.fetch(base+'/',{redirect:'manual'});assert.equal(r.status,302);assert.equal(r.headers.get('location'),'/owner-login.html');const d=await ownerFetch(base+'/api/owner/status').then(r=>r.json());assert.equal(d.version,'27.0.0');assert.equal(d.archives.news.state,'not_configured');}finally{await new Promise(r=>server.close(r));}
});
