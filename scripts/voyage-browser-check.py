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
images={('/data/'+str(f.relative_to(root/'data'))):'data:image/'+('jpeg' if f.suffix=='.jpg' else 'png')+';base64,'+base64.b64encode(f.read_bytes()).decode() for f in (root/'data').rglob('*') if f.suffix in ['.jpg','.png']}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('BH_CHROMIUM') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage']+(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] if os.environ.get('BH_GPU') else ['--disable-gpu']));page=b.new_page(viewport={'width':1440,'height':1050},timezone_id='Africa/Kigali',reduced_motion='no-preference' if os.environ.get('BH_MOTION') else 'reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
 page.evaluate('([assets,images])=>{window.fetch=async u=>{let s=String(u);return s in assets?new Response(JSON.stringify(assets[s])):new Response(JSON.stringify({error:"Offline test fixture"}),{status:503});};const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{get:d.get,set(v){d.set.call(this,images[v]||v)}});}',[assets,images])
 page.add_script_tag(content='const __bhModules={};\n'+'\n'.join(modules[f] for f in order));page.wait_for_function("document.querySelectorAll('#country option').length>100",timeout=8000)
 page.wait_for_timeout(450)
 # Cosmos full workspace with bundled data and network 503 fixtures.
 page.locator('#cosmosBtn').click();page.wait_for_function("window.bhCosmosMetrics().objects>100");page.wait_for_timeout(250)
 assert page.locator('#cosmosPassport').inner_text().find('Rwanda')>=0
 page.locator('#cosmosObject').select_option('JPN');assert 'Japan' in page.locator('#cosmosPassport').inner_text();page.locator('#cosmosFocus').click();page.locator('#cosmosYear').select_option('1952');assert '1952' in page.locator('#cosmosPassport').inner_text()
 page.locator('#cosmosLatest').click();page.wait_for_function("document.querySelector('#cosmosStatus').textContent.includes('historical layer retained')")
 page.locator('#cosmosYear').select_option('2007');page.locator('#cosmosObject').select_option('RWA');page.locator('#cosmosReset').click();page.wait_for_timeout(200)
 out=pathlib.Path(os.environ.get('BH_SCREENSHOT_DIR','/mnt/data'));page.screenshot(path=str(out/'BH_V14_Earth.png'))
 results=[]
 for i,n in enumerate(['Earth','Solar','Stellar','MilkyWay','Galaxies','Universe']):
  page.locator('#cosmosRail button').nth(i).click();page.wait_for_timeout(140);page.locator('#cosmosCanvas').focus();before=page.evaluate('window.bhCosmosMetrics().frames');page.keyboard.press('ArrowRight');page.wait_for_timeout(100);assert page.evaluate('window.bhCosmosMetrics().frames')>before;results.append(page.evaluate('window.bhCosmosMetrics()'))
  if i in [1,2,3,4,5]:page.screenshot(path=str(out/('BH_V14_'+n+'.png')))
 page.locator('#cosmosRail button').nth(0).click();page.locator('#voyageEvents').click();page.wait_for_function("document.querySelector('#cosmosStatus').textContent.includes('Event archive unavailable')");page.locator('#voyagePlaces').click();page.locator('#voyageSearch').fill('Kigali');assert 'Kigali' in page.locator('#cosmosPassport').inner_text();page.locator('#cosmosFocus').click();page.wait_for_function('!window.bhCosmosMetrics().journey');assert 'ARRIVED' in page.locator('#voyageRibbon').inner_text();page.screenshot(path=str(out/'BH_V14_Kigali.png'));page.locator('#cosmosRail button').nth(1).click();page.locator('#voyageBody').select_option('Mars');page.wait_for_function('!window.bhCosmosMetrics().journey');page.wait_for_timeout(450);assert 'artistic surface' in page.locator('#cosmosLegend').inner_text();page.screenshot(path=str(out/'BH_V14_Mars.png'));body_result=page.evaluate('window.bhCosmosMetrics()');page.locator('#voyageBody').select_option('Saturn');page.wait_for_function('!window.bhCosmosMetrics().journey');page.wait_for_timeout(450);page.screenshot(path=str(out/'BH_V14_Saturn.png'));page.locator('#voyageSurface').click();assert page.evaluate('window.bhCosmosMetrics().body') is None;page.locator('#cosmosRail button').nth(2).click();page.locator('#voyageGaia').click();page.wait_for_function("document.querySelector('#cosmosStatus').textContent.includes('bundled stellar references retained')");page.locator('#cosmosRail button').nth(5).click();page.locator('#cosmosArt').uncheck();page.wait_for_timeout(100);assert page.evaluate('window.bhCosmosMetrics().objects')==2
 page.wait_for_timeout(200);a=page.evaluate('window.bhCosmosMetrics().frames');page.wait_for_timeout(350);assert page.evaluate('window.bhCosmosMetrics().frames')==a
 page.set_viewport_size({'width':390,'height':844});page.locator('#cosmosRail button').nth(3).click();page.wait_for_timeout(200);assert page.locator('#cosmosDialog').evaluate('(d)=>d.scrollWidth<=d.clientWidth+1');page.screenshot(path=str(out/'BH_V14_Mobile.png'),full_page=True)
 page.locator('#cosmosClose').click();assert page.locator('dialog[open]').count()==0
 assert not errors,errors
 print(json.dumps({'mode':'isolated Chromium; WebGL software accelerator if enabled; network unavailable fixtures','scales':results,'body':body_result,'checks':['country selection','year selection','failed source retains archive','all six scales','keyboard rotation','illustrative scenery toggle','idle suspension','mobile width','close and no JavaScript exceptions','Kigali reference search','camera arrival','Mars and Saturn body closeups','Gaia failure retains references','EONET failure retains previous layer']},indent=2));b.close()
