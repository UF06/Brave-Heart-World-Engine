import {probeProviders} from '../lib/live-retrieval.mjs';
const result=await probeProviders();
// Flush output before exiting; stalled resolver handles must not keep this CLI alive.
process.stdout.write(JSON.stringify(result,null,2)+'\n',()=>process.exit(result.verified===result.total?0:1));
