'use strict'
const T=THREE,$=x=>document.getElementById(x),pi=Math.PI,{sin,cos,abs,min,max}=Math
const clamp=(x,a,b)=>max(a,min(b,x))
const scene=new T.Scene(),cam=new T.PerspectiveCamera(59,1,.1,230)
let renderer
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){document.body.innerText="يتطلب تشغيل اللعبة WebGL • WebGL required";throw e}
document.body.appendChild(renderer.domElement)
let quality=1.55
function size(){
 let w=innerWidth,h=innerHeight
 cam.aspect=w/h;cam.fov=clamp(62/Math.sqrt(cam.aspect*1.6),48,82);cam.updateProjectionMatrix()
 renderer.setPixelRatio(min(devicePixelRatio,quality,Math.sqrt(1700000/(w*h))))
 renderer.setSize(w,h)
}
onresize=size;size()
const skyLight=new T.HemisphereLight(0xfffafa,0xb3d6ff,1.68),sun=new T.DirectionalLight(0xfff1cb,2.15)
sun.position.set(7,12,5);scene.add(sun,skyLight)
let seed=31
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function group(parent=scene){let g=new T.Group();parent.add(g);return g}
const box=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1),ball=new T.SphereGeometry(1,18,12),tube=new T.CylinderGeometry(1,1,1,16),cone=new T.CylinderGeometry(.45,1,1,7)
const materials=new Map()
function mat(color){
 if(typeof color==='object')return color
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.52}))
 return materials.get(color)
}
function obj(parent,geo,color,x,y,z,w=1,h=1,d=1){
 let m=new T.Mesh(geo,mat(color));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
const ink=0x11233b,ivory=0xfff1c8,red=new T.MeshStandardMaterial({color:0xea2922,roughness:.32}),gold=0xffa317
const plane=group(),prop=group(plane)
function craft(){
 const body=new T.LatheGeometry([[.02,-1.85],[.43,-1.78],[.52,-1.55],[.54,-1.05],[.49,-.35],[.39,.43],[.21,1.52],[.12,2.25],[0,2.35]].map(p=>new T.Vector2(...p)),40)
 obj(plane,body,red,0,0,0).rotation.x=pi/2
 obj(plane,tube,ink,0,0,-1.64,.544,.39,.544).rotation.x=pi/2
 obj(plane,tube,ivory,0,0,-1.44,.541,.08,.541).rotation.x=pi/2
 obj(plane,ball,gold,0,0,-1.94,.24,.24,.27)
 prop.position.z=-1.92
 for(let i=0;i<3;i++){
  let p=group(prop);p.rotation.z=i*2*pi/3
  obj(p,ball,ink,0,.74,0,.105,.7,.043)
  obj(p,ball,gold,0,1.31,0,.07,.12,.045)
 }
 obj(plane,ball,ivory,0,.375,-.08,.38,.28,.68)
 obj(plane,ball,0x124269,0,.435,-.08,.35,.32,.62)
 obj(plane,ball,0xa0eeff,.16,.67,-.11,.064,.04,.29).rotation.z=-.5
 for(let s of [-1,1]){
  let w=group(plane);w.position.set(0,-.11,-.48);w.rotation.z=s*.064;w.rotation.y=-s*.094
  obj(w,ball,red,1.55*s,0,0,1.87,.117,.67)
  for(let a of [2.28,2.56])obj(w,ball,ivory,a*s,0,0,.104,.117,.62-(a-2.28)*.45)
  obj(w,ball,gold,3.19*s,.012,0,.246,.068,.33)
  obj(w,box,ink,s*1.54,.044,.49,1.14,.015,.022)
  obj(plane,ball,red,.53*s,.07,1.79,.86,.072,.35)
  obj(plane,ball,ivory,1.04*s,.07,1.79,.093,.08,.30)
  obj(plane,tube,ink,.38*s,-.47,-.59,.044,.71,.044).rotation.z=s*.55
  obj(plane,tube,ink,.58*s,-.82,-.59,.205,.14,.205).rotation.z=pi/2
  obj(plane,tube,gold,.58*s,-.82,-.59,.098,.15,.098).rotation.z=pi/2
 }
 obj(plane,ball,red,0,.37,1.9,.091,.66,.36).rotation.x=.45
 obj(plane,ball,ivory,0,.62,2.026,.1,.075,.329).rotation.x=-.03
 obj(plane,ball,gold,0,.93,2.155,.069,.09,.212)
}
craft()
const barrier=new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{phase:{value:0}},
 vertexShader:`varying vec3 N,V,P;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);V=-p.xyz;N=normalMatrix*normal;P=position;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 N,V,P;uniform float phase;
 void main(){
 float rim=pow(1.-clamp(dot(normalize(V),normalize(N)),0.,1.),2.15);
 float band=pow(.5+.5*cos(8.*P.y-phase*3.),16.);
 float a=.028+.83*rim+.105*band;
 gl_FragColor=vec4(mix(vec3(.07,.82,1.),vec3(.77,1.,1.),rim),a);
 }`})
const shell=obj(plane,new T.SphereGeometry(1,48,32),barrier,0,0,0,4.65,3.68,4.45)
const sparks=[]
for(let i=0;i<22;i++)sparks.push(obj(scene,rock,new T.MeshBasicMaterial({color:i%2?0xffdd43:0xfff5bd}),0,0,0,.067,.19,.067))
let burst=0,bx=0,by=0,shield=false
const shieldLabel=['درع','Shield','Escudo','Щит','Kalkan']
// Reusable scenery batches, one draw per primitive and material.
function batch(g){
 let sets=new Map()
 for(let o of g.children){
 let key=o.geometry.uuid+o.material.uuid
 if(!sets.has(key))sets.set(key,[])
 sets.get(key).push(o)
 }
 g.clear()
 for(let a of sets.values()){
 let m=new T.InstancedMesh(a[0].geometry,a[0].material,a.length)
 a.forEach((o,i)=>{o.updateMatrix();m.setMatrixAt(i,o.matrix)})
 g.add(m)
 }
}
const hull=group(plane);for(let part of [...plane.children])if(part!==shell&&part!==prop&&part!==hull&&part.isMesh)hull.add(part);batch(hull)
// All airframes share the same flight physics and collision radius.
const frames=[hull],wingKit=group(plane)
for(const side of [-1,1]){
 obj(wingKit,ball,red,side*1.44,.96,-.63,1.95,.105,.58)
 obj(wingKit,ball,ivory,side*2.44,.96,-.63,.19,.104,.53)
 for(let i of [-1,1])obj(wingKit,tube,ink,side*2.2,.5,-.48+i*.26,.035,.98,.035).rotation.x=i*.26
 obj(wingKit,tube,gold,side*.48,.61,-.57,.05,.82,.05).rotation.z=-side*.31
}
batch(wingKit);frames.push(wingKit)
function swept(g,points,col,y,thickness){
 let shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
 let geo=new T.ExtrudeGeometry(shape,{depth:thickness,bevelThickness:.035,bevelSize:.035,bevelSegments:2})
 obj(g,geo,col,0,y,0).rotation.x=-pi/2
}
for(let delta of [false,true]){
 let g=group(plane)
 obj(g,ball,red,0,0,-.17,.54,.46,2.78)
 obj(g,ball,ink,0,.32,-.55,.40,.38,1.01)
 obj(g,ball,0x2088bd,0,.37,-.61,.38,.36,.92)
 obj(g,ball,ivory,.18,.65,-.67,.058,.037,.42)
 obj(g,ball,gold,0,0,-2.69,.22,.18,.4)
 for(let s of [-1,1]){
  let pts=delta?[[.2,-2.04],[3.12,1.65],[2.94,1.94],[.19,1.64]]:[[.24,-1.09],[3.41,.53],[3.36,1],[.25,.42]]
  swept(g,pts.map(([x,z])=>[s*x,z]),red,-.10,.12)
  swept(g,(delta?[[.5,-1.42],[2.94,1.67],[2.65,1.61]]:[[.55,-.85],[3.21,.53],[3.18,.76]]).map(([x,z])=>[s*x,z]),ivory,.04,.025)
  if(!delta)obj(g,ball,red,s*.82,.12,1.93,.98,.075,.42).rotation.y=-s*.33
  let a=s*(delta?.62:1.22),z=delta?1.14:.37
  obj(g,ball,ink,a,-.05,z,.318,.304,1.23)
  for(let [c,d,r,h] of [[ivory,-.88,.30,.19],[ink,-.99,.237,.05],[gold,.8,.304,.18],[ink,1,.28,.29],[new T.MeshBasicMaterial({color:0x58faff}),1.16,.194,.08]])
   obj(g,tube,c,a,-.05,z+d,r,h,r).rotation.x=pi/2
  let fin=group(g);fin.position.set(s*(delta?1.12:.38),.41,1.7);fin.rotation.set(.57,0,-s*.35)
  obj(fin,ball,red,0,0,0,.078,.82,.395)
  obj(fin,ball,gold,0,.5,0,.084,.117,.324)
  for(const part of [...fin.children])g.attach(part);g.remove(fin)
  obj(g,ball,gold,s*(delta?3.03:3.34),.015,delta?1.69:.78,.085,.108,.48)
 }
 batch(g);frames.push(g)
}
// Three premium silhouettes. Wing outlines are defined in the horizontal plane.
for(let type=0;type<3;type++){
 const g=group(plane),trim=[0x4ee4ec,0xffaf22,0xffd268][type]
 const lit=new T.MeshBasicMaterial({color:[0x7affff,0xff7822,0x79edff][type]})
 const skin=[0x123354,0x291c44,0x141e36][type]
 obj(g,ball,skin,0,0,0,.58,.47,2.55)
 obj(g,ball,red,0,.085,-.55,.515,.423,2.5)
 obj(g,ball,trim,0,.37,-.68,.415,.36,1.15)
 obj(g,ball,0x093957,0,.44,-.68,.39,.37,1.08)
 obj(g,ball,0x72d8f0,.14,.735,-.92,.078,.069,.52)
 const outlines=[[[.28,-1.38],[2.75,-.84],[3.36,-1.56],[3.12,.42],[.32,1.12]],[[.25,-1.94],[3.44,1.36],[2.12,1.19],[1.88,2.26],[.26,1.58]],[[.18,-2.24],[1.25,-.94],[3.5,.12],[2.53,.61],[3.02,1.83],[1.45,1.36],[.46,2.34]]]
 for(let side of [-1,1]){
  let shape=outlines[type]
  const wing=(pts,c,y)=>swept(g,pts.map(([a,b])=>[side*a,b]),c,y,.054)
  wing(shape,trim,-.12)
  wing(shape.map(([a,b])=>[a*.93,b*.9]),skin,-.032)
  wing(shape.map(([a,b])=>[a*.76,b*.78]),red,.066)
  wing([[.32,-1.2],[1.65,-.25],[.36,.44]],trim,.15)
  let count=type===2?2:1
  for(let j=0;j<count;j++){
   let a=side*([1.9,.73,.71][type]+j*1.27),z=[.07,.86,.76][type]-j*.5
   obj(g,ball,skin,a,.06,z,.275,.29,1.51)
   obj(g,ball,red,a,.16,z-.17,.226,.229,1.2)
   for(let [c,d,r,h] of [[trim,-1.1,.22,.2],[ink,-1.22,.17,.08],[trim,1.05,.264,.33],[ink,1.27,.226,.16],[lit,1.371,.179,.07]])
    obj(g,tube,c,a,.06,z+d,r,h,r).rotation.x=pi/2
   obj(g,ball,lit,a,.06,z+1.43,.12,.12,.24)
  }
  let a=side*[1.91,1.32,.92][type]
  obj(g,ball,trim,a,.43,1.23,.069,.84,.41).rotation.set(.62,0,-side*.46)
  obj(g,ball,skin,a,.4,1.27,.086,.76,.36).rotation.set(.62,0,-side*.46)
  if(type===0)obj(g,ball,red,side*.88,.05,1.86,1.27,.07,.38)
  if(type===2)wing([[.22,-2.3],[1.52,-1.26],[.32,-1.63]],trim,.05)
 }
 batch(g);frames.push(g)
}

function model(id,color){
 frames.forEach((g,i)=>g.visible=i===id||(id===1&&i===0))
 prop.visible=id<2
 red.color.setHex(colors[color])
}

const ocean=new T.MeshPhongMaterial({color:0x009eb6,flatShading:true,shininess:40,specular:0x88eaff})
let grid=new T.PlaneGeometry(340,300,63,80);grid.rotateX(-pi/2)
const verts=grid.attributes.position
for(let i=0;i<verts.count;i++)verts.setY(i,rnd()*.42)
for(let j=0;j<=80;j++)for(let i=0;i<=63;i++)verts.setY(j*64+i,verts.getY((j%8)*64+i))
const sea=obj(scene,grid,ocean,0,-.23,-116)
const streaks=group()
const streakMat=new T.MeshBasicMaterial({color:0xfffada,transparent:true,opacity:.52,depthWrite:false})
for(let side of [-1,1])obj(streaks,cone,streakMat,side*3.13,0,2.85,.042,5.45,.042).rotation.x=pi/2
plane.add(streaks)
const foam=new T.MeshBasicMaterial({color:0xd6ffff,transparent:true,opacity:.62,depthWrite:false})
const chunks=[]
for(let k=0;k<6;k++){
 let g=group();chunks.push(g)
 for(let s of [-1,1]){
  let x=s*(18+rnd()*9),z=-rnd()*30,h=4+rnd()*11
  obj(g,rock,0x41e0cd,x,-.3,z,13,.9,12)
  obj(g,rock,0xffd880,x,.2,z,11,2.2,10)
  obj(g,rock,0x76c349,x,1,z,9,2.5,8)
  for(let j=0;j<4;j++){
   let a=x+s*rnd()*8,b=z+rnd()*9-4,c=h*(.5+rnd()*.6)
   obj(g,rock,0x646079,a,1,b,5,c,5)
   obj(g,rock,0x39975a,a,c*.8,b,4,.32*c,4)
  }
  for(let j=0;j<5;j++){
   let a=x-s*(5+rnd()*3),b=z+rnd()*11-5,c=3+rnd()*4
   obj(g,cone,0x95542c,a,1.7+c/2,b,.26,c,.26).rotation.z=s*.16
   for(let l=0;l<7;l++){
    let t=l*2*pi/7
    obj(g,rock,l%2?0x008653:0x85cb21,a-s*.16*c+sin(t)*1.2,1.7+c,b+cos(t)*1.2,.59,.32,1.87).rotation.set(.27,t,0,'YXZ')
   }
  }
  for(let j=0;j<4;j++){
   const cx=s*(22+rnd()*52),cy=17+rnd()*11,cz=-rnd()*30
   for(let l=-1;l<=1;l++)obj(g,ball,0xfff9e9,cx+l*6,cy+(l?0:1.5),cz,7,l?1.9:3.8,5)
  }
  for(let j=0;j<4;j++)obj(g,rock,0x436684,s*(46+rnd()*53),0,-rnd()*33,18,rnd()*36+8,18)
 }
 for(let j=0;j<90;j++)obj(g,rock,foam,rnd()*44-22,.22,-rnd()*30,.2+rnd()*1.5,.018,.032+rnd()*.06)
 batch(g)
}
// Recycle coastal landmarks outside the player's flight envelope.
const landmarks=[]
const lamp=new T.MeshBasicMaterial({color:0xfff49a})
for(let i=0;i<6;i++){
 let g=group()
 landmarks.push(g)
 if(i%3===0){
  obj(g,rock,0x5f6573,0,.3,0,2.7,2,2.7)
  obj(g,cone,ivory,0,6,0,1.65,10,1.65)
  for(let j=0;j<3;j++)obj(g,tube,0xe14024,0,3.2+j*3,0,1.52-j*.27,1.32,1.52-j*.27)
  obj(g,tube,ink,0,11,0,1.32,.4,1.32)
  obj(g,tube,lamp,0,11.8,0,.75,1.25,.75)
  obj(g,cone,0xdd331a,0,12.77,0,1.14,.89,1.14)
 }else if(i%3===1){
  for(let j=0;j<8;j++){
   let a=j*pi/4
   obj(g,ball,j%2?0xff693b:ivory,sin(a)*1.9,0,cos(a)*1.9,1.39,3.89,1.39)
   obj(g,tube,ink,sin(a)*.62,-4,cos(a)*.62,.049,2,.049)
  }
  obj(g,box,0xb2672b,0,-5,0,1.5,1.27,1.5)
 }else{
  obj(g,ball,ivory,0,.36,0,1.1,.62,3.8)
  obj(g,tube,ink,0,4,0,.08,8,.08)
  for(let s of [-1,1]){
   let sail=new T.Shape()
   sail.moveTo(0,0);sail.lineTo(s*2.65,.13);sail.lineTo(0,s===1?6.5:5.1)
   let geo=new T.ExtrudeGeometry(sail,{depth:.06,bevelEnabled:false})
   obj(g,geo,s===1?ivory:0xff7639,0,1.16,0).rotation.y=.55
  }
 }
 batch(g)
}
function coast(){
 const region=campaign()?zone():route
 landmarks.forEach((g,i)=>{
  let type=i%3,side=i<3?1:-1
  let z=(dist+i*30+region*7+150)%180-150
  g.visible=z<10&&z> -114
  g.position.set(side*(type===1?15:10.8),type===1?15+sin(time+i):type===2?sin(time*2+i)*.16:0,z)
  if(type===2)g.rotation.z=.08*sin(time*1.8+i)
 })
}

const hoop=new T.TorusGeometry(2.48,.18,8,40),thin=new T.TorusGeometry(2.25,.049,5,40)
const glow=new T.MeshBasicMaterial({color:0xfff9ad}),gates=[],mines=[]
for(let i=0;i<6;i++){
 let g=group();gates.push(g)
 obj(g,hoop,gold,0,0,0);obj(g,thin,glow,0,0,0)
 for(let j=0;j<8;j++){
 let t=j*pi/4
 obj(g,box,j%2?ivory:0xff5825,2.5*sin(t),2.5*cos(t),0,.58,.38,.42).rotation.z=-t
 }
 batch(g)
 g.userData.outer=g.children.find(part=>part.geometry===hoop)
 let m=group();mines.push(m)
 obj(m,rock,ink,0,0,0,1.04,1.04,1.04)
 obj(m,new T.TorusGeometry(.97,.1,6,24),0xff2727,0,0,0).rotation.x=pi/2
 for(let j=0;j<8;j++){
 let t=j*pi/4
 obj(m,cone,0xff3726,1.13*sin(t),1.13*cos(t),0,.21,.66,.21).rotation.z=-t
 }
 obj(m,ball,new T.MeshBasicMaterial({color:0xff392e}),0,0,.89,.53,.16,.17);batch(m)
}
// Shared billboards keep power-gate symbols upright while their hoops spin.
function gateIcon(double){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d')
 ctx.beginPath();ctx.arc(64,64,56,0,2*pi)
 ctx.fillStyle=double?'#57238a':'#03684f';ctx.fill()
 ctx.strokeStyle=double?'#efbaff':'#6affba';ctx.lineWidth=9;ctx.stroke()
 ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='900 '+(double?61:78)+'px Arial';ctx.fillText(double?'×2':'♥',64,66)
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace
 return new T.SpriteMaterial({map:texture,depthWrite:false})
}
const signs=[null,gateIcon(false),gateIcon(true)]
for(const gate of gates){
 const sign=new T.Sprite(signs[1]);sign.scale.set(1.52,1.52,1)
 scene.add(sign);gate.userData.sign=sign
}
// A feathered aircraft shadow on the water.
const shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=128
const brush=shadeCanvas.getContext('2d')
brush.filter='blur(5px)';brush.fillStyle='#071a39'
for(const [x,y,w,h] of [[64,64,10,55],[64,53,58,11],[64,101,25,6]]){
 brush.beginPath();brush.ellipse(x,y,w,h,0,0,pi*2);brush.fill()
}
const shadow=obj(scene,new T.PlaneGeometry(8,6),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadeCanvas),transparent:true,opacity:.34,depthWrite:false}),0,.245,0)
shadow.rotation.x=-pi/2
// Two fading ribbons follow the actual wing tips in world space.
const trails=[-1,1].map(side=>{
 let verts=new Float32Array(20*6),color=[],index=[]
 for(let i=0;i<20;i++){
  let fade=(1-i/19)**2
  for(let j=0;j<2;j++)color.push(.21*fade,.93*fade,fade)
  let p=2*i
  if(i)index.push(p-2,p-1,p,p,p-1,p+1)
 }
 let geo=new T.BufferGeometry(),attr=new T.BufferAttribute(verts,3)
 geo.setAttribute('position',attr);geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.setIndex(index)
 let m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}))
 m.frustumCulled=false;scene.add(m)
 return {m,verts,attr,side,tip:new T.Vector3()}
})
let trailDist=0
function wake(home){
 shadow.position.set(plane.position.x-1.6,.245,-2.7);shadow.material.opacity=home?.21:.36-y*.021
 shadow.rotation.z=plane.rotation.y
 let delta=dist-trailDist;trailDist=dist
 for(let {m,verts,attr,side,tip} of trails){
  if(home||resolution===1||!boost){m.visible=false;continue}
  let init=!m.visible||delta<0||delta>2
  m.visible=true
  tip.set(side*3.02,.05,air<2?-.15:1.2).applyQuaternion(plane.quaternion).add(plane.position)
  for(let i=19;i>=0;i--){
   let p=i*6
   if(init||!i){
    verts[p]=tip.x-.085;verts[p+3]=tip.x+.085;verts[p+1]=verts[p+4]=tip.y;verts[p+2]=verts[p+5]=tip.z
   }else{
    for(let j=0;j<6;j++)verts[p+j]=verts[p+j-6]
    verts[p+2]+=delta;verts[p+5]+=delta
   }
  }
  attr.needsUpdate=true
 }
}

// Optional offset pickups create a risk/reward detour between rings.
const tokens=[]
const disc=new T.CylinderGeometry(.71,.71,.19,24)
const rim=new T.TorusGeometry(.59,.069,6,22)
for(let i=0;i<3;i++){
 let token=group()
 obj(token,disc,0xf79507,0,0,0).rotation.x=pi/2
 obj(token,rim,glow,0,0,.108)
 obj(token,box,glow,0,0,.135,.34,.34,.052).rotation.z=pi/4
 batch(token);tokens.push(token)
}
let pickups=[],collected=0,orbit=0,spin=null

const labels=[
'انطلق|خليج اللؤلؤ|جزر الغروب|ليلة قطبية|أفضل نتيجة|اسحب للتوجيه • اعبر الحلقات وتجنّب الألغام|توقف مؤقت|تابع|الرئيسية|اكتملت الرحلة|حاول مجددًا|الحلقات|النقاط|الهدف|تسارع|الطلاء|اجمع|حلقة|انتهت الرحلة|المسار التالي',
'Fly|Pearl Bay|Sunset Isles|Polar Night|Best|Drag to steer • Fly through rings and avoid mines|Paused|Resume|Home|Flight complete|Retry|Rings|Score|Target|Boost|Paint|Collect|rings|Flight over|Next course',
'Voar|Baía das Pérolas|Ilhas do Poente|Noite Polar|Recorde|Arraste para voar • Atravesse os aros e evite as minas|Pausa|Continuar|Início|Voo completo|Tentar de novo|Aros|Pontos|Meta|Turbo|Cor|Colete|aros|Fim do voo|Próxima pista',
'В полёт|Жемчужная бухта|Закатные острова|Полярная ночь|Рекорд|Ведите пальцем • Летите сквозь кольца и обходите мины|Пауза|Продолжить|Меню|Полёт завершён|Ещё раз|Кольца|Очки|Цель|Ускорение|Цвет|Соберите|колец|Полёт окончен|Дальше',
'Uç|İnci Koyu|Gün Batımı|Kutup Gecesi|Rekor|Sürükle • Halkalardan geç, mayınlardan kaç|Duraklatıldı|Devam|Ana menü|Uçuş tamamlandı|Tekrar|Halka|Puan|Hedef|Turbo|Renk|Topla|halka|Uçuş bitti|Sonraki parkur'
].map(s=>s.split('|'))
const strings=[
'المتجر|الإعدادات|اللغة|المؤثرات الصوتية|حساسية السحب|عكس الارتفاع|سهم التوجيه|اهتزاز الكاميرا|دقة العرض|تلقائي|اقتصادي|مرتفع|الطائرات|الطلاء|مجهّز|تجهيز|شراء|ينقصك|كلاسيكي|تحدّي|لكل حلقة 10، وللوسط 5 إضافية، وللفوز 75|تأكيد الشراء|تعذّر الحفظ على الجهاز|مكافأة الفوز الأول|اجتز جميع الحلقات|دون إصابات',
'Hangar|Settings|Language|Sound effects|Drag sensitivity|Invert vertical|Direction guide|Camera shake|Resolution|Auto|Eco|High|Aircraft|Paint|Equipped|Equip|Buy|Need|Classic|Challenge|10 per ring · 5 extra for center · 75 for a win|Confirm purchase|Device storage unavailable|First win bonus|All rings|No damage',
'Loja|Ajustes|Idioma|Efeitos sonoros|Sensibilidade|Inverter vertical|Guia de direção|Tremor da câmera|Resolução|Auto|Eco|Alta|Aviões|Pintura|Em uso|Equipar|Comprar|Faltam|Clássico|Desafio|10 por aro · 5 extras no centro · 75 por vitória|Confirmar compra|Falha ao salvar|Primeira vitória|Todos os aros|Sem dano',
'Ангар|Настройки|Язык|Звуки|Чувствительность|Инверсия по вертикали|Указатель|Тряска камеры|Разрешение|Авто|Эко|Высокое|Самолёты|Окраска|Выбрано|Выбрать|Купить|Не хватает|Классика|Испытание|10 за кольцо · ещё 5 за центр · 75 за победу|Подтвердить|Не удалось сохранить|Первая победа|Все кольца|Без урона',
'Hangar|Ayarlar|Dil|Ses efektleri|Hassasiyet|Dikey ekseni ters çevir|Yön oku|Kamera sarsıntısı|Çözünürlük|Oto|Eko|Yüksek|Uçaklar|Boya|Seçili|Kullan|Satın al|Eksik|Klasik|Mücadele|Halka 10 · Merkez +5 · Zafer 75|Onayla|Kayıt başarısız|İlk zafer|Tüm halkalar|Hasarsız'
].map(a=>a.split('|'))
let saved={}
try{saved=JSON.parse(localStorage.solara)||{}}catch{}
function integer(n,cap,def=0){return Number.isSafeInteger(n)&&n>=0&&n<=cap?n:def}
const languages=['ar','en','pt-BR','ru','tr']
let lang=saved.v===2?integer(saved.lang,4,1):1
let w=labels[lang],tr=strings[lang],mode='menu',route=integer(saved.route,2)
const colors=[0xe92a1e,0x0084fc,0xbc39ff,0x17b560,0xff9a00,0x03dacc,0xff3987,0xf5f4ee,0x192036,0xffc128]
const names=[['Kestrel','Skylark','Vortex','Eclipse','Manta','Phoenix','Imperial','Aurora','Helios'],['Ember','Cobalt','Iris','Fern','Citrus','Lagoon','Orchid','Glacier','Obsidian','Solar Gold']]
const fleet=[0,6500,12000,19000,45000,65000,92000,80000,100000]
const ranges=[[2000,3000],[3000,5000],[4500,7500],[6000,10000],[9000,18000],[14000,26000],[22000,44000],[18000,36000],[25000,50000]]
const finishes=ranges.map(([lo,hi])=>colors.map((_,i)=>i?Math.round((lo+(hi-lo)*(i-1)/8)/50)*50:0))
// Old saves had global paint rights. Carry those to all aircraft exactly once.
const garage=fleet.map((_,id)=>colors.map((_,i)=>i===0||(Array.isArray(saved.garage)?
 saved.garage[id]?.[i]===true:saved.owned?.[1]?.[i]===true||(saved.paint===i&&i<5))))
const equipped=garage.map((row,id)=>{
 const c=integer(saved.equipped?.[id]??saved.paint,9)
 return row[c]?c:0
})
const owned=[fleet.map((cost,i)=>!cost||saved.owned?.[0]?.[i]===true),null]
const prices=[fleet,null]
let air=owned[0][saved.air]?integer(saved.air,8):0,paint=equipped[air]
function equip(id){
 air=id;paint=equipped[id];owned[1]=garage[id];prices[1]=finishes[id]
}
equip(air)
let coins=integer(saved.coins,1e9),muted=!!saved.muted,challenge=saved.challenge===true
let best=Array.from({length:151},(_,i)=>integer(saved.best&&saved.best[i],1e7))
let medals=best.map((_,i)=>integer(saved.medals&&saved.medals[i],7))
let sensitivity=clamp(integer(saved.sensitivity,18,10),5,18),invert=!!saved.invert,assist=saved.assist!==false,shake=saved.shake!==false,resolution=integer(saved.resolution,2)
let tab=0,item=0,confirming=false,earn=0,first=0
const dailyNames=['يومية','Daily','Diária','День','Günlük'], magnetNames=['مغناطيس','Magnet','Ímã','Магнит','Mıknatıs']
const today=()=>Math.floor(Date.now()/86400000)
let dailyDate=integer(saved.dailyDate,1e7)
let claimed=integer(saved.claimed,1e7),day=0,magnet=0
const copy3=[
'الحملة|مرحلة|المراحل|المكافأة|إعادة|اجتز الهدف|دون إصابة|المرحلة التالية|أكملت الحملة|إبطاء|المنطقة|السرعة|مجموع النجوم|توقّف|نخبة|مكافأة المرحلة',
'Campaign|Level|Levels|Flight earnings|Replay|Target met|No damage|Next level|Campaign complete|Brake|Zone|Speed|Stars earned|Paused|Elite|Level bonus',
'Campanha|Fase|Fases|Ganhos do voo|Repetir|Meta atingida|Sem dano|Próxima fase|Campanha concluída|Freio|Zona|Velocidade|Estrelas|Pausa|Elite|Bônus da fase',
'Кампания|Этап|Этапы|Награда|Повтор|Цель|Без урона|Дальше|Кампания пройдена|Тормоз|Зона|Скорость|Звёзды|Пауза|Элита|Бонус этапа',
'Sefer|Bölüm|Bölümler|Kazanç|Tekrar|Hedef|Hasarsız|Sonraki|Sefer tamamlandı|Fren|Bölge|Hız|Yıldızlar|Duraklatıldı|Elit|Bölüm bonusu'
].map(s=>s.split('|'))
const zones=['Azure Cay','Coral Bluff','Orchid Keys','Ember Reef','Mint Lagoon','Copper Bay','Jade Pass','Glacier Inlet','Violet Cape','Midnight Peak','Prism Fjord','Solar Causeway']
const palettes=[
 ['#1aa8ef','#fffad9',0x00a3b7,0xfff6d5,0xffead1],
 ['#b16577','#ffd099',0x19789a,0xffccab,0xffac78],
 ['#7058bd','#ffdbec',0x465fa6,0xe6cbfc,0xffc4e6],
 ['#ac4241','#ffd169',0x56457d,0xffac72,0xff873c],
 ['#009fab','#d6ffcb',0x047f90,0xa5ffe6,0xffebc7],
 ['#5f356d','#ff9a51',0x394787,0xff996d,0xfa9865],
 ['#006975','#fff6b8',0x00817b,0xa4e4ba,0xf7ffd6],
 ['#4f85ca','#f6ffff',0x408cd6,0xceecff,0xe0f9ff],
 ['#352172','#fc93ac',0x503378,0xda87ad,0xe48ee1],
 ['#070f39','#4395bb',0x153865,0x557cbb,0x8ecaff],
 ['#0c1744','#45ebdd',0x124470,0x5197b3,0x9cfbfe],
 ['#7b3159','#ffcb80',0x752e41,0xf69974,0xffca83]]
const limit=144
let tour=saved.tour!==false,unlocked=integer(saved.unlocked,limit-1),level=integer(saved.level,unlocked),pageNo=0
let brake=0,reserve=0,extra=0,txt=copy3[lang]
const flightText=[
'بلا نهاية|قطاع|رقم قياسي جديد|كل حلقة فائتة تكلّفك قلبًا. اعبر 12 حلقة للوصول إلى القطاع التالي.|الأخضر يعيد قلبًا أو يمنح درعًا. البنفسجي يضاعف نقاط الحلقة وعملاتها.|إنهاء وحفظ|السرعة',
'Endless|Sector|New record|Miss a ring and lose a heart. Survive 12 gates to reach the next sector.|Green restores a heart or adds a shield. Violet doubles ring points and coins.|Finish & bank|Speed',
'Infinito|Setor|Novo recorde|Cada aro perdido custa um coração. Sobreviva a 12 aros por setor.|Verde recupera uma vida ou dá um escudo. Violeta dobra pontos e moedas do aro.|Encerrar e salvar|Velocidade',
'Без конца|Сектор|Рекорд|Пропуск кольца стоит жизни. В каждом секторе 12 колец.|Зелёное кольцо даёт жизнь или щит. Фиолетовое удваивает очки и монеты кольца.|Завершить и забрать|Скорость',
'Sonsuz|Bölge|Yeni rekor|Kaçan her halka bir can götürür. Her bölgede 12 halka var.|Yeşil bir can veya kalkan verir. Mor, halka puanını ve parasını ikiye katlar.|Bitir ve al|Hız'
].map(s=>s.split('|'))
let endless=false,sector=0,passed=0,runSeed=0,personal=integer(saved.personal,1e9),newRecord=false
const fx=i=>flightText[lang][i]
const gateMaterials=[mat(gold),new T.MeshBasicMaterial({color:0x28ffa2}),new T.MeshBasicMaterial({color:0xd76aff})]
function markGates(){
 rings.forEach((r,i)=>r.kind=(i+1)%8===0?1:(i+1)%5===0?2:0)
}
function sectorPath(){
 // Keep one sector in memory and give the pilot a straight entry after each transition.
 const previous=sector?rings[rings.length-1]:null
 const base=previous?previous.d:0
 rings=[];hazards=[];pickups=[];length=12;target=12
 const difficulty=min(1,sector/12)
 let phase=runSeed+sector*2.371
 for(let i=0;i<length;i++){
  let t=phase+i*(.83+difficulty*.35),d=base+(i+1)*26
  let u=i?sin(t)*(3.8+1.9*difficulty):previous?previous.u:0
  let v=i?6+cos(t*1.41)*(2.3+difficulty):previous?previous.v:6
  rings.push({u,v,d})
  if(i%3===1)pickups.push({u:u*.53,v:6+(6-v)*.3,d:d+10,got:false})
  if(i>1&&i%2===0){
   let lastRing=rings[i-1],center=(lastRing.u+u)/2
   hazards.push({d:d-13,u:center+(center<0?1:-1)*(4.4-difficulty),v:(lastRing.v+v)/2})
  }
 }
 markGates()
 const [sky,haze,water,fog,light]=palettes[sector%10]
 $('sky').style.background='linear-gradient('+sky+','+haze+' 46%)'
 $('stars').hidden=sector%10<8
 scene.fog=new T.FogExp2(fog,.012);ocean.color.setHex(water);sun.color.setHex(light)
 skyLight.intensity=sector%10<8?1.58:1.1
}
function openRun(){
 $('shade').hidden=$('runIntro').hidden=false
 $('runName').textContent='∞  '+fx(0)
 $('record').textContent=w[4]+'  '+fmt(personal)
 $('rule').textContent=fx(3)
 $('special').textContent=fx(4)
 $('launch').textContent=w[0]+'  ✈'
}
$('infinite').onclick=openRun
$('dismiss').onclick=()=>{$('shade').hidden=$('runIntro').hidden=true}
$('launch').onclick=()=>{endless=true;$('runIntro').hidden=true;start()}
$('bank').onclick=()=>{if(mode==='pause'&&endless){mode='fly';panel('bank')}}
function nextSector(){
 sector++;earn+=200;extra+=200;reserve=min(runPerk===3?3:2,reserve+1)
 sectorPath();hud()
 info(fx(1)+' '+(sector+1)+'  •  +200 ◉',1.6)
 beep(380,920,.34)
}

const campaign=()=>tour&&!day&&!endless,zone=()=>Math.floor(level/12)
const speed=()=>endless?min(29,14+sector*1.3):campaign()?12+.12*level:13+route*2.2
const fmt=n=>n.toLocaleString('en-US')
const starsFor=mask=>[1,2,4].map(bit=>mask&bit?'★':'☆').join('')
function choose(i){
 if(i<0||i>unlocked)return
 level=i;menu()
}
function mapView(p){
 pageNo=clamp(p,0,zones.length-1)
 $('atlas').hidden=$('shade').hidden=false
 $('atlasTitle').textContent=txt[2]+'  ·  '+(unlocked+1)+' / '+limit
 $('isle').innerHTML=zones[pageNo]+'<small>'+txt[10]+' '+(pageNo+1)+' / '+zones.length+'</small>'
 $('backPage').disabled=!pageNo;$('fwdPage').disabled=pageNo===zones.length-1
 $('tiles').textContent=''
 for(let j=0;j<12;j++){
 const i=pageNo*12+j,b=document.createElement('button')
 b.innerHTML=(i+1)+'<small>'+(i>unlocked?'—':starsFor(medals[i+7]))+'</small>'
 b.disabled=i>unlocked;b.onclick=()=>choose(i)
 if(i===level)b.className='selected'
 $('tiles').appendChild(b)
 }
 $('progress').textContent=txt[12]+'  '+medals.slice(7).reduce((n,m)=>n+(m&1)+((m>>1)&1)+(m>>2),0)+' / '+(limit*3)
}
$('closeAtlas').onclick=() =>menu()
$('backPage').onclick=()=>mapView(pageNo-1)
$('fwdPage').onclick=()=>mapView(pageNo+1)
function buildTour(){
 let k=min(1,level/119),phase=level*2.39996
 length=15+Math.floor(level/6)
 target=Math.ceil(length*(.54+.29*k))
 let stride=28-3*k,style=level%5
 for(let i=0;i<length;i++){
 const d=28+stride*i,t=i*(.74+.25*k),a=t+phase
 let u=[sin(a),cos(a)*.7+sin(a*1.7)*.3,sin(a*.8),cos(a*1.22),sin(a+.48*sin(a*.38))][style]*(3.2+2.6*k)
 let v=6+(1.6+1.9*k)*[cos(a*1.31),sin(a),sin(a*1.54),cos(a*.77),sin(1.32*a)][style]
 // Sweep away from centre so parked aircraft cannot farm speed pads or tracking.
 if(objective===1||objective===2||objective===3){
  const angle=a+.24*sin(phase+i*.55)
  u=(4.2+1.5*k)*sin(angle);v=6+(3.1+.7*k)*cos(angle)
 }
 if(level>=120){
  const phi=phase+i*(level<132?.73:.86)+.19*sin(i*.7)
  u=5.3*sin(phi);v=6+3.5*(level<132?cos(phi):sin(phi*1.38+.3))
 }
 if(!i){u=0;v=6}
 rings.push({u,v,d})
 if(i&&i<length-1&&(i+level)%3===0)pickups.push({d:d+stride*.44,u:u-Math.sign(u)*2.65,v:v+(v>6?-1.7:1.7),got:false})
 }
 for(let i=2;i<length-1;i++){
 if((i*37+level*13)%100>=16+65*k)continue
 let r=rings[i],next=rings[i+1],side=(i+level)%2?1:-1
 let center=(r.u+next.u)/2
 if(abs(center+side*3.8)>6.5)side=-side
 hazards.push({u:center+side*(4.4-1.5*k),v:(r.v+next.v)/2+sin(phase+i)*1.6,d:r.d+stride*.5})
 }
}
function airBrake(){
 if(mode==='fly'&&reserve>0&&brake<=0){brake=2.5;reserve--;beep(510,160)}
}
$('brake').onpointerdown=e=>{e.stopPropagation();airBrake()}
$('brake').onclick=e=>{if(!e.detail)airBrake()}
function badge(on,i){
 const path='M48 4 L61 31 91 35 69 56 74 87 48 73 21 87 26 56 5 35 35 31Z'
 return '<svg viewBox="0 0 96 96" style="animation-delay:'+i*.12+'s" aria-hidden="true"><defs><linearGradient id="f'+i+'" x2="0" y2="1"><stop stop-color="#fff3a3"/><stop offset=".52" stop-color="#ffcb27"/><stop offset="1" stop-color="#ff8510"/></linearGradient></defs><path d="'+path+'" transform="translate(0 4)" fill="#071c36" stroke="#041629" stroke-width="7" stroke-linejoin="round"/><path d="'+path+'" fill="'+(on?'url(#f'+i+')':'#163d61')+'" stroke="'+(on?'#fff2b0':'#5292b9')+'" stroke-width="4" stroke-linejoin="round"/>'+(on?'<path d="M48 4V49L35 31ZM5 35L48 49L26 56ZM21 87L48 49V73ZM91 35L48 49L61 31Z" fill="#fff9bf" opacity=".55"/><path d="M48 49L74 87L69 56Z" fill="#df640d" opacity=".65"/>':'')+'</svg>'
}
// A completed flight offers one non-stacking perk. Mission progress settles with the wallet.
const groundText=[
'اختر ميزة مجانية للرحلة التالية|درع|مغناطيس 12ث|فرملة إضافية|اعبر الحلقات|اجمع العملات الطائرة|اعبر من المركز|المهمة مكتملة|مهمة|رصيد معلّق|سيضيع عند العودة للرئيسية|مستعد',
'Free perk for your next flight|Shield|Magnet 12s|Extra brake|Fly through rings|Collect flying coins|Hit ring centers|Mission complete|Mission|Unbanked|Lost if you go home|Ready',
'Bônus grátis para o próximo voo|Escudo|Ímã 12s|Freio extra|Passe pelos aros|Pegue moedas|Acerte o centro|Missão cumprida|Missão|Pendente|Perde ao voltar ao início|Pronto',
'Бонус на следующий полёт|Щит|Магнит 12 с|Ещё тормоз|Пролетите кольца|Соберите монеты|Попадите в центр|Задание выполнено|Задание|Не зачислено|При выходе награда сгорит|Готово',
'Sonraki uçuş için ücretsiz seçim|Kalkan|Mıknatıs 12 sn|Ek fren|Halkalardan geç|Altın topla|Merkezden geç|Görev tamamlandı|Görev|Bekleyen|Menüye dönersen kaybolur|Hazır'
].map(line=>line.split('|'))
const gt=n=>groundText[lang][n]
let pending=integer(saved.pending,3),mission=integer(saved.mission,10000000),progress=integer(saved.progress,24)
let centers=0,damaged=false,missionPay=0,missionText='',runPerk=0
const goals=[18,8,6],prizes=[180,240,300]
if(progress>=goals[mission%3])progress=0
const kitIcons=[
 'M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6ZM8 11L11 14L16 9',
 'M4 3V13A8 8 0 0 0 20 13V3H15V13A3 3 0 0 1 9 13V3ZM4 8H9M15 8H20',
 'M12 3A9 9 0 1 1 11.99 3M12 7V17M7 12H17'
]
function drawKit(){
 $('kitTitle').textContent=gt(0)
 Array.from($('kit').children).forEach((b,i)=>{
 b.setAttribute('aria-pressed',String(pending===i+1))
 b.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+kitIcons[i]+'"/></svg>'+gt(i+1)
 })
}
Array.from($('kit').children).forEach((b,i)=>b.onclick=()=>{
 if(!['win','lost','bank'].includes(mode))return
 pending=pending===i+1?0:i+1
 drawKit();save();beep(340,630)
})
function settleMission(){
 const m=mission%3,n=goals[m]
 progress+=[hits,collected,centers][m]
 if(progress>=n){
  missionPay=prizes[m];mission++;progress=0;earn+=missionPay
  missionText='✓ '+gt(7)+'  +'+money(missionPay)
 }else missionText=gt(4+m)+'  \u2066'+progress+' / '+n+'\u2069  •  '+money(prizes[m])
}
function groundPanel(pause){
 $('ground').hidden=pause
 $('panel').scrollTop=0
 if(pause){
  $('income').textContent=gt(9)
  $('breakdown').textContent=gt(10)
  return
 }
 $('task').textContent=missionText
 $('task').classList.toggle('paid',missionPay>0)
 drawKit()
}

function results(state){
 let win=state==='win',pause=state==='pause',finish=win&&campaign()&&level===limit-1
 $('shade').hidden=false;$('brake').hidden=true
 $('chapter').textContent=day?dailyNames[lang]:campaign()?zones[zone()]+'   /   '+txt[1]+' '+(level+1):w[route+1]+' • '+tr[challenge?19:18]
 $('heading').textContent=finish?txt[8]:w[pause?6:win?9:18]
 $('awards').hidden=!win
 $('awards').innerHTML=[hits===length,true,!damaged&&life===3].map((on,i)=>'<div class="'+(on?'won':'')+'">'+badge(on,i)+[tr[24],txt[5],txt[6]][i]+'</div>').join('')
 $('stats').innerHTML=[hits+' / '+length,fmt(points),target].map((v,i)=>'<div><bdi dir=ltr>'+v+'</bdi><small>'+w[[11,12,13][i]]+'</small></div>').join('')
 $('income').textContent=txt[3]
 $('amount').textContent='+'+money(earn)
 $('breakdown').textContent=[first?tr[23]+' +'+first:'',extra?txt[15]+' +'+extra:'',collected?collected+' × ◉35':''].filter(Boolean).join('  ·  ')
 $('bank').hidden=!(endless&&pause);$('bank').textContent=fx(5)
 if(endless){
 $('chapter').textContent=fx(0)+' • '+fx(1)+' '+(sector+1)
 if(!pause)$('heading').textContent=newRecord?fx(2):w[18]
 $('stats').innerHTML=[hits+' / '+passed,fmt(points),fmt(personal)].map((v,i)=>'<div><bdi dir=ltr>'+v+'</bdi><small>'+w[[11,12,4][i]]+'</small></div>').join('')
 $('breakdown').textContent=fx(1)+' × '+sector+'  •  +'+extra
 }
 $('home').textContent=w[8];$('replay').title=txt[4];$('replay').hidden=!win||finish
 $('again').textContent=pause?w[7]:finish?txt[2]:win?(campaign()?txt[7]:w[19]):w[10]
}
$('replay').onclick=start

const stage=()=>day?6:tour?level+7:route+(challenge?3:0),money=n=>'◉ '+n.toLocaleString('en-US')
function save(){
 try{
 localStorage.solara=JSON.stringify({v:2,garage,equipped,adWins:ads.wins,xp,trophies,giftDay,tuning,dailyDate,mission,progress,pending,personal,tour,level,unlocked,claimed,lang,route,paint,muted,best,medals,coins,owned,air,challenge,sensitivity,invert,assist,shake,resolution})
 $('warning').hidden=true;return true
 }catch{$('warning').textContent=tr[22];$('warning').hidden=false;return false}
}
function displayResolution(){
 quality=[1.55,.8,2][resolution];size()
}
function options(){
 $('options').hidden=false
 $('optTitle').textContent=tr[1]
 document.querySelectorAll('#options label span').forEach((n,i)=>n.textContent=tr[2+i])
 Array.from($('resolution').options).forEach((n,i)=>n.textContent=tr[9+i])
 $('resolution').selectedIndex=resolution
 $('audio').checked=!muted;$('sensitivity').value=sensitivity
 $('invert').checked=invert;$('assist').checked=assist;$('shake').checked=shake
 for(let el of document.querySelectorAll('header,footer,#brand'))el.hidden=true
}
$('gear').onclick=options
$('done').onclick=menu
$('resolution').onchange=e=>{resolution=e.target.selectedIndex;displayResolution();save()}
$('sensitivity').oninput=e=>{sensitivity=+e.target.value;save()}
$('invert').onchange=e=>{invert=e.target.checked;save()}
$('shake').onchange=e=>{shake=e.target.checked;save()}
$('assist').onchange=e=>{assist=e.target.checked;save()}
$('audio').onchange=e=>{muted=!e.target.checked;beep(420,610);save()}
$('lang').onchange=e=>{lang=e.target.selectedIndex;menu();options()}
$('mode').onclick=()=>{if(tour){tour=false;challenge=false}else if(!challenge)challenge=true;else{tour=true;challenge=false}menu()}
function preview(t,i){
 $('upgrade').classList.remove('active');$('upgrade').textContent=loc(23);$('catalog').hidden=false;$('parts').hidden=true
 tab=t;item=(i+names[t].length)%names[t].length;confirming=false
 model(tab?air:item,tab?item:equipped[item])
 ads.shop()
 $('rotateHelp').textContent='↔  '+['اسحب لتدوير الطائرة','Drag to rotate','Arraste para girar','Проведите для поворота','Döndürmek için sürükle'][lang]
 $('rotateHelp').hidden=false
 $('shop').hidden=false
 $('shopTitle').textContent=tr[0];$('cash').textContent=money(coins)
 ;['bodyTab','colorTab'].forEach((id,j)=>{$(id).textContent=tr[12+j];$(id).classList.toggle('active',tab===j)})
 $('product').textContent=(tab?names[0][air]+' · ':'')+names[tab][item]
 $('pos').textContent=(!tab&&item>=4?txt[14]+'  •  ':'')+(item+1)+' / '+names[tab].length
 $('swatch').style.background='#'+red.color.getHexString()
 $('hint').textContent=tr[20]
 let cost=prices[tab][item],have=owned[tab][item],active=item===(tab?paint:air)
 $('buy').disabled=active||(!have&&coins<cost)
 $('buy').textContent=active?tr[14]:have?tr[15]:tr[16]+'  '+money(cost)
 if(!have&&coins<cost)$('hint').textContent=tr[17]+' '+money(cost-coins)+' • '+tr[20]
}
$('paint').onclick=()=>{
 for(let el of document.querySelectorAll('header,footer,#brand'))el.hidden=true
 preview(0,air)
}
$('exit').onclick=menu
$('bodyTab').onclick=()=>preview(0,air)
$('colorTab').onclick=()=>preview(1,paint)
$('left').onclick=()=>preview(tab,item-1)
$('right').onclick=()=>preview(tab,item+1)
$('buy').onclick=()=>{
 const cost=prices[tab][item],have=owned[tab][item],old=[air,paint,coins]
 if(!have){
 if(coins<cost)return
 if(!confirming){confirming=true;$('buy').textContent=tr[21]+' · '+money(cost);return}
 coins-=cost;owned[tab][item]=true
 }
 if(tab)equipped[air]=paint=item;else equip(item)
 if(!save()){equipped[old[0]]=old[1];equip(old[0]);coins=old[2];owned[tab][item]=have;preview(tab,item);return}
 beep(375,880);preview(tab,item)
}
let sound
function beep(f,end,d=.18){
 if(muted)return
 try{
 sound=sound||new AudioContext();sound.resume()
 let o=sound.createOscillator(),v=sound.createGain(),t=sound.currentTime
 o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d)
 v.gain.value=.1;v.gain.exponentialRampToValueAtTime(.001,t+d)
 o.connect(v);v.connect(sound.destination);o.start();o.stop(t+d)
 }catch{}
}
let dist=0,x=0,y=6,tx=0,ty=6,roll=0,time=0,hits=0,points=0,life=3,chain=0,boost=0,notice=0,flash=0,drag=null
let rings=[],hazards=[],target,length
const presets=[
 ['#178edb','#fffae2',0x009fb7,0xfff5dd,0xffefcd],
 ['#873572','#ffb16a',0x5367a4,0xffb983,0xffac72],
 ['#08153e','#4c82b1',0x123e72,0x517eae,0x9aacff]]
function course(){
 let [sky,haze,seaColor,fog,light]=campaign()?palettes[zone()]:presets[route]
 $('stars').hidden=campaign()?zone()<8:route!==2
 $('sky').style.background='radial-gradient(circle at 72% 30%,#fffad8 0 3%,#fff6ac66 3.2%,transparent 16%),linear-gradient('+sky+','+haze+' 47%)'
 scene.fog=new T.FogExp2(fog,.012)
 ocean.color.setHex(seaColor);sun.color.setHex(light);skyLight.intensity=campaign()?(zone()>=8?1.12:1.58):[1.64,1.3,.88][route]
 rings=[];hazards=[];pickups=[]
 if(campaign())return buildTour()
 length=[18,24,30][route];target=[10,16,22][route]
 if(challenge)target+=4
 if(day){length=22;target=16}
 for(let i=0;i<length;i++){
 let d=23+i*(27-route*2),a=i*(.86+route*.28)
 let u=i===0?0:sin(a)*(4.5+route*.6),v=6+sin(a*1.53)*(2.1+route*.52)
 if(challenge){
 u=i?5.7*sin(a*1.15+.94):0;v=6+3.35*sin(a*1.37)
 }
 if(day){
 d=26+i*25
 u=i?5.4*sin(i*(1+.15*sin(day))+day*1.6):0
 v=i?6+3.15*cos(day*.78+i*1.21):6
 }
 rings.push({d,u,v})
 if(i%3===1&&i<length-1)pickups.push({d:d+10,u:u+(u>0?-2.4:2.4),v:v+(v>6?-1.65:1.65),got:false})
 if(i>1&&i<length-1&&(day||challenge||route>0||i%3===0)){
 let side=i%2?-1:1
 hazards.push({d:d+11,u:clamp(u*.45+side*3.6,-6,6),v:6-2.3*sin(a),side})
 }
 }
}
function menu(){
 endless=false;$('infinite').textContent='∞ '+fx(0)
 $('runIntro').hidden=$('dial').hidden=true
 if(mode==='win'&&campaign()&&level<unlocked)level++
 day=0;txt=copy3[lang]
 $('shade').hidden=$('atlas').hidden=$('brake').hidden=true
 $('daily').textContent=dailyNames[lang]+(claimed===today()?' ✓':' ◉250')
 keys.clear()
 $('guide').hidden=$('instructions').hidden=true;shield=false;burst=0
 mode='menu';drag=null;dist=0;time=0
 document.documentElement.lang=languages[lang];document.documentElement.dir=lang?'ltr':'rtl'
 $('lang').selectedIndex=lang;w=labels[lang]
 for(let el of document.querySelectorAll('header,footer,#brand'))el.hidden=false
 for(let id of ['hud','note','panel'])$(id).hidden=true
 tr=strings[lang]
 orbit=0;spin=null
 $('rotateHelp').hidden=$('options').hidden=$('shop').hidden=$('purse').hidden=true
 $('gear').title=tr[1];$('wallet').textContent=money(coins);$('paint').textContent=tr[0]+'  ✈'
 model(air,paint)
 $('mode').textContent='⇄  '+(tour?txt[0]:tr[challenge?19:18])
 $('route').textContent=tour?'▦  '+txt[1]+' '+(level+1)+' · '+zones[zone()]:w[route+1]
 $('prev').disabled=tour&&!level;$('next').disabled=tour&&level>=unlocked
 $('best').textContent=[1,2,4].map(bit=>medals[stage()]&bit?'★':'☆').join('')+'   '+w[4]+'  '+fmt(best[stage()])+(tour?'   ·   '+Math.round(speed()*3.6)+' km/h':'')
 let status=document.createElement('span');status.id='missionHome'
 status.textContent=pending?gt(11)+' • '+gt(pending):gt(4+mission%3)+'  \u2066'+progress+' / '+goals[mission%3]+'\u2069  ·  '+money(prizes[mission%3])
 $('best').appendChild(status)
 locate();profile()
 $('start').textContent=w[0]+'   /   '+loc(objective)+(tour?'  ·  '+(terrain>4?zones[zone()]:loc(38+terrain)):'')
 course();save()
}
function info(str,seconds){$('note').textContent=str;$('note').hidden=false;notice=seconds}
function hud(){
 $('purse').textContent='+'+money(earn)
 $('score').textContent=endless?'∞  '+hits:hits>=target?'✓ '+hits+' / '+length:'◎ '+hits+' / '+target
 const health=$('life'),key=life+'-'+shield
 if(health.dataset.state!==key){
  health.dataset.state=key;health.setAttribute('aria-label',life+' / 3'+(shield?' '+shieldLabel[lang]:''))
  health.innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 32 32" width="18" height="21" aria-hidden="true"><defs><linearGradient id="hp${i}" x2="0" y2="1"><stop stop-color="#ff9291"/><stop offset=".44" stop-color="#ff3756"/><stop offset="1" stop-color="#b20946"/></linearGradient></defs><path d="M16 29C12 25 1 18 1 10C1 2 11 0 16 7C21 0 31 2 31 10C31 18 20 25 16 29Z" fill="${i<life?'url(#hp'+i+')':'#102944'}" stroke="${i<life?'#ffd2ae':'#69859e'}" stroke-width="1.6"/>${i<life?'<path d="M5 11Q6 6 10 7" stroke="white" stroke-width="2.5" fill="none" stroke-linecap="round"/>':''}</svg>`).join('')+(shield?'<svg width="16" height="20" viewBox="0 0 20 24"><path d="M10 1L19 5V12Q18 18 10 23Q2 18 1 12V5Z" fill="#17acfc" stroke="#bcffff" stroke-width="2"/><path d="M10 5V19L16 12V7Z" fill="#cfffff"/></svg>':'')
 }
 $('combo').textContent=points+'  ×'+min(5,max(1,chain))
}
function start(){
 ads.begin()
 $('fxLayer').textContent=''
 runPerk=pending;pending=0
 if(runPerk)save()
 centers=missionPay=0;damaged=false;missionText=''
 drag=spin=null
 sector=passed=0;newRecord=false
 if(endless)runSeed=Math.random()*6.283
 $('dial').hidden=false
 $('guide').hidden=true
 $('brake').hidden=false;$('shade').hidden=true
 extra=brake=0;reserve=runPerk===3?3:2;$('brake').disabled=false;$('brake').textContent=txt[9]+' ×'+reserve
 magnet=earn=first=collected=0;$('purse').hidden=false
 $('fill').style.width='0%' 
 last=performance.now();keys.clear()
 shield=false;burst=0;$('guide').hidden=$('instructions').hidden=false;$('instructions').textContent=w[5];mode='fly';x=tx=dist=points=hits=roll=time=chain=boost=flash=0;y=ty=6;life=3
 for(let el of document.querySelectorAll('header,footer,#brand,#panel'))el.hidden=true
 $('hud').hidden=false
 film=[];filmStep=.05;playing=false;locate()
 if(endless)sectorPath();else{course();markGates()}
 plan();if(objective)$('instructions').textContent=loc(4+objective)
 if(runPerk===1)shield=true
 if(runPerk===2)magnet=12
 record();hud();info(objective?loc(objective):endless?fx(1)+' 1':w[13]+'  ◎ '+target,1.5);beep(160,390)
}
function panel(state){
 if(mode!=='fly')return
 $('purse').hidden=true
 let id=stage(),medalsBefore=medals[id]
 if(state==='win'){
 first=day?(claimed===day?0:250):medals[id]?0:125
 if(day)claimed=day
 medals[id]|=1|(hits===length?2:0)|(!damaged&&life===3?4:0)
 if(campaign()){
 unlocked=max(unlocked,min(limit-1,level+1))
 extra=50+level*3+(level%12===11&&!medalsBefore?600:0)
 }
 earn+=75+first+extra
 }
 if(state!=='pause'){
 rewardXP(state==='win');settleMission();coins+=earn
 if(endless){newRecord=points>personal;personal=max(personal,points)}
 }
 $('dial').hidden=true
 $('guide').hidden=$('instructions').hidden=true;mode=state;drag=null;keys.clear()
 $('panel').hidden=false;$('note').hidden=$('hud').hidden=true
 results(state);finishFlight(state);ads.result(state)
 $('panel').classList.toggle('split',state!=='pause')
 groundPanel(state==='pause')
 if(state!=='pause'){if(!endless)best[id]=max(best[id],points);save();beep(state==='win'?440:150,state==='win'?1120:45,.48)}
}
$('next').onclick=()=>{if(tour)return choose(level+1);route=(route+1)%3;menu()}
$('route').onclick=()=>tour?mapView(zone()):$('next').click()
$('prev').onclick=()=>{if(tour)return choose(level-1);route=(route+2)%3;menu()}
$('daily').onclick=()=>{day=today();if(dailyDate!==day){dailyDate=day;best[6]=0;medals[6]=claimed===day?1:0}start()}
$('start').onclick=start;$('home').onclick=menu
$('pause').onclick=()=>panel('pause')
$('again').onclick=()=>ads.next(advance)
function advance(){
 if(mode==='pause'){$('dial').hidden=false;$('shade').hidden=true;$('brake').hidden=false;$('purse').hidden=false;$('panel').hidden=true;$('hud').hidden=false;mode='fly';$('guide').hidden=!assist;last=performance.now();return}
 if(mode==='win'){
 if(campaign()){if(level===limit-1){menu();mapView(zones.length-1);return}level++}
 else if(!tour)route=(route+1)%3
 day=0;save()
 }
 start()
}
const keys=new Set()
onkeydown=e=>{keys.add(e.key);if(e.code==='Space'&&mode==='fly'){e.preventDefault();if(!e.repeat)airBrake()}if(e.key==='Escape'&&mode==='fly')panel('pause')}
onkeyup=e=>keys.delete(e.key)
onpointerdown=e=>{
 if(!$('shop').hidden&&!e.target.closest('#shop'))spin=[e.clientX,e.pointerId]
 if(mode==='fly'&&!drag&&!e.target.closest('button'))drag=[e.clientX,e.clientY,e.pointerId]
}
onpointermove=e=>{
 if(spin&&spin[1]===e.pointerId){orbit+=(e.clientX-spin[0])*.014;spin[0]=e.clientX;return}
 if(!drag||drag[2]!==e.pointerId)return
 let m=min(innerWidth,innerHeight)
 tx=clamp(tx+(e.clientX-drag[0])*22*sensitivity/10/m,-7,7);ty=clamp(ty-(e.clientY-drag[1])*19*sensitivity/10*(invert?-1:1)/m,2,11)
 drag[0]=e.clientX;drag[1]=e.clientY
}
onpointerup=onpointercancel=e=>{
 if(drag&&drag[2]===e.pointerId)drag=null
 if(spin&&spin[1]===e.pointerId)spin=null
}
document.onvisibilitychange=()=>{if(document.hidden&&mode==='fly')panel('pause')}
onblur=()=>{drag=spin=null;keys.clear();if(mode==='fly')panel('pause')}
function mineX(a){return a.u+(campaign()?sin(time*(1+level*.009)+a.d)*(level/100):route===2||challenge?sin(time*2+a.d)*1.8:0)}
function update(dt){
 time+=dt
 if(mode!=='fly')return
 immunity=max(0,immunity-dt);impact=max(0,impact-dt)
 tx=clamp(tx+dt*13*(keys.has('ArrowRight')-keys.has('ArrowLeft')),-7,7)
 ty=clamp(ty+dt*11*(keys.has('ArrowUp')-keys.has('ArrowDown')),2,11)
 let old=dist
 burst=max(0,burst-dt)
 if(time>4&&!$('instructions').hidden)$('instructions').hidden=true
 magnet=max(0,magnet-dt)
 let cashText='+'+money(earn)+(magnet?' • '+magnetNames[lang]+' '+Math.ceil(magnet):'')
 if($('purse').textContent!==cashText)$('purse').textContent=cashText
 boost=max(0,boost-dt);flash=max(0,flash-dt)
 brake=max(0,brake-dt)
 let brakeText=txt[9]+(brake?' '+brake.toFixed(1):' ×'+reserve)
 if($('brake').textContent!==brakeText)$('brake').textContent=brakeText
 $('brake').disabled=!!brake||!reserve
 const velocity=(speed()+(boost?4+.8*tuning[0]:0))*(brake?.46:1)
 dist+=dt*velocity
 const reading=Math.round(velocity*3.6)+' km/h'
 if($('velocity').textContent!==reading)$('velocity').textContent=reading
 const segment=endless?fx(1)+' '+(sector+1):campaign()?txt[1]+' '+(level+1):day?dailyNames[lang]:w[route+1]
 if($('segment').textContent!==segment)$('segment').textContent=segment
 let agility=dt*(1+.1*tuning[1]);x+=clamp(tx-x,-agility*15,agility*15)
 y+=clamp(ty-y,-agility*12,agility*12)
 pitch+=(clamp((ty-y)*.13,-.28,.28)-pitch)*(1-Math.exp(-dt*8))
 roll+=dt*6*(clamp((x-tx)*.34,-.78,.78)-roll)
 if((notice-=dt)<0)$('note').hidden=true
 if(objective===1||objective===2)opponents(dt,dt*velocity)
 for(let r of rings)if(old<r.d&&dist>=r.d){
 const segment=(track-lastTrackDist)/(r.d-(rings[passed-1]?.d||0))
 lastTrackDist=track;passed++
 if(objective===2?segment>=.5:Math.hypot(x-r.u,y-r.v)<(objective===3?1.94:2.32)){
 burst=.48;bx=x;by=y
 let perfect=objective===2?segment>=.95:Math.hypot(x-r.u,y-r.v)<.62
 let multiplier=objective===3?2:r.kind===2?2:1
 earn+=(perfect?15:10)*multiplier
 if(r.kind===1&&![1,2,3].includes(objective)){if(life<3)life++;else shield=true}
 if(perfect){shield=true;centers++}
 hits++;chain++;let gain=100*min(chain,5)*multiplier;points+=gain
 if(objective===1||chain%3===0)boost=2.3
 if(chain%4===0)magnet=max(magnet,6)
 info(([1,2,3].includes(objective)?'':r.kind===1?'♥ ':r.kind===2?'×2 ':'')+'+'+gain+(perfect?' ◈ '+shieldLabel[lang]:chain%3?'':'  ⚡ '+w[14]),.85);beep(490+chain*12,1060)
 }else{chain=boost=0
 if(endless){life--;flash=.38;beep(130,50);info('−1 ♥',.7);if(!life)return ads.crash()}
 else info(objective?statusText():w[13]+'  '+hits+' / '+target,.8)}
 hud()
 }
 for(let r of pickups)if(!r.got&&old<r.d&&dist>=r.d&&Math.hypot(x-r.u,y-r.v)<(magnet?6:1.58)){
 r.got=true;collected++;earn+=35;hud();beep(760,1480);info('+35 ◉',.65)
 }
 for(let r of hazards)if(old<r.d&&dist>=r.d&&Math.hypot(x-mineX(r),y-r.v)<1.84){
 if(immunity>0)continue
 if(shield)shield=false;else{life--;damaged=true}
 immunity=.6*tuning[2];impact=.48;flash=.5;chain=boost=0;beep(130,36,.32);hud();if(!life)return ads.crash()
 }
 if(objective)$('score').textContent=statusText()
 record()
 $('fill').style.width=min(100,(endless?(dist-sector*312)/312:dist/rings[length-1].d)*100)+'%'
 if(endless){if(dist>=rings[length-1].d)nextSector();return}
 if(dist>raceEnd)panel(completed()?'win':'lost')
}
function render(){
 let home=mode==='menu'
 if(cam.view&&cam.view.enabled)cam.clearViewOffset()
 streaks.visible=!home&&boost>0&&resolution===1; barrier.uniforms.phase.value=time;shell.visible=(shield||immunity>0)&&!home
 sparks.forEach((p,i)=>{
 p.visible=burst>0&&!home
 if(!p.visible)return
 let t=i*2*pi/sparks.length,r=1.9+(.48-burst)*4
 p.position.set(bx+sin(t)*r,by+cos(t)*r,2-burst*6);p.rotation.z=-t
 })
 if(mode==='fly'){
 let r=objective===2?bots[0]:rings.find(r=>r.d>dist)
 $('guide').hidden=!r||!assist
 if(r){
 let a=r.u-x,b=r.v-y
 $('arrow').style.transform='rotate('+Math.atan2(-b,a)+'rad)'
 $('arrow').textContent=Math.hypot(a,b)<.62?'◉':'➤'
 $('range').textContent=Math.ceil(r.d-dist)+' m'
 }
 }
 let px=home?0:x,py=home?6:y
 plane.position.set(px,py+(home?.11*sin(time*1.9):0),0)
 plane.rotation.set(home?.05:pitch,home?2.28+orbit+.16*sin(time*.9):roll*.26,home?-.18:roll,'YXZ')
 prop.rotation.z=time*29;wake(home)
 let back=max(8.9,5.6/(cam.aspect*Math.tan(cam.fov*pi/360)))
 if(home){
 cam.position.set(0,8.3,back*.76);cam.lookAt(0,6.1,0)
 if(innerWidth>innerHeight&&innerHeight<=540&&$('shop').hidden){
  cam.position.z=back*1.2;cam.lookAt(0,6,0)
 }
 if(!$('shop').hidden){
  cam.position.y=10.4;cam.lookAt(0,6,0)
  let wide=innerHeight<=540&&innerWidth>innerHeight
  if(wide){cam.position.z=back*1.19;cam.lookAt(0,6,0);cam.setViewOffset(innerWidth,innerHeight,innerWidth*.25,0,innerWidth,innerHeight)}
  else cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.17,innerWidth,innerHeight)
 }
 }else{
 cam.position.set(x*.82,y+3.6+(shake?flash:0)*.28*sin(time*90),back);cam.lookAt(x*.82,y+2.17,-3)
 }
 for(let i=0;i<6;i++)chunks[i].position.z=((dist+i*30+135)%180)-135
 foam.opacity=.55+.14*sin(time*1.75)
 coast()
 sea.position.z=-116+dist%30
 let k=0
 for(let r of rings){
 let z=dist-r.d
 if(home||[1,2,3].includes(objective)||z>1||z< -94||k>=gates.length)continue
 let g=gates[k++];g.visible=true;g.userData.outer.material=gateMaterials[r.kind||0];g.position.set(r.u,r.v,z);g.rotation.z=time*.52
 let sign=g.userData.sign
 sign.visible=!!r.kind&&z<0
 if(sign.visible){sign.material=signs[r.kind];sign.position.set(r.u,r.v+2.56,z+.24)}
 }
 while(k<gates.length){let g=gates[k++];g.visible=g.userData.sign.visible=false}
 k=0
 for(let r of hazards){
 let z=dist-r.d
 if(home||z>2||z< -94||k>=mines.length)continue
 let g=mines[k++];g.visible=true;g.position.set(mineX(r),r.v,z);g.rotation.z=.24*sin(time*2)
 }
 while(k<mines.length)mines[k++].visible=false
 k=0
 for(const r of pickups){
 let z=dist-r.d
 if(home||r.got||z>0||z< -94||k===tokens.length)continue
 let m=tokens[k++];m.visible=true;let pull=magnet&&Math.hypot(x-r.u,y-r.v)<6?max(0,1+z/9):0;m.position.set(r.u+(x-r.u)*pull,r.v+(y-r.v)*pull,z);m.rotation.y=sin(time*3)*.9
 }
 while(k<tokens.length)tokens[k++].visible=false
 scenery()
 $('fxLayer').className=impact>0&&!home?'hit':boost>0&&!home?'fast':''
 renderer.render(scene,cam)
}
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(mode==='fly')panel('pause')})
renderer.domElement.addEventListener('webglcontextrestored',()=>render())
let last=performance.now(),slow=0
function frame(now){
 requestAnimationFrame(frame)
 if(playing){if(!document.hidden)projectFilm((now-last)/1000);last=now;return}
 if(document.hidden||!['fly','menu'].includes(mode)){last=now;return}
 let dt=(now-last)/1000
 if(mode==='menu'&&dt<.032)return
 last=now
 if(mode==='fly'&&resolution===0&&quality>1){
 slow=max(0,slow+(dt>.037?1:-1))
 if(slow>=25){quality=1;size()}
 }
 let step=clamp(dt,0,.1)
 while(step>0){let tick=min(step,.016);update(tick);step-=tick}
 render()
}
for(let i=0;i<100;i++){
 let star=document.createElement('i')
 star.style.cssText='position:absolute;left:'+rnd()*99+'%;top:'+rnd()*35+'%;width:2px;height:2px;background:#fffcd5;border-radius:50%;opacity:'+rnd()
 $('stars').appendChild(star)
}
// Pilot profile, UTC rewards and workshop.
const pilotStrings=[
'حلقات|سباق|مطاردة|شحنات|تحدي الوقت|تجاوز المنافس باستخدام الأسهم الزرقاء|ابق خلف الطائرة الصفراء لملء العداد|اجمع الصناديق البرتقالية|حقق الهدف قبل انتهاء الوقت|الطيار|المحرك|المناورة|الدرع|المكافأة اليومية|استلم|الإنجازات|فوز أول|فوز بسباق|مطاردة ناجحة|أكمل تحدي الوقت|اجمع 30 نجمة|أعد المشاهدة|إنهاء العرض|الورشة|التجهيزات|المركز|تتبّع|مبتدئ|طيار|خبير|قائد|أسطورة|أقصى مستوى|تسارع أقوى|توجيه أسرع|ثوانٍ حماية بعد الإصابة|أهداف|أداء كامل|مدينة|جبال|نفق|كهف|جزر',
'Rings|Race|Pursuit|Cargo|Time trial|Use cyan arrows to beat both rivals|Stay behind the yellow plane to fill the meter|Collect the orange crates|Meet the target before time runs out|Pilot|Engine|Handling|Shield|Daily reward|Claim|Achievements|First win|Win a race|Complete a pursuit|Beat the clock|Earn 30 stars|Watch flight|Exit replay|Workshop|Loadout|Place|Tracking|Rookie|Pilot|Ace|Captain|Legend|Maxed|Stronger boost|Faster steering|Seconds of immunity after impact|Targets|Perfect run|City|Peaks|Tunnel|Cave|Islands',
'Aros|Corrida|Perseguição|Carga|Contra o tempo|Use as setas azuis e vença o rival|Siga o avião amarelo para encher a barra|Colete as caixas laranja|Atinja a meta antes do fim do tempo|Piloto|Motor|Controle|Escudo|Prêmio diário|Resgatar|Conquistas|Primeira vitória|Vença uma corrida|Complete a perseguição|Vença o relógio|Ganhe 30 estrelas|Ver voo|Sair do replay|Oficina|Equipamento|Posição|Rastreio|Novato|Piloto|Ás|Capitão|Lenda|Máximo|Turbo mais forte|Controle mais rápido|Segundos de proteção após impacto|Alvos|Voo perfeito|Cidade|Picos|Túnel|Caverna|Ilhas',
'Кольца|Гонка|Погоня|Груз|На время|Обгоните соперника с помощью голубых стрелок|Следуйте за жёлтым самолётом до заполнения шкалы|Собирайте оранжевые ящики|Выполните цель до конца отсчёта|Пилот|Мотор|Манёвр|Щит|Награда дня|Забрать|Достижения|Первая победа|Выиграть гонку|Завершить погоню|Успеть вовремя|Получить 30 звёзд|Смотреть полёт|Закрыть повтор|Мастерская|Оснащение|Место|Слежение|Новичок|Пилот|Ас|Капитан|Легенда|Максимум|Усиление разгона|Быстрое управление|Секунды защиты после удара|Цели|Идеальный полёт|Город|Горы|Тоннель|Пещера|Острова',
'Halkalar|Yarış|Takip|Kargo|Zamana karşı|Mavi oklarla rakibini geç|Gösterge dolana kadar sarı uçağı takip et|Turuncu kasaları topla|Süre bitmeden hedefe ulaş|Pilot|Motor|Manevra|Kalkan|Günlük ödül|Al|Başarılar|İlk zafer|Yarış kazan|Takibi tamamla|Süreyi geç|30 yıldız kazan|Uçuşu izle|Tekrarı kapat|Atölye|Donanım|Sıra|Takip|Acemi|Pilot|As|Kaptan|Efsane|Maksimum|Güçlü hızlanma|Hızlı kontrol|Çarpışma sonrası koruma süresi|Hedef|Kusursuz uçuş|Şehir|Dağlar|Tünel|Mağara|Adalar'
].map(a=>a.split('|'))
const loc=i=>pilotStrings[lang][i]
let xp=integer(saved.xp,1e9),trophies=integer(saved.trophies,31),giftDay=integer(saved.giftDay,1e7)
const tuning=[0,1,2].map(i=>integer(saved.tuning&&saved.tuning[i],3))
const rankSteps=[0,500,2000,6000,15000]
const pilotRank=()=>rankSteps.filter(n=>xp>=n).length-1
const rankLabel=()=>loc(27+pilotRank())
function profile(){
 const r=pilotRank()
 $('pilot').textContent='✦ '+rankLabel()+(giftDay<today()?' •':'')
 $('pilot').title=loc(9)
 $('rankTitle').textContent=rankLabel()+' · '+fmt(xp)+' XP'
 $('rankMeter').value=r===4?1:(xp-rankSteps[r])/(rankSteps[r+1]-rankSteps[r])
 $('gift').textContent=loc(13)+'   ◉ 350  '+(giftDay>=today()?'✓':loc(14))
 $('gift').disabled=giftDay>=today()
 $('badgesTitle').textContent=loc(15)
 $('badges').textContent=''
 for(let i=0;i<5;i++){
  let row=document.createElement('div')
  row.className=trophies&(1<<i)?'unlocked':''
  row.textContent=(row.className?'★  ':'☆  ')+loc(16+i)
  $('badges').appendChild(row)
 }
}
$('pilot').onclick=()=>{profile();$('profile').hidden=$('shade').hidden=false}
$('backPilot').onclick=()=>{$('profile').hidden=$('shade').hidden=true}
$('gift').onclick=()=>{
 const d=today(),old=giftDay
 if(d<=giftDay)return
 coins+=350;giftDay=d
 if(!save()){coins-=350;giftDay=old;return}
 profile();$('wallet').textContent=money(coins);beep(530,990)
}
function workshop(){
 preview(0,air)
 $('upgrade').classList.add('active');$('bodyTab').classList.remove('active')
 $('catalog').hidden=true;$('parts').hidden=false;$('parts').textContent=''
 for(let i=0;i<3;i++){
  const b=document.createElement('button'),n=tuning[i],price=[800,2200,4800][n]
  const detail=i===0?'+'+n*20+'%':i===1?'+'+n*10+'%':(n*.6).toFixed(1)+'s'
  b.innerHTML='<span>'+loc(10+i)+'  '+n+'/3<small>'+loc(33+i)+' · '+detail+'</small></span><b>'+(n===3?loc(32):money(price))+'</b>'
  b.disabled=n===3||coins<price
  b.onclick=()=>{
   if(n!==tuning[i]||n>=3||coins<price)return
   if(!b.dataset.confirm){b.dataset.confirm='yes';b.querySelector('b').textContent=tr[21]+' '+money(price);return}
   tuning[i]++;coins-=price
   if(!save()){tuning[i]--;coins+=price;return}
   beep(330,790);workshop()
  }
  $('parts').appendChild(b)
 }
}
$('upgrade').onclick=workshop
let objective=0,terrain=4,weather=0,raceEnd=0,deadline=0,track=0,immunity=0,xpGain=0,impact=0
const missionAt=i=>(i+1)%10===0?4:[0,1,2,3,0,3,1,2,0,4][i%10]
function locate(){
 objective=campaign()?missionAt(level):0
 terrain=campaign()&&level>=120?zone()-5:campaign()?(level+4+Math.floor(level/10))%5:4
 weather=campaign()?(objective===4?3:level%7===3?2:level%5===2?1:0):0
}
const bots=[]
for(let i=0;i<2;i++){
 let g=group(),paintAI=i?0xff5349:0xffbf0a
 obj(g,ball,paintAI,0,0,0,.48,.46,2.2)
 obj(g,ball,ink,0,.33,-.31,.36,.35,.82)
 for(let s of [-1,1]){
  obj(g,ball,paintAI,s*1.41,0,.04,1.75,.12,.59).rotation.y=-s*.26
  obj(g,ball,ink,s*2.32,.01,.28,.18,.132,.52)
  obj(g,ball,paintAI,s*.58,.05,1.66,.96,.1,.31)
  obj(g,ball,ink,s*.4,.45,1.6,.09,.76,.35).rotation.set(.34,0,-s*.35)
  obj(g,ball,lamp,s*.41,.04,1.72,.16,.16,.43)
 }
 batch(g);g.scale.setScalar(.75)
 bots.push({g,d:0,u:0,v:6,bank:0})
}
let pitch=0,lastTrackDist=0
function plan(){
 pitch=0;lastTrackDist=0
 locate()
 raceEnd=rings[length-1].d+4
 track=immunity=impact=xpGain=0
 deadline=raceEnd/(speed()+1.05)
 bots.forEach((b,i)=>Object.assign(b,{d:4+i*3,u:i?3:-3,v:6,bank:0}))
 if(objective===2)target=48+Math.floor(level/12)
 if(objective===3)target=Math.ceil(length*(.45+level*.002))
 if(objective===1)target=1
}
function followPoint(d){
 let i=clamp(Math.floor((d-rings[0].d)/(rings[1].d-rings[0].d)),0,length-2)
 const a=rings[i],b=rings[i+1],f=clamp((d-a.d)/(b.d-a.d),0,1)
 return {u:a.u+(b.u-a.u)*f,v:a.v+(b.v-a.v)*f}
}
const place=()=>1+bots.filter(b=>b.d>dist).length
function opponents(dt,distanceStep){
 if(objective===1)bots.forEach((b,i)=>{
  const p=followPoint(b.d+6),lane=i?1.75:-1.75
  let u=p.u+lane,v=p.v+i*.9
  const hazard=hazards.find(a=>a.d>b.d&&a.d-b.d<11)
  if(hazard&&Math.abs(mineX(hazard)-u)<2.4&&Math.abs(hazard.v-v)<2)v+=v>6?-2.2:2.2
  b.bank=clamp((b.u-u)*.35,-.7,.7)
  b.u+=clamp(u-b.u,-dt*12,dt*12)
  b.v+=clamp(v-b.v,-dt*9,dt*9)
  const line=Math.hypot(p.u+lane-b.u,p.v-b.v)
  b.d+=dt*(speed()+.5+i*.6+(line<2?1.1:0)+sin(time*.96+i)*.36)
 })
 if(objective===2){
  const b=bots[0],p=followPoint(dist)
  b.bank=clamp((b.u-p.u)*8,-.68,.68)
  b.u=p.u;b.v=p.v;b.d=dist+13
  if(Math.hypot(x-p.u,y-p.v)<2.85)track+=distanceStep
 }
}
const tracking=()=>Math.round(100*track/max(1,raceEnd))
function statusText(){
 if(objective===1)return loc(25)+' '+place()+'/3'
 if(objective===2)return tracking()+'% / '+target+'%'
 if(objective===3)return '◆ '+hits+' / '+target
 if(objective===4)return Math.max(0,deadline-time).toFixed(1)+'s · '+hits+'/'+target
 return ''
}
function completed(){
 return objective===1?place()===1:objective===2?tracking()>=target:hits>=target&&(objective!==4||time<=deadline)
}
function rewardXP(win){
 xpGain=hits*3+collected*4+(win?75:0)
 xp+=xpGain
 if(win)trophies|=1|(objective===1?2:objective===2?4:objective===4?8:0)
 if(medals.slice(7).reduce((a,m)=>a+(m&1)+((m>>1)&1)+(m>>2),0)>=30)trophies|=16
}

// Gradient environment texture supplies sky and horizon highlights to painted metal.
const enamel=document.createElement('canvas');enamel.width=256;enamel.height=128
const ctx4=enamel.getContext('2d'),gradient=ctx4.createLinearGradient(0,0,0,128)
;['#93d6ff','#e6f9ff','#ffffff','#376d8f','#205571'].forEach((c,i)=>gradient.addColorStop([0,.4,.48,.54,1][i],c))
ctx4.fillStyle=gradient;ctx4.fillRect(0,0,256,128)
const envPaint=new T.CanvasTexture(enamel);envPaint.mapping=T.EquirectangularReflectionMapping;envPaint.colorSpace=T.SRGBColorSpace
red.envMap=envPaint;red.metalness=.34;red.roughness=.22;red.envMapIntensity=.91
mat(ink).metalness=.28;mat(ink).envMap=envPaint
for(let rare=0;rare<2;rare++){
 const g=group(plane),metal=new T.MeshStandardMaterial({color:rare?0xffb832:0xa2ecfa,metalness:.65,roughness:.19,envMap:envPaint})
 const neon=new T.MeshBasicMaterial({color:rare?0xff8036:0x50faff})
 obj(g,ball,metal,0,.04,-.17,.68,.38,2.92)
 obj(g,ball,red,0,.23,-.2,.54,.38,2.62)
 obj(g,ball,ink,0,.49,-.43,.37,.37,1.26)
 obj(g,ball,0x44bbfe,.1,.798,-.48,.18,.048,.72)
 for(const side of [-1,1]){
  let outline=rare?[[.2,-2.15],[1.27,-.4],[3.33,-1.62],[2.65,.32],[3.35,1.96],[1.08,1.13],[.28,2.37]]:[[.19,-2.01],[1.21,-.52],[3.38,.49],[2.96,1.68],[2.36,.8],[.72,1.7]]
  for(let [scale,c,h] of [[1,metal,-.08],[.96,ink,.01],[.82,red,.11]])swept(g,outline.map(([u,v])=>[side*u*scale,v*scale]),c,h,.048)
  const a=side*(rare?1.6:2.33)
  obj(g,ball,ink,a,.13,.31,.34,.34,1.66)
  obj(g,ball,metal,a,.28,.13,.31,.26,1.4)
  obj(g,ball,neon,a,.13,1.77,.235,.24,.52)
  obj(g,ball,metal,side*.74,.53,1.63,.083,.98,.54).rotation.set(.56,0,-side*.59)
  obj(g,ball,ink,side*.75,.53,1.66,.097,.81,.47).rotation.set(.56,0,-side*.59)
  if(!rare)obj(g,new T.TorusGeometry(.72,.085,8,20),neon,a,.15,.53).rotation.x=pi/2
  else swept(g,[[.2,-2.58],[1.48,-1.6],[.32,-1.69]].map(([u,v])=>[side*u,v]),metal,.16,.09)
 }
 batch(g);frames.push(g)
}
// Render a moving sun path and rippled sky reflections on the sea.
const clockSea={value:0}
ocean.onBeforeCompile=shader=>{
 shader.uniforms.swell=clockSea
 shader.vertexShader='varying vec3 wavePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwavePos=(modelMatrix*vec4(position,1.)).xyz;')
 shader.fragmentShader='varying vec3 wavePos;uniform float swell;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 uvW=wavePos.xz;
 float ripple=sin(uvW.y*3.+swell*1.5+sin(uvW.x*2.4))+0.55*sin(uvW.y*7.-swell*2.+uvW.x*2.);
 float farW=1.-smoothstep(-105.,-3.,uvW.y);
 float glint=exp(-abs(uvW.x+uvW.y*.12+ripple*1.2)*.26);
 outgoingLight=mix(outgoingLight,vec3(.48,.81,.99),.24*farW);
 outgoingLight+=vec3(1.,.84,.5)*glint*(.14+.96*smoothstep(.93,1.45,ripple));
 outgoingLight+=vec3(.14,.27,.29)*smoothstep(1.43,1.55,ripple);
 #include <opaque_fragment>`)
}
const vistas=Array.from({length:7},()=>group())
const litPane=new T.MeshBasicMaterial({color:0xffdd82}),icePane=new T.MeshBasicMaterial({color:0xa3f7ff})
for(let i=0;i<20;i++)for(let side of [-1,1]){
 let z=-i*7.5,u=side*(12.5+2*cos(i*3+side)),h=8+(17*i+side*3+4)%20
 // Prismatic spires and bronze suspension arches
 const fj=vistas[5],bridge=vistas[6]
 const hh=9+8*(1+sin(i*1.84+side))
 obj(fj,rock,0x164464,side*15,1,z,5,5,7)
 for(let j=0;j<3;j++){
  const cx=side*(12+j*2.3),height=hh*(.52+j*.22)
  obj(fj,cone,[0x0cbdbd,0x5a60c5,0x394996][j],cx,height*.45,z+j,2.35,height,2.8).rotation.z=-side*.12
  obj(fj,cone,icePane,cx+side*.64,height*.88,z+j,.47,height*.19,.53).rotation.z=-side*.12
 }
 obj(bridge,box,0x662c3d,side*12,1,z,4.2,2,7.6)
 if(i%3===0){
  obj(bridge,box,0xbf5232,side*11,9,z,2,20,2)
  obj(bridge,box,litPane,side*9.95,9,z,.18,18,1.3)
  obj(bridge,box,0x783449,side*5.45,16,z,11,1.4,2.2)
  obj(bridge,box,litPane,side*5.45,15.25,z,11,.15,1.3)
  obj(bridge,box,0xff9841,side*9,13.7,z,1,6,1.4).rotation.z=side*.79
 }
 const city=vistas[0]
 obj(city,box,i%2?0x265277:0x273958,u,h/2,z,4.6,h,5.7)
 obj(city,box,ink,u,h,z,3.7,1.3,4)
 for(let j=2;j<h;j+=2.3){
  obj(city,box,(j+i)%3<1?litPane:icePane,u-side*2.32,j,z,.06,.41,4.7)
  obj(city,box,0x598da1,u,j,z+2.86,3.9,.48,.04)
 }
 let peak=12+i%5*4
 obj(vistas[1],cone,0x556483,side*18,peak*.36,z,8,peak,9)
 obj(vistas[1],rock,0xcfeaff,side*18,peak*.83,z,5,5,6)
 obj(vistas[2],box,0x233753,side*10,6,z,1,15,7.55)
 obj(vistas[2],box,i%3?icePane:litPane,side*9.4,6,z,.16,12,.25)
 obj(vistas[2],box,ink,side*5,14,z,10.4,1.7,7.55)
 obj(vistas[2],box,icePane,side*5,13,z,10,.12,.22)
 obj(vistas[3],rock,i%2?0x544769:0x423951,side*15,6,z,6,14,7)
 obj(vistas[3],rock,0x463449,side*5,18,z,9,5,8)
 obj(vistas[3],cone,i%3?icePane:litPane,side*9,1,z,.55,4+i%4,.6).rotation.z=side*.28
}
vistas.forEach(batch)
const rainGeo=new T.BufferGeometry(),drops=new Float32Array(300*6)
for(let i=0;i<drops.length;i+=6){
 const u=rnd()*36-18,v=rnd()*20,z=8-rnd()*49
 drops.set([u,v,z,u+.05,v-.63,z+.14],i)
}
rainGeo.setAttribute('position',new T.BufferAttribute(drops,3))
const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xcef3ff,transparent:true,opacity:.46,depthWrite:false}))
rain.frustumCulled=false;scene.add(rain)
const crates=[],pads=[]
for(let i=0;i<6;i++){
 const pack=group(),pad=group()
 obj(pack,box,0xff7b11,0,0,0,1.9,1.9,1.9)
 for(let s of [-1,1]){
  obj(pack,box,ivory,s*.52,0,0,.18,2,2)
  obj(pack,box,ink,0,s*.73,0,1.97,.11,1.96)
  for(let j=0;j<2;j++)obj(pad,box,icePane,s*.87,.35-j*.78,0,2.02,.25,.28).rotation.z=-s*.46
 }
 batch(pack);batch(pad);crates.push(pack);pads.push(pad)
}
function scenery(){
 clockSea.value=time
 const home=mode==='menu',district=home?4:terrain
 vistas.forEach((g,i)=>{g.visible=district===i;g.position.z=dist%150})
 chunks.forEach(g=>g.visible=district===4)
 landmarks.forEach(g=>{if(district!==4)g.visible=false})
 rain.visible=!home&&weather>=2&&district!==2&&district!==3
 if(rain.visible){
  for(let i=0;i<drops.length;i+=6){
   let y0=(drops[i]/36+12+i*.733-time*15%20+20)%20
   drops[i+1]=y0;drops[i+4]=y0-.63
  }
  rainGeo.attributes.position.needsUpdate=true
 }
 const storm=weather===3&&!home
 sun.intensity=home?2.25:storm?1.15+.72*Math.pow(max(0,sin(time*1.28)),12):weather===2?1.56:2.3
 if(!home)scene.fog.density=weather===1?.026:storm?.021:weather===2?.017:.012
 for(let [i,b] of bots.entries()){
  b.g.visible=!home&&(objective===1||objective===2&&!i)&&b.d>dist-5
  b.g.position.set(b.u,b.v,dist-b.d);b.g.rotation.z=b.bank
 }
 let k=0
 for(const r of rings){
  let z=dist-r.d
  if(home||z>1||z< -94||k>=6||![1,3].includes(objective))continue
  let g=objective===1?pads[k]:crates[k]
  g.position.set(r.u,r.v,z);g.rotation.y=objective===1?0:time*.8;g.visible=true;k++
 }
 for(let i=0;i<6;i++){
  if(i>=k||objective!==1)pads[i].visible=false
  if(i>=k||objective!==3)crates[i].visible=false
 }
}

// Replay is a bounded in-memory sample stream, never a second simulation.
let film=[],playing=false,elapsed=0,cursor=0,finalPose,filmStep=.05
function pose(){
 return {time,dist,x,y,tx,ty,roll,pitch,boost,flash,impact,burst,bx,by,shield,sector,rings,hazards,pickups,sky:$('sky').style.background,sea:ocean.color.getHex(),taken:pickups.map(p=>p.got),robots:bots.map(b=>[b.u,b.v,b.d,b.bank])}
}
function restorePose(f){
 ;({time,dist,x,y,tx,ty,roll,pitch,boost,flash,impact,burst,bx,by,shield,sector,rings,hazards,pickups}=f)
 if(endless){$('sky').style.background=f.sky;ocean.color.setHex(f.sea)}
 f.taken.forEach((got,i)=>pickups[i].got=got)
 f.robots.forEach((p,i)=>{let b=bots[i];[b.u,b.v,b.d,b.bank]=p})
}
function record(){
 if(film.length&&time-film[film.length-1].time<filmStep)return
 if(film.length>=4800){film=film.filter((_,i)=>i%2===0);filmStep*=2}
 film.push(pose())
}
$('watch').onclick=()=>{
 if(film.length<2||playing)return
 $('fxLayer').textContent='';finalPose=pose();playing=true;cursor=0;elapsed=0;last=performance.now()
 $('panel').hidden=$('shade').hidden=true;$('cinema').hidden=false
 $('exitFilm').textContent=loc(22)
}
function stopFilm(){
 if(!playing)return
 playing=false;restorePose(finalPose);render()
 $('cinema').hidden=true;$('panel').hidden=$('shade').hidden=false
}
$('exitFilm').onclick=stopFilm
function projectFilm(dt){
 elapsed+=min(.12,dt)
 while(cursor+1<film.length&&film[cursor+1].time<=elapsed)cursor++
 if(cursor>=film.length-1){stopFilm();return}
 let a=film[cursor],b=film[cursor+1],f=clamp((elapsed-a.time)/(b.time-a.time),0,1)
 restorePose(a)
 time=elapsed;x+=f*(b.x-x);y+=f*(b.y-y);dist+=f*(b.dist-dist);roll+=f*(b.roll-roll)
 $('filmProgress').value=elapsed/film[film.length-1].time;render()
}
function finishFlight(state){
 $('watch').hidden=state==='pause'||film.length<2
 $('watch').textContent='▶  '+loc(21)
 $('xpText').textContent=state==='pause'?'':' +'+xpGain+' XP · '+rankLabel()
 $('panel').classList.toggle('celebrate',state==='win')
 if(state==='win'&&resolution!==1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(let i=0;i<38;i++){
  let c=document.createElement('i');c.style.cssText='left:'+i*47%100+'%;background:'+['#ffc43c','#73fce6','#ff8873','#fef4cd'][i%4]+';animation-delay:'+i*.024+'s'
  c.onanimationend=()=>c.remove();$('fxLayer').appendChild(c)
 }
 }
 if(!objective)return
 $('chapter').textContent=loc(objective)+' • '+txt[1]+' '+(level+1)
 let a=objective===2?tracking()+'%':objective===1?place()+'/3':hits+'/'+length
 let b=objective===4?deadline.toFixed(1)+'s':objective===2?target+'%':target
 $('stats').innerHTML=[a,fmt(points),b].map((n,i)=>'<div><bdi dir=ltr>'+n+'</bdi><small>'+[objective===1?loc(25):objective===2?loc(26):loc(36),w[12],w[13]][i]+'</small></div>').join('')
 if(state==='win')$('awards').firstElementChild.lastChild.textContent=loc(37)
}

const ads=setupAds()
displayResolution();menu();requestAnimationFrame(frame)
