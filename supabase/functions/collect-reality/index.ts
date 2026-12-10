import {client} from '../_shared/cloud.mjs';
import {config,collectAll} from '../_shared/reality.mjs';
Deno.serve(async req=>{
 const secret=Deno.env.get('BH_CRON_SECRET');
 if(req.method!=='POST'||!secret||req.headers.get('x-bh-cron-secret')!==secret)return new Response('Forbidden',{status:403});
 try{const rpc=client(Deno.env.get('SUPABASE_URL'),Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));if(!await rpc('bh_reality_claim',{p_force:false}))return Response.json({status:'not_due'});const result=await collectAll(config(Deno.env.toObject()));const success=result.sources.some(s=>s.status==='ok');await rpc('bh_reality_save',{p_news:result.news,p_media:result.media,p_sources:result.sources,p_success:success,p_finish:true});return Response.json({status:success?'collected':'unavailable',sources:result.sources});}catch{return Response.json({status:'unavailable'},{status:503});}
});
