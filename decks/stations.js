'use strict'
function levels(){
 popup('levels','Horseshoe Lake · '+s.done.length+' of 9 complete','Deck jobs',
 '<div class="list">'+jobs.map((j,i)=>{
  const t=tiers[i],active=i===s.done.length,built=s.done[i],time=active?buildingTime(s):Math.round(t.build*(s.trade.owned.team?.8:1))
  const m=evaluate(readyPlan(j),j)
  return `<div class="levelrow ${active?'today':''}"><b>${i+1}</b><span><strong>${j.name}</strong>
  <small>${built?built.area:m.area} ft² · ${m.boards} boards · ${t.nails} nails</small>
  <small>${t.unlock}</small></span>${built?btn('see:'+i,'View','btn slim secondary'):'<b>'+spanTime(time)+'</b>'}</div>`
 }).join('')+'</div>'+btn(s.trade.work?'jobsite':'close',s.trade.work?'See construction':'Back to lake','btn gold'))
}
function help(){
 popup('help','Horseshoe Lake','How to play',`
 <p><b>Cut and replant.</b> Tap a pine twice with the axe. Each tree gives ${yieldWood(s)} boards. Tap a stump to plant a new tree. At this level it grows in ${spanTime(lvl(s).grow)}.</p>
 <p><b>Make nails.</b> You start with enough for your first deck. From level 2, tap rocks in the mine. Forge each piece of ore into 10 nails.</p>
 <p><b>Build and collect.</b> Your crew designs the deck. Start construction, then return to the lake to work ahead. Tap Collect when it’s done to earn coins and level up.</p>
 <p><b>Spend your earnings.</b> Order supplies and tools at the shop. Add furniture to completed decks through My decks.</p>
 <p class="note">Timers keep running while you’re away. Use the same browser and device to pick up where you left off. Coins and costs are for gameplay.</p>
 <div class="duo">${btn('levels','See levels','btn secondary')}${btn('map','Back to lake','btn gold')}</div>`)
}
function countDown(end){
 return '<span class="countdown" data-until="'+end+'">'+leftAt(end)+'</span>'
}
function needOre(){
 const a=s.trade
 let demand=tiers[Math.min(8,s.done.length+(a.work?1:0))].nails
 return Math.max(0,Math.ceil((demand-a.nails-(a.forge?.qty||0)-(a.parcel?pack.count:0))/10))
}
function mine(){
 if(s.done.length<1)return levels()
 const a=s.trade
 popup('mine','Level '+lvl(s).level+' · '+(a.owned.pick?'Steel pickaxe':'Pickaxe'),'Iron mine',`
 <div class="quarry" role="group" aria-label="Tap rocks to mine iron">
 ${[0,1,2].map(i=>btn('strike:'+i,icon('pick'),'vein','aria-label="Mine rock '+(i+1)+'" id="rock'+i+'"')).join('')}</div>
 <div id="oreInfo" aria-live="polite"></div>
 <div class="stack" id="forgeActions"></div>${btn('close','Back to lake','btn secondary')}`)
 orePanel()
}
function orePanel(){
 const a=s.trade,l=lvl(s),amount=Math.min(12,a.ore),need=needOre()
 if(dialogKind!=='mine')return
 const missing=need-a.ore
 const line=a.ore===24?'Ore storage is full. Forge a batch of nails.':missing>0?'Tap the rocks for '+missing+' more piece'+(missing===1?'':'s')+' of ore.':need===0?(a.forge||a.parcel?'Enough nails are on the way.':'You have enough nails for the job.'):a.forge?'You have enough ore for the next batch.':'You have enough ore. Start the forge.'
 $('oreInfo').innerHTML='<b>'+line+'</b><div class="note">1 ore makes 10 nails · '+a.ore+' ore in storage · '+a.nails+' nails on hand</div>'
 $('forgeActions').innerHTML=a.forge?'<div class="info">Forging '+a.forge.qty+' nails · '+countDown(a.forge.end)+'</div>':
 btn('forge',icon('nail')+'Make '+(amount?10*amount:10)+' nails · '+spanTime(l.forge),'btn gold',!amount?'disabled':'')
 if(a.parcel)$('forgeActions').innerHTML+='<div class="note">20 nails on the way · '+countDown(a.parcel.end)+'</div>'
 for(let i=0;i<3;i++)$('rock'+i).disabled=a.ore>=24
}
function strike(i){
 if(dialogKind!=='mine')return
 const gain=mineIron(s)
 if(!gain)return
 const rock=$('rock'+i)
 hit(true);rock.classList.remove('crack');void rock.offsetWidth;rock.classList.add('crack')
 chip(rock,'+'+gain);save();orePanel()
}
function forge(){
 if(!forgeNails(s,Date.now()))return
 save();closeBox();refreshTask()
 tell('Forging '+s.trade.forge.qty+' nails · '+spanTime(lvl(s).forge))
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
  return '<div class="row"><span><strong>'+items[k][0]+'</strong><small>Install in '+spanTime(secs)+'</small></span>'+priceBtn('outfit:'+i+':'+k,cost)+'</div>'
 }).join('')
 const content=o?'<div class="info">'+items[o.k][0]+' installation · '+countDown(o.end)+'</div>':choices?'<div class="note">Pick an upgrade that fits this deck. Your crew installs it while you work on the next job.</div><div class="list">'+choices+'</div>':'<p>Every available upgrade is installed.</p>'
 popup('furnish',fmt(s.coins)+' coins · '+rec.name,'Deck upgrades',
 content+'<div class="duo">'+btn('see:'+i,'View deck','btn secondary')+btn('map','Back to lake','btn gold')+'</div>')
}
function install(i,k){
 if(!furnish(s,i,k,Date.now()))return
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
  else if(dialogKind==='mill')mill()
  else if(dialogKind==='furnish')furniture(decorIndex)
  else if(dialogKind==='review')review()
  else if(dialogKind==='portfolio')portfolio()
  else if(!dialogKind)tell(news.join(' · '),3500)
 }
 if(changed)save()
 if(dialogKind)for(const el of document.querySelectorAll('[data-until]'))el.textContent=leftAt(+el.dataset.until,now)
 if(screen==='map')refreshTask(now)
 if(screen==='site')updateSite(now)
}

