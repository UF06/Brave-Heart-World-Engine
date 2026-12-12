import {retrieve,text} from '../supabase/functions/_shared/reality.mjs';
export async function laureatePortrait(id,{fetcher=fetch}={}){
 if(!/^[1-9]\d{0,4}$/.test(id))throw Error('Invalid laureate ID');
 const u=new URL('https://query.wikidata.org/sparql');u.search=new URLSearchParams({query:`SELECT DISTINCT ?person ?image WHERE {?person wdt:P8024 "${id}"; wdt:P31 wd:Q5; wdt:P18 ?image.} LIMIT 8`,format:'json'});
 const raw=await retrieve(u,{fetcher,headers:{Accept:'application/sparql-results+json'}});
 const rows=raw?.results?.bindings||[],ids=[...new Set(rows.map(x=>x.person?.value))];
 if(ids.length!==1||!/^https?:\/\/www\.wikidata\.org\/entity\/Q\d+$/.test(ids[0]))return null;
 for(const row of rows){
  let filename;try{const image=new URL(row.image.value);if(image.hostname!=='commons.wikimedia.org'||!image.pathname.startsWith('/wiki/Special:FilePath/'))continue;filename=decodeURIComponent(image.pathname.slice('/wiki/Special:FilePath/'.length));}catch{continue;}
  const meta=new URL('https://commons.wikimedia.org/w/api.php');meta.search=new URLSearchParams({action:'query',titles:'File:'+filename,prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'320',format:'json'});
  const d=await retrieve(meta,{fetcher});const ii=Object.values(d?.query?.pages||{})[0]?.imageinfo?.[0];if(!ii)continue;
  const m=ii.extmetadata||{},license=text(m.LicenseShortName?.value,100),artist=text(m.Artist?.value,180);
  if(!/^(?:CC BY(?:-SA)?(?: \d(?:\.\d)?)?|CC0(?: 1\.0)?|Public domain)$/i.test(license)||!artist&&!/public domain|cc0/i.test(license))continue;
  try{const img=new URL(ii.thumburl||ii.url);if(img.protocol!=='https:'||img.hostname!=='upload.wikimedia.org'||img.username||img.password)continue;return {image:img.href,artist,license,fileURL:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(filename),entityURL:ids[0].replace('http:','https:'),source:'Wikidata Nobel API ID + Wikimedia Commons'};}catch{}
 }return null;
}
