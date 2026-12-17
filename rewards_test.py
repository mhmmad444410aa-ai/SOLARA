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
 js("""()=>{start();for(let i=0;i<450;i++){let r=rings.find(r=>r.d>dist);tx=r.u;ty=r.v;update(1/60)}render()}""")
 shot('boost32')
 js("""()=>{for(let i=0;i<4000&&mode==='fly';i++){let r=rings.find(r=>r.d>dist);if(r){tx=r.u;ty=r.v}update(1/60)}}""")
 assert js("mode==='win'&&progress===15")
 page.click('#kit button:nth-child(2)')
 page.wait_for_function("document.getAnimations().every(a=>a.playState==='finished')")
 shot('reward32')
 page.reload()
 assert js("pending===2&&progress===15")
 page.click('#start')
 assert js("magnet>8&&pending===0")
 js("""()=>{hits=3;panel('lost')}""")
 assert js('mission===1&&progress===0&&missionPay===180&&JSON.parse(localStorage.solara).mission===1')
 page.click('#kit button:nth-child(3)')
 page.click('#again')
 assert js("reserve===3")
 js("""()=>{
 const send=(id,t,x)=>document.body.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:id,clientX:x,clientY:100}))
 send(1,'pointerdown',120)
 $('brake').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:2}))
 send(2,'pointerup',120);send(1,'pointermove',165);send(1,'pointerup',165)
 }""")
 assert js('reserve===2&&tx>0&&drag===null')
 js("panel('lost')")
 page.click('#kit button:nth-child(1)')
 page.click('#again')
 assert js('shield&&reserve===2')
 js("""()=>{start();hazards=[{u:0,v:6,d:.01}];update(.01);if(!damaged||life!==2)throw Error("damage")
 let r=rings[7];dist=r.d-.01;x=tx=r.u;y=ty=r.v;update(.01);if(life!==3)throw Error('heal')
 hits=target;panel('win')}""")
 assert js("document.querySelectorAll('#awards .won').length===1")
 assert not errors,errors
 print('PASS perks, mission, multitouch, damage and repair')
