import {checkEnv} from '../lib/readiness.mjs';
const state=await checkEnv();console.log(JSON.stringify(state,null,2));console.log('Read-only RPC verification; scheduler, live ingestion, permissions and public hosting must be checked separately.');if(!state.ready)process.exitCode=1;
