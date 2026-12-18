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
 page.on('console',lambda m:errors.append(m.text[:260]) if m.type=='error' else None)
 js("""()=>{
 coins=5000000;menu();$('paint').click()
 for(let id=0;id<fleet.length;id++){
  preview(0,id);let before=coins;$('buy').click();$('buy').click()
  if(air!==id||before-coins!==fleet[id]||paint!==0)throw Error('air '+id)
  for(let i=1;i<10;i++){
   preview(1,i);if(owned[1][i])throw Error('leak')
   let amount=prices[1][i];before=coins;$('buy').click();$('buy').click();$('buy').click()
   if(before-coins!==amount||paint!==i||!garage[id][i])throw Error('debit')
  }
  preview(1,id);$('buy').click()
 }
 }""")
 page.reload()
 assert js("equipped.every((c,i)=>i===c)&&air===8&&paint===8")
 js("""localStorage.solara=JSON.stringify({v:2,air:1,paint:6,owned:[[true,true],[true,true,true,true,true,false,true]],coins:720,unlocked:119,level:119})""")
 page.reload()
 assert js("garage.every(row=>row[6]&&!row[5])&&air===1&&paint===6&&coins===720&&level===119")
 for i in [120,134]:
  js("""i=>{level=unlocked=i;menu();start();for(let j=0;j<60;j++){let r=rings.find(r=>r.d>dist);tx=r.u;ty=r.v;update(1/60)}shield=true;hud();render();panel('pause');$('panel').hidden=$('shade').hidden=$('brake').hidden=true;$('hud').hidden=false}""",i)
  page.screenshot(path='store/zone'+str(i)+'.png')
 js("menu();$('paint').click();preview(0,8)")
 page.screenshot(path='store/helios5.png')
 print('all 81 finishes, switching, migration and renders',errors)
 assert not errors
