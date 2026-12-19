from pathlib import Path
import subprocess,xml.etree.ElementTree as ET,zipfile
root=Path('build/h');root.mkdir(exist_ok=True,parents=True)
seen=set()
def get(n,v='13.4.92.300',g='com.huawei.hms'):
 if n in seen:return
 seen.add(n);print(g,n,v,flush=True)
 base='https://developer.huawei.com/repo/'+g.replace('.','/')+'/'+n+'/'+v+'/'+n+'-'+v
 def fetch(ext):
  f=root/(n+'.'+ext)
  if not f.exists():subprocess.run(['curl','-fsSL','--retry','2',base+'.'+ext,'-o',str(f)],check=True)
  return f
 pom=ET.parse(fetch('pom'))
 with zipfile.ZipFile(fetch('aar')) as z:z.extractall(root/n)
 for d in pom.findall('.//{*}dependency'):get(*(d.findtext('{*}'+k) for k in ['artifactId','version','groupId']))
get('ads-banner');get('ads-interstitial')
import os
B=os.environ.get('BUILD_TOOLS','../android-15')
J=os.environ.get('ANDROID_JAR','../android-35/android.jar')
def run(*args):subprocess.run(args,check=True)
subprocess.run(['sha256sum','-c','../../huawei.sha256'],cwd=root,check=True)
A='http://schemas.android.com/apk/res/android'
ET.register_namespace('android',A)
tree=ET.parse('AndroidManifest.xml')
app=tree.find('application')
ns='{'+A+'}'
pkgs=[];link=[];jars=[]
for n in ['ads-uiengineloader','ads-base','ads-native','ads-banner','ads-reward','ads-interstitial']:
 d=root/n
 xml=ET.fromstring((d/'AndroidManifest.xml').read_text().replace('${applicationId}',tree.getroot().get('package')))
 pkgs.append(xml.get('package'))
 jars.append(str(d/'classes.jar'))
 for el in xml:
  if el.tag=='application':
   for child in el:
    if child.tag=='provider':continue
    if child.get(ns+'exported')=='true':child.set(ns+'exported','false')
    app.append(child)
  elif el.tag=='uses-permission' and el.get(ns+'name') in ['android.permission.INTERNET','android.permission.ACCESS_NETWORK_STATE']:tree.getroot().insert(1,el)
 if (d/'res').is_dir() and list((d/'res').iterdir()):
  out=str(root/(n+'.zip'))
  run(B+'/aapt2','compile','--dir',d/'res','-o',out)
  link+=['-R',out]
 if (d/'assets').is_dir():link+=['-A',str(d/'assets')]
tree.write(root/'AndroidManifest.xml',encoding='utf-8')
run(B+'/aapt2','compile','--dir','res','-o','build/res.zip')
run(B+'/aapt2','link','-I',J,'--manifest',root/'AndroidManifest.xml','--auto-add-overlay','--java',root/'gen','--extra-packages',':'.join(pkgs),'-o','build/base.apk','-A','assets','build/res.zip',*link)
(root/'jars').write_text(':'.join(jars))
