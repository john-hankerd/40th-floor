'use strict'
// Each crew has its own workbench, finished goods, customers and truck.
const benchGoods={
 flower:{name:'Flower box',xp:0,seconds:15,needs:{boards:4},price:84,stars:12},
 chairs:{name:'Deck chair',xp:8,seconds:40,needs:{boards:10,nails:5},price:156,stars:18},
 table:{name:'Picnic table',xp:58,seconds:90,needs:{boards:18,nails:10},price:265,stars:26}
}
const tradeNames={boards:'Boards',ore:'Ore',nails:'Nails',flower:'Flower box',chairs:'Deck chair',table:'Picnic table'}
const tradeUnlocks=[[8,'Deck chairs'],[28,'Third workbench slot'],[58,'Picnic tables'],[100,'Fourth slot and faster truck']]
function setupMarket(p){
 if(p.market)return
 p.market={xp:0,trips:0,goods:{flower:0,chairs:0,table:0},rack:[],queue:[],truck:null,
  slots:[0,1,2].map(i=>({index:0,order:nextRequest(i,0,0),after:0})),swept:false}
}
function nextRequest(lane,index,xp){
 const lot=lane+3*(index%3),step=index%4
 let needs,coins,stars,seconds
 if(lane===0){
  const ore=[2,4,3,6][step]+(xp>=58?3:0)
  needs={ore};coins=22+ore*6;stars=8;seconds=12+step*2
 }else if(lane===1){
  const boards=[6,10,15,9][step],nails=[0,5,10,0][step]
  needs=nails?{boards,nails}:{boards};coins=25+boards*4+nails*2;stars=9+step;seconds=15+step*4
 }else{
  const k=xp>=58&&index%3===2?'table':xp>=8&&index%3!==0?'chairs':'flower'
  const recipe=benchGoods[k]
  needs={[k]:1};coins=recipe.price;stars=recipe.stars;seconds=20+step*4
 }
 return {needs,lot,coins,stars,seconds}
}
const benchSpace=p=>2+Number(p.market.xp>=28)+Number(p.market.xp>=100)
const deliveryTime=(p,order)=>Math.ceil(order.seconds*(p.market.xp>=100?.75:1))
const inventory=(p,k)=>k==='boards'?p.boards:k==='ore'||k==='nails'?p.trade[k]:p.market.goods[k]
const shortage=(p,needs)=>Object.keys(needs).find(k=>inventory(p,k)<needs[k])
function spendGoods(p,needs){
 if(shortage(p,needs))return false
 for(const [k,n] of Object.entries(needs)){
  if(k==='boards')p.boards-=n
  else if(k==='ore'||k==='nails')p.trade[k]-=n
  else p.market.goods[k]-=n
 }
 return true
}
function queueCraft(p,k,now){
 const m=p.market,r=benchGoods[k]
 if(!Object.hasOwn(benchGoods,k)||r.xp>m.xp||m.queue.length>=benchSpace(p)||!spendGoods(p,r.needs))return false
 m.queue.push({k,...timer(Math.max(now,m.queue.at(-1)?.end||0),r.seconds)})
 return true
}
function finishCrafts(p,now){
 const m=p.market,finished=[]
 while(m.queue.length&&m.queue[0].end<=now){
  const {k}=m.queue.shift()
  m.rack.push(k);finished.push(k)
 }
 return finished
}
function takeCrafts(p){
 const m=p.market
 if(!m.rack.length)return 0
 const n=m.rack.length
 for(const k of m.rack)m.goods[k]++
 m.rack.length=0
 return n
}
function replaceRequest(p,i,now){
 const m=p.market,slot=m.slots[i]
 if(!slot||slot.after>now||m.truck?.lane===i)return false
 slot.order=nextRequest(i,++slot.index,m.xp)
 slot.after=due(now,20)
 return true
}
function sendTruck(p,i,now){
 const m=p.market,slot=m.slots[i]
 if(!slot||slot.after>now||m.truck||!spendGoods(p,slot.order.needs))return false
 m.truck={...timer(now,deliveryTime(p,slot.order)),lane:i,order:slot.order}
 return true
}
function collectTruck(p,now){
 const m=p.market,t=m.truck
 if(!t||now<t.end)return null
 const {stars,coins}=t.order,oldXP=m.xp
 p.coins+=coins;m.xp+=stars;m.trips++
 const bonus=m.trips%3===0
 if(bonus){p.boards+=12;p.trade.nails+=10}
 const perks=tradeUnlocks.filter(([xp])=>oldXP<xp&&m.xp>=xp).map(x=>x[1])
 const slot=m.slots[t.lane]
 slot.order=nextRequest(t.lane,++slot.index,m.xp)
 slot.after=0;m.truck=null
 return {stars,coins,bonus,perks}
}
function requestCount(p,now){
 const m=p.market
 return m.slots.filter((slot,i)=>i!==m.truck?.lane&&slot.after<=now&&!shortage(p,slot.order.needs)).length
}
// Player-grown trees can take longer in exchange for more lumber. A planting keeps its type.
const treeKinds=p=>p.trade.species??=[0,0,0]
function treeChoice(p){
 return clamp(p.trade.seed||0,0,rankOf(p,'forest').level-1)
}
function plantingTime(p,kind=treeChoice(p)){return Math.round(lvl(p).grow*(1+kind*.5))}
function plantedYield(p,kind){return yieldWood(p)+kind*12}

