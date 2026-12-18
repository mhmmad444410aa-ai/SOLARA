'use strict'
function setupAds(){
 const api=location.origin==='https://appassets.androidplatform.net'?window.SolaraAds:null
 const labels=[
 ['إعلان','ضاعف العملات','تجربة لرحلة','إحياء','إنهاء الرحلة'],
 ['Watch ad','Double coins','Try for one flight','Revive','End flight'],
 ['Ver anúncio','Dobrar moedas','Testar por um voo','Reviver','Encerrar voo'],
 ['Реклама','Удвоить монеты','На один полёт','Возродиться','Завершить'],
 ['Reklam izle','İkiye katla','Bir uçuş dene','Canlan','Bitir']]
 let waiting=null,seq=0,run=0,revived=false,doubled=false,trial=null,due=false,watched=false
 let wins=Number.isInteger(saved.adWins)?clamp(saved.adWins,0,3):0
 const cover=$('adCover')
 function ready(slot){
  try{return !waiting&&!!api&&api.ready(slot)===true}catch{return false}
 }
 function offer(id,slot,label,enabled,apply){
  const b=$(id)
  b.hidden=!enabled||!ready(slot)
  b.onclick=null
  if(b.hidden)return
  b.textContent=labels[lang][0]+' · '+label
  b.onclick=()=>request(slot,apply)
 }
 function request(slot,apply){
  if(waiting)return
  if(!ready(slot))return apply(false)
  const id=++seq
  cover.hidden=false
  $('reviveAd').hidden=$('declineAd').hidden=true
  const timer=setTimeout(()=>window.solaraAdDone(id,false),90000)
  waiting={id,timer,apply,run}
  try{if(api.show(slot,id)!==true)window.solaraAdDone(id,false)}
  catch{window.solaraAdDone(id,false)}
 }
 window.solaraAdDone=(id,ok)=>{
  if(!waiting||waiting.id!==id)return
  const w=waiting;waiting=null;clearTimeout(w.timer);cover.hidden=true
  if(w.run===run)w.apply(ok===true)
 }
 function credit(n){
  coins+=n
  if(save())return true
  coins-=n;return false
 }
 function shop(){
  const selected=item,category=tab
  const valid=()=>!$('shop').hidden&&!$('catalog').hidden&&item===selected&&tab===category
  offer('coinsAd','COINS','+500 ◉',true,ok=>{
   if(valid()){if(ok)credit(500);preview(tab,item)}
  })
  offer('trialAd','TRIAL',labels[lang][2],!tab&&item>=4&&!owned[0][item],ok=>{
   if(ok&&valid()){trial=selected;menu();start()}
   else if(valid())shop()
  })
 }
 function crash(){
  if(revived||!ready('REVIVE'))return panel('lost')
  mode='crash';drag=null;keys.clear();cover.hidden=false
  const finish=ok=>{
   if(mode!=='crash')return
   cover.hidden=true;mode='fly'
   if(!ok)return panel('lost')
   revived=watched=damaged=true;life=1;shield=true;immunity=2;last=performance.now();hud()
   panel('pause')
  }
  $('declineAd').hidden=false
  $('declineAd').textContent=labels[lang][4]
  $('declineAd').onclick=()=>finish(false)
  $('reviveAd').hidden=false
  $('reviveAd').textContent=labels[lang][0]+' · '+labels[lang][3]
  $('reviveAd').onclick=()=>request('REVIVE',finish)
 }
 function result(state){
  const reward=earn
  $('doubleAd').hidden=true
  if(state!=='win'||!api)return
  wins=(wins+1)%4;due=wins===0&&!watched
  offer('doubleAd','DOUBLE',labels[lang][1]+' +'+reward,reward>0,ok=>{
   if(mode!=='win'||doubled)return
   due=false
   if(ok&&credit(reward)){
    doubled=true
    $('doubleAd').textContent='✓ +'+reward+' ◉'
    $('doubleAd').onclick=null
   }else $('doubleAd').hidden=true
  })
 }
 function next(go){
  if(mode!=='win'||!due)return go()
  due=false
  request('BREAK',()=>go())
 }
 function begin(){
  run++;revived=doubled=due=watched=false
  model(trial??air,trial===null?paint:equipped[trial]);trial=null
 }
 return {begin,crash,shop,result,next,get wins(){return wins}}
}
