from playwright.sync_api import sync_playwright
import os
import pathlib,json,re,base64
root=pathlib.Path(__file__).resolve().parent.parent/'public'
html=(root/'index.html').read_text();css='\n'.join((root/f).read_text() for f in re.findall(r'<link rel="stylesheet" href="/(.*?)">',html)); scripts=re.findall(r'<script type="module" src="/(.*?)"></script>',html);html=re.sub(r'<script type="module" src="/.*?"></script>','',html);html=re.sub(r'<link rel="stylesheet" href="/.*?">','',html).replace('</head>','<style>'+css+'</style></head>')
modules={};order=[]
def collect(f):
 if f in modules:return
 s=(root/f).read_text();imports=re.findall(r'^import \{([^}]+)\} from [\'"]\./([^\'"]+)[\'"];',s,re.M)
 for names,dep in imports:collect(dep)
 s=re.sub(r'^import \{([^}]+)\} from [\'"]\./([^\'"]+)[\'"];',lambda m:'const {'+m[1]+'}=__bhModules['+json.dumps(m[2])+'];',s,flags=re.M)
 exports=re.findall(r'\bexport (?:function|const|let|class) (\w+)',s);s=re.sub(r'\bexport (?=(?:function|const|let|class) )','',s)
 modules[f]='__bhModules['+json.dumps(f)+']=(()=>{\n'+s+'\nreturn {'+','.join(exports)+'};})();';order.append(f)
for f in scripts:collect(f)
assets={('/data/'+f.name):json.loads(f.read_text()) for f in (root/'data').glob('*.json')}
images={('/data/'+f.relative_to(root/'data').as_posix()):'data:image/'+('jpeg' if f.suffix=='.jpg' else 'png')+';base64,'+base64.b64encode(f.read_bytes()).decode() for f in (root/'data').rglob('*') if f.suffix in ['.jpg','.png']}
import subprocess
catalogs=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {createKnowledge} from './lib/knowledge.mjs';import {createAtlas} from './lib/atlas.mjs';import fs from 'node:fs';const directory=JSON.parse(fs.readFileSync('public/data/territories.json')),history=JSON.parse(fs.readFileSync('public/data/history.json')),countries=JSON.parse(fs.readFileSync('public/data/countries.json'));const k=createKnowledge({directory});const a=createAtlas({directory,history,countries});console.log(JSON.stringify([(await k.handle(new URL('http://x/catalog')))[1],(await a.handle(new URL('http://x/catalog')))[1]]));"],cwd=root.parent,text=True))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('BH_CHROMIUM') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']);page=b.new_page(viewport={'width':1440,'height':1050},timezone_id='Africa/Kigali',reduced_motion='no-preference' if os.environ.get('BH_MOTION') else 'reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
 page.evaluate('([assets,images])=>{window.fetch=async u=>{let s=String(u);return s in assets?new Response(JSON.stringify(assets[s])):new Response(JSON.stringify({error:"Offline test fixture"}),{status:503});};const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{get:d.get,set(v){d.set.call(this,images[v]||v)}});}',[assets,images])
 page.evaluate("""()=>{const local=new Map();try{localStorage.length}catch{Object.defineProperty(window,'localStorage',{value:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)}})};const original=window.fetch;window.fetch=async(u,o={})=>{const p=String(u);if(p.startsWith('/api/reality/news')||p.startsWith('/api/reality/media'))return new Response(JSON.stringify({rows:[],storage:'Local server archive (not cloud)',lastUpdated:null,sources:[{source:'Provider',status:'unavailable'}]}));if(p==='/api/reality/security/check/link')return new Response(JSON.stringify({status:'unknown',findings:[],reputation:'Not checked (fixture)'}));if(p==='/api/reality/refresh')return new Response(JSON.stringify({success:false,mode:'collection',sources:[{source:'Provider',status:'unavailable'}]}));return original(u,o)};}""")
 page.evaluate("([k,a])=>{const orig=window.fetch;window.fetch=async(u,o)=>String(u)==='/api/knowledge/catalog'?new Response(JSON.stringify(k)):String(u)==='/api/atlas/catalog'?new Response(JSON.stringify(a)):orig(u,o)}",catalogs)
 page.add_script_tag(content='const __bhModules={};\n'+'\n'.join(modules[f] for f in order));page.wait_for_function("document.querySelectorAll('#country option').length>100",timeout=8000)
 page.set_default_timeout(10000);page.wait_for_timeout(450)
 out=pathlib.Path(os.environ.get('BH_SCREENSHOT_DIR','/mnt/data'));out.mkdir(exist_ok=True,parents=True)
 assert not errors,errors
 page.locator('#knowledgeOpen').click();page.wait_for_function("document.querySelectorAll('#knowledgeDialog nav button').length===11")
 page.locator('#knowledgeDialog nav button').filter(has_text='Tourism').click();page.locator('#knowledgeDialog select').first.select_option('RWA');page.wait_for_function("document.querySelector('#knowledgeDialog .knowledge-list')?.textContent.includes('Nyungwe')")
 page.locator('#knowledgeDialog .knowledge-record').filter(has_text='Nyungwe').click();assert '101,963.67' in page.locator('#knowledgeDialog .knowledge-detail').inner_text()
 page.locator('#knowledgeDialog canvas').focus();page.keyboard.press('ArrowRight');page.screenshot(path=str(out/'BH_V20_Knowledge.png'))
 for name in ['Global finance','Education','Innovation','Sports','History','Culture','Tourism','Infrastructure','Agriculture','Healthcare','Natural resources']:
  page.locator('#knowledgeDialog nav').get_by_role('button',name=name,exact=True).click();page.wait_for_function("document.querySelector('#knowledgeDialog .knowledge-field canvas')!==null")
 page.locator('#knowledgeDialog nav button').filter(has_text='Tourism').click();page.wait_for_function("document.querySelector('#knowledgeDialog .knowledge-list')?.textContent.includes('Nyungwe')")
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(250);assert page.evaluate('document.querySelector("#knowledgeDialog").scrollWidth<=document.querySelector("#knowledgeDialog").clientWidth+1');page.screenshot(path=str(out/'BH_V20_Mobile.png'));assert not errors,errors
 print(json.dumps({'mode':'isolated Chromium; real bundled catalogue and references, unavailable-source fixtures, software canvas','checks':['all 11 domains','country selection','reference evidence','keyboard rotation','mobile overflow','no JS exceptions']},indent=2));b.close()
