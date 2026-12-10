import os,subprocess,time,json,urllib.request,base64,re
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent;pub=root/'public'
p=subprocess.Popen(['node','server.mjs'],cwd=root,env={**os.environ,'PORT':'5181','BH_REALITY_NODE_COLLECT':'0'},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 def get(path):return urllib.request.urlopen('http://127.0.0.1:5181'+path,timeout=5).read()
 for i in range(30):
  try: print('health',get('/api/health').decode(),flush=True);break
  except:time.sleep(.1)
 def mod(name):
  s=(pub/name).read_text();s=re.sub(r"(from\s+['\"])(\./[^'\"]+)(['\"])",lambda m:m[1]+mod(m[2][2:])+m[3],s);return 'data:text/javascript;base64,'+base64.b64encode(s.encode()).decode()
 def api(path):
  if path.startswith('/api/') and not (path.split('?')[0] in ['/api/knowledge/catalog','/api/atlas/catalog','/api/atlas/wealth','/api/health'] or (path.startswith('/api/atlas/rank?') and 'mode=historical' in path)):return {'status':503,'body':'{"error":"Provider unavailable in isolated test"}'}
  try:return {'status':200,'body':get(path).decode()}
  except:return {'status':503,'body':'{"error":"Unavailable"}'}
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-webgl'])
  page=b.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.expose_function('testFetch',api)
  css='\n'.join((pub/x).read_text() for x in ['style.css','reality-os.css','atlas.css','knowledge.css','civilization.css'])
  page.set_content('<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><div id="app"><div id="roEntry"></div><select id="country"><option value="RWA">Rwanda</option></select><button id="countryCity">City</button></div></body></html>')
  page.evaluate("window.fetch=async (path)=>{const r=await window.testFetch(String(path));return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json'}})}")
  page.evaluate('async (url)=>{await import(url)}',mod('atlas.js'));page.evaluate('async (url)=>{await import(url)}',mod('knowledge.js'))
  page.locator('#knowledgeOpen').evaluate('(e)=>e.click()');page.locator('#knowledgeDialog .knowledge-nav button').first.wait_for(timeout=10000)
  page.locator('#knowledgeDialog .civ-access button',has_text='Nyungwe').first.wait_for(timeout=10000);page.wait_for_timeout(400)
  page.locator('#knowledgeDialog .civ-access button',has_text='Nyungwe').first.click();page.wait_for_timeout(800)
  assert page.locator('#knowledgeDialog .civ-callout').first.is_visible();assert 'Nyungwe' in page.locator('#knowledgeDialog .knowledge-detail').inner_text()
  page.locator('#knowledgeDialog').evaluate('(e)=>e.scrollTop=0');page.screenshot(path='/mnt/data/BH_V23_Landmark.png')
  page.locator('#knowledgeDialog select').first.select_option('CHN');page.locator('#knowledgeDialog .civ-access button',has_text='Great Wall').first.wait_for(timeout=10000);page.locator('#knowledgeDialog .civ-access button',has_text='Great Wall').first.click();assert '1987' in page.locator('#knowledgeDialog .knowledge-detail').inner_text()
  page.locator('#knowledgeDialog button',has_text='World orbit').click();page.locator('#knowledgeDialog .civ-portal').wait_for();assert page.locator('#knowledgeDialog .civ-portal button').count()==11
  page.locator('#knowledgeDialog').evaluate('(e)=>e.scrollTop=0');page.screenshot(path='/mnt/data/BH_V23_WorldOrbit.png')
  page.locator('#knowledgeDialog .civ-portal button',has_text='Financial universe').click();assert not page.locator('#knowledgeDialog .civ-portal').is_visible()
  count=page.locator('#knowledgeDialog .knowledge-nav button').count()
  for i in range(count):
   page.locator('#knowledgeDialog .knowledge-nav button').nth(i).click();page.locator('#knowledgeDialog .civ-stage').first.wait_for(timeout=3000);page.wait_for_timeout(70)
  page.locator('#knowledgeDialog button',has_text='Return to world').click();page.locator('#atlasRankOpen').evaluate('(e)=>e.click()')
  page.locator('#atlasDialog .civ-access button').first.wait_for(timeout=10000);page.wait_for_timeout(300);page.locator('#atlasDialog .civ-access button').first.click();page.wait_for_timeout(1100)
  page.locator('#atlasDialog button',has_text='Immersive view').first.click();page.wait_for_timeout(250);assert page.locator('.architect-expanded').count()==1
  page.locator('#atlasDialog button',has_text='Quality: auto').first.click();assert page.locator('#atlasDialog button',has_text='Quality: low').count()==1;page.locator('#atlasDialog button',has_text='Quality: low').first.click();assert page.locator('#atlasDialog button',has_text='Quality: high').count()==1;page.locator('#atlasDialog button',has_text='Renderer check').first.click();assert 'Software depth-buffer' in page.locator('#atlasDialog .absolute-diagnostics').first.inner_text()
  page.locator('#atlasDialog button',has_text='Ambient motion: off').first.click();page.wait_for_timeout(350);assert page.locator('#atlasDialog button',has_text='Ambient motion: on').count()==1;page.locator('#atlasDialog button',has_text='Ambient motion: on').first.click();page.screenshot(path='/mnt/data/BH_V23_Immersive.png');page.locator('#atlasDialog button',has_text='Exit immersive view').first.press('Escape');assert page.locator('.architect-expanded').count()==0
  page.locator('#atlasDialog').evaluate('(e)=>e.scrollTop=0');page.screenshot(path='/mnt/data/BH_V23_Rankings.png')
  canvas=page.locator('#atlasDialog .civ-canvas').first;canvas.focus();canvas.press('ArrowRight');page.wait_for_timeout(150)
  stats=page.locator('#atlasDialog .civ-stage').first.evaluate('(e)=>({frames:e.dataset.frames,meanMs:e.dataset.drawMs})');print('ranking benchmark',stats,flush=True)
  page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(250);page.locator('#atlasDialog').evaluate('(e)=>e.scrollTop=0');page.screenshot(path='/mnt/data/BH_V23_Mobile.png')
  overflow=page.locator('#atlasDialog').evaluate('(e)=>e.scrollWidth>e.clientWidth+2');print('domains',count,'overflow',overflow,'errors',errors,flush=True)
  assert count==11 and not overflow and not errors
  (root/'reports/browser-v23.json').write_text(json.dumps({'mode':'isolated actual module imports, real local historical API responses and unavailable-source fixtures, software 3D; not whole application navigation','domains':count,'mobileOverflow':overflow,'pageErrors':errors,'rankDraw':stats},indent=2));b.close()
finally:p.terminate();p.wait(timeout=5)
