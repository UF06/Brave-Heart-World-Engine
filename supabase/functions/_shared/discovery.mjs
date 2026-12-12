// Structured intent for catalogue discovery, not a web-wide crawler.
export function imageUrl(value) {
 try {
  const u=new URL(value);
  if(u.protocol!=='https:'||u.username||u.password||u.port||u.href.length>1800)return null;
  const h=u.hostname.toLowerCase();
  if(!/^[a-z0-9.-]+\.[a-z]{2,63}$/.test(h)||/(^|\.)(localhost|local|internal|test|invalid|example|onion)$/.test(h))return null;
  return u.href;
 }catch{return null;}
}
export function mediaIntent(input='',filter='all',now=new Date()){
 const original=String(input).trim().slice(0,150);
 let q=original;
 const years=[...q.matchAll(/\b(19\d{2}|20\d{2}|2100)\b/g)];
 // A single number in an otherwise descriptive query is a release year; quoted titles stay literal.
 const quoted=/^["“].*["”]$/.test(q);
 const year=!quoted&&years.length===1&&(q===years[0][0]||/\b(drama|series|movie|film|release|upcoming|chinese|korean|japanese|netflix|tv|shows?)s?\b/i.test(q))?Number(years[0][0]):null;
 if(year)q=q.replace(years[0][0],' ');
 const countryWords=[['CN',/\b(?:chinese|china|c[- ]?dramas?)\b/i],['KR',/\b(?:korean|south korea|k[- ]?dramas?)\b/i],['JP',/\b(?:japanese|japan)\b/i],['IN',/\b(?:indian|india)\b/i],['TH',/\b(?:thai|thailand)\b/i],['US',/\b(?:american|united states)\b/i],['GB',/\b(?:british|united kingdom)\b/i]];
 const descriptive=!quoted&&(!!year||/\b(?:dramas?|series|films?|movies?|shows?|upcoming|latest|releases?|netflix)\b/i.test(q));
 let country=filter==='chinese'?'CN':null;
 if(descriptive)for(const [code,rx] of countryWords)if(rx.test(q)){country=code;q=q.replace(rx,' ');break;}
 let kind=filter==='movie'||filter.startsWith('studio:')?'movie':['series','chinese','netflix'].includes(filter)?'series':null;
 if(descriptive&&!kind){if(/\b(?:movies?|films?)\b/i.test(q))kind='movie';else if(/\b(?:dramas?|series|shows?|tv)\b/i.test(q)||country)kind='series';}
 const netflix=filter==='netflix'||(descriptive&&/\bnetflix\b/i.test(q));
 const upcoming=descriptive&&/\bupcoming\b/i.test(q);
 if(descriptive)q=q.replace(/\b(?:upcoming|latest|new|released?|releases|premieres?|chinese|dramas?|series|tv|shows?|movies?|films?|netflix|in|from|of)\b/gi,' ');
 const title=(quoted?q.slice(1,-1):q).replace(/\s+/g,' ').trim();
 return {original,title,year,country,kind,netflix,upcoming,future:year!==null&&year>now.getUTCFullYear(),structured:descriptive};
}
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function matchesMedia(r,i,now=new Date()){
 if(i.kind&&r.kind!==i.kind)return false;
 if(i.country&&!(i.country==='CN'&&r.isChinese)&&!String(r.country||'').split(/[, ]+/).includes(i.country))return false;
 if(i.netflix&&String(r.network||'').toLowerCase()!=='netflix')return false;
 if(i.year&&String(r.date||'').slice(0,4)!==String(i.year))return false;
 if(i.upcoming&&(!r.date||r.date.slice(0,10)<now.toISOString().slice(0,10)))return false;
 if(i.title){const hay=norm([r.title,r.summary,r.originalTitle,...(r.genres||[])].join(' '));if(!norm(i.title).split(' ').every(t=>hay.includes(t)))return false;}
 return true;
}
export function orderMedia(rows,intent){
 const score=r=>(norm(r.title)===norm(intent.title)&&intent.title?8:0)+(r.image?2:0)+(r.summary?1:0);
 const out=new Map();
 for(const r of [...rows].sort((a,b)=>score(b)-score(a)||String(b.date||'').localeCompare(String(a.date||'')))){
  const key=[norm(r.title),r.kind,String(r.date||'').slice(0,4)].join('|');
  if(!out.has(key))out.set(key,r);
 }
 return [...out.values()];
}
export function newsTime(r){const t=Date.parse(r.published||r.indexed||'');return Number.isFinite(t)?t:0;}
export function orderNews(rows,days=7,now=Date.now()){
 const since=now-days*86400000;
 const seen=new Set();
 return [...rows].sort((a,b)=>newsTime(b)-newsTime(a)||Number(!!b.image)-Number(!!a.image)).filter(r=>{
  const key=norm(r.title);if(seen.has(key))return false;seen.add(key);return newsTime(r)>=since&&newsTime(r)<=now+3600000;
 });
}
