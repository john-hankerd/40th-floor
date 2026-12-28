'use strict'
function levels(){
 popup('levels','Horseshoe Lake','Decks around the lake',
 '<div class="stops">'+jobs.map((j,i)=>{
  const t=tiers[i],active=i===s.done.length,built=s.done[i],time=Math.round(t.build*(s.trade.owned.team?.8:1))
  const m=evaluate(readyPlan(j),j)
  const state=built?'Built':active?s.trade.work?'Building':'Current deck':'Deck '+(i+1)
  return btn('goLot:'+i,`<span class="stopThumb" style="background-image:url(art/${yards[j.yard]}.webp)"><b>${i+1}</b></span>
  <span><small>${state} · ${built?built.area+' ft²':spanTime(time)}</small><strong>${j.name}</strong>
  <small>${built?built.boards:m.boards} boards · ${t.nails} nails</small></span>${icon(built?'check':active?'hammer':'lock')}`,'stop '+(active?'today':''),'aria-label="Find deck '+(i+1)+' on the map"')
 }).join('')+'</div>'+btn('yard',icon('down')+'Back to supplies','btn gold'))
 const current=$('sheet').querySelector('.today')
 if(current)$('modal').scrollTop=Math.max(0,current.offsetTop-$('modal').clientHeight/2)
}
function help(){
 popup('help','Horseshoe Lake','How to play',`
 <p><b>Explore the lake.</b> Scroll up the road for nine numbered decks and down for supplies. Tap a number to check a job or revisit a finished deck. The bottom shortcuts take you straight to your crew or supplies.</p>
 <p><b>Swipe to gather.</b> Sweep across a row of trees twice with your axe, then swipe the stumps to replant. Swipe across the rocks to mine the whole row. Taps work too.</p>
 <p><b>Load the truck.</b> Open Orders to see what the neighbors need. Send your supplies, then collect coins and XP when the truck returns. Every third trip earns 12 boards and 10 nails. You can pass on any order for free.</p>
 <p><b>Make goods.</b> Tap Make at the workbench to queue furniture. Collect finished pieces to send to neighbors or install on a deck for free when they fit. Deliveries unlock recipes and slots.</p>
 <p><b>Discover materials.</b> Each tree you fell counts toward your forest level. Each strike advances your mine. New woods yield more boards, and richer veins give extra ore or shorten forging time. Tap the material name to see all five levels.</p>
 <p><b>Cut and replant.</b> Tap a stump to plant. Open Forest to pick a seedling type. Pine grows fastest. Other trees grow more slowly and give more boards.</p>
 <p><b>Work ahead.</b> Tap Forest to cut smaller trees anytime, even when all three lake pines are growing. You can store as many boards, pieces of ore and nails as you like.</p>
 <p><b>Make nails.</b> Tap the rocks in the mine. Each piece of ore makes 10 nails. Start a batch or queue more while the forge runs. Your first deck comes with enough nails.</p>
 <p><b>Build and collect.</b> Your crew designs the deck. Keep cutting wood and mining during construction. Collect when it’s done to earn coins and level up.</p>
 <p><b>Spend your earnings.</b> Order supplies and tools at the shop. Add furniture to completed decks through My decks.</p>
 <p class="note">Timers keep running while you’re away. Use the same browser and device to pick up where you left off. Coins and costs are for gameplay.</p>
 <div class="duo">${btn('levels','See levels','btn secondary')}${btn('map','Back to lake','btn gold')}</div>`)
}
function countDown(end){
 return '<span class="countdown" data-until="'+end+'">'+leftAt(end)+'</span>'
}
function needOre(){
 const a=s.trade
 const demand=tiers[s.done.length+(a.work?1:0)]?.nails||0
 return Math.max(0,Math.ceil((demand-a.nails-(a.forge?.qty||0)-queuedNails(a)-(a.parcel?pack.count:0))/10))
}
// The two work areas share an inventory, a return button and the current job clock.
function stockFooter(other){
 return '<div id="stores" class="kpis" aria-live="polite"></div>'+
 '<div class="duo stockNav">'+(other==='mine'?btn('mine',icon('pick')+'Mine ore','btn secondary'):btn('forest',icon('tree')+'Cut wood','btn secondary'))+
 btn('close',screen==='site'?'Back to build':'Back to lake','btn','id="stockReturn"')+'</div>'
}
function stockTotals(){
 const a=s.trade
 put($('stores'),[[s.boards,'Boards'],[a.ore,'Ore'],[a.nails,'Nails']].map(([val,label])=>
  '<div><b>'+fmt(val)+'</b><small>'+label+'</small></div>').join(''))
 stockClock(Date.now())
}
function stockClock(now){
 const b=$('stockReturn'),w=s.trade.work
 if(!b)return
 const finished=w&&now>=w.end
 b.dataset.a=stockBack||(finished?'claim':'close')
 b.classList.toggle('gold',!!stockBack||!!finished)
 put(b,stockBack==='orders'?'Back to orders':stockBack==='bench'?'Workbench':finished?'Collect deck':screen==='site'?'Back to build':'Back to lake')
 put($('stockTime'),w?(finished?'Deck ready':'Building · '+leftAt(w.end,now)):s.done.length===jobs.length?'Lake complete':'Deck '+lvl(s).level)
}
function forest(){
 popup('forest','<span id="stockTime"></span>','Forest',`
 <div class="grove" role="group" aria-label="Cut forest trees for extra boards">
 ${[0,1,2].map(i=>btn('wild:'+i,'<canvas width="380" height="640"></canvas><span class="axe"></span>',
 'wild','aria-label="Cut forest tree '+(i+1)+'" id="wild'+i+'"')).join('')}</div>
 ${rankCard('forest')}<div id="forestInfo"></div>${stockFooter('mine')}`)
 forestPanel()
}
function forestPanel(){
 if(dialogKind!=='forest')return
 drawGrove(showRank('forest').level)
 const a=s.trade,chain=a.owned.chain
 for(let i=0;i<3;i++){
  const tree=$('wild'+i),hitOnce=!chain&&!!a.wildHits[i]
  tree.classList.toggle('notched',hitOnce)
  tree.setAttribute('aria-label',(hitOnce?'Finish cutting':'Cut')+' forest tree '+(i+1))
  put(tree.querySelector('.axe'),icon(chain?'chain':'axe'))
 }
 const hint=chain?'Swipe once':a.wildHits.some(Boolean)?'Swipe again':'Swipe twice'
 const seed=treeChoice(s)
 put($('forestInfo'),'<b>'+hint+' or tap for '+forestYield(s)+' boards per tree.</b>'+
  btn('trees',icon('extras')+'Seedlings · '+resources.forest[seed].name+' · '+spanTime(plantingTime(s,seed))+' ›','seedChoice'))
 stockTotals()
}
function chopWild(i){
 if(dialogKind!=='forest')return
 const tree=$('wild'+i)
 if(!tree)return
 const gain=cutWild(s,i)
 hit(true)
 tree.classList.remove('swing','timber')
 void tree.offsetWidth
 tree.classList.add(gain?'timber':'swing')
 chip(tree,gain?icon('wood')+'+'+gain:'1 / 2')
 if(gain)flyGood('boards',tree,$('stores').children[0])
 save();forestPanel();refreshTask()
}
function mine(){
 popup('mine','<span id="stockTime"></span>','Iron mine',`
 <div class="quarry" role="group" aria-label="Tap rocks to mine iron">
 ${[0,1,2].map(i=>btn('strike:'+i,icon('pick'),'vein','aria-label="Mine rock '+(i+1)+'" id="rock'+i+'"')).join('')}</div>
 ${rankCard('mine')}<div id="oreInfo"></div>
 <div class="stack" id="forgeActions"></div>${stockFooter('forest')}`)
 orePanel()
}
function orePanel(){
 if(dialogKind!=='mine')return
 const a=s.trade,amount=Math.min(forgeLimit(s),a.ore),need=needOre(),queued=queuedNails(a)
 const vein=showRank('mine')
 document.querySelector('.quarry').style.setProperty('--mineral',vein.material.tint)
 const missing=need-a.ore
 const line=stockBack?'Tap or swipe the rocks to gather ore.':missing>0?'Swipe for '+missing+' more piece'+(missing===1?'':'s')+' of ore.':
  need>0?'You have enough ore for the deck.':'Swipe or tap rocks to stockpile ore.'
 const note=(a.owned.pick?'Steel pickaxe':'Pickaxe')+' · '+oreYield(s)+' ore per tap · 10 nails per ore'
 put($('oreInfo'),'<b>'+line+'</b><div class="note">'+note+'</div>')
 const status=a.forge?'<div class="batch">Forging '+fmt(a.forge.qty)+' nails · '+countDown(a.forge.end)+(queued?' · '+fmt(queued)+' queued':'')+'</div>':''
 const order=a.parcel?'<div class="note">20 nails on the way · '+countDown(a.parcel.end)+'</div>':''
 const label=(a.forge?'Queue ':'Make ')+(amount?10*amount:10)+' nails · '+spanTime(forgeSeconds(s))
 put($('forgeActions'),btn('forge',icon('nail')+label,'btn gold',!amount?'disabled':'')+status+order)
 stockTotals()
}
function strike(i){
 if(dialogKind!=='mine')return
 const gain=mineIron(s)
 const rock=$('rock'+i)
 hit(true);rock.classList.remove('crack');void rock.offsetWidth;rock.classList.add('crack')
 chip(rock,'+'+gain);flyGood('ore',rock,$('stores').children[1]);save();orePanel();refreshTask()
}
function forge(){
 if(dialogKind!=='mine'||!forgeNails(s,Date.now()))return
 save();orePanel();refreshTask()
}
const priceBtn=(action,cost)=>btn(action,icon('coin')+fmt(cost),'btn slim gold',s.coins<cost?'disabled':'')
function workshop(){
 let a=s.trade,l=lvl(s).level
 const gear=Object.entries(equipment).map(([key,x])=>{
  const pending=a.orders[key],owned=a.owned[key],locked=l<x.level&&!owned
  const action=owned?'<strong class="good">Owned</strong>':locked?'<b>Lv '+x.level+'</b>':pending?countDown(pending.end):priceBtn('order:'+key,x.cost)
  return `<div class="row gear">${icon(x.icon)}<span><strong>${x.name}</strong>
   <small>${x.desc}${owned||locked||pending?'':' · '+spanTime(x.duration)}</small></span>${action}</div>`
 }).join('')
 popup('workshop','Level '+l+' · '+fmt(s.coins)+' coins','Supply shop',`
 ${tradeNav('workshop')}
 <div class="list">
 <div class="row gear">${icon('nail')}<span><strong>Box of 20 nails</strong><small>Delivery in 20 seconds</small></span>${a.parcel?countDown(a.parcel.end):l<3?'<b>Lv 3</b>':priceBtn('order:nails',pack.cost)}</div>
 ${gear}</div>
 ${a.owned.mill?btn('mill',icon('saw')+'Visit sawmill · '+a.stock+' boards','btn secondary'):''}
 ${s.done.length?btn('furnish:'+(s.done.length-1),'Furnish my latest deck','btn secondary'):''}
 ${btn('close',screen==='map'?'Back to lake':'Back to deck','btn')}`)
}
function mill(){
 const a=s.trade
 if(!a.owned.mill)return workshop()
 popup('mill','Horseshoe Lake','Your sawmill',
 kpis([[a.stock+' / '+woodCap(s),'Stock'],[yieldWood(s),'Boards per tree'],[s.boards,'Your boards']])+
 '<p>The mill stacks 24 boards every 5 minutes, even while you’re away.</p><div class="info">'+(a.stock>=woodCap(s)?'Storage full. Collect boards to keep the saw running.':'Next batch in '+countDown(a.lastRun+millPeriod))+'</div>'+
 btn('takeStock','Collect '+a.stock+' boards','btn gold',a.stock?'':'disabled')+btn('close','Back','btn secondary'),'mill')
}
function takeStock(){
 let gain=collectStock(s)
 if(!gain)return
 save();closeBox();hud();refreshTask()
 if(screen==='edit')updateInfo()
 tell('+'+gain+' boards from your mill')
}
function order(k){
 if(!placeOrder(s,k,Date.now()))return
 save();hud();refreshTask();workshop()
}
function furniture(i){
 const rec=s.done[i],o=s.trade.decor[i]
 if(!rec)return
 decorIndex=i
 let choices=Object.entries(extrasShop).filter(([k])=>!rec.plan.things[k]).map(([k,[cost,secs]])=>{
  let fits=planAddition(rec,k)
  if(!fits)return ''
  const fromStock=s.market.goods[k]?btn('useCraft:'+i+':'+k,goods(k)+'Use mine','btn slim secondary'):''
  return '<div class="row"><span><strong>'+items[k][0]+'</strong><small>Install in '+spanTime(secs)+'</small></span>'+fromStock+priceBtn('outfit:'+i+':'+k,cost)+'</div>'
 }).join('')
 const content=o?'<div class="info">'+items[o.k][0]+' installation · '+countDown(o.end)+'</div>':choices?'<div class="note">Pick an upgrade that fits this deck. Your crew installs it while you work on the next job.</div><div class="list">'+choices+'</div>':'<p>Every available upgrade is installed.</p>'
 popup('furnish',fmt(s.coins)+' coins · '+rec.name,'Deck upgrades',
 content+'<div class="duo">'+btn('see:'+i,'View deck','btn secondary')+btn('map','Back to lake','btn gold')+'</div>')
}
function install(i,k,fromBench=false){
 if(!furnish(s,i,k,Date.now(),fromBench))return
 save();hud();furniture(i)
}
function tick(){
 const now=Date.now()
 let changed=false
 for(let p of db.profiles){
  const news=produce(p,now)
  if(!news.length)continue
  changed=true
  if(p!==s)continue
  if(screen==='album'&&savedRec&&p.done.includes(savedRec)){
    plan=copy(savedRec.plan);night=savedRec.night;previewUI()
  }
  if(dialogKind==='workshop')workshop()
  else if(dialogKind==='mine')orePanel()
  else if(dialogKind==='forest')forestPanel()
  else if(dialogKind==='mill')mill()
  else if(dialogKind==='furnish')furniture(decorIndex)
  else if(dialogKind==='review')review()
  else if(dialogKind==='portfolio')portfolio()
  else if(!dialogKind)tell(news.join(' · '),3500)
 }
 if(changed)save()
 renderMarket(now)
 if(screen==='site')showSiteOrders(now)
 if(dialogKind==='mine'||dialogKind==='forest')stockClock(now)
 if(dialogKind)for(const el of document.querySelectorAll('[data-until]'))el.textContent=leftAt(+el.dataset.until,now)
 if(screen==='map')refreshTask(now)
 if(screen==='site')updateSite(now)
}

