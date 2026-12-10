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
 b=p.chromium.launch(executable_path=os.environ.get('BH_CHROMIUM') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']);page=b.new_page(viewport={'width':1440,'height':1050},timezone_id='Africa/Kigali',reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
 page.evaluate('([assets,images])=>{window.fetch=async u=>{let s=String(u);return s in assets?new Response(JSON.stringify(assets[s])):new Response(JSON.stringify({error:"Offline test fixture"}),{status:503});};const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{get:d.get,set(v){d.set.call(this,images[v]||v)}});}',[assets,images])
 page.add_script_tag(content='const __bhModules={};\n'+'\n'.join(modules[f] for f in order));page.wait_for_function("document.querySelectorAll('#country option').length>100",timeout=8000)
 page.wait_for_timeout(450)
 # Validate the actual UI in an isolated browser with real bundled data, network fixtures unavailable.
 page.locator('#overlay').focus(); before=page.evaluate('window.bhRenderMetrics().frames');page.keyboard.press('ArrowRight');page.wait_for_timeout(250);assert page.evaluate('window.bhRenderMetrics().frames')>before
 page.locator('#layerRecords summary').click();assert page.locator('#layerRecordList tbody tr').count()>100;page.locator('#layerRecords summary').click()
 page.locator('#portalBtn').click();page.locator('#portalSearch').fill('Celestia');assert page.locator('.portal-node:visible').count()==1;page.locator('.portal-node:visible').click();assert page.locator('dialog[open]').count()==1;page.keyboard.press('Escape');assert page.locator('dialog[open]').count()==0
 # Each scene is forced to draw via keyboard camera controls. Record actual CPU JS draw time, not FPS.
 results=[]
 for i,name in enumerate(['Earth','Universe','Economy','Living','Observatory','Connected']):
  page.locator('.world').nth(i).click();page.wait_for_timeout(120);page.locator('#overlay').focus();before=page.evaluate('window.bhRenderMetrics().frames');
  for j in range(14):
   page.keyboard.press('ArrowRight');page.wait_for_timeout(55)
  result=page.evaluate('window.bhRenderMetrics()');assert result['frames']>before;results.append({'world':name,'mode':result['mode'],'new_frames':result['frames']-before,'scene_mean_ms':round(result['scene']['meanMs'],2),'scene_p95_ms':round(result['scene']['p95Ms'],2),'samples':result['scene']['samples']})
 # On demand only: when stable, no redundant frames. No motion in reduced mode.
 page.wait_for_timeout(200);a=page.evaluate('window.bhRenderMetrics().frames');page.wait_for_timeout(500);assert page.evaluate('window.bhRenderMetrics().frames')==a
 # Check visible button accessible names and all world navigation in desktop/mobile.
 for width,height in [(1440,1050),(390,844)]:
  page.set_viewport_size({'width':width,'height':height});page.locator('.world').first.click();page.wait_for_timeout(150);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');
  assert page.locator('#refreshAll').is_visible();assert page.locator('#portalBtn').is_visible();assert page.locator('#overlay').get_attribute('tabindex')=='0'
  page.locator('#portalBtn').click();assert page.locator('.portal-node').count()==16
  if width==1440 and os.environ.get('BH_SCREENSHOT_DIR'):page.screenshot(path=str(pathlib.Path(os.environ['BH_SCREENSHOT_DIR'])/'BH_Transcendence_Portal.png'))
  for i in range(6,16):
   page.locator('.portal-node').nth(i).click();page.wait_for_timeout(100);assert page.locator('dialog[open]').count()==1;assert page.locator('dialog[open]').get_attribute('aria-label') or page.locator('dialog[open]').get_attribute('aria-labelledby');page.keyboard.press('Escape');page.locator('#portalBtn').click()
  page.keyboard.press('Escape')
 page.locator('#refreshAll').click();page.wait_for_function("document.querySelector('#refreshFeedback').textContent.includes('Offline test fixture')",timeout=8000)
 assert not errors,errors
 print(json.dumps({'browser':'Chromium isolated harness; software renderer; reduced motion; bundled data with 503 network fixtures','metrics_note':'JavaScript draw time per scene including first render; excludes browser paint and presentation. Not FPS or GPU benchmarking.','samples':results,'assertions':['keyboard rotation','data table','portal search','16 destinations at desktop and mobile','dialog accessible labels','no horizontal document overflow','idle rendering suspension','refresh source failure','no JS exceptions']},indent=2));b.close()
