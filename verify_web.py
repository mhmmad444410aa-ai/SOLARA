from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':390,'height':800},has_touch=True,is_mobile=True,offline=True,locale='ar')
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('https://localhost/*',lambda r:r.fulfill(path='build/Solara.html'))
 page.goto('https://localhost/game')
 page.tap('#start')
 s=page.context.new_cdp_session(page)
 for action,pts in [('touchStart',[dict(x=180,y=570)]),('touchMove',[dict(x=230,y=520)]),('touchEnd',[])]:
  s.send('Input.dispatchTouchEvent',dict(type=action,touchPoints=pts))
 assert page.evaluate('tx>1&&ty>7')
 page.tap('#pause')
 assert page.evaluate("mode==='pause'")
 page.tap('#again')
 assert page.evaluate("mode==='fly'")
 print('Standalone offline touch test passed')
 print(page.evaluate("""()=>{
 let before=renderer.info.memory.geometries
 for(let j=0;j<100;j++){menu();start();panel('pause')}
 start();render()
 return [before,renderer.info.memory.geometries]
 }"""))
 assert not errors,errors
