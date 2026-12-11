import {hashPassword} from '../lib/private-access.mjs';
const password='Test-only-password-987!';
process.env.BH_OWNER_USERNAME='Regression test operator';process.env.BH_OWNER_PASSWORD_HASH=await hashPassword(password);process.env.BH_OWNER_SECURE_COOKIE='0';
const realFetch=globalThis.fetch;const cookies=new Map();
export async function fetch(input,options={}){const url=new URL(input);if(url.hostname!=='127.0.0.1')return realFetch(input,options);let cookie=cookies.get(url.origin);if(!cookie){const r=await realFetch(url.origin+'/api/owner/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({username:process.env.BH_OWNER_USERNAME,password})});if(!r.ok)throw Error('Test owner login failed: '+r.status);cookie=r.headers.get('set-cookie').split(';')[0];cookies.set(url.origin,cookie);}const headers=new Headers(options.headers);headers.set('cookie',cookie);return realFetch(input,{...options,headers});}
