import {client,tick} from '../_shared/cloud.mjs';
Deno.serve(async (req)=>{
 const secret=Deno.env.get('BH_CRON_SECRET');
 if(req.method!=='POST'||!secret||req.headers.get('x-bh-cron-secret')!==secret)return new Response('Unauthorized',{status:401});
 try{const rpc=client(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);const results=await tick(rpc);return Response.json({results:results.map(r=>r.status==='fulfilled'?r.value:{status:'error',detail:'Database or worker failure'})});}catch{return Response.json({error:'Collector unavailable'},{status:503});}
});
