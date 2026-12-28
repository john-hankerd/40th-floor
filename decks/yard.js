'use strict'
// Trade is available from the yard, the build site, and the crew menu.
const spriteNames=['boards','ore','nails','flower','chairs','table','truck','coins','crate']
function goods(k){
 const n=spriteNames.indexOf(k)
 return `<i class="goods g-${k}" aria-hidden="true" style="background-position:${n%3*50}% ${Math.floor(n/3)*50}%"></i>`
}
let stockBack='',marketStamp='',receipt=null
function tradeNav(tab){
 return '<nav class="bizNav" aria-label="Lakeside trading">'+
  [['orders','Orders'],['bench','Workbench'],['workshop','Shop']].map(([k,name])=>
   btn(k,name,tab===k?'selected':'',tab===k?'aria-current="page"':'')).join('')+'</nav>'
}
function priceLine(order){
 return `<span class="pay">${goods('coins')}${order.coins} <b>+${order.stars} XP</b></span>`
}
function howMuch(k,n){
 const have=inventory(s,k)
 return `<span class="ingredient ${have>=n?'enough':'short'}">${goods(k)}
 <span>${tradeNames[k]}<b>${fmt(have)} / ${n}</b></span></span>`
}
const shoppingList=needs=>Object.entries(needs).map(([k,n])=>howMuch(k,n)).join('')
function getItemControl(missing,back){
 if(benchGoods[missing]){
  const job=s.market.queue.find(q=>q.k===missing)
  return btn('bench',s.market.rack.includes(missing)?'Pick up':job?'Ready in '+countDown(job.end):'Make it','goTrade')
 }
 const action=missing==='boards'?'forest':'mine'
 const label=action==='forest'?'Cut wood':missing==='ore'?'Mine ore':'Forge nails'
 return btn('source:'+back+':'+action,label,'goTrade')
}
function dispatchCard(slot,i,now){
 const m=s.market,o=slot.order,customer=jobs[o.lot],missing=shortage(s,o.needs)
 const away=m.truck?.lane===i
 if(slot.after>now)return `<div class="request waiting">${goods('crate')}New order in ${countDown(slot.after)}</div>`
 if(away)return ''
 const send=missing?getItemControl(missing,'orders'):m.truck?'<strong class="packed">'+icon('check')+' Ready</strong>':btn('deliver:'+i,'Send · '+spanTime(deliveryTime(s,o)),'goTrade primary','aria-label="Send order to '+customer.owner+' in '+spanTime(deliveryTime(s,o))+'"')
 return `<article class="request ${!missing?'filled':''}">
  <div class="customer"><b>${customer.owner}</b>${priceLine(o)}
   ${btn('passOrder:'+i,icon('undo'),'passOrder','aria-label="Pass on '+customer.owner+' order and replace in 20 seconds" title="New order in 20s"')}</div>
  <div class="orderLine"><div class="requirements">${shoppingList(o.needs)}</div>${send}</div>
 </article>`
}
function truckInfo(now){
 const m=s.market,t=m.truck
 const reward=3-m.trips%3
 const tip=reward===1?'Bonus crate on your next trip':reward+' deliveries until a bonus crate'
 if(t){
  const done=now>=t.end
  return `<div class="truckInfo away ${done?'arrived':''}">${goods(done?'crate':'truck')}<div>
  <strong>${done?'Truck returned':jobs[t.order.lot].owner}</strong>
  <small>${done?'Delivery complete':'Back in '+countDown(t.end)}</small>${priceLine(t.order)}</div>
  ${done?btn('truckPay','Collect','goTrade primary'):''}</div>`
 }
 if(receipt){
  const {stars,coins,bonus,perks}=receipt
  return `<div class="truckInfo arrived" role="status">${goods(bonus?'crate':'coins')}<div>
   <strong>+${coins} coins · +${stars} XP</strong>
   <small>${bonus?'Bonus! +12 boards and +10 nails':tip}</small>
   ${perks.length?'<b>'+perks.join(' and ')+' unlocked!</b>':''}</div></div>`
 }
 return `<div class="truckInfo">${goods('truck')}<div><strong>Truck ready</strong>
 <small>${tip}</small></div>${goods('crate')}</div>`
}
function nextPerk(){
 const m=s.market,next=tradeUnlocks.find(([xp])=>m.xp<xp)
 return `<div class="xpLine">${icon('star')} <b>${fmt(m.xp)} XP</b> ${next?next[1]+' at '+next[0]+' XP':'All workshop upgrades unlocked'}</div>`
}
function orderBoard(now){
 return truckInfo(now)+'<div class="requests">'+s.market.slots.map((r,i)=>dispatchCard(r,i,now)).join('')+
 '</div>'+nextPerk()+'<p class="bizNote">Sending uses your supplies. Tap the curved arrow to replace an order in 20 seconds.</p>'
}
function recipeCard(k){
 const m=s.market,r=benchGoods[k],locked=m.xp<r.xp
 const missing=shortage(s,r.needs)
 const make=locked?'<span class="needXP">'+icon('lock')+r.xp+' XP</span>':
  m.queue.length>=benchSpace(s)?'<span class="needXP">Full</span>':
  missing?getItemControl(missing,'bench'):btn('craft:'+k,'Make','goTrade primary','aria-label="Make '+r.name+' in '+spanTime(r.seconds)+'"')
 return `<article class="recipe ${locked?'blocked':''}">
 ${goods(k)}<div class="recipeWords"><strong>${r.name}</strong>
 <small>${spanTime(r.seconds)} · ${m.goods[k]} in stock</small>
 <div class="costs">${Object.entries(r.needs).map(([key,n])=>'<b class="'+(inventory(s,key)<n?'short':'')+'" title="'+n+' '+tradeNames[key]+'">'+goods(key)+n+' '+tradeNames[key].toLowerCase()+'</b>').join('')}</div>
 </div>${make}</article>`
}
function benchSlots(){
 const m=s.market
 const bins=Array.from({length:benchSpace(s)},(_,i)=>{
  const job=m.queue[i]
  return job?`<div class="slot loaded">${goods(job.k)}<small>${i?'Queued':countDown(job.end)}</small></div>`:'<div class="slot">'+icon('plus')+'<small>Open</small></div>'
 }).join('')
 const shelf=m.rack.length?btn('takeGoods',goods(m.rack[0])+'<strong>Collect '+m.rack.length+'</strong>','rack ready'):
  '<div class="rack">'+goods('crate')+'<strong>Pickup</strong></div>'
 return '<div class="benchSlots">'+bins+shelf+'</div>'
}
function benchPanel(){
 return benchSlots()+'<div class="requests">'+Object.keys(benchGoods).map(recipeCard).join('')+
 '</div><div class="benchStock">'+goods('boards')+fmt(s.boards)+' boards '+goods('nails')+fmt(s.trade.nails)+' nails</div>'+
 nextPerk()+'<p class="bizNote">Tap Make to queue a piece. Collect finished goods for orders or install them on a completed deck.</p>'
}
function marketPanel(tab){
 receipt=null;stockBack=''
 popup(tab,'Premier Deck Builders',tab==='orders'?'Lake orders':'Workbench',
  tradeNav(tab)+'<div id="bizContent"></div><div class="bizFoot">'+btn('close',screen==='site'?'Back to build':'Back to lake','btn secondary')+'</div>')
 renderMarket(Date.now(),true)
}
function renderMarket(now,force=false){
 if(!['orders','bench'].includes(dialogKind)||!$('bizContent'))return
 const m=s.market
 const sig=JSON.stringify([s.boards,s.trade.nails,s.trade.ore,m,m.slots.map(q=>now>=q.after),!!m.truck&&now>=m.truck.end])
 if(!force&&marketStamp===sig)return
 marketStamp=sig
 $('bizContent').innerHTML=dialogKind==='orders'?orderBoard(now):benchPanel()
}
function marketAction(a,v,x){
 const now=Date.now()
 if(a==='orders'||a==='bench'){marketPanel(a);return}
 if(a==='source'){
  stockBack=v
  if(x==='forest')forest();else mine()
  return
 }
 if(a==='trees'){chooseTrees();return}
 if(a==='plantType'){
  if(+v>=0&&+v<rankOf(s,'forest').level)s.trade.seed=+v
  save();forest();return
 }
 receipt=null
 finishCrafts(s,now)
 if(a==='craft'&&dialogKind==='bench')queueCraft(s,v,now)
 if(a==='takeGoods'&&dialogKind==='bench')takeCrafts(s)
 if(a==='passOrder'&&dialogKind==='orders')replaceRequest(s,+v,now)
 if(a==='truckPay'&&dialogKind==='orders')receipt=collectTruck(s,now)
 if(a==='deliver'&&dialogKind==='orders'&&sendTruck(s,+v,now)){
  save();closeBox()
  showDelivery()
  return
 }
 save()
 if(screen==='map'){hud();refreshTask(now)}
 renderMarket(now,true)
 if(a==='truckPay'&&receipt){
  const banner=document.querySelector('.truckInfo')
  if(!reduced.matches)banner?.animate([{transform:'scale(.94)'},{transform:'scale(1.02)'},{transform:'scale(1)'}],{duration:340})
 }
}
function chooseTrees(){
 const rank=rankOf(s,'forest'),seed=treeChoice(s)
 const rows=resources.forest.map((r,i)=>{
  const lock=i>=rank.level
  return btn('plantType:'+i,rankStamp('forest',r)+
  '<span><b>'+r.name+'</b><small>'+plantedYield(s,i)+' boards · '+spanTime(plantingTime(s,i))+'</small></span>'+
  '<strong>'+(lock?'Forest '+(i+1):i===seed?'Selected':'Choose')+'</strong>',
  'gradeRow'+(i===seed?' today':''),lock?'disabled':'')
 }).join('')
 popup('trees','Forest level '+rank.level,'Lake seedlings','<p>Choose what to plant on empty plots. Trees already growing stay the same.</p><div class="gradeList">'+rows+'</div>'+btn('forest','Back to forest','btn secondary'))
}


// A pickup travels the actual bends of the lake road, even when you pan away.
const lakeRoad=[[.42,.78],[.52,.765],[.63,.746],[.68,.723],[.705,.70],[.68,.676],[.63,.66],[.51,.644],[.38,.628],[.327,.61],[.34,.594],[.403,.58],[.506,.565],[.53,.551],[.51,.531],[.49,.518],[.52,.507],[.607,.493],[.647,.477],[.63,.454],[.56,.432],[.425,.412],[.294,.397],[.21,.377],[.194,.355],[.235,.34],[.38,.324],[.50,.315],[.535,.293],[.487,.273],[.4,.25],[.406,.224],[.38,.208],[.194,.19],[.079,.172],[.061,.145],[.11,.125],[.179,.108],[.254,.085],[.244,.07]]
const driveStops=[11,16,20,19,27,30,32,35,39]
let truckFrame=0
function yardStation(){
 return btn('orders','','dock','id="dock" aria-label="Lake orders"')+
 btn('orders',goods('truck'),'deliveryTruck','id="pickup" aria-label="Track my truck" hidden')
}
function showDelivery(){
 const t=s.market.truck
 if(screen==='map'){
  refreshTask()
  if(!shoreFocus)navigateLake('yard')
 }else if(screen==='site')showSiteOrders(Date.now())
 tell('On the way to '+jobs[t.order.lot].owner+' · '+leftAt(t.end),2100)
}
function driveTruck(){
 truckFrame=0
 const now=Date.now(),t=s.market.truck,car=$('pickup')
 if(!car||!t||screen!=='map'||now>=t.end||reduced.matches){
  if(car)car.hidden=true
  return
 }
 const stop=driveStops[t.order.lot],phase=clamp((now-t.start)/(t.end-t.start),0,1)
 const u=clamp(Math.min(phase,1-phase)/.46,0,1)*stop,idx=Math.min(stop-1,Math.floor(u))
 const f=u-idx,[x,y]=lakeRoad[idx],[x1,y1]=lakeRoad[idx+1]
 car.style.left=(x+(x1-x)*f)*100+'%'
 car.style.top=(y+(y1-y)*f)*100+'%'
 car.classList.toggle('westbound',(x1<x)!==(phase>.5))
 car.hidden=false
 truckFrame=requestAnimationFrame(driveTruck)
}
function showSiteOrders(now){
 const el=$('siteOrders'),t=s.market.truck
 if(!el)return
 put(el,goods('truck')+(t?now>=t.end?'Collect':leftAt(t.end,now):'Orders'))
}
function updateYard(now){
 const dock=$('dock')
 if(!dock)return
 const m=s.market,t=m.truck,ready=t&&t.end<=now,n=requestCount(s,now)
 const badge=ready?goods('coins'):!t&&n?'<b class="orderBadge">'+n+'</b>':''
 const label=ready?'Collect':t?leftAt(t.end,now):'Orders'
 put(dock,goods(t?'crate':'truck')+'<span>'+label+'</span>'+badge)
 dock.dataset.a=ready?'unload':'orders'
 dock.classList.toggle('arrived',!!ready)
 dock.setAttribute('aria-label',ready?'Collect delivery':t?'Truck returns in '+label:'Lake orders')
 const bench=$('tradeShop'),q=m.queue[0]
 const sub=m.rack.length?'Collect '+m.rack.length:q?leftAt(q.end,now):'Make · Shop'
 put(bench.lastElementChild,'Workbench<small>'+sub+'</small>')
 bench.classList.toggle('collectNow',m.rack.length>0)
 bench.dataset.a=m.rack.length?'shelve':'bench'
 bench.setAttribute('aria-label',m.rack.length?'Collect '+m.rack.length+' from workbench':'Workbench')
 const stand=$('stand')
 if(stand?.dataset.tip&&m.swept)delete stand.dataset.tip
 if(!m.swept&&stand&&!stand.dataset.tip){
  if(s.trade.plots.every(v=>v===-1))stand.dataset.tip='Swipe to plant'
  else if(s.trade.plots.every(v=>v>=0&&v<=now))stand.dataset.tip=s.trade.owned.chain?'Swipe to cut':'Swipe twice to cut'
 }
 if(!truckFrame&&t&&!ready&&!reduced.matches)driveTruck()
}
// Swipes work like a row of taps. One pass can only hit each plot once.
// Horizontal input is reserved on the three rows. Vertical scrolling still pans the lake.
let sweep=null,swipeClickUntil=0
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 swipeClickUntil=0
 const row=e.target.closest('#stand,.grove,.quarry')
 if(!row)return
 const box=row.getBoundingClientRect()
 const col=clamp(Math.floor((e.clientX-box.left)*3/box.width),0,2)
 const kind=row.id==='stand'?(s.trade.plots[col]===-1?'plant':'chop'):row.classList.contains('grove')?'wild':'strike'
 sweep={pointer:e.pointerId,row,kind,box,x:e.clientX,y:e.clientY,first:col,active:false,done:new Set()}
},true)
window.addEventListener('pointermove',e=>{
 const g=sweep
 if(!g||g.pointer!==e.pointerId)return
 const dx=Math.abs(e.clientX-g.x),dy=Math.abs(e.clientY-g.y)
 if(!g.active){
  if(Math.max(dx,dy)<9)return
  if(dy>dx){sweep=null;return}
  g.active=true;lakeGrab=null
  if(g.row.id==='stand'){s.market.swept=true;delete g.row.dataset.tip}
  if(g.row.isConnected)g.row.setPointerCapture(e.pointerId)
 }
 if(!g.row.isConnected||e.clientY<g.box.top-20||e.clientY>g.box.bottom+20)return
 const col=clamp(Math.floor((e.clientX-g.box.left)*3/g.box.width),0,2)
 for(let i=Math.min(g.first,col);i<=Math.max(g.first,col);i++){
  if(g.done.has(i))continue
  g.done.add(i)
  if(g.kind==='plant')plantPlot(i)
  if(g.kind==='chop')chopTree(i)
  if(g.kind==='wild')chopWild(i)
  if(g.kind==='strike')strike(i)
 }
},true)
function finishSweep(e){
 if(!sweep||e.pointerId!==sweep.pointer)return
 if(sweep.active){
  swipeClickUntil=performance.now()+500
  if(sweep.kind==='plant')tell(resources.forest[treeChoice(s)].name+' planted · '+spanTime(plantingTime(s))+' to grow',1500)
 }
 sweep=null
}
window.addEventListener('pointerup',finishSweep,true)
window.addEventListener('pointercancel',finishSweep,true)
window.addEventListener('blur',()=>{sweep=null})
document.addEventListener('click',e=>{
 if(e.detail&&performance.now()<swipeClickUntil&&e.target.closest('#stand,.grove,.quarry')){
  swipeClickUntil=0;e.stopImmediatePropagation();e.preventDefault()
 }
},true)


// Use the item's position when the action began, before rerendering the totals.
function flyGood(kind,from,to,pause=0){
 if(reduced.matches||!from||!to||!from.animate)return
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect()
 const x=a.left+a.width/2,y=a.top+a.height*.48,dx=b.left+b.width/2-x,dy=b.top+b.height/2-y
 const sheet=from.closest('#modal')
 const base=sheet?sheet.getBoundingClientRect():{left:0,top:0}
 const f=document.createElement('div')
 f.className='flyingItem';f.innerHTML=goods(kind)
 f.style.left=(x-base.left-20)+'px';f.style.top=(y-base.top-20+(sheet?.scrollTop||0))+'px'
 ;(sheet||document.body).append(f)
 const animation=f.animate([
  {transform:'scale(.55)',opacity:0},
  {transform:'translateY(-19px) scale(1.12)',opacity:1,offset:.18},
  {transform:`translate(${dx*.5}px,${dy*.5-50}px)`,opacity:1,offset:.54},
  {transform:`translate(${dx}px,${dy}px) scale(.5)`,opacity:.55}
 ],{duration:610,delay:pause,easing:'ease-in-out',fill:'both'})
 animation.onfinish=animation.oncancel=()=>f.remove()
}
function collectAtYard(a){
 if(screen!=='map')return
 const now=Date.now()
 if(a==='unload'){
  const reward=collectTruck(s,now)
  if(!reward)return
  const {stars,coins,perks,bonus}=reward
  const bank=document.querySelector('#top .stats button:last-child')
  flyGood('coins',$('dock'),bank)
  flyGood('coins',$('dock'),bank,105)
  if(bonus){
   flyGood('boards',$('dock'),$('matWood'),190)
   flyGood('nails',$('dock'),$('matNails'),265)
  }
  tell(['+'+coins+' coins · +'+stars+' XP',bonus?'+12 boards and +10 nails':'',...perks.map(name=>name+' unlocked!')].filter(Boolean).join(' · '),3800)
 }else{
  const rack=s.market.rack.slice()
  if(!takeCrafts(s))return
  rack.slice(0,3).forEach((k,i)=>flyGood(k,$('tradeShop'),$('dock'),i*80))
  tell(rack.length===1?benchGoods[rack[0]].name+' collected · Ready for orders':rack.length+' items in stock · Ready for orders')
 }
 save();hud();refreshTask(now)
}

