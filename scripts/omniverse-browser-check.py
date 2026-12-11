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
 page.add_script_tag(content='const __bhModules={};\n'+'\n'.join(modules[f] for f in order));page.wait_for_function("document.querySelectorAll('#country option').length>100",timeout=8000)
 page.set_default_timeout(10000);page.wait_for_timeout(450)
 out=pathlib.Path(os.environ.get('BH_SCREENSHOT_DIR','/mnt/data'));out.mkdir(exist_ok=True,parents=True)
 assert not errors,errors
 assert page.locator('#omniEvidence').is_visible();assert not page.locator('#inspector').is_visible();assert not page.evaluate('bhOmniverseStatus().soundEnabled');assert page.locator('#refreshAll').is_visible();page.screenshot(path=str(out/'BH_V17_Earth.png'))
 page.locator('#omniEvidence').click();assert page.locator('#inspector').is_visible();page.screenshot(path=str(out/'BH_V17_Evidence.png'));page.locator('#omniCloseEvidence').click();page.locator('#omniControls').click();assert page.locator('#surfaceChoice').is_visible();page.locator('#omniControls').click()
 def lookup(q,ref):
  page.locator('#searchBtn').click();page.locator('#omniQuery').fill(q);page.locator(f'.omni-result[data-ref="{ref}"]').click();page.wait_for_timeout(200)
 page.locator('#searchBtn').click();page.locator('#omniQuery').fill('Kigali');page.wait_for_function("document.querySelectorAll('.omni-result').length>0");page.screenshot(path=str(out/'BH_V17_Search.png'));page.keyboard.press('Escape');page.wait_for_function("!document.querySelector('#omniSearch').open")
 lookup('Kenya','country:KEN');page.wait_for_function('bhRenderMetrics().zoom>2 && !bhRenderMetrics().flight');ken=page.evaluate('bhRenderMetrics()');page.screenshot(path=str(out/'BH_V17_Kenya.png'))
 lookup('Kigali','place:Africa/Kigali');page.wait_for_function('!bhRenderMetrics().flight && bhRenderMetrics().zoom>6');assert page.locator('#country').input_value()=='RWA';page.locator('#countryCity').click();page.wait_for_function("document.querySelector('#cityStatus').textContent.includes('No real geometry displayed')");assert abs(float(page.locator('#cityLat').input_value())+1.95)<.1;page.locator('#cityDemo').click();page.wait_for_function('bhCityMetrics().buildings===48');page.screenshot(path=str(out/'BH_V17_City.png'));page.locator('#omniCityEvidence').click();assert not page.locator('.city-inspect').is_visible();page.locator('#omniCityEvidence').click();page.locator('#cityClose').click()
 print('Earth, search and city checked',flush=True)
 lookup('Saturn','body:Saturn');page.wait_for_function("bhCosmosMetrics().body==='Saturn'");page.wait_for_timeout(500);page.screenshot(path=str(out/'BH_V17_Saturn.png'));page.locator('#omniCosmicEvidence').click();assert not page.locator('.cosmos-info').is_visible();page.locator('#omniCosmicEvidence').click();page.locator('#cosmosClose').click()
 lookup('Andromeda','galaxy:Andromeda');page.wait_for_function("bhCosmosMetrics().mode==='Nearby galaxies'");page.wait_for_timeout(400);page.screenshot(path=str(out/'BH_V17_Galaxies.png'));page.locator('#cosmosClose').click()
 lookup('Geminids','event:gem26');page.wait_for_function("document.querySelector('#aeEventName').textContent==='Geminids'");page.locator('#aeClose').click()
 page.locator('#omniSound').click();page.wait_for_function("bhOmniverseStatus().soundEnabled || document.querySelector('#omniSound').textContent==='Sound unavailable'");audio=page.evaluate('bhOmniverseStatus().soundEnabled')
 if audio:page.locator('#omniSound').click();assert not page.evaluate('bhOmniverseStatus().soundEnabled')
 print('Cosmic search and sound checked',flush=True)
 for width,height in [(1440,1050),(390,844)]:
  page.set_viewport_size({'width':width,'height':height});page.locator('#portalBtn').click();assert page.locator('.portal-node').count()==16
  for i in range(6,16):
   page.locator('.portal-node').nth(i).click();page.wait_for_timeout(100);assert page.locator('dialog[open]').count()==1;page.keyboard.press('Escape');page.locator('#portalBtn').click()
  page.keyboard.press('Escape');assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 page.locator('#omniEarth').click();page.wait_for_timeout(250);page.screenshot(path=str(out/'BH_V17_Mobile.png'));assert not errors,errors
 print(json.dumps({'mode':'isolated Chromium / software rendering; upstream unavailable fixtures','indexed':page.evaluate('bhOmniverseStatus().indexed'),'country_zoom':ken['zoom'],'audio_context_enabled':audio,'checks':['evidence and layers toggles','visible refresh','universal search','country approach','place to city handoff','fictional district','cosmic routes','astronomy route','sound opt-in','16 destination portal and desktop/mobile dialog smoke checks','no page errors']},indent=2));b.close()
