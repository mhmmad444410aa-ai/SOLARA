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
 results=js("""()=>{
 let runs=[],patterns=new Set(),lastSpeed=0
 for(let i=0;i<120;i++){
  if(unlocked!==i)throw Error('unlock '+i)
  level=i;start()
  if(speed()<=lastSpeed)throw Error('speed')
  lastSpeed=speed();patterns.add(JSON.stringify(rings))
  for(let j=0;j<4000&&mode==='fly';j++){
   let r=objective===2?followPoint(dist+1):rings.find(r=>r.d>dist)
   if(r){tx=r.u;ty=r.v}
   update(1/30)
  }
  runs.push([i+1,mode,hits,length,life,earn])
  if(mode!=='win')break
 }
 return [patterns.size,runs,coins]
 }""")
 print(results[0],results[1][-1],results[2])
 assert results[0]==120 and all(a[1]=='win' for a in results[1])
 page.reload()
 assert js('unlocked===119&&level===119')
 assert not errors,errors
