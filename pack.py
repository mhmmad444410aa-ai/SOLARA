from pathlib import Path
from zipfile import ZipFile
with ZipFile('build/Solara.apk') as z:
 assert z.testzip() is None
 assert 'classes.dex' in z.namelist()
 for f in Path('assets').iterdir():
  assert f.read_bytes()==z.read(str(f))
 html=z.read('assets/index.html').decode()
 for file in ['three.js','ads.js','ui.js']:
  html=html.replace('<script src='+file+'></script>','<script>\n'+z.read('assets/'+file).decode()+'\n</script>')
 html=html.replace('<html lang=', '<!-- '+z.read('assets/LICENSE.txt').decode()+' -->\n<html lang=')
 Path('build/Solara.html').write_text(html)
# A file preview may suppress all scripts. Keep the help visible until a real render.
html=html.replace('<div id=sky>',Path('startup.html').read_text()+'<div id=sky>',1)
html=html.replace('renderer.render(scene,cam)',"""renderer.render(scene,cam)
 if(!renderer.getContext().isContextLost()&&$('launchHelp'))$('launchHelp').remove()""")
html=html.replace('document.body.innerText="يتطلب تشغيل اللعبة WebGL • WebGL required"',"""$('launchStatus').textContent='WebGL is unavailable. Try an updated browser with graphics acceleration.'
 $('launchAr').textContent='تعذّر تشغيل WebGL. جرّب متصفحًا محدّثًا يدعم تسريع الرسومات.'""")
Path('build/Solara.html').write_text(html)
