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
 print(errors)
 shot('main3')
 page.click('#route')
 shot('map3')
 page.click('#closeAtlas')
 page.click('#paint')
 page.click('#left')
 shot('elite3')
 page.click('#exit')
 page.click('#start')
 js("()=>{for(let j=0;j<5000&&mode==='fly';j++){let r=rings.find(r=>r.d>dist);if(r){tx=r.u;ty=r.v}update(1/60)}}")
 print(js('[mode,level,hits,length,coins,unlocked]'))
 page.wait_for_function("document.getAnimations().every(a=>a.playState==='finished')")
 shot('victory3')
 page.click('#again')
 print(js('[mode,level]'))
 assert not errors,errors
