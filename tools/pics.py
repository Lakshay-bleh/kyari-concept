"""makes the pictures from the 3D scene: python tools/pics.py URL plants|room  (dev server running)"""
import sys,os,io,base64,json,subprocess
from PIL import Image
from playwright.sync_api import sync_playwright
url,what=sys.argv[1:3];D=os.path.join(os.path.dirname(__file__),'../src/pics')
P=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import{PLANTS}from'./src/data.js';console.log(JSON.stringify(PLANTS.map(p=>[p.id,p.spot])))"],cwd=os.path.join(D,'../..')))
out=[] # saved at the end: a new picture makes the dev server reload the page
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    g=b.new_page(viewport={'width':1366,'height':768} if what=='plants' else {'width':1818,'height':950});g.goto(url+'?dev#jade');g.wait_for_function('!!window.__n');g.wait_for_timeout(1500)
    if what=='plants':
        for i,s in P:
            im=Image.open(io.BytesIO(base64.b64decode(g.evaluate(f"__n.live.portrait({s},'{i}')").split(',')[1]))).convert('RGB');out.append((f'p-{i}',72,im.resize((360,408),Image.LANCZOS)))
    else:
        g.add_style_tag(content='.room>*:not(#gl){visibility:hidden!important}')
        for i,s in P:
            g.evaluate(f"location.hash='{i}'");g.wait_for_timeout(2600);im=Image.open(io.BytesIO(g.screenshot(clip={'x':0,'y':30,'width':1200,'height':920}))).convert('RGB');out.append((f'r-{i}',70,im))
    b.close()
for n,q,im in out:im.save(f'{D}/{n}.webp',quality=q,method=6)
