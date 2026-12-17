from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl'])
 for old,js in [(True,False),(False,False),(False,True)]:
  t=b.new_page(viewport={'width':360,'height':659},java_script_enabled=js)
  t.route('https://localhost/*',lambda r:r.fulfill(path='../../output/Solara-2.0.html' if old else 'build/Solara.html'))
  t.goto('https://localhost/game')
  if old:assert t.locator('#start').inner_text()=='' and not t.locator('canvas').count()
  else:assert t.locator('#launchHelp').is_visible() and ('WebGL' if js else 'Chrome') in t.locator('#launchStatus').inner_text()
  print(old,js,'pass')
