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
images={('/data/'+f.name):'data:image/'+('jpeg' if f.suffix=='.jpg' else 'png')+';base64,'+base64.b64encode(f.read_bytes()).decode() for f in (root/'data').glob('*') if f.suffix in ['.jpg','.png']}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('BH_CHROMIUM') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']);page=b.new_page(viewport={'width':1440,'height':1050},timezone_id='Africa/Kigali',reduced_motion='no-preference' if os.environ.get('BH_MOTION') else 'reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
 page.evaluate('([assets,images])=>{window.fetch=async u=>{let s=String(u);return s in assets?new Response(JSON.stringify(assets[s])):new Response(JSON.stringify({error:"Offline test fixture"}),{status:503});};const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{get:d.get,set(v){d.set.call(this,images[v]||v)}});}',[assets,images])
 page.add_script_tag(content='const __bhModules={};\n'+'\n'.join(modules[f] for f in order));page.wait_for_function("document.querySelectorAll('#country option').length>100",timeout=8000)
 page.set_default_timeout(10000);page.wait_for_timeout(450)
 # V16 regression: country selection actually approaches the target.
 out=pathlib.Path(os.environ.get('BH_SCREENSHOT_DIR','/mnt/data'))
 page.locator('#country').select_option('KEN');page.wait_for_function('!window.bhRenderMetrics().flight && window.bhRenderMetrics().zoom>2',timeout=10000);ken=page.evaluate('window.bhRenderMetrics()');page.screenshot(path=str(out/'BH_V16_Kenya.png'))
 page.locator('#country').select_option('KAZ');page.wait_for_function('!window.bhRenderMetrics().flight && window.bhRenderMetrics().zoom>1.25 && window.bhRenderMetrics().zoom<'+str(ken['zoom']),timeout=10000);kaz=page.evaluate('window.bhRenderMetrics()');page.screenshot(path=str(out/'BH_V16_Kazakhstan.png'))
 page.locator('#country').select_option('RWA');page.wait_for_function('!window.bhRenderMetrics().flight && window.bhRenderMetrics().zoom>15',timeout=10000);rwa=page.evaluate('window.bhRenderMetrics()');page.screenshot(path=str(out/'BH_V16_Rwanda.png'))
 assert 'World Bank unavailable' in page.locator('#metrics').inner_text() or 'Requesting latest' in page.locator('#metrics').inner_text()
 page.locator('#reset').click();page.wait_for_function('Math.abs(window.bhRenderMetrics().zoom-1)<.01',timeout=12000)
 # The country entry opens and immediately requests real geometry.
 if os.environ.get('BH_CAMERA_ONLY'):
  assert not errors,errors
  print(json.dumps({'mode':'isolated Chromium camera flight','zoom':{'Kenya':ken,'Kazakhstan':kaz,'Rwanda':rwa}},indent=2));b.close();raise SystemExit(0)
 print('Zoom checks passed',flush=True);page.locator('#countryCity').click();page.wait_for_function("document.querySelector('#cityStatus').textContent.includes('No real geometry displayed')");assert page.locator('#cityStatus').is_visible();assert page.evaluate('window.bhCityMetrics().fictional') is None;assert page.locator('#cityFly').is_disabled();page.wait_for_timeout(250);page.screenshot(path=str(out/'BH_V16_Regional_Context.png'))
 print('City initial failure state passed',flush=True)
 # Explicit fiction must never survive a subsequent request for real data.
 page.locator('#cityDemo').click();page.wait_for_function('window.bhCityMetrics().buildings===48');assert 'FICTIONAL' in page.locator('#cityMode').inner_text();page.locator('#cityRoadStart').click();page.wait_for_function("document.querySelector('#cityRoadStatus').textContent.includes('point 1')");page.locator('#cityRoadStop').click();page.locator('#cityFly').click();page.wait_for_function('!window.bhCityMetrics().journey');page.wait_for_timeout(200);page.screenshot(path=str(out/'BH_V16_City_Practice.png'))
 page.locator('#cityLoad').click();page.wait_for_function("document.querySelector('#cityStatus').textContent.includes('No real geometry displayed')");assert page.evaluate('window.bhCityMetrics().fictional') is None
 print('Demo and clear checks passed',flush=True)
 # Synthetic success response: explicitly labelled test geometry; never bundled as a real city.
 page.evaluate("""()=>{const old=window.fetch;window.fetch=async u=>{const s=String(u);if(s.startsWith('/api/city/terrain?'))return new Response(JSON.stringify({terrain:{n:7,r:420,origin:1500,values:Array.from({length:49},(_,i)=>i-24)},passport:{collectedAt:'2026-01-01T00:00:00Z'}}));if(s.startsWith('/api/city?')){const p=new URLSearchParams(s.split('?')[1]);return new Response(JSON.stringify({fictional:false,radius:+p.get('radius'),center:{lat:+p.get('lat'),lon:+p.get('lon')},buildings:[{id:'test',name:'Synthetic QA footprint',footprint:[[-30,-30],[30,-30],[30,30],[-30,30]],height:24,heightKind:'Synthetic fixture',type:'test',sourceUrl:null}],roads:[{id:'road',name:'Synthetic QA road',points:[[-100,-100],[100,-100],[100,100]]}],scope:'Synthetic QA fixture only',passport:{collectedAt:'2026-01-01T00:00:00Z'}}));}return old(u);}}""")
 page.locator('#cityLoad').click();page.wait_for_function('window.bhCityMetrics().buildings===1');page.locator('#cityTerrain').click();page.wait_for_function('window.bhCityMetrics().terrain');page.locator('#cityRoadStart').click();page.wait_for_function("document.querySelector('#cityRoadStatus').textContent.includes('point 1')");page.locator('#cityRoadStop').click();page.locator('#cityLat').fill('2');assert page.evaluate('window.bhCityMetrics().buildings===0');assert page.locator('#cityFly').is_disabled()
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(200);assert page.locator('#cityDialog').evaluate('(d)=>d.scrollWidth<=d.clientWidth+1');page.screenshot(path=str(out/'BH_V16_Mobile.png'));page.locator('#cityClose').click();page.set_viewport_size({'width':1440,'height':1050})
 print('Synthetic and mobile checks passed',flush=True)
 # Desktop and mobile existing destination regression.
 for width,height in [(1440,1050),(390,844)]:
  page.set_viewport_size({'width':width,'height':height});page.locator('.world').first.click();page.wait_for_timeout(100);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');page.locator('#portalBtn').click();assert page.locator('.portal-node').count()==16
  for i in range(6,16):
   page.locator('.portal-node').nth(i).click();page.wait_for_timeout(100);assert page.locator('dialog[open]').count()==1;page.keyboard.press('Escape');page.locator('#portalBtn').click()
  page.keyboard.press('Escape')
 assert not errors,errors
 print(json.dumps({'mode':'isolated Chromium / software; external service failure and synthetic success fixtures','zoom':{'Kenya':ken,'Kazakhstan':kaz,'Rwanda':rwa},'checks':['country approach changes scale','reset to globe','country-to-city automatic retrieval','visible source failure','explicit demo','road follow','synthetic map success','terrain integration','stale scene isolation','mobile width','16 destinations desktop/mobile','no JavaScript exceptions']},indent=2));b.close()
