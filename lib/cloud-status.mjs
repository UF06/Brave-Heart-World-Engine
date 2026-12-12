import {readiness} from './readiness.mjs';
const check = async (rpc,kind) => {
 if(!rpc)return {state:'not_configured',sampleCount:null,lastUpdated:null,sources:[]};
 try{
  const x=await rpc('bh_reality_read',{p_kind:kind,p_query:'',p_category:'',p_filter:'all'});
  if(!Array.isArray(x?.rows))return {state:'invalid_response',sampleCount:null,lastUpdated:null,sources:[]};
  return {state:x.rows.length?'records_available':'empty',sampleCount:x.rows.length,lastUpdated:x.lastUpdated||null,sources:(Array.isArray(x.sources)?x.sources:[]).slice(0,20).map(s=>({source:String(s.source||'Unknown').slice(0,100),status:s.status==='ok'?'ok':'unavailable'}))};
 }catch{return {state:'unavailable',sampleCount:null,lastUpdated:null,sources:[]};}
};
export async function cloudStatus(rpc,env=process.env){
 const [database,news,media]=await Promise.all([readiness(rpc),check(rpc,'news'),check(rpc,'media')]);
 return {version:'29.0.0',checkedAt:new Date().toISOString(),hosting:env.VERCEL==='1'?'Vercel':'Node',database,archives:{news,media},configuration:{weatherContactConfigured:!!env.BH_MET_CONTACT,weatherFallbackEnabled:env.BH_OPEN_METEO_PREVIEW==='1',ownerSessions:env.VERCEL==='1'?'Supabase persistent':'local process',nodeCollectors:env.BH_NODE_COLLECT==='1'||env.BH_REALITY_NODE_COLLECT==='1',scheduler:'Not verified by this check'},note:'Archive samples contain up to 100 records; this is not a live provider or schedule test.'};
}
