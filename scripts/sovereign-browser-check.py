from pathlib import Path
import json,os,subprocess,time,urllib.request
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
fixture='Browser-test-only-password-2026!'
hashvalue=subprocess.check_output(['node','--input-type=module','-e',"import {hashPassword} from './lib/private-access.mjs'; console.log(await hashPassword(process.argv[1]))",fixture],cwd=root,text=True).strip()
env={**os.environ,'PORT':'5191','BH_OWNER_USERNAME':'Test Operator','BH_OWNER_PASSWORD_HASH':hashvalue,'BH_OWNER_SECURE_COOKIE':'0','BH_REALITY_NODE_COLLECT':'0'}
p=subprocess.Popen(['node','server.mjs'],cwd=root,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 for _ in range(30):
  try: urllib.request.urlopen('http://127.0.0.1:5191/',timeout=2);break
  except:time.sleep(.1)
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-webgl','--no-proxy-server'])
  page=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=1);page.set_default_timeout(8000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:5191/',wait_until='domcontentloaded');page.locator('#ownerForm').wait_for();page.wait_for_timeout(2800);page.screenshot(path='/mnt/data/BH_V25_Login.png');page.locator('#ownerUser').fill('Test Operator');page.locator('#ownerPass').fill('incorrect');page.locator('#ownerSubmit').click();page.wait_for_function("document.querySelector('#ownerStatus').textContent.includes('Invalid username')");page.locator('#ownerPass').fill(fixture);page.locator('#ownerSubmit').click();page.wait_for_url('http://127.0.0.1:5191/');page.locator('.bh-formation[open]').wait_for();page.wait_for_timeout(1300);page.screenshot(path='/mnt/data/BH_V25_Formation.png');page.locator('.bh-formation button').click();page.locator('#ownerSources').wait_for();page.locator('#ownerSources').click();page.locator('.bh-source-check button',has_text='Run provider checks').click();page.wait_for_function("document.querySelector('.bh-source-check [role=status]').textContent.includes('validated HTTPS')",timeout=30000);page.screenshot(path='/mnt/data/BH_V25_Source_Check.png');page.locator('.bh-source-check button',has_text='Close').click();page.locator('#ownerLock').click();page.wait_for_url('**/owner-login.html');page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(200);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2');page.screenshot(path='/mnt/data/BH_V25_Mobile.png');assert not errors,errors;print(json.dumps({'browser':'direct','login':'passed','wrong_password':'passed','formation':'passed','diagnostics':'passed','logout':'passed','mobile':'passed','exceptions':errors}));b.close()
finally:p.terminate();p.wait(timeout=5)
