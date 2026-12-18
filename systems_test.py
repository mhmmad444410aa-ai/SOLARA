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
 page.on('console',lambda m:errors.append(m.text[:300]) if m.type=='error' else None)
 js("$('pilot').click();$('gift').click();$('gift').click()")
 assert js('coins===350&&$("gift").disabled')
 js("""()=>{ $('backPilot').click();coins=30000;menu();$('paint').click();$('upgrade').click()
 for(let i=0;i<3;i++)for(let j=0;j<6;j++)$('parts').children[i].click()
 }""")
 page.reload()
 assert js("coins===6600&&tuning.join()==='3,3,3'&&giftDay===today()")
 idle=js("""()=>{let out=[]; for(let i=0;i<144;i++){level=i;start(); for(let j=0;j<4000&&mode==='fly';j++)update(1/30);out.push([i,mode,hits,tracking(),place()])}return out}""")
 print("Idle wins", [a for a in idle if a[1]!="lost"])
 js("""()=>{level=1;start();for(let j=0;j<4000&&mode==='fly';j++){let r=rings.find(r=>r.d>dist);if(r){tx=r.u;ty=r.v}update(1/30)}}""")
 assert js("mode==='win'&&(trophies&2)&&xp>0")
 page.screenshot(path='store/finish4.png')
 before=js('[coins,xp,trophies]')
 js("$('watch').click()")
 assert js('playing')
 js("elapsed=film[film.length-1].time;projectFilm(0)")
 assert js('!playing') and js('[coins,xp,trophies]')==before
 print(errors)
 assert not errors and all(a[1]=='lost' for a in idle)
