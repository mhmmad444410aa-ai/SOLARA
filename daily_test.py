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
 for n in range(2):
  page.click('#daily')
  result=js("""()=>{let mag=false;for(let i=0;i<3500&&mode==='fly';i++){
   let r=rings.find(r=>r.d>dist);if(r){tx=r.u;ty=r.v}
   update(1/60);mag=mag||magnet>0
  }return [mode,first,mag,hits,earn]}""")
  print(result)
  assert result[:3]==['win',250 if n==0 else 0,True]
  page.reload()
 assert not errors,errors
