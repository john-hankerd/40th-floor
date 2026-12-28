'use strict'
// Durations are in seconds. Saves use absolute times so production continues offline.
const tiers=[
 // construction, planting, nails, forging, new feature
 [15,10,10,10,'Axe, iron mine and starter forge'],
 [45,20,20,10,'Larger forge · 120 nails per batch'],
 [120,45,30,20,'Chainsaw and nail deliveries'],
 [300,120,40,45,'Steel pickaxe'],
 [600,300,50,90,'Your own sawmill'],
 [1200,600,60,180,'Second building crew'],
 [1800,900,70,360,'Split-level decks'],
 [2700,1200,90,540,'Large outdoor kitchens'],
 [3600,1800,110,720,'The lodge terrace']
].map(([build,grow,nails,forge,unlock],i)=>({build,grow,nails,forge,unlock,id:i,level:i+1}))
const equipment={
 chain:{name:'Chainsaw',icon:'chain',level:3,cost:950,duration:30,desc:'One cut instead of two. Get 12 extra boards per tree.'},
 pick:{name:'Steel pickaxe',icon:'pick',level:4,cost:480,duration:60,desc:'Collect twice as much ore with each strike.'},
 mill:{name:'Sawmill',icon:'saw',level:5,cost:1750,duration:180,desc:'12 extra boards per tree, plus 24 boards every 5 minutes, up to 96 in storage.'},
 team:{name:'Second crew',icon:'people',level:6,cost:1250,duration:300,desc:'Finish future decks 20% faster.'}
}
const lvl=p=>tiers[Math.min(p.done.length,8)]
const due=(now,seconds)=>now+seconds*1000
const buildingTime=p=>Math.round(lvl(p).build*(p.trade.owned.team?.8:1))
const yieldWood=p=>24+(p.trade.owned.chain?12:0)+(p.trade.owned.mill?12:0)+Math.max(0,p.up.saw-1)*12
const woodCap=p=>96+24*p.up.truck
const millPeriod=300000
const pack={cost:160,count:20,duration:20}
const timer=(start,step)=>({start,end:due(start,step)})
// Work in each area counts independently, even after its products have been spent.
const resources={
 forest:[
  {name:'Pine',at:0,extra:0,tint:'#547e33'},
  {name:'Cedar',at:8,extra:1,tint:'#358179'},
  {name:'Maple',at:25,extra:2,tint:'#d55719'},
  {name:'White oak',at:55,extra:3,tint:'#b37e26'},
  {name:'Walnut',at:100,extra:4,tint:'#72412d'}
 ],
 mine:[
  {name:'Ironstone',at:0,ore:1,faster:0,tint:'#ab694b'},
  {name:'Limonite',at:10,ore:1,faster:10,tint:'#cb9126'},
  {name:'Goethite',at:30,ore:2,faster:10,tint:'#8c4527'},
  {name:'Hematite',at:60,ore:2,faster:20,tint:'#933c49'},
  {name:'Magnetite',at:100,ore:3,faster:25,tint:'#465a75'}
 ]
}
function rankOf(p,kind){
 const count=p.trade.totals[kind],list=resources[kind]
 let index=0
 while(list[index+1]&&count>=list[index+1].at)index++
 return {level:index+1,material:list[index],next:list[index+1],count}
}
const forgeSeconds=p=>Math.round(lvl(p).forge*(1-rankOf(p,'mine').material.faster/100))
const oreYield=(p,mat=rankOf(p,'mine').material)=>mat.ore*(p.trade.owned.pick?2:1)
function crewSetup(p,now=Date.now()){
 setupMarket(p)
 if(p.trade){
  p.trade.wildHits??=[0,0,0]
  p.trade.forgeQueue??=[]
  p.trade.totals??={forest:0,mine:0}
  return p.trade
 }
 const mill=p.up.saw>0
 // Old mill batches, lumber, levels, designs and upgrades stay with their crew.
 p.boards+=(p.mill?.qty||0)+(p.logs||0)*(8+4*p.up.saw)
 p.mill=null;p.logs=0
 return p.trade={
  plots:[0,0,0],hits:[0,0,0],planted:[0,0,0],ore:0,nails:p.done.length?0:10,
  owned:{mill},orders:{},stock:0,lastRun:now,work:null,forge:null,forgeQueue:[],wildHits:[0,0,0],parcel:null,decor:{},totals:{forest:0,mine:0}
 }
}
function plant(p,i,now){
 const a=p.trade
 if(a.plots[i]!==-1)return false
 treeKinds(p)[i]=treeChoice(p)
 a.plots[i]=due(now,plantingTime(p));a.planted[i]=now;a.hits[i]=0
 return true
}
function fell(p,i,now){
 const a=p.trade
 if(!(a.plots[i]>=0&&a.plots[i]<=now))return -1
 if(!a.owned.chain&&!a.hits[i]){a.hits[i]=1;return 0}
 a.hits[i]=0;a.plots[i]=-1
 const gain=plantedYield(p,treeKinds(p)[i]);p.boards+=gain;a.totals.forest++;return gain
}
// Forest species add to the tool bonuses. Lake pines still produce a full load.
const forestYield=(p,mat=rankOf(p,'forest').material)=>yieldWood(p)/12+mat.extra
function cutWild(p,i){
 const a=p.trade
 if(!Number.isInteger(i)||i<0||i>=a.wildHits.length)return 0
 if(!a.owned.chain&&!a.wildHits[i]){a.wildHits[i]=1;return 0}
 a.wildHits[i]=0
 const gain=forestYield(p)
 p.boards+=gain;a.totals.forest++
 return gain
}
function mineIron(p){
 const gain=oreYield(p)
 p.trade.ore+=gain;p.trade.totals.mine++
 return gain
}
const forgeLimit=p=>p.done.length?12:2
const queuedNails=a=>a.forgeQueue.reduce((sum,batch)=>sum+batch.qty,0)
function forgeNails(p,now){
 const a=p.trade
 if(!a.ore)return false
 const count=Math.min(a.ore,forgeLimit(p))
 const tail=a.forgeQueue.at(-1)||a.forge
 const batch={...timer(Math.max(now,tail?.end||0),forgeSeconds(p)),qty:10*count}
 if(a.forge)a.forgeQueue.push(batch)
 else a.forge=batch
 a.ore-=count;return true
}
function placeOrder(p,k,now){
 const a=p.trade,def=equipment[k]
 if(k==='nails'){
  if(lvl(p).level<3||a.parcel||p.coins<pack.cost)return false
  p.coins-=pack.cost;a.parcel=timer(now,pack.duration);return true
 }
 if(!def||lvl(p).level<def.level||a.owned[k]||a.orders[k]||p.coins<def.cost)return false
 p.coins-=def.cost;a.orders[k]=timer(now,def.duration)
 return true
}
const extrasShop={
 bench:[160,60],chairs:[220,120],table:[320,180],flower:[100,30],lights:[180,75],grill:[320,180],bar:[470,300],shade:[500,360],kitchen:[600,600]
}
function planAddition(rec,k){
 if(!extrasShop[k]||rec.plan.things[k])return null
 let p=copy(rec.plan),v=items[k]
 if(!v[3]){p.things[k]=[0,0];return p}
 // Keep furniture clear of the stairs and the owner's original walkway.
 const hasRoute=pathCheck(p).route.length>0
 for(const point of [v.slice(-2),[.78,.78],[.78,.35],[.23,.76],[.21,.22],[.87,.55],[.45,.18],[.65,.47]]){
  p.things[k]=point;settle(p)
  const m=pathCheck(p)
  if(!m.overlap.length&&(!hasRoute||m.route.length))return p
 }
 return null
}
function furnish(p,i,k,now,fromBench=false){
 const a=p.trade,rec=p.done[i]
 if(!rec||a.decor[i]||!extrasShop[k])return false
 const [price,secs]=extrasShop[k]
 if(fromBench?!(p.market.goods[k]>0):p.coins<price)return false
 const design=planAddition(rec,k)
 if(!design)return false
 if(fromBench)p.market.goods[k]--
 else p.coins-=price
 a.decor[i]={...timer(now,secs),k,plan:design}
 return true
}
function collectStock(p){
 let a=p.trade
 if(!a.owned.mill||!a.stock)return 0
 const gain=a.stock;p.boards+=gain;a.stock=0;return gain
}
function produce(p,now){
 const a=p.trade,news=[]
 if(finishCrafts(p,now).length)news.push('Collect your goods at the workbench')
 for(const [k,o] of Object.entries(a.orders)){
  if(o.end>now)continue
  if(k==='mill')a.lastRun=o.end
  a.owned[k]=true;delete a.orders[k]
  news.push(equipment[k].name+' ready')
 }
 if(a.owned.mill){
  const n=Math.floor((now-a.lastRun)/millPeriod)
  if(n>0){
   const before=a.stock
   a.stock=Math.min(woodCap(p),a.stock+n*24)
   a.lastRun+=n*millPeriod
   if(before<a.stock)news.push('Sawmill · '+a.stock+' boards ready')
  }
 }
 // Each batch has its own completion time, even across level changes and reloads.
 let nails=0
 if(a.forge&&now>=a.forge.end){
  nails=a.forge.qty
  let i=0
  while(i<a.forgeQueue.length&&a.forgeQueue[i].end<=now)nails+=a.forgeQueue[i++].qty
  a.forge=a.forgeQueue[i]||null
  a.forgeQueue.splice(0,i+1)
 }
 if(a.parcel&&now>=a.parcel.end){nails+=pack.count;a.parcel=null}
 if(nails){a.nails+=nails;news.push('+'+nails.toLocaleString('en-US')+' nails')}
 for(const [id,o] of Object.entries(a.decor)){
  if(o.end>now)continue
  const rec=p.done[id]
  if(rec){
    rec.plan=o.plan
    rec.furnished=(rec.furnished||[]).concat(o.k)
    if(o.k==='lights')rec.night=true
    news.push(items[o.k][0]+' installed · '+rec.name)
  }
  delete a.decor[id]
 }
 return news
}
function beginDeck(p,design,automatic,night,now){
 const a=p.trade,i=p.done.length,j=jobs[i]
 if(!j||a.work||a.nails<tiers[i].nails)return false
 const m=evaluate(design,j,p.up.crew)
 if(!m.valid||m.boards>p.boards||m.cost>m.pay)return false
 const old=p.drafts[i]
 if(automatic&&old&&JSON.stringify(old)!==JSON.stringify(startPlan(j))){
  const prior=evaluate(old,j)
  p.free.unshift({name:j.name+' draft',plan:copy(old),id:'free',night:false,area:prior.area,stars:0,boards:prior.boards,pay:0,cost:prior.cost})
 }
 const rec={id:i,name:j.name,plan:copy(design),night,stars:m.stars,area:m.area,boards:m.boards,cost:m.cost,pay:m.pay,nails:tiers[i].nails}
 a.nails-=rec.nails;p.boards-=rec.boards;delete p.drafts[i]
 a.work={...timer(now,buildingTime(p)),rec}
 return true
}
function collectDeck(p,now){
 const a=p.trade,w=a.work
 if(!w||w.end>now||w.rec.id!==p.done.length)return null
 p.done.push(w.rec);p.coins+=w.rec.pay-w.rec.cost
 a.work=null
 return w.rec
}
function clock(secs){
 const n=Math.max(0,Math.ceil(secs))
 if(n>=3600)return Math.floor(n/3600)+'h '+String(Math.floor(n/60)%60).padStart(2,'0')+'m'
 return n>=60?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):n+'s'
}
const leftAt=(end,now=Date.now())=>clock((end-now)/1000)
const spanTime=n=>n<60?n+'s':n%3600===0?n/3600+'h':Math.floor(n/60)+'m'+(n%60?' '+(n%60)+'s':'')

