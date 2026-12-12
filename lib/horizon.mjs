import {retrieve,text,newsSearch,mediaSearch,config} from '../supabase/functions/_shared/reality.mjs';
import {memo} from './guard.mjs';
const languages=new Set(['en','zh','fr','es','ko','ja','ar','pt']);
const safe=s=>!/\b(?:porn(?:ography|ographic)?|hentai|erotica|adult film|sexually explicit)\b/i.test(s||'');
export function normalizeWiki(raw,language){
 if(!languages.has(language)||!Array.isArray(raw?.pages))throw Error('Invalid encyclopedia response');
 return raw.pages.slice(0,12).flatMap(p=>{
  const title=text(p.title,160),description=text(p.description,180);
  if(!title||!safe(title+' '+description)||typeof p.key!=='string')return [];
  return [{title,description,url:`https://${language}.wikipedia.org/wiki/${encodeURIComponent(p.key)}`,source:`Wikipedia (${language})`,language}];
 });
}
export async function wikiSearch(query,language,opts={}){
 if(!languages.has(language))throw Error('Unknown language');
 const u=new URL(`https://${language}.wikipedia.org/w/rest.php/v1/search/page`);
 u.search=new URLSearchParams({q:query,limit:'12'});
 return normalizeWiki(await retrieve(u,{...opts,headers:{'User-Agent':'BH-World-Engine/29 (private research; https://github.com/UF06/Brave-Heart-World-Engine)'}}),language);
}
export function createHorizon({fetcher=fetch,env=process.env}={}){
 const cache=memo({ttl:180000,capacity:64});
 return async u=>{
 const query=(u.searchParams.get('q')||'').trim(),lang=u.searchParams.get('lang')||'en',scope=u.searchParams.get('scope')||'all';
 if(query.length<2||query.length>150||!languages.has(lang)||!['all','reference','news','media'].includes(scope))return [400,{error:'Use a search of 2–150 characters and a supported category.'}];
 if(!safe(query))return [400,{error:'Search topic not supported.'}];
 const opts={fetcher},cfg=config(env);
 const tasks=[];
 if(scope==='all'||scope==='reference'){tasks.push(['reference',()=>wikiSearch(query,lang,opts)]);if(lang!=='en')tasks.push(['reference-en',()=>wikiSearch(query,'en',opts)]);}
 if(scope==='all'||scope==='news')tasks.push(['news',()=>newsSearch('World',query,cfg,opts)]);
 if(scope==='media')tasks.push(['media',()=>mediaSearch(query,'all',cfg,opts)]);
 const result=await cache(JSON.stringify([query,lang,scope]),async()=>{
 const responses=await Promise.allSettled(tasks.map(x=>x[1]()));
 return {query,scope,checkedAt:new Date().toISOString(),groups:responses.map((r,i)=>({kind:tasks[i][0],state:r.status==='rejected'?'unavailable':Array.isArray(r.value)||r.value.sources?.some(s=>s.status==='ok')?'ok':'unavailable',rows:r.status==='fulfilled'?(Array.isArray(r.value)?r.value:r.value.rows||[]).slice(0,30):[],sources:r.status==='fulfilled'?(r.value.sources||[]):[]})),note:'Selected public indexes only; not a comprehensive web index. News index time is not necessarily publication time.'};
 });
 return [200,result];
 };
}
