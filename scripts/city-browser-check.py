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
 page.locator('#cityBtn').click();page.wait_for_function("document.querySelectorAll('#cityPlace option').length>400");page.locator('#cityLoad').click();page.wait_for_function("document.querySelector('#cityStatus').textContent.includes('No real geometry displayed')");assert page.evaluate('window.bhCityMetrics().fictional') is None
 page.locator('#cityDemo').click();page.wait_for_function('window.bhCityMetrics().buildings===48');page.wait_for_timeout(250);assert 'FICTIONAL' in page.locator('#cityMode').inner_text();assert 'Fictional demonstration height' in page.locator('#cityDetail').inner_text();out=pathlib.Path(os.environ.get('BH_SCREENSHOT_DIR','/mnt/data'));page.screenshot(path=str(out/'BH_V15_City_Practice.png'))
 page.locator('#cityFly').click();page.wait_for_function('!window.bhCityMetrics().journey');assert page.evaluate('window.bhCityMetrics().camera.distance')<400;page.locator('#cityStreet').click();page.wait_for_function('!window.bhCityMetrics().journey');page.wait_for_timeout(150);page.screenshot(path=str(out/'BH_V15_City_Exterior.png'))
 page.locator('#cityCanvas').focus();before=page.evaluate('window.bhCityMetrics().camera.z');page.keyboard.press('w');assert page.evaluate('window.bhCityMetrics().camera.z')!=before;page.locator('#cityOverview').click();page.wait_for_function('!window.bhCityMetrics().journey');page.wait_for_timeout(200);n=page.evaluate('window.bhCityMetrics().frames');page.wait_for_timeout(300);assert page.evaluate('window.bhCityMetrics().frames')==n
 page.locator('#cityLoad').click();page.wait_for_function("document.querySelector('#cityStatus').textContent.includes('No real geometry displayed')");assert page.evaluate('window.bhCityMetrics().fictional') is None
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(250);assert page.locator('#cityDialog').evaluate('(d)=>d.scrollWidth<=d.clientWidth+1');page.screenshot(path=str(out/'BH_V15_City_Mobile.png'),full_page=True);page.locator('#cityClose').click();page.set_viewport_size({'width':1440,'height':1050})
 page.locator('#cosmosBtn').click();page.wait_for_function('window.bhCosmosMetrics().objects>100');page.locator('#voyagePlaces').click();page.locator('#voyageSearch').fill('Kigali');page.locator('#voyageCity').click();page.wait_for_function("document.querySelector('#cityStatus').textContent.includes('No real geometry displayed')");assert page.locator('#cityDialog').evaluate('(d)=>d.open');assert abs(float(page.locator('#cityLat').input_value())+1.95)<.15
 assert not errors,errors
 print(json.dumps({'mode':'isolated Chromium, software perspective rendering, failed external source fixture, fictional demo','checks':['all city controls','failed live request no invented data','fictional labels','building focus','low altitude view','keyboard movement','idle suspension','fictional scene cleared before real map request','mobile width','Cosmos geographic handoff','no JavaScript errors'],'metrics':page.evaluate('window.bhCityMetrics()')},indent=2));b.close()
