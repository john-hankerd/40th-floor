'use strict'
// Pin positions are fractions of the same continuous shoreline on every device.
const lots=[
 [65,56.5,'Sunday dinner'],[34,49.4,'Sunset point'],[31,44.6,'Pool party'],
 [70,40.5,'Onsted lakefront'],[60,31.5,'Tiki nights'],[31,23.9,'Garden room'],
 [62,19.1,'Sailing club'],[34,14.3,'Family reunion'],[45,9.5,'The lodge']
]
const lakePan=document.getElementById('pan'),coast=document.getElementById('coast')
let zoomIndex=1,lakeGrab=null,suppressTap=false,shoreFocus=false,viewAnchor=null,viewSize=null
function lotPin(j){
 const [x,y,name]=lots[j.id],past=j.id<s.done.length,now=j.id===s.done.length
 const state=past?'built':now?'current':'later'
 const badge=now?'hammer':past?'check':'lock'
 return btn('lot:'+j.id,`<span class="lotNumber">${j.id+1}<i>${icon(badge)}</i></span>
 <span class="lotName">${name}${now?'<small id="deckState"></small>':''}</span>`,
 'lot '+state+(x>48?' rightLot':''),
 `id="lot${j.id}" style="left:${x}%;top:${y}%" aria-label="Deck ${j.id+1}, ${j.name}, ${past?'complete':now?'current':'locked'}"`)
}
function mapNav(){
 return `<div class="pack glass">
 ${btn('forest',icon('wood')+'<span id="matWood"></span>','','aria-label="Boards and forest"')}
 ${btn('mine',icon('ore')+'<span id="matOre"></span>','','aria-label="Ore and mine"')}
 ${btn('mine',icon('nail')+'<span id="matNails"></span>','','aria-label="Nails and forge"')}
 </div>
 <div class="magnify glass">${btn('zoom:1',icon('plus'),'','id="zoomIn" aria-label="Zoom in"')}
 ${btn('zoom:-1',icon('minus'),'','id="zoomOut" aria-label="Zoom out"')}</div>
 <nav id="travel" aria-label="Lake shortcuts">
 ${btn('supplies',icon('down')+'Supplies','glass travelKey','id="yardKey"')}
 ${btn('chop','Swing axe','gold','id="mainAct"')}
 ${btn('locate',icon('up')+'Deck','glass travelKey','id="deckKey"')}
 </nav>`
}
function paintMap(target='yard'){
 task=planTask()
 const glints=Array.from({length:26},(_,i)=>`<i class="shine" style="top:${2+i*13.6%36}%;left:${83+(i*9.9)%16}%;animation-delay:-${i*.37}s"></i>`).join('')
 $('places').innerHTML=glints+jobs.map(lotPin).join('')+stations()+stand()
 $('navigation').innerHTML=mapNav()
 resizeLake()
 if(target==='restore'&&viewAnchor)centerLake(viewAnchor[0],viewAnchor[1],false)
 else navigateLake(target,false)
 updateFocus()
 refreshTask()
 if(task)ready(task.p).catch(()=>{})
}
function lakeCenter(){
 return [(lakePan.scrollLeft+lakePan.clientWidth/2)/coast.offsetWidth,(lakePan.scrollTop+lakePan.clientHeight/2)/coast.offsetHeight]
}
function centerLake(x,y,smooth=true){
 lakePan.scrollTo({left:x*coast.offsetWidth-lakePan.clientWidth/2,top:y*coast.offsetHeight-lakePan.clientHeight/2,behavior:smooth&&!reduced.matches?'smooth':'instant'})
}
function resizeLake(){
 const w=lakePan.clientWidth,h=lakePan.clientHeight
 if(!w||!h)return
 const zoom=[1,1.25,1.6,2.1][zoomIndex]
 const width=w>=h?w*(1+Math.max(0,zoom-1.25)*.7):Math.max(w,Math.min(w*1.08,h*.52),Math.min(392,w*1.13))*zoom
 coast.style.width=Math.round(width)+'px'
 const height=Math.round(Math.max(w<h?1290:1150,h*1.72,width*(w<h?3:zoomIndex?2.24:1.86)))
 coast.style.height=height+'px'
 // Keep the lodge and its neighbors clear of the inventory on smaller screens.
 const top=document.querySelector('.pack').getBoundingClientRect().bottom
 const offset=Math.max(0,top+39-height*.095)
 for(let i=5;i<=8;i++)$('lot'+i).style.top=height*lots[i][1]/100+offset*(i-4)/4+'px'
 viewSize=[w,h,top,$('travel').getBoundingClientRect().top]
 $('zoomIn').disabled=zoomIndex===3
 $('zoomOut').disabled=zoomIndex===0
}
function changeZoom(d){
 const pos=lakeCenter(),yard=shoreFocus
 zoomIndex=clamp(zoomIndex+d,0,3)
 resizeLake()
 centerLake(pos[0],yard?1:pos[1],false)
 updateFocus()
}
function navigateLake(target,smooth=true){
 if(screen!=='map'){showMap(target);return}
 if(dialogKind)closeBox()
 if(target==='yard'){centerLake(.5,1,smooth);return}
 const id=target==='current'?Math.min(s.done.length,8):+target
 if(!lots[id])return
 const [x,y]=lots[id]
 // Center both the sign and the house without hiding the next stop in the road.
 const follow=coast.offsetWidth>lakePan.clientWidth*1.52 ? .8 : 0
 centerLake(.5+(x/100-.5)*follow,y/100+.018,smooth)
 // Several lots can share the same view at the north end of the lake.
 if(typeof target==='number'&&!reduced.matches){
  $('lot'+id).querySelector('.lotNumber').animate?.([
   {outline:'0 solid #ffdc6b',outlineOffset:'0px'},
   {outline:'4px solid #ffdc6b',outlineOffset:'3px',offset:.4},
   {outline:'1px solid #ffdc6b00',outlineOffset:'15px'}
  ],{duration:950,iterations:2,delay:smooth?300:0})
 }
}
function updateFocus(){
 if(screen!=='map'||!$('yardKey')||!viewSize)return
 const [w,h,top,bottom]=viewSize,height=coast.offsetHeight,scroll=lakePan.scrollTop
 shoreFocus=height-scroll-h<Math.min(125,h*.21)
 viewAnchor=lakeCenter()
 const id=Math.min(s.done.length,8)
 const target=clamp((lots[id][1]/100+.018)*height-h/2,0,height-h)
 const dy=target-scroll
 const centered=Math.abs(dy)<h*.15&&Math.abs(viewAnchor[0]-lots[id][0]/100)*coast.offsetWidth<w*.4
 for(let i=0;i<lots.length;i++){
  const marker=$('lot'+i),y=marker.offsetTop-scroll
  const alpha=clamp(Math.min(y-top-3,bottom-y-3)/25,0,1)
  marker.style.opacity=alpha
  marker.style.pointerEvents=alpha<.4?'none':''
 }
 const deck=$('deckKey')
 deck.dataset.a=centered&&!shoreFocus?'levels':'locate'
 put(deck,deck.dataset.a==='levels'?icon('more')+'All decks':icon(dy>0?'down':'up')+'Deck '+(id+1))
 put($('yardKey'),icon(shoreFocus?'boards':'down')+'Supplies')
 syncLakeAction()
}
function syncLakeAction(){
 const main=$('mainAct')
 if(!main||!main._task)return
 let [action,txt,ic]=main._task
 if(!shoreFocus){
  if(!task){action='portfolio';txt='My decks';ic='book'}
  else if(s.trade.work&&action!=='claim'){action='jobsite';txt='View build';ic='hammer'}
  else if(!s.trade.work&&action!=='assemble'){action='lot:'+task.j.id;txt='Deck '+(task.j.id+1)+' info';ic='hammer'}
 }
 main.dataset.a=action;put(main,icon(ic)+txt)
}
function showSupplies(){
 if(screen==='map'&&!shoreFocus){navigateLake('yard');return}
 if(screen!=='map'){showMap('yard');return}
 const a=s.trade
 popup('yard','Horseshoe Lake','Supply yard',
 kpis([[fmt(s.boards),'Boards'],[fmt(a.ore),'Ore'],[fmt(a.nails),'Nails']])+
 '<div class="choices">'+choice('forest','tree','Forest',rankOf(s,'forest').material.name+' · '+forestYield(s)+' boards per tree')+
 choice('mine','pick','Mine',rankOf(s,'mine').material.name+' · '+oreYield(s)+' ore per tap')+
 choice('orders','truck','Lake orders','Send goods for coins, XP and supplies')+
 choice('bench','hammer','Workbench','Make goods and pick up finished items')+
 choice('workshop','tools','Supply shop','Nails, equipment and furniture')+
 choice('mill','saw','Sawmill',a.owned.mill?a.stock+' boards ready':lvl(s).level<5?'Unlock at deck 5':'Available in the shop')+'</div>'+
 btn('yard','Back to trees','btn gold'))
}
function openLot(i){
 const j=jobs[i],t=tiers[i],active=i===s.done.length
 if(!j)return
 if(i<s.done.length){viewAnchor=lakeCenter();preview(s.done[i]);return}
 if(active&&s.trade.work){jobsite();return}
 const m=evaluate(readyPlan(j),j),ok=s.boards>=m.boards&&s.trade.nails>=t.nails
 const delay=spanTime(Math.round(t.build*(s.trade.owned.team?.8:1)))
 const status=active?ok?'Ready to build':('Gather '+[m.boards>s.boards?fmt(m.boards-s.boards)+' more boards':'',t.nails>s.trade.nails?fmt(t.nails-s.trade.nails)+' more nails':''].filter(Boolean).join(' and ')+'.'):'Finish deck '+i+' to unlock this job.'
 popup('lot','Deck '+(i+1)+' · '+j.owner,j.name,
 '<p>'+j.brief+'</p>'+kpis([[m.boards,'Boards'],[t.nails,'Nails'],[delay,'Build time']])+
 '<div class="info"><b>'+status+'</b><br>'+m.area+' ft² · '+t.unlock+'</div>'+
 '<div class="duo">'+btn('levels','All decks','btn secondary')+
 (active&&ok?btn('assemble',icon('hammer')+'Build deck','btn gold'):active?btn('yard',icon('down')+'Get supplies','btn gold'):btn('locate','Current deck','btn gold'))+'</div>',yards[j.yard])
}
lakePan.addEventListener('scroll',updateFocus,{passive:true})
lakePan.addEventListener('pointerdown',e=>{
 suppressTap=false
 if(e.pointerType!=='mouse'||e.button!==0)return
 lakeGrab={id:e.pointerId,x:e.clientX,y:e.clientY,left:lakePan.scrollLeft,top:lakePan.scrollTop}
})
window.addEventListener('pointermove',e=>{
 const g=lakeGrab
 if(!g||e.pointerId!==g.id||!(e.buttons&1))return
 const dx=e.clientX-g.x,dy=e.clientY-g.y
 if(!suppressTap&&Math.hypot(dx,dy)<6)return
 if(!suppressTap){
  lakePan.setPointerCapture(e.pointerId)
  lakePan.classList.add('dragging')
 }
 suppressTap=true
 lakePan.scrollTo(g.left-dx,g.top-dy)
})
function endPan(){lakeGrab=null;lakePan.classList.remove('dragging')}
window.addEventListener('pointerup',endPan)
window.addEventListener('pointercancel',endPan)
window.addEventListener('blur',endPan)
lakePan.addEventListener('click',e=>{if(suppressTap&&e.detail){e.preventDefault();e.stopPropagation()}suppressTap=false},true)
lakePan.addEventListener('keydown',e=>{
 if(e.key==='Home'||e.key==='End'){e.preventDefault();navigateLake(e.key==='Home'?8:'yard')}
})
window.addEventListener('resize',()=>{
 if(screen!=='map'||!viewSize||!viewAnchor||viewSize[0]===lakePan.clientWidth&&viewSize[1]===lakePan.clientHeight)return
 const [x,y]=viewAnchor
 resizeLake()
 centerLake(x,shoreFocus?1:y,false)
 updateFocus()
})
