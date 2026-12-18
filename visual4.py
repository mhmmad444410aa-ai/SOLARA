from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=b.new_page(viewport=dict(width=390,height=800),offline=True,locale='ar')
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('https://appassets.androidplatform.net/*',lambda r:r.fulfill(path='assets/'+r.request.url.split('/')[-1]))
 page.goto('https://appassets.androidplatform.net/index.html')
 js=page.evaluate
 def shot(name):
  page.wait_for_timeout(550)
  page.screenshot(path='store/'+name+'.png')
  print(errors[:2])
 page.on('console',lambda m:print(m.text[:400]) if m.type=='error' else None)
 print(errors)
 shot('menu4')
 page.click('#paint');page.click('#left');shot('rare4')
 page.click('#upgrade');shot('workshop4')
 page.click('#exit')
 for i in [1,2,3,4,9]:
  js("""i=>{level=i;start();for(let j=0;j<90;j++){let r=rings.find(r=>r.d>dist);tx=r.u;ty=r.v;update(1/60)}render()}""",i)
  shot('play4-'+str(i))
  js("panel('lost');menu()")
 assert not errors
