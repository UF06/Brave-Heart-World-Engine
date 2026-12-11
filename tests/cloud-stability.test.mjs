import test from 'node:test';
import assert from 'node:assert/strict';
import {createCloudAccess,hashPassword} from '../lib/private-access.mjs';
import {createReality} from '../lib/reality.mjs';
import {mediaSearch,config} from '../supabase/functions/_shared/reality.mjs';
const password='Fixture-only-cloud-password!';
const response=x=>new Response(JSON.stringify(x));
test('cloud owner sessions survive instance changes; logout revokes; outages do not masquerade as logout',async()=>{
 const env={BH_OWNER_USERNAME:'owner',BH_OWNER_PASSWORD_HASH:await hashPassword(password),BH_OWNER_SECURE_COOKIE:'1'};
 const sessions=new Map();let down=false,allowed=true;
 const rpc=async(name,a={})=>{if(down)throw Error('Database down');if(name==='bh_owner_attempt')return allowed;if(name==='bh_owner_issue'){sessions.set(a.p_token,a.p_config);return true;}if(name==='bh_owner_check')return sessions.get(a.p_token)===a.p_config;if(name==='bh_owner_revoke'){sessions.delete(a.p_token);return true;}throw Error('Unknown RPC');};
 const one=createCloudAccess({env,rpc}),two=createCloudAccess({env,rpc});const req={headers:{host:'example.test'}};
 const r=await one.login(req,{username:'owner',password});assert.equal(r.status,200);assert.match(r.cookie,/^__Host-bh_owner=.*; Secure$/);const signed={headers:{cookie:r.cookie.split(';')[0]}};assert.equal(await two.authorized(signed),true);assert.ok(!sessions.has(r.cookie.split('=')[1].split(';')[0]));down=true;await assert.rejects(two.authorized(signed));down=false;await two.logout(signed);assert.equal(await one.authorized(signed),false);allowed=false;assert.equal((await one.login(req,{username:'owner',password})).status,429);
});
test('serverless media results work without filesystem reads or writes',async()=>{
 let saves=0;const store={read(){throw Error('no disk reads');},update(){throw Error('no disk writes');}};const rpc=async(name)=>{if(name==='bh_reality_read')return {rows:[],sources:[]};if(name==='bh_reality_save'){saves++;return true;}throw Error('unexpected RPC');};
 const fetcher=async()=>response([{show:{id:1,name:'Fixture series',genres:['Drama']}}]);const r=createReality({rpc,store,env:{VERCEL:'1'},fetcher});const [status,d]=await r.handle({method:'GET',headers:{}},new URL('https://example.test/api/reality/media?q=fixture&filter=series&live=1'),'test');assert.equal(status,200);assert.equal(d.rows.length,1);assert.equal(d.storage,'Supabase');assert.equal(saves,1);
});
test('default series discovery includes global web schedule and bounded index',async()=>{const calls=[];const fetcher=async u=>{const url=String(u);calls.push(url);return response(url.includes('/shows?page=0')?[{id:7,name:'Fixture index',genres:['Drama']}]:[]);};const d=await mediaSearch('','series',config({}),{fetcher});assert.ok(calls.some(u=>u.includes('/schedule/web')));assert.equal(d.rows[0].id,'tvmaze:7');});
