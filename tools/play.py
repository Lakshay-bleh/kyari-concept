"""uses the whole page with a mouse, a finger and the keyboard: python tools/play.py URL OUTDIR"""
import sys,os
from playwright.sync_api import sync_playwright
url,out=sys.argv[1:3];bad=[]
def ok(n,c,x=''):
    print('ok ' if c else 'BAD',n,x,flush=True);c or bad.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    for W,H,m in((1366,768,0),(1920,1080,0),(390,844,1)):
        c=b.new_context(viewport={'width':W,'height':H},has_touch=bool(m),is_mobile=bool(m),device_scale_factor=2 if m else 1);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:x.type in('error','warning') and E.append(x.text[:200]))
        g.goto(url+'?dev');g.wait_for_function('!!window.__n&&!__n.live.info.opening',timeout=20000);g.wait_for_timeout(1200);n=f'{W}'
        where="i=>{const {T,C}=__n.live.raw,r=document.querySelector('#gl').getBoundingClientRect(),v=new T.Vector3(...i).project(C);return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]}"
        S=[(-.72,1.05,0),(.04,.62,.62),(.72,.52,.72),(1.2,1.32,.19)];st=lambda:g.evaluate("[__n.at,__n.now,location.hash,document.querySelector('.shop').href]")
        cd=c.new_cdp_session(g) if m else None
        def drag(a,z):
            x0,y0=g.evaluate(where,S[a]);x1,y1=g.evaluate(where,S[z]);k=14
            if m:
                cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
                for i in range(1,k+1):cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/k,'y':y0+(y1-y0)*i/k}]});g.wait_for_timeout(25)
                cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            else:
                g.mouse.move(x0,y0);g.mouse.down()
                for i in range(1,k+1):g.mouse.move(x0+(x1-x0)*i/k,y0+(y1-y0)*i/k);g.wait_for_timeout(25)
                g.wait_for_timeout(150);g.screenshot(path=f'{out}/{n}-drag{z}.png') if z==1 else None;g.mouse.up()
            g.wait_for_timeout(900)
        for a,z in((2,3),(3,1),(1,0),(0,2)):
            drag(a,z);s=st();ok(f'{n} drag to {z}',s[0]==z and s[1]==g.evaluate('__n.live.info.id') and g.evaluate(f"Math.hypot(__n.live.raw.pot.position.x-({S[z][0]}),__n.live.raw.pot.position.z-({S[z][2]}))")<.02,s[1])
        for i in(0,1,3,2):
            t=g.locator(f'[data-spot="{i}"]');t.tap() if m else t.click();g.wait_for_timeout(900);ok(f'{n} label {i}',st()[0]==i,st()[1])
        t=g.locator('[data-rare="1"]');t.tap() if m else t.click();g.wait_for_timeout(300);ok(f'{n} I forget',st()[1]=='money')
        t=g.locator('[data-rare="0"]');t.tap() if m else t.click();g.wait_for_timeout(1500);ok(f'{n} I remember',st()[1]=='peace',st()[3]);g.screenshot(path=f'{out}/{n}-yes.png')
        t=g.locator('#talk .mates button').last;t.tap() if m else t.click();g.wait_for_timeout(300);ok(f'{n} another plant',st()[1]=='spider')
        g.locator('[data-spot="2"]').focus();g.keyboard.press('ArrowRight');g.wait_for_timeout(900);ok(f'{n} arrow key',st()[0]==3);g.keyboard.press('ArrowLeft');g.keyboard.press('ArrowLeft');g.keyboard.press('ArrowLeft');g.wait_for_timeout(900);ok(f'{n} arrow keys to sill',st()[0]==0)
        t=g.locator('#snd');t.tap() if m else t.click();ok(f'{n} mute',t.inner_text()=='Sound off')
        ok(f'{n} no sideways scroll',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        v=g.evaluate("""()=>['.shop','.ask','#snd',...[0,1,2,3].map(i=>`[data-spot="${i}"]`)].filter(q=>{const r=document.querySelector(q).getBoundingClientRect();return r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth}).join()""");ok(f'{n} all in the first screen',not v,v)
        v=g.evaluate("""()=>{const R=[...document.querySelectorAll('#spots button')].map(b=>[...b.children].find(s=>getComputedStyle(s).position!='absolute'&&getComputedStyle(s).display!='none').getBoundingClientRect());let o=0;R.forEach((a,i)=>R.forEach((c,j)=>{if(j>i&&a.left<c.right&&c.left<a.right&&a.top<c.bottom&&c.top<a.bottom)o++}));return o}""");ok(f'{n} labels apart',v==0,v)
        if m:
            y=g.evaluate('scrollY');cd.send('Input.synthesizeScrollGesture',{'x':250,'y':120,'yDistance':-300});ok('phone scrolls from the room',g.evaluate('scrollY')>y+100)
        g.locator('.all button[data-id="zz"]').scroll_into_view_if_needed();g.wait_for_timeout(400);g.screenshot(path=f'{out}/{n}-list.png');t=g.locator('.all button[data-id="zz"]');t.tap() if m else t.click();g.wait_for_timeout(1600);ok(f'{n} try from the list',st()[1]=='zz' and g.evaluate('scrollY')<80,g.evaluate('scrollY'))
        ok(f'{n} no errors',not E,E[:2]);c.close()
    b.close()
print('FAILED',bad) if bad else print('all fine')
