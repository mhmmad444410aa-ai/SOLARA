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
 assert not errors,errors
 shot('start31')
 page.click('#infinite')
 shot('intro31')
 page.click('#launch')
 assert js('endless')
 js("""()=>{for(let i=0;i<400&&mode==='fly';i++){
 let r=rings.find(r=>r.d>dist);tx=r.u;ty=r.v;update(1/60)
 }}""")
 shot('flight31')
 result=js("""()=>{
 for(let j=0;j<30000&&mode==='fly'&&sector<20;j++){
 let r=rings.find(r=>r.d>dist);tx=r.u;ty=r.v;update(1/30)
 }
 panel('pause');return [sector,hits,points,earn,rings.length,coins]
 }""")
 print(result)
 assert result[0]==20 and result[1]==240 and result[4]==12 and result[5]==0
 page.click('#bank')
 assert js('coins===earn&&personal===points&&best[7]===0')
 page.reload()
 assert js('personal')==result[2] and js('coins')==result[3]+180
 page.click('#infinite');page.click('#launch')
 assert js("""()=>{tx=7;ty=11;for(let i=0;i<700&&mode==='fly';i++)update(1/30);return mode==='lost'}""")
 page.click('#again')
 assert js("endless&&mode==='fly'&&life===3")
 js("panel('pause')")
 page.click('#home')
 page.click('#start')
 assert js("""()=>{start();life=2;let r=rings[7];x=tx=r.u;y=ty=r.v;dist=r.d-.05;update(.01);return life===3}""")
 assert js("""()=>{start();let r=rings[4];x=tx=r.u;y=ty=r.v;dist=r.d-.05;update(.01);return points===200&&earn===30}""")
 assert not errors,errors
 print('PASS')
