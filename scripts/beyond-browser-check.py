from pathlib import Path
import base64,json,os,re,subprocess,time,urllib.request
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent; pub=root/'public'
p=subprocess.Popen(['node','server.mjs'],cwd=root,env={**os.environ,'PORT':'5187','BH_REALITY_NODE_COLLECT':'0'},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 def get(path):return urllib.request.urlopen('http://127.0.0.1:5187'+path,timeout=4).read()
 for _ in range(30):
  try:get('/api/health');break
  except:time.sleep(.1)
 def mod(name):
  s=(pub/name).read_text();s=re.sub(r"(from\s+['\"])(\./[^'\"]+)(['\"])",lambda m:m[1]+mod(m[2][2:])+m[3],s);return 'data:text/javascript;base64,'+base64.b64encode(s.encode()).decode()
 def api(path):
  if path.startswith('/api/beyond/regional') or path.startswith('/api/atlas/weather'):return {'status':503,'body':'{"error":"Provider unavailable in isolated test"}'}
  try:return {'status':200,'body':get(path).decode()}
  except:return {'status':503,'body':'{"error":"Unavailable"}'}
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-webgl'])
  page=b.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1);errors=[];page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)))
  page.expose_function('testFetch',api)
  css='\n'.join((pub/x).read_text() for x in ['style.css','beyond.css'])
  page.set_content('<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><div id="app"><div class="header-right"></div></div></body></html>')
  earth='data:image/jpeg;base64,'+base64.b64encode((pub/'data/blue-marble.jpg').read_bytes()).decode()
  page.evaluate("""(earth)=>{window.fetch=async path=>{const r=await window.testFetch(String(path));return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json'}})};const descriptor=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{get:descriptor.get,set(v){descriptor.set.call(this,v==='/data/blue-marble.jpg'?earth:v)}})}""",earth)
  page.evaluate('async (url)=>{await import(url)}',mod('beyond.js'))
  page.locator('#beyondOpen').click();page.wait_for_function("document.querySelector('#beyondRecord').options.length>100");page.wait_for_timeout(500)
  assert page.locator('#beyondFrame').inner_text()=='2007';page.locator('#beyondRecord').select_option('RWA');assert 'Rwanda' in page.locator('#beyondDetail').inner_text();page.screenshot(path='/mnt/data/BH_V24_Historical_Earth.png')
  page.locator('#beyondStep').evaluate("e=>{e.value=0;e.dispatchEvent(new Event('input'))}");assert page.locator('#beyondFrame').inner_text()=='1952';page.locator('#beyondPlay').click();page.wait_for_timeout(1150);assert page.locator('#beyondFrame').inner_text()=='1957';page.locator('#beyondPlay').click();page.locator('#beyondCanvas').focus();page.locator('#beyondCanvas').press('ArrowRight')
  page.locator('[data-mode=regional]').click();page.locator('#beyondLoad').click();page.wait_for_function("document.querySelector('#beyondStatus').textContent.includes('unavailable')");assert 'No fabricated' in page.locator('#beyondEvidence').inner_text()
  page.locator('[data-mode=weather]').click();page.locator('#beyondLoad').click();page.wait_for_function("document.querySelector('#beyondStatus').textContent.includes('unavailable')")
  page.locator('[data-mode=release]').click();page.locator('#beyondCloud').click();page.wait_for_function("document.querySelector('#beyondCloudResult').textContent.includes('not_configured')");page.locator('#beyondGPU').click();assert 'unavailable' in page.locator('#beyondGPUResult').inner_text();page.screenshot(path='/mnt/data/BH_V24_Release_Diagnostics.png')
  page.locator('[data-mode=history]').click();page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(200);assert page.locator('#beyondDialog').evaluate('e=>e.scrollWidth<=e.clientWidth+2');page.locator('#beyondDialog').evaluate('e=>e.scrollTop=0');page.screenshot(path='/mnt/data/BH_V24_Mobile.png');assert not errors,errors
  print(json.dumps({'historical_frames':'passed','playback':'passed','keyboard':'passed','regional_failure':'passed','weather_failure':'passed','cloud_gate':'not_configured','gpu':'unavailable','mobile_overflow':'passed','exceptions':errors}));b.close()
finally:p.terminate();p.wait(timeout=5)
