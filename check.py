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
 assert js("lang===1&&document.documentElement.lang==='en'")
 shot('home')
 page.click('#paint');page.click('#left')
 shot('hangar')
 page.click('#exit');page.click('#gear')
 shot('settings')
 page.click('#done')
 page.click('#start')
 shot('flight')
 js('panel("pause")')
 page.click('#home')
 for i in range(6):
  res=js("""i=>{
   tour=false;route=i%3;challenge=i>2;start()
   for(let j=0;j<4000&&mode==='fly';j++){
    let r=rings.find(r=>r.d>dist)
    if(r){tx=r.u;ty=r.v}
    update(1/60)
   }
   return [mode,hits,life,coins,earn,medals[stage()]]
  }""",i)
  print(res)
  assert res[0]=='win'
 shot('results')
 assert not errors,errors
 page.click('#home');page.click('#paint')
 page.mouse.move(110,145);page.mouse.down();page.mouse.move(180,135);page.mouse.up()
 assert js('orbit>.5')
 page.click('#right')
 js('coins=12500;save();preview(0,1)');total=js('coins')
 page.click('#buy')
 assert js('coins')==total
 page.click('#buy')
 assert js('air===1&&owned[0][1]&&$("buy").disabled')
 assert js('coins')==total-6500
 page.click('#colorTab')
 js('preview(1,5)')
 page.click('#buy');page.click('#buy')
 assert js('coins')==total-10500
 page.click('#exit')
 page.reload()
 assert js('paint===5&&air===1&&owned[1][5]&&owned[0][1]')
 page.click('#gear')
 page.select_option('#lang',index=0)
 page.check('#invert');page.uncheck('#assist');page.uncheck('#shake')
 page.select_option('#resolution',index=1)
 js("$('sensitivity').value=15;$('sensitivity').dispatchEvent(new Event('input'))")
 page.reload()
 assert js('lang===0&&invert&&!assist&&!shake&&resolution===1&&sensitivity===15')
 page.click('#paint')
 page.click('#right')
 assert js("$('buy').disabled")
 shot('arabic')
 page.click('#exit')
 for width,height in [(320,568),(780,360),(390,800)]:
  page.set_viewport_size(dict(width=width,height=height))
  for i in range(5):
   js("i=>{lang=i;menu()}",i)
   assert js("Array.from(document.querySelectorAll('header,footer')).every(el=>el.scrollWidth<=el.clientWidth+1)"),(width,i)
   js("$('paint').click();preview(1,9)")
   assert js("$('shop').scrollWidth<=$('shop').clientWidth+1"),(width,i)
   js('menu();options()')
   assert js("$('options').scrollWidth<=$('options').clientWidth+1"),(width,i)
 js('localStorage.solara=JSON.stringify({lang:0,best:[777,888,999],paint:3,route:1})')
 page.reload()
 assert js('lang===1&&paint===3&&route===1&&best[2]===999')
 js("""()=>{start();let a=pickups[0];dist=a.d-.08;tx=x=a.u;y=ty=a.v;update(.01);panel('pause')}""")
 assert js("earn===35&&coins===0")
 page.click('#again')
 js("panel('lost');panel('lost')")
 assert js('coins===35')
 js("localStorage.solara='{broken'")
 page.reload()
 assert js('air===0&&paint===0&&coins===0&&lang===1')
 assert not errors,errors
 print('SHOP/SETTINGS/MIGRATION PASS')
 # Exercise every catalog transaction and test no double debit.
 js("""()=>{
 coins=1000000;menu();$('paint').click()
 for(let t=0;t<2;t++)for(let i=0;i<prices[t].length;i++){
 const before=coins
 preview(t,i)
 $('buy').click();$('buy').click();$('buy').click()
 if(!owned[t][i]||before-coins!==prices[t][i])throw Error('bad debit')
 }
 preview(1,0);$('buy').click()
 menu();tour=false;route=2;challenge=true;menu()
 }""")
 page.reload()
 assert js("air===8&&paint===0&&coins===1000000-prices.flat().reduce((a,b)=>a+b)")
 js("""()=>{start();for(let i=0;i<330;i++){let r=rings.find(r=>r.d>dist);tx=r.u;ty=r.v;update(1/60)}render()}""")
 shot('night')
 js("panel('pause');menu();route=1;model(3,0);menu()")
 shot('sunset')
 assert not errors,errors
 print('FULL CATALOG PASS')
