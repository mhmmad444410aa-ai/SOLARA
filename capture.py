from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=b.new_page(viewport=dict(width=390,height=800),offline=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('https://appassets.androidplatform.net/*',lambda r:r.fulfill(path='assets/'+r.request.url.split('/')[-1]))
 page.goto('https://appassets.androidplatform.net/index.html')
 js=page.evaluate
 for width,height,name in [(512,512,'store/icon'),(192,192,'res/drawable-nodpi/icon'),(1024,500,'store/feature')]:
  page.set_viewport_size(dict(width=width,height=height))
  js("""wide=>{
  mode='still'
  for(let el of document.querySelectorAll('header,footer,#brand'))el.hidden=true
  size();plane.rotation.set(.1,2.32,-.33,'YXZ');plane.position.set(wide?-2:0,6,0)
  cam.position.set(0,8,wide?7.8:7.55);cam.lookAt(0,6,0)
  if(wide){$('brand').hidden=false;$('brand').style.cssText='top:32%;left:74%;width:46%';document.querySelector('h1').style.fontSize='86px'}
  renderer.render(scene,cam)
  }""",width>height)
  page.screenshot(path=name+'.png')
