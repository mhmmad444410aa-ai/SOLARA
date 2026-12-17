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
 js("""localStorage.solara=JSON.stringify({v:2,coins:7213,air:3,paint:6,owned:[[true,false,false,true],[true,true,true,true,true,false,true]],best:[200,6600,100],lang:1,medals:[1,1,0]})""")
 page.reload()
 assert js('coins===7213&&air===3&&paint===6&&best[1]===6600&&medals[1]===1')
 for width,height in [(320,568),(780,360),(360,670)]:
  page.set_viewport_size(dict(width=width,height=height))
  for lang in range(5):
   dims=js("""i=>{
    lang=i;menu();tour=false;route=1;challenge=false;start()
    hits=21;life=2;points=6600;earn=555;collected=6;render();panel('win')
    const p=$('panel')
    return [p.clientWidth,p.scrollWidth,p.clientHeight,p.scrollHeight,$('awards').querySelectorAll('.won').length]
   }""",lang)
   assert dims[0]+1>=dims[1] and dims[-1]==1,dims
   if dims[3]>dims[2]+1: print('scroll',width,lang,dims)
   if width==360 and lang in (0,1):
    page.wait_for_function("document.getAnimations().every(a=>a.playState==='finished')")
    page.screenshot(path='store/partial'+str(lang)+'.png')
 page.click('#home')
 js("tour=true;level=0;menu()")
 page.click('#start')
 page.click('#brake')
 assert js('reserve===1&&brake>0')
 js("panel('pause')")
 page.click('#again')
 assert js("mode==='fly'&&reserve===1")
 js("panel('lost')")
 page.click('#again')
 assert js('reserve===2&&level===0')
 print('migration, results, brake, retry passed',errors)
 assert not errors
