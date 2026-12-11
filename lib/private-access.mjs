import {scrypt,randomBytes,timingSafeEqual,createHash} from 'node:crypto';
import {promisify} from 'node:util';
import {limiter} from './guard.mjs';
const derive=promisify(scrypt), options={N:32768,r:8,p:1,maxmem:64*1024*1024};
export async function hashPassword(password,salt=randomBytes(16).toString('hex')){if(typeof password!=='string'||password.length<12||password.length>256)throw Error('Password must contain 12–256 characters');return 'scrypt$'+salt+'$'+(await derive(password,Buffer.from(salt,'hex'),64,options)).toString('hex');}
export function validHash(hash){return /^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(hash||'');}
const digest=x=>createHash('sha256').update(x).digest();
export async function verifyPassword(password,hash){if(typeof password!=='string'||password.length>256||!validHash(hash))return false;const [,salt,expected]=hash.split('$');const actual=await derive(password,Buffer.from(salt,'hex'),64,options);return timingSafeEqual(actual,Buffer.from(expected,'hex'));}
export function createAccess({env=process.env,clock=Date.now}={}){const sessions=new Map(),ipLimit=limiter({windowMs:900000,max:8,clock}),globalLimit=limiter({windowMs:900000,max:25,clock});let active=0;const lifetime=8*3600000;
 const configured=()=>typeof env.BH_OWNER_USERNAME==='string'&&env.BH_OWNER_USERNAME.length>0&&env.BH_OWNER_USERNAME.length<=100&&validHash(env.BH_OWNER_PASSWORD_HASH);
 const cookieName=()=>env.BH_OWNER_SECURE_COOKIE==='1'?'__Host-bh_owner':'bh_owner';
 const token=req=>{const value=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName()+'='))?.split('=')[1];return /^[a-f0-9]{64}$/.test(value||'')?value:null;};
 const key=t=>digest(t).toString('hex');
 function authorized(req){if(!configured())return false;const t=token(req);if(!t)return false;const id=key(t),s=sessions.get(id);if(!s)return false;if(s.expiry<=clock()||s.config!==digest(env.BH_OWNER_USERNAME+'\0'+env.BH_OWNER_PASSWORD_HASH).toString('hex')){sessions.delete(id);return false;}return true;}
 function cookie(t,age){return `${cookieName()}=${t}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${env.BH_OWNER_SECURE_COOKIE==='1'?'; Secure':''}`;}
 const sameOrigin=req=>req.headers['sec-fetch-site']!=='cross-site'&&(!req.headers.origin||req.headers.origin===`http://${req.headers.host}`||req.headers.origin===`https://${req.headers.host}`);
 async function login(req,body,ip){if(!configured())return {status:503,error:'Owner access is not configured. Run npm run setup:owner on the server.'};if(!sameOrigin(req))return {status:403,error:'Cross-site request denied'};if(!ipLimit(ip)||!globalLimit('login')||active>=2)return {status:429,error:'Too many attempts. Try again later.'};if(typeof body?.username!=='string'||typeof body?.password!=='string'||body.username.length>100||body.password.length>256)return {status:400,error:'Invalid credentials'};active++;try{const passwordOK=await verifyPassword(body.password,env.BH_OWNER_PASSWORD_HASH),usernameOK=timingSafeEqual(digest(body.username),digest(env.BH_OWNER_USERNAME));if(!passwordOK||!usernameOK)return {status:401,error:'Invalid username or password'};const old=token(req);if(old)sessions.delete(key(old));for(const [k,v] of sessions)if(v.expiry<=clock())sessions.delete(k);while(sessions.size>=8)sessions.delete(sessions.keys().next().value);const t=randomBytes(32).toString('hex');sessions.set(key(t),{expiry:clock()+lifetime,config:digest(env.BH_OWNER_USERNAME+'\0'+env.BH_OWNER_PASSWORD_HASH).toString('hex')});return {status:200,cookie:cookie(t,lifetime/1000)};}finally{active--;}}
 function logout(req){const t=token(req);if(t)sessions.delete(key(t));return cookie('',0);}
 return {configured,authorized,login,logout,sameOrigin};
}
export async function readLoginBody(req){if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw Error('JSON required');let n=0;const parts=[];for await(const b of req){n+=b.length;if(n>2048)throw Error('Request too large');parts.push(b);}return JSON.parse(Buffer.concat(parts).toString('utf8'));}

// Persistent owner sessions for serverless deployments. Only hashed tokens leave this process.
export function createCloudAccess({env=process.env,rpc}={}){
 const local=createAccess({env});const lifetime=28800;
 const name=()=>env.BH_OWNER_SECURE_COOKIE==='1'?'__Host-bh_owner':'bh_owner';
 const cookie=(t,age)=>`${name()}=${t}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${env.BH_OWNER_SECURE_COOKIE==='1'?'; Secure':''}`;
 const token=req=>{const v=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name()+'='))?.slice(name().length+1);return /^[a-f0-9]{64}$/.test(v||'')?v:null;};
 const key=t=>digest(t).toString('hex');
 const config=()=>key(env.BH_OWNER_USERNAME+'\0'+env.BH_OWNER_PASSWORD_HASH);
 const configured=()=>local.configured()&&env.BH_OWNER_SECURE_COOKIE==='1'&&typeof rpc==='function';
 async function authorized(req){const t=token(req);if(!t)return false;if(!configured())throw Error('Cloud owner access unavailable');return (await rpc('bh_owner_check',{p_token:key(t),p_config:config()}))===true;}
 async function login(req,body){if(!configured())return {status:503,error:'Cloud owner access is not configured'};if(!local.sameOrigin(req))return {status:403,error:'Cross-site request denied'};if(typeof body?.username!=='string'||typeof body?.password!=='string'||body.username.length>100||body.password.length>256)return {status:400,error:'Invalid credentials'};try{if(await rpc('bh_owner_attempt')!==true)return {status:429,error:'Too many attempts. Try again later.'};const ok=await verifyPassword(body.password,env.BH_OWNER_PASSWORD_HASH);if(!ok||!timingSafeEqual(digest(body.username),digest(env.BH_OWNER_USERNAME)))return {status:401,error:'Invalid username or password'};const old=token(req);if(old)await rpc('bh_owner_revoke',{p_token:key(old)});const t=randomBytes(32).toString('hex');if(await rpc('bh_owner_issue',{p_token:key(t),p_config:config()})!==true)throw Error('Session issue failed');return {status:200,cookie:cookie(t,lifetime)};}catch{return {status:503,error:'Owner session service temporarily unavailable'};}}
 async function logout(req){const t=token(req);if(t){if(!configured()||await rpc('bh_owner_revoke',{p_token:key(t)})!==true)throw Error('Session revoke failed');}return cookie('',0);}
 return {configured,authorized,login,logout,sameOrigin:local.sameOrigin};
}
