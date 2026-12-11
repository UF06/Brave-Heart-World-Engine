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
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('BH_CHROMIUM') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']);page=b.new_page(viewport={'width':1440,'height':1050},timezone_id='Africa/Kigali',reduced_motion='no-preference' if os.environ.get('BH_MOTION') else 'reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
 page.evaluate('([assets,images])=>{window.fetch=async u=>{let s=String(u);return s in assets?new Response(JSON.stringify(assets[s])):new Response(JSON.stringify({error:"Offline test fixture"}),{status:503});};const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{get:d.get,set(v){d.set.call(this,images[v]||v)}});}',[assets,images])
 page.evaluate("""()=>{const local=new Map();try{localStorage.length}catch{Object.defineProperty(window,'localStorage',{value:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)}})};const original=window.fetch;window.fetch=async(u,o={})=>{const p=String(u);if(p.startsWith('/api/reality/news')||p.startsWith('/api/reality/media'))return new Response(JSON.stringify({rows:[],storage:'Local server archive (not cloud)',lastUpdated:null,sources:[{source:'Provider',status:'unavailable'}]}));if(p==='/api/reality/security/check/link')return new Response(JSON.stringify({status:'unknown',findings:[],reputation:'Not checked (fixture)'}));if(p==='/api/reality/refresh')return new Response(JSON.stringify({success:false,mode:'collection',sources:[{source:'Provider',status:'unavailable'}]}));return original(u,o)};}""")
 page.add_script_tag(content='const __bhModules={};\n'+'\n'.join(modules[f] for f in order));page.wait_for_function("document.querySelectorAll('#country option').length>100",timeout=8000)
 page.set_default_timeout(10000);page.wait_for_timeout(450)
 out=pathlib.Path(os.environ.get('BH_SCREENSHOT_DIR','/mnt/data'));out.mkdir(exist_ok=True,parents=True)
 assert not errors,errors
 page.locator('#roOpen').click();page.wait_for_function("document.querySelector('.ro-list').textContent.includes('No matching records')");page.screenshot(path=str(out/'BH_V18_News.png'))
 page.locator('.ro-nav button').filter(has_text='Movies & Chinese dramas').click();page.wait_for_function("document.querySelector('#roTitle').textContent.includes('Movies')");page.screenshot(path=str(out/'BH_V18_Movies.png'))
 page.locator('.ro-nav button').filter(has_text='Security command').click();page.locator('button').filter(has_text='Check this session').click();assert 'secureContext' in page.locator('.ro-report').first.text_content();page.screenshot(path=str(out/'BH_V18_Security.png'))
 page.locator('.ro-toolbar button').filter(has_text='Customize / Edit Platform').click();page.locator('button').filter(has_text='+ Add Block / Widget').click();page.locator('.ro-block-edit input').first.fill('Research notes');page.locator('.ro-block-edit textarea').fill('My astronomy research');page.locator('button').filter(has_text='Save permanently').click();assert page.evaluate("JSON.parse(localStorage.getItem('bh.reality.layout.v18')).widgets[0].title==='Research notes'");page.screenshot(path=str(out/'BH_V18_Editor.png'))
 page.locator('.ro-nav button').filter(has_text='My workspace').click();assert page.locator('.ro-card').filter(has_text='Research notes').count()==1
 page.locator('.ro-nav button').filter(has_text='Global news').click();page.locator('#roRefresh').click();page.wait_for_function("document.querySelector('.ro-status').textContent.includes('No successful provider response')");page.locator('.ro-toolbar button').filter(has_text='Return to world').click();assert not page.locator('#realityOS').is_visible();assert page.locator('#country').is_visible();page.locator('#portalBtn').click();assert page.locator('.portal-node').count()==16;page.keyboard.press('Escape')
 page.set_viewport_size({'width':390,'height':844});page.locator('#roOpen').click();page.wait_for_timeout(250);assert page.evaluate('document.querySelector("#realityOS").scrollWidth<=document.querySelector("#realityOS").clientWidth+1');page.screenshot(path=str(out/'BH_V18_Mobile.png'));assert not errors,errors
 print(json.dumps({'mode':'isolated Chromium with unavailable-source fixtures; browser storage fallback only if unavailable on about:blank','checks':['news and media separated','local browser diagnostics','widget editor add save','workspace persistence','refresh failure state','return to V17 worlds','mobile overflow','no JS exceptions']},indent=2));b.close()
