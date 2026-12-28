'use strict'
const $=id=>document.getElementById(id)
const paths={
 axe:'M3 21L15 5l2 1L5 22z M11 3l3-2 7 6 2 6-7 3-1-5-7-5z',
 hammer:'M4 4l7-1 5 4 2-1 3 3-5 5-3-3 1-2-3-3-7 1z M11 8L2 18l3 3 9-10',
 menu:'M4 6H20 M4 12H20 M4 18H20',
 saw:'M12 2l2 3 4-1v4l4 1-2 4 2 3-4 1-1 4-4-2-3 3-2-4-4 1v-4l-3-2 3-3-2-3 4-1 1-4 3 2z M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 tools:'M4 2l5 4-2 2-5-4 1-2z M7 7l12 13 M17 16l3 3-2 2-3-3 M10 14l-7 7-1-3 7-7 M13 9l2-2a5 5 0 0 1 6-5l-4 4 2 2 4-3a5 5 0 0 1-6 6l-2 2',
 home:'M3 10l9-8 9 8v11H3z M9 21v-8h6v8',
 book:'M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1z M12 5v16',
 shape:'M3 10h10V4h8v16H3z',
 boards:'M2 10l7-6h13l-7 6z M2 10v4h13l7-6V4 M15 10v4 M2 17v2h13l7-6v-1 M15 19v-2',
 rails:'M2 5h20M3 18h18M4 4v17M20 4v17M8 5v13M12 5v13M16 5v13',
 extras:'M12 20v-9Q12 3 22 3Q22 13 12 13 M12 16Q2 16 2 6Q12 6 12 16 M5 20H19',
 preview:'M1 12Q12-4 23 12Q12 28 1 12z M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M20 15A9 9 0 0 1 9 3a9.1 9.1 0 1 0 11 12z',
 undo:'M3 10h11a6 6 0 0 1 0 12H9 M9 4l-6 6 6 6',
 trophy:'M6 3h12v6q0 7-6 7t-6-7z M6 5H2q0 8 5 8 M18 5h4q0 8-5 8 M12 16v5m-5 0h10',
 star:'M12 2l3 7 7 .5-5.5 4.8L18 22l-6-4-6 4 1.5-7.7L2 9.5 9 9z',
 checklist:'M7 4H4v18h16V4h-3 M8 2h8v5H8z M8 14l3 3 5-6',
 cross:'M5 5l14 14 M5 19L19 5',check:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M8 12l3 3 5-6',
 open:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',plus:'M4 12h16 M12 4v16',minus:'M4 12h16',
 tree:'M12 2l-6 8h3l-5 6h3l-4 4h18l-4-4h3l-5-6h3z M12 20v3',
 film:'M3 5h5l2-2h4l2 2h5v16H3z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 more:'M3 7l6-4 6 4 6-4v14l-6 4-6-4-6 4z M9 3v14 M15 7v14',
 width:'M3 12h18 M8 7l-5 5 5 5 M16 7l5 5-5 5',height:'M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5',
 music:'M3 9h4l6-5v16l-6-5H3z M17 8q4 4 0 8 M20 5q6 7 0 14',
 people:'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M2 21q0-7 7-7t7 7 M16 5q6 3 0 7 M18 15q4 0 4 6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2 M12 17v.15',
 screen:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5',
 path:'M4 18q-3-8 7-6t8-6 M7 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
}
function icon(k){
 if(k==='wood')return '<svg viewBox="0 0 40 32" aria-hidden="true"><g stroke="#74411b" stroke-width="1.2" stroke-linejoin="round">'+[10,5,0].map((y,i)=>`<g transform="translate(${i===1?0:2} ${y})"><path d="M1 11L19 2l17 2-19 10Z" fill="#ffe5a4"/><path d="M1 11v6l16 3v-6Z" fill="#c58145"/><path d="M17 14l19-10v5L17 20Z" fill="#edb469"/><path d="M5 12l18-9M10 13l18-9" stroke="#b67836" stroke-width=".8"/></g>`).join('')+'</g></svg>'
 if(k==='coin')return '<svg viewBox="0 0 34 32" aria-hidden="true">'+[12,7,2].map(y=>`<g transform="translate(2 ${y})" stroke="#965010" stroke-width="1"><path d="M1 7v4a14 6 0 0 0 28 0V7" fill="#d88b10"/><ellipse cx="15" cy="7" rx="14" ry="6.4" fill="#ffda51"/><ellipse cx="15" cy="7" rx="11" ry="4.5" fill="#ffbc27" stroke="#fff18b"/></g>`).join('')+'</svg>'
 return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]||paths.star}"/></svg>`
}
const fmt=n=>n.toLocaleString('en-US'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function btn(a,name,cls='btn',more=''){return `<button type="button" data-a="${a}" class="${cls}" ${more}>${name}</button>`}
function round(a,ic,name,disabled=false){return btn(a,icon(ic),'round',`aria-label="${name}" title="${name}" ${disabled?'disabled':''}`)}
function choice(a,ic,name,sub){return btn(a,icon(ic)+`<span>${name}<small>${sub}</small></span>`,'choice')}
function kpis(arr){return '<div class="kpis">'+arr.map(([a,b])=>`<div><b>${a}</b><small>${b}</small></div>`).join('')+'</div>'}
function goal(name,ok){return `<div class="goal ${ok?'good':''}">${icon(ok?'check':'open')}${name}</div>`}
const SAVE='premier.horseshoe.v1'
let storeOK=true,db
try{db=JSON.parse(localStorage.getItem(SAVE))}catch{}
if(!db?.profiles?.length)db={profiles:[fresh()],index:0,sound:true}
let s=db.profiles[db.index]
let screen='map',mode='',job,plan,tab='',sub='',undo=[],night=false,compare=false,walk=false,drag=null,metrics,building=false,lock=false,dialogKind='',savedRec=null,revision=0
const tall=matchMedia('(max-aspect-ratio:9/10)'),reduced=matchMedia('(prefers-reduced-motion:reduce)')
function save(){try{localStorage.setItem(SAVE,JSON.stringify(db));storeOK=true}catch{storeOK=false}}
let msgTimeout
function tell(t,n=3000){clearTimeout(msgTimeout);$('message').textContent=t;msgTimeout=setTimeout(()=>$('message').textContent='',n)}
let audio
function hit(deep=false){
 if(!db.sound)return
 try{
  audio=audio||new AudioContext()
  if(audio.state==='suspended')audio.resume()
  let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
  o.type='triangle';o.frequency.setValueAtTime(deep?193:540,t);o.frequency.exponentialRampToValueAtTime(deep?54:230,t+.055)
  g.gain.setValueAtTime(deep?.18:.053,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.1)
 }catch{}
}
function popup(kind,kicker,title,html,picture='',wide=false){
 let m=$('modal'),old=dialogKind===kind?m.scrollTop:0
 dialogKind=kind
 m.className=wide?'wide':''
 $('sheet').innerHTML=`<div class="modalhead"><span class="eyebrow">${kicker}</span><h2 id="mt">${title}</h2>${btn('close',icon('cross'),'close','aria-label="Close"')}</div>${picture?'<img class="fullimage" src="art/'+picture+'.webp" alt="">':''}<div class="body">${html}</div>`
 if(!m.open)m.showModal()
 m.scrollTop=old
}
function closeBox(){dialogKind='';$('modal').close()}
$('modal').addEventListener('cancel',()=>dialogKind='')
$('modal').onclick=e=>{if(e.target===$('modal'))closeBox()}
function hud(){
 const free=mode==='free'||mode==='week'
 $('top').innerHTML=btn(screen==='map'?'menu':'map','<img src="art/mark.webp" alt="Premier Deck Builders LLC">','mark','aria-label="'+(screen==='map'?'Game menu':'Return to lake')+'"')+
 `<div class="group"><div class="stats">${btn(free?'brief':'mill',icon('wood')+'<span id="stock">'+(free?'∞':s.boards)+'</span><span class="wordboards">boards</span>','','aria-label="'+(free?'Design rules':'Boards and sawmill')+'"')}${btn(free?'brief':'workshop',icon('coin')+(mode==='free'?'∞':fmt(mode==='week'?job.budget:s.coins)),'','aria-label="'+(free?'Design rules':'Coins and workshop')+'"')}</div>${screen==='map'?round('menu','menu','Game menu'):round('map','more','Return to lake')}</div>`
}
function showMap(){
 if(building)return
 closeBox();revision++;screen='map';mode='';job=plan=drag=null;walk=false
 document.body.className='';$('map').hidden=false;$('designer').hidden=true;$('message').textContent=''
 hud();paintMap()
}
function paintMap(){
 task=planTask();turn=0
 const t=tall.matches,n=s.done.length,next=n<9,idx=n%4
 const xy=t?[[75,30],[32,25],[20,17],[13,10]]:[[67.5,29],[41,24],[25,21],[18,16]]
 let [x,y]=xy[idx];if(!t&&idx===3){x=20;y=19}
 if(t&&idx===2)x=34; if(t&&idx===3){x=47;y=17}
 if(t)x=Math.min(x,66);else if(idx===3)y=24
 if(n===8){x=t?61:59;y=t?37:33}
 let [cx,cy]=t?[75,30]:[67.5,29]
 const outline=t?'M54,39 Q51,32 69,30 T98,35 L95,42 Q79,46 54,39Z':'M47,51 C43,49 56,39 60,37 L69,32 Q78,35 77,43 C76,48 70,56 60,56 Z'
 let shine=Array.from({length:17},(_,i)=>`<i class="shine" style="top:${t?5+i*17%16:3+i*11%18}%;left:${t?37+i*23%54:52+i*23%44}%;animation-delay:-${i*.47}s"></i>`).join('')
 let markers=s.done.map((rec,i)=>{
  const [xx,yy]=xy[i%4],shift=i<4?0:t?5:4
  return btn('see:'+i,icon('star'),'glass ribbon',`style="left:${xx+shift-2}%;top:${yy+3+(i>=4?3:0)}%" title="${jobs[i].name}" aria-label="View ${jobs[i].name}"`)
 }).join('')
 let pin=`<span class="drop"><svg viewBox="0 0 44 62" aria-hidden="true"><defs><linearGradient id="pinfill" x2=".3" y2="1"><stop stop-color="#fcbe2d"/><stop offset="1" stop-color="#b26100"/></linearGradient></defs><path d="M22 60C19 44 1 35 1 22a21 21 0 0 1 42 0C43 36 26 44 22 60Z" fill="url(#pinfill)" stroke="#fff5bc" stroke-width="2"/><circle cx="22" cy="22" r="17.5" fill="#855409"/></svg>${icon('hammer')}</span><span class="glass">Deck</span>`
 $('places').innerHTML=shine+markers+
 (next?`<svg id="sel" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${outline}" transform="translate(${x-cx},${y-cy})" vector-effect="non-scaling-stroke"/></svg>`+btn('chop',pin,'jobpin',`id="sitepin" style="top:${y}%;left:${x}%"`)+stand():
 '<div class="lumber glass">'+btn('portfolio','My decks','btn')+btn('newlake','Play again','big gold')+'</div>')
 if(next){
  document.querySelectorAll('.pine canvas').forEach((c,i)=>c.getContext('2d').drawImage(drawPine(i),0,0))
  refreshTask()
  ready(task.p).catch(()=>{})
 }
}
tall.addEventListener('change',()=>{if(screen==='map')paintMap()})
function menu(){
 popup('menu','Premier Deck Builders','Horseshoe Lake',`<div class="choices">
 ${choice('map','axe','Back to the lake','Cut trees and build decks')}
 ${s.done.length<9?choice('visit','hammer',s.drafts[s.done.length]?'Continue my design':'Design this deck myself',jobs[s.done.length].name):''}
 ${choice('workshop','tools','Workshop','Upgrade the sawmill for more boards per tree')}
 ${choice('mill','saw','Sawmill','Manage logs and extra supplies')}
 ${choice('free','shape','Free build','Unlimited boards, all four yards and every finish')}
 ${choice('portfolio','book','My decks','Revisit your designs and save photos')}
 ${choice('club','trophy','Weekly challenge','Same yard, same budget, local voting')}
 ${choice('crews','people','Crews on this device',esc(s.name)+' · Switch players or give boards')}
 ${choice('help','help','How to play','From the first log to the lodge')}</div>
 <div class="duo">${btn('sound',icon('music')+'Sound '+(db.sound?'on':'off'),'btn secondary')}${document.fullscreenEnabled?btn('full',icon('screen')+'Full screen','btn secondary'):''}</div>
 <span class="note">${storeOK?'Progress saves automatically in this browser.':'Storage is unavailable. Keep this tab open to keep playing.'}</span>`)
}
function help(){
 popup('help','Horseshoe Lake','How to play',`<p><b>Cut trees.</b> Tap a pine or press Cut tree. The sawmill turns each tree into boards right away. New trees grow on their own.</p>
 <p><b>Build a deck.</b> When the bar fills, tap Build deck. Your crew handles the design and construction. You keep the profit and any extra wood.</p>
 <p><b>Keep building.</b> Tap Next deck to tackle a bigger job. Finish all nine to reach the lodge. Spend coins in the workshop to get more boards per tree.</p>
 <p><b>Want to design?</b> Pick “Design this deck myself” from the menu, or use Free build with unlimited supplies.</p>
 <p class="note">Dimensions and costs are for gameplay. The designer is not a construction estimator.</p>${btn('menu','Game menu','btn secondary')}`)
}

const grown=x=>x>=0&&x<=Date.now(),seconds=x=>Math.max(0,Math.ceil((x-Date.now())/1000))
const batch=()=>Math.min(s.logs,3+3*s.up.truck)* (8+4*s.up.saw)
function mill(){
 const need=screen==='map'?Math.max(0,(task?.need||0)-s.boards):Math.max(0,metrics.boards-s.boards)
 const qty=batch(),dur=Math.max(2,5-s.up.saw)
 const trees=s.trees.map((t,i)=>btn('tree:'+i,icon(t===-1?'extras':'tree')+'<span>'+(t===-1?'Plant':grown(t)?'Cut':seconds(t)+'s')+'</span>','tree '+(t===-1?'plant':grown(t)?'':'growing'),`id="tree${i}" aria-label="${t===-1?'Plant':grown(t)?'Harvest':'Growing'} tree ${i+1}" ${t>Date.now()?'disabled':''}`)).join('')
 popup('mill','Horseshoe Lake','Sawmill',`${kpis([[s.logs,'Logs'],[s.boards,'Boards'],[fmt(s.coins),'Coins']])}
 ${s.mill?`<b id="mstatus">Cutting ${s.mill.qty} boards · ${seconds(s.mill.end)}s</b><div class="bar"><i id="mbar" style="width:0"></i></div>`:qty?btn('cut',icon('saw')+'Mill '+qty+' boards · '+dur+'s','btn gold'):'<div class="info">Cut a tree to restock the mill.</div>'}
 <div><div class="row"><b>Woodlot</b><span class="note">3 logs per tree</span></div><div class="woodlot">${trees}</div></div>
 <div class="duo">${btn('harvest','Cut mature trees','btn secondary slim',s.trees.some(grown)?'':'disabled')}${btn('replant','Replant stumps','btn secondary slim',s.trees.includes(-1)?'':'disabled')}</div>
 <div class="row"><span>Express delivery<small>${Math.max(24,need)} boards for ${Math.max(24,need)*4} coins</small></span>${btn('buy:'+Math.max(24,need),'Buy now','btn slim',s.coins>=Math.max(24,need)*4?'':'disabled')}</div>
 ${btn('close',screen==='map'?'Back to lake':'Back to deck','btn secondary')}`,'mill')
}
const upgrades={saw:['Sawmill','boards per tree',[24,36,48,60],400],truck:['Delivery truck','logs per batch',[3,6,9,12],310],crew:['Build crew','extra coins per job',[0,75,150,225],495]}
function workshop(){
 let n=s.done.length
 popup('workshop',esc(s.name)+' · '+fmt(s.coins)+' coins','Workshop',
 `<div class="list">${Object.entries(upgrades).map(([k,[title,desc,values,price]])=>{
 const lv=s.up[k],cost=price*(lv+1)
 return `<div class="row"><span><strong>${title} · Lv ${lv+1}</strong><small>${values[lv]} ${desc}${lv<3?' · Next '+values[lv+1]:''}</small></span>${btn('upgrade:'+k,lv===3?'Max':icon('coin')+fmt(cost),'btn slim secondary',lv===3||s.coins<cost?'disabled':'')}</div>`
 }).join('')}</div><div class="list"><h3>Design unlocks</h3>
 ${goal('Step lights after 1 job',n>=1)}${goal('Composite boards after 2 jobs',n>=2)}${goal('Tiki bar after 3 jobs',n>=3)}${goal('Pergola after 4 jobs',n>=4)}${goal('Outdoor kitchen after 5 jobs',n>=5)}</div>
 <div class="row"><span>Sell extra wood<small>24 boards for 72 coins</small></span>${btn('sell','Sell boards','btn slim',s.boards>=24?'':'disabled')}</div>
 ${btn('free','Try everything in Free build','btn secondary')}`)
}
function tick(){
 let change=false
 for(const person of db.profiles){
   const qty=person.mill?.qty
   if(settleMill(person)){
    if(person===s)refreshTask()
    change=true
    if(person===s){
     if($('stock')&&!['free','week'].includes(mode))$('stock').textContent=s.boards
     if(dialogKind==='mill')mill()
     else if(dialogKind==='review')review()
     else if(!dialogKind&&!building)tell(qty+' boards delivered')
     if(screen==='edit')updateInfo()
    }
   }
 }
 if(change)save()
 if($('sawname'))$('sawname').textContent=s.mill?'Sawing · '+seconds(s.mill.end)+'s':'Sawmill'
 if(dialogKind!=='mill')return
 if(s.mill&&$('mbar')){
  $('mbar').style.width=clamp(100*(Date.now()-s.mill.start)/(s.mill.end-s.mill.start),0,100)+'%'
  $('mstatus').textContent='Cutting '+s.mill.qty+' boards · '+seconds(s.mill.end)+'s'
 }
 for(let [i,t]of s.trees.entries())if(t>0){
   if(grown(t)){s.trees[i]=0;mill()}else if($('tree'+i))$('tree'+i).lastElementChild.textContent=seconds(t)+'s'
 }
}
function woodAction(a,v){
 let k=+v,now=Date.now()
 if(a==='cut'&&!s.mill&&batch()){
   s.mill={qty:batch(),start:now,end:now+1000*(5-s.up.saw)}
   s.logs-=Math.min(s.logs,3+3*s.up.truck)
 }
 if(a==='buy'&&s.coins>=k*4){s.coins-=k*4;s.boards+=k}
 if(a==='sell'&&s.boards>=24){s.boards-=24;s.coins+=72}
 if(['tree','replant','harvest'].includes(a))s.trees=s.trees.map((t,i)=>{
  if(a==='tree'&&i!==k)return t
  if(t===-1&&a!=='harvest')return now+15000
  if(grown(t)&&a!=='replant'){s.logs+=3;return -1}
  return t
 })
 if(a==='upgrade'){
  let cost=upgrades[v][3]*(s.up[v]+1)
  if(s.coins>=cost&&s.up[v]<3){s.coins-=cost;s.up[v]++}
 }
 hit(true);save();hud();refreshTask();if(screen==='edit')updateInfo()
 if(['sell','upgrade'].includes(a))workshop();else mill()
}
function brief(b=job){
 const free=b.id==='free'
 popup('brief',free?'Creative mode':b.owner,b.name,`<p class="brief">${free?b.brief:'“'+b.brief+'”'}</p>
 ${free?'':kpis([[b.area+'+','Square feet'],[fmt(b.budget),'Budget'],[b.pay?fmt(b.pay):'Local',''+(b.pay?'Base pay':'Voting')]])}
 ${!free?'<div class="list">'+b.need.map(k=>goal(labels[k],screen!=='map'&&metrics?.goals.some(g=>g[0]===k&&g[2]))).join('')+'<div class="note">Bonus star · '+b.bonus.map(k=>labels[k]).join(' or ')+'</div></div>':''}
 ${b.id===0?'<div class="info">Your starter plan uses 72 boards. Cut trees on the map to get more boards.</div>':''}
 ${screen==='map'?btn('start',s.drafts[b.id]?'Continue design':'Design deck','btn gold'):btn('close','Keep designing','btn gold')}
 ${b.id===0&&s.boards<72?btn('mill','Go to sawmill','btn secondary'):''}`,yards[b.yard])
}
function liveList(){
 if(!plan||!metrics||screen==='album'||screen==='building')return
 let tips=mode==='free'?['Drag furniture to position it.','Tap Shape to choose another yard.']:metrics.goals.map(g=>goal(g[1],g[2]))
 $('goals').innerHTML='<div class="row"><strong>'+ (mode==='free'?'Free build':job.owner)+'</strong><span>'+plan.w+' × '+plan.d+' ft · '+metrics.area+' ft²</span></div><div class="goalgrid">'+tips.map(t=>typeof t==='string'&&t[0]!=='<'?'<div>'+t+'</div>':t).join('')+'</div>'
}
function updateInfo(){
 liveList()
 let text=mode==='free'?metrics.area+' sq ft · '+metrics.seats+' seats':(mode==='week'?metrics.area+' sq ft':metrics.boards+' boards')+' · '+fmt(metrics.cost)+' / '+fmt(job.budget)
 $('jobinfo').innerHTML=btn('brief',icon('checklist')+`<span>${job.name}<small>${text}</small></span>`,'jobchip glass')
}
function openDesign(kind='job',source){
 if(building)return
 closeBox();mode=kind;screen='edit';compare=walk=false;undo=[];night=false;drag=null;sub='';tab='';savedRec=null
 job=kind==='free'?{...jobs[0],id:'free',name:'Free build',brief:'Create your own deck with unlimited wood. Switch yards in Shape, move the furniture, then save your design in My decks.',size:[18,14],need:[],bonus:[],area:0,budget:Infinity,pay:0}:kind==='week'?weekly():jobs[s.done.length]
 if(!job)return showMap()
 plan=copy(source||s.drafts[job.id]||startPlan(job))
 $('map').hidden=true;$('designer').hidden=false;$('buildStatus').hidden=true
 document.body.className='';hud();refresh();persist()
 tell(kind==='free'?'Unlimited supplies · Tap Shape to switch yards':'Drag a handle to resize, or tap Shape',2600)
}
function persist(){
 if(screen==='edit'||screen==='preview'){s.drafts[job.id]=copy(plan);save()}
}
function remember(){undo.push(copy(plan));if(undo.length>42)undo.shift()}
function mutate(fn){remember();fn();settle(plan);persist();refresh()}
function paint(opts={}){
 const current=++revision,p=plan
 if(!p)return
 const selected=screen==='edit'?drag?.item?[drag.item]:metrics.overlap:[]
 const props={night,stage:compare?0:1,shape:screen==='edit'&&(!tab||tab==='Shape')&&!drag?.item,selected,...opts}
 const draw=()=>{if(revision===current&&p===plan)makeView($('deck'),p,props)}
 if(['cedar','furniture',yards[p.yard]].every(k=>asset(k).naturalWidth>0))draw()
 else ready(p).then(draw).catch(()=>tell('Artwork could not load. Check your connection and reopen the yard.'))
 $('stage').style.setProperty('--yardpic','url(art/'+yards[p.yard]+'.webp)')
}
function refresh(){
 metrics=evaluate(plan,job,s.up.crew)
 paint()
 if(screen==='edit'){updateInfo();handles();tools()}
}
function handles(){
 const diff=Math.ceil((metrics.area+plan.w*2)*.375)-Math.ceil(metrics.area*.375)
 $('handles').innerHTML=(!tab||tab==='Shape')?positions(plan).map(([id,x,y])=>btn('size:'+id,icon(id==='w'?'width':'height')+(id==='d'&&plan.d<24?'<b>+'+diff+' boards</b>':''),'handle',`data-h="${id}" aria-label="${id==='w'?'Width':id==='d'?'Depth':'Edge '+(+id.slice(1)+1)} handle" style="left:${x/16.72}%;top:${Math.min(y/9.41,88)}%"`)).join(''):''
}
function opt(action,title,active,price='',iconText=''){
 return btn(action,iconText+'<span>'+title+(price?'<small>'+price+'</small>':'')+'</span>','option',`aria-pressed="${!!active}"`)
}
const lockList={lights:1,bar:3,shade:4,kitchen:5,composite:2}
function locked(k){return mode==='job'&&s.done.length<(lockList[k]||0)}
const stepper=(key,name,n,low,high)=>`<div class="stepper">${btn('less:'+key,icon('minus'),'','aria-label="Decrease '+name+'" '+(n<=low?'disabled':''))}<b><small>${name}</small>${n} ft</b>${btn('more:'+key,icon('plus'),'','aria-label="Increase '+name+'" '+(n>=high?'disabled':''))}</div>`
function tools(){
 let body='',menu='',f=plan
 let sections=tab==='Shape'?['Size','Footprint','Steps',...(f.shape===4?['Edges']:[]),...(mode==='free'?['Yard']:[])]:tab==='Boards'?['Material','Inlay']:[]
 if(!sections.includes(sub))sub=sections[0]||''
 if(sections.length)menu='<div class="subnav glass">'+sections.map(k=>btn('sub:'+k,k,k===sub?'on':'')).join('')+'</div>'
 const set=(type,arr,costs)=>arr.map((k,i)=>opt('set:'+type+':'+i,k,f[type]===i,costs?.[i]||'')).join('')
 if(sub==='Size')body=stepper('w','Width',f.w,12,36)+stepper('d','Depth',f.d,10,24)+opt('sub:Footprint',shapes[f.shape],false,'Footprint')
 if(sub==='Footprint')body=set('shape',shapes,['','','','+8 boards','4 edges'])
 if(sub==='Steps')body=set('steps',['Left','Center','Right'])
 if(sub==='Edges')body=f.offset.map((v,i)=>stepper('e'+i,'Edge '+(i+1),f.d+v,f.d-4,f.d+6)).join('')
 if(sub==='Yard')body=set('yard',['Lakefront','Cabin','Pool','Lodge'])
 if(tab==='Boards'&&sub==='Material')body=woods.map((k,i)=>opt('set:wood:'+i,k,f.wood===i,i===3&&locked('composite')?'2 jobs':['Standard','+0.45 / ft²','+0.25 / ft²','+1 / ft²'][i],`<i class="swatch" style="filter:${['none','brightness(.55)','grayscale(.9) brightness(1.65)','saturate(.56)'][i]}"></i>`)).join('')
 if(sub==='Inlay')body=set('pattern',patterns,['Standard','40 coins','85 coins','80 coins'])
 if(tab==='Rails')body=set('rail',rails,['Standard','120 coins','95 coins','65 coins'])
 if(tab==='Extras')body=Object.entries(items).map(([k,[name,price]])=>opt('item:'+k,name,f.things[k],locked(k)?'After '+lockList[k]+(lockList[k]===1?' job':' jobs'):price+' coins'+(k==='bench'?' + 12 boards':k==='shade'?' + 16 boards':''))).join('')
 let old=document.querySelector('.tray'),pos=old?[old.scrollLeft,old.scrollTop]:[0,0]
 $('tools').innerHTML=(body?`<div class="toolbox">${menu}<div class="tray glass">${body}</div></div>`:'')+`<div class="bardock">${['Shape','Boards','Rails','Extras','Preview'].map(k=>btn(k==='Preview'?'preview':'tab:'+k,icon(k.toLowerCase())+k,'tab '+(k==='Preview'?'gold':k===tab||(!tab&&k==='Shape')?'on':''))).join('')}</div>`
 let tray=document.querySelector('.tray');if(tray&&old){tray.scrollLeft=pos[0];tray.scrollTop=pos[1]}
 $('designer').classList.toggle('expanded',!!body);$('stage').className=menu?'withtray twotray':body?'withtray':''
 $('utilities').innerHTML=round('undo','undo','Undo',!undo.length)+round('night',night?'sun':'moon',night?'Daylight':'Evening lights')+round('mill','saw','Sawmill').repeat(mode==='job'?1:0)
}

function resizePart(p,key,delta){
 if(key==='w')p.w=clamp(p.w+delta,12,36)
 else if(key==='d')p.d=clamp(p.d+delta,10,24)
 else {const i=+key[1];p.offset[i]=clamp(p.offset[i]+delta,-4,6)}
}
const stage=$('stage')
function point(e){
 const r=$('deck').getBoundingClientRect()
 return [(e.clientX-r.left)*1672/r.width,(e.clientY-r.top)*941/r.height]
}
stage.addEventListener('pointerdown',e=>{
 if(screen!=='edit'||drag||e.button!==0)return
 let [x,y]=point(e),key=e.target.closest('[data-h]')?.dataset.h,cam=camera(plan),item=null,dist=Infinity
 if(!key)for(let [k,[a,b]] of Object.entries(plan.things)){
  let size=items[k][3]
  if(!size)continue
  const [xx,yy,mag]=cam.pt(a*plan.w,b*plan.d)
  let width=size*55*cam.unit*mag,dy=width*(k==='table'?.19:.26)
  let score=Math.hypot((x-xx)/(.56*width),(y-yy+dy)/(.41*width))
  if(score<=1&&score<dist){item=k;dist=score}
 }
 if(!key&&!item){if(tab){tab='';refresh()}return}
 stage.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x,y,key,item,cam,prev:copy(plan),start:cam.inverse(x,y),moved:false}
 e.preventDefault()
})
stage.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 let [x,y]=point(e),{prev,item,key,cam,start}=drag,dx=x-drag.x,dy=y-drag.y
 if(Math.hypot(dx,dy)<8&&!drag.moved)return
 drag.moved=true;plan=copy(prev)
 if(key)resizePart(plan,key,Math.round((key==='w'?dx-dy*.35:dy+dx*.28)/(key==='w'?55:38))*2)
 else{
  let [u,v]=cam.inverse(x,y),p=plan.things[item]
  p[0]+=(u-start[0])/plan.w;p[1]+=(v-start[1])/plan.d
 }
 settle(plan);if(drag.raf)return
 drag.raf=requestAnimationFrame(()=>{
   if(!drag)return
   drag.raf=0;metrics=evaluate(plan,job,s.up.crew);paint();handles();updateInfo()
 })
})
function release(e){
 if(!drag||drag.id!==e.pointerId)return
 const old=drag;cancelAnimationFrame(drag.raf);drag=null
 if(e.type==='pointercancel')plan=old.prev
 else if(old.moved){undo.push(old.prev);hit()}
 else if(old.key){remember();resizePart(plan,old.key,2);settle(plan);hit()}
 else tell('Drag to move '+items[old.item][0].toLowerCase()+'. Tap it in Extras to remove.')
 persist();refresh()
}
stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release)
let winRecord=null
function preview(record=null,automatic=false){
 winRecord=automatic?record:null
 screen=record?'album':'preview';savedRec=record;tab='';walk=false;compare=false;closeBox();$('message').textContent=''
 if(record){plan=copy(record.plan);night=!!record.night;mode='album';metrics=record;job=jobs[record.id]||{name:record.name}}
 document.body.className=automatic?'preview showcase':'preview';$('map').hidden=true;$('designer').hidden=false
 $('designer').classList.remove('expanded');$('handles').innerHTML='';stage.className='';$('buildStatus').hidden=true
 previewUI()
}
function previewUI(){
 $('goals').innerHTML='';paint()
 const rec=screen==='album',n=rec?metrics.area+' sq ft · '+(metrics.stars?metrics.stars+' stars':'Saved design'):metrics.area+' sq ft · '+metrics.boards+' boards'
 $('jobinfo').innerHTML=`<div class="reviewtitle glass"><b>${compare?'Before':job.name}</b><small>${n}</small></div>`
 $('utilities').innerHTML=round('before',compare?'preview':'home',compare?'See your deck':'See original yard')+round('night',night?'sun':'moon','Change lighting')+round('photo','film','Save photo')
 const caption=rec?'':mode==='free'&&!walk?'Unlimited supplies':walk?(metrics.route.length?'Walkway clear':'Walkway blocked'):metrics.valid?'All requests met':metrics.goals.filter(g=>g[2]).length+' of '+metrics.goals.length+' goals'
 liveList();const actions=rec?btn('portfolio','My decks','btn secondary')+btn('remix','Edit a copy','btn')+btn('map','Lake','btn gold'):
 btn('edit','Edit','btn secondary')+btn('walk',icon('path')+(walk?'Hide route':'Walkway'),'btn')+btn('review',mode==='free'?'Save design':mode==='week'?'Enter':'Review job','btn gold')
 $('tools').innerHTML=`<div class="reviewhud glass">${rec?'':'<b>'+caption+'</b>'}<div class="duo">${actions}</div></div>`
 if(rec&&winRecord===savedRec)showWin(savedRec)
 $('route').getContext('2d').clearRect(0,0,1672,941)
}
function routeLoop(t){
 if(!walk||screen!=='preview'||compare||building)return
 traceRoute($('route'),plan,metrics.route,reduced.matches?1:(t%2950)/2950)
 if(!reduced.matches)requestAnimationFrame(routeLoop)
}
function editAgain(){
 closeBox();screen='edit';compare=walk=false;document.body.className='';hud()
 $('route').getContext('2d').clearRect(0,0,1672,941);refresh()
}
function review(){
 if(screen!=='preview')return
 if(mode==='free')return finish()
 metrics=evaluate(plan,job,s.up.crew)
 const r=metrics,short=mode==='job'?r.boards-s.boards:0,low=mode==='job'&&s.coins<r.cost
 const off=r.goals.filter(g=>!g[2]),warning=off.length?hints[off[0][0]]||'Choose '+off[0][1]+' in Extras, then drag it into position.':''
 const action=off.length?btn('adjust:'+off[0][0],'Adjust design','btn gold'):short>0?btn('mill',icon('saw')+'Get '+short+' more boards','btn gold'):low?btn('workshop','Sell boards at workshop','btn gold'):btn('build',icon('hammer')+(mode==='week'?'Enter challenge':'Build deck'),'btn gold')
 popup('review',job.owner,job.name,`<div class="list">${r.goals.map(g=>goal(g[1],g[2])).join('')}${goal('Bonus · '+job.bonus.map(k=>labels[k]).join(' or '),r.bonus)}</div>
 ${mode==='job'?kpis([[r.boards+' / '+s.boards,'Boards'],[fmt(r.pay),'Payment'],['+'+fmt(r.pay-r.cost),'Job profit']]):''}
 ${off.length?'<div class="info">'+warning+'</div>':low?'<div class="info">Sell spare boards or reduce your building cost.</div>':short>0?'<div class="info">Use the sawmill or order an express delivery.</div>':''}
 <div class="stack">${action}${btn('edit','Back to design','btn secondary')}</div>`)
}
function finish(automatic=false){
 if(screen!=='preview'||building)return
 let r=evaluate(plan,job,s.up.crew)
 if(mode!=='free'&&!r.valid)return review()
 if(mode==='job'&&(job.id!==s.done.length||s.boards<r.boards||(!automatic&&s.coins<r.cost)))return review()
 const rec={plan:copy(plan),name:mode==='free'?'My design '+(s.free.length+1):job.name,id:job.id,night,area:r.area,stars:mode==='free'?0:r.stars,cost:r.cost,boards:r.boards,pay:r.pay}
 if(mode==='job'){
  if(automatic){
   const old=s.drafts[job.id]
   if(old&&JSON.stringify(old)!==JSON.stringify(startPlan(job))){
    const prior=evaluate(old,job)
    s.free.unshift({name:job.name+' draft',plan:copy(old),id:'free',night:false,area:prior.area,stars:0,boards:prior.boards,pay:0,cost:prior.cost})
   }
  }
  s.coins+=r.pay-r.cost;s.boards-=r.boards;s.done.push(rec)
 }else if(mode==='week'){
  for(let player of db.profiles)if(player.votes[job.id]===db.index)delete player.votes[job.id]
  s.week[job.id]=rec
 }else s.free.unshift(rec)
 delete s.drafts[job.id];save();closeBox()
 building=true;compare=walk=false;screen='building'
 $('route').getContext('2d').clearRect(0,0,1672,941)
 $('goals').innerHTML=$('jobinfo').innerHTML=$('tools').innerHTML=$('utilities').innerHTML=''
 let t0=performance.now(),last=-1,stageLabel=$('buildStatus')
 stageLabel.hidden=false
 function animate(t){
  let time=reduced.matches?1:clamp((t-t0)/3150,0,1),i=Math.floor(time*36)
  if(i!==last){
   if(i%5===0&&i<32)hit(true);last=i
   paint({stage:time})
   stageLabel.innerHTML=`<div class="status glass">${time<.2?'Setting the frame':time<.62?'Laying boards':time<.78?'Finishing edges':'Moving in'} · ${Math.round(time*100)}%</div>`
  }
  if(time<1)requestAnimationFrame(animate)
  else{
   building=false;stageLabel.hidden=true
   let completedMode=mode
   preview(rec,automatic)
   if(automatic)return
   setTimeout(()=>{if(screen==='album'&&savedRec===rec&&!dialogKind)celebrate(rec,completedMode)},580)
  }
 }
 requestAnimationFrame(animate)
}
function celebrate(rec,type){
 const campaign=type==='job',j=jobs[rec.id]
 let title=campaign?rec.id===8?'The lake lights up!':'Deck complete!':type==='week'?'Entry saved':'Design saved'
 popup('done',rec.name,title,`${rec.stars?'<span class="stars" aria-label="'+rec.stars+' out of 5 stars">'+'★'.repeat(rec.stars)+'☆'.repeat(5-rec.stars)+'</span>':''}
 ${kpis([[rec.area+' ft²','Deck area'],[rec.boards,'Boards'],campaign?['+'+fmt(rec.pay-rec.cost),'Net coins']:[fmt(rec.cost),'Value']])}
 <p>${campaign?j.next:type==='week'?'Your entry is in the local challenge. Pass the device to the next crew to build or vote.':'Your design is in My decks. Reopen it any time to edit a copy.'}</p>
 ${campaign&&j.link?'<a class="btn secondary" target="_blank" rel="noopener" href="'+j.link+'">See Premier’s real project</a>':''}
 <div class="duo">${btn('close','See my deck','btn secondary')}${btn(type==='week'?'club':'map',type==='week'?'Weekly challenge':'Back to lake','btn gold')}</div>`,rec.id===8?'night':'')
}
async function photo(){
 let here=copy(plan),title=job.name,dark=night
 await ready(here)
 const out=document.createElement('canvas');out.width=1672;out.height=1050
 const c=out.getContext('2d')
 
 const after=document.createElement('canvas');after.width=1672;after.height=941;makeView(after,here,{night:dark})
 c.drawImage(after,0,0)
 const before=document.createElement('canvas');before.width=600;before.height=338;makeView(before,here,{night:dark,stage:0})
 c.fillStyle='#fff7d9';c.fillRect(1324,18,330,187);c.drawImage(before,1328,22,322,179)
 c.fillStyle='#062c20';c.fillRect(0,941,1672,109);c.fillRect(1324,169,115,36)
 c.fillStyle='#fff';c.font='bold 22px DM';c.fillText('BEFORE',1338,195);c.font='bold 45px DM';c.fillText(title,40,1010)
 c.textAlign='right';c.fillStyle='#ffd669';c.font='bold 34px DM';c.fillText('Premier Deck Builders LLC   /   Horseshoe Lake',1630,1007)
 let link=document.createElement('a');link.href=out.toDataURL('image/jpeg',.94);link.download='Premier-'+title.replaceAll(' ','-')+'.jpg';link.click()
}
function thumb(rec,act,title,sub){
 return btn(act,'<canvas width="440" height="248"></canvas><div><strong>'+esc(title)+'</strong><br>'+sub+'</div>','thumb')
}
function thumbs(records){
 const nodes=$('sheet').querySelectorAll('canvas')
 records.forEach((r,i)=>ready(r.plan).then(()=>{if(nodes[i]?.isConnected)makeView(nodes[i],r.plan,{night:r.night})}))
}
function awards(){
 let completed=s.done
 if(!completed.length)return ''
 let rankings=[['Biggest deck',r=>r.area,' ft²'],['Best design',r=>r.stars,' stars'],['Highest value',r=>r.cost,' coins']]
 return '<div class="records">'+rankings.map(([title,score,unit])=>{
   let r=completed.reduce((a,b)=>score(a)>=score(b)?a:b)
   return btn('see:'+r.id,icon('trophy')+'<span>'+title+'<small>'+esc(r.name)+' · '+fmt(score(r))+unit+'</small></span>','choice')
 }).join('')+'</div>'
}
function portfolio(){
 let records=[...s.done,...s.free],big=s.done.reduce((a,r)=>Math.max(a,r.area),0),stars=s.done.reduce((a,r)=>a+r.stars,0)
 popup('portfolio',esc(s.name)+' · Horseshoe Lake','My decks',
 kpis([[s.done.length+' / 9','Jobs'],[big+' ft²','Biggest deck'],[stars+' / 45','Design stars']])+
 awards()+(records.length?'<div class="thumbs">'+records.map((r,i)=>thumb(r,'see:'+i,r.name,r.area+' ft² '+(r.stars?' · '+r.stars+' stars':''))).join('')+'</div>':'<p>Complete a job or save a design in Free build to start your album.</p>')+
 '<div class="duo">'+btn('map','Back to lake','btn secondary')+btn('free','Free build','btn gold')+'</div>','',true)
 thumbs(records)
}
function crews(){
 popup('crews','Pass and play','Your crews',`<p class="note">Each crew has its own lake, lumber and saved designs on this device. Give boards to another crew or switch players.</p>
 <div class="list">${db.profiles.map((a,i)=>`<div class="row"><span><b>${esc(a.name)}</b><small>${a.boards} boards · ${a.done.length} jobs</small></span>${i===db.index?'<b>Playing</b>':btn('gift:'+i,'Give 12','btn secondary slim',s.boards<12?'disabled':'')+btn('switch:'+i,'Play','btn slim')}</div>`).join('')}</div>
 <input id="crewName" maxlength="20" placeholder="Name your crew" aria-label="Crew name">
 <div class="duo">${btn('rename','Rename mine','btn secondary')}${btn('add','New crew','btn gold')}</div>
 ${btn('club','Weekly challenge','btn secondary')}`)
}
function club(){
 const challenge=weekly(),key=challenge.id,refs=db.profiles.map((a,i)=>({i,rec:a.week[key]})).filter(a=>a.rec)
 const votes=i=>db.profiles.filter(a=>a.votes[key]===i).length
 const high=Math.max(0,...refs.map(r=>votes(r.i))),big=Math.max(0,...refs.map(r=>r.rec.area))
 popup('club','Weekly challenge · On this device',challenge.name,
 `<p>${challenge.brief}</p><div class="info">Each crew gets the same yard, unlimited wood and 2,200 coins. Pass the device to play. Each crew can vote for one other design this week.</div>
 ${btn('week',s.week[key]?'Redesign my entry':'Enter challenge','btn gold')}
 ${refs.length?'<div class="thumbs">'+refs.map(({i,rec},j)=>thumb(rec,'vote:'+i,i===db.index?'Your deck':s.votes[key]===i?'Your pick':'Vote for deck '+String.fromCharCode(65+j),rec.area+' ft² · '+votes(i)+' votes'+(votes(i)===high&&high?' · Fan favorite':'')+(big===rec.area?' · Biggest':'')+' · '+rec.stars+' stars')).join('')+'</div>':''}
 ${btn('crews','Add or switch crews','btn secondary')}${btn('map','Back to lake','btn secondary')}`,'',true)
 thumbs(refs.map(r=>r.rec))
}

function act(a,v,x,e){
 if(building)return
 switch(a){
 case 'chop':chopTree(v);break
 case 'assemble':buildForMe();break
 case 'newlake':{
  if(s.done.length!==9)break
  let num=db.profiles.length+1
  while(db.profiles.some(p=>p.name==='Crew '+num))num++
  db.profiles.push(fresh('Crew '+num));s=db.profiles[db.index=db.profiles.length-1];save();showMap();tell('New crew started. Your last lake is saved under Crews.');break
 }
 case 'close':closeBox();break
 case 'map':showMap();break
 case 'visit':brief(jobs[s.done.length]);break
 case 'start':openDesign();break
 case 'brief':brief(job);break
 case 'free':openDesign('free');break
 case 'week':openDesign('week');break
 case 'menu':menu();break
 case 'help':help();break
 case 'club':club();break
 case 'crews':crews();break
 case 'switch':db.index=Number(v);s=db.profiles[db.index];save();showMap();tell(s.name+' is playing');break
 case 'gift':if(s.boards>=12&&db.profiles[v]!==s){s.boards-=12;db.profiles[v].boards+=12;save();if(screen==='map'){hud();refreshTask()}crews()}break
 case 'add':case 'rename':{
  let name=$('crewName').value.trim()
  if(!name||db.profiles.some(q=>q.name===name)){ $('crewName').value='';$('crewName').placeholder='Enter a unique name';$('crewName').focus();return }
  if(a==='add'){db.profiles.push(fresh(name));db.index=db.profiles.length-1;s=db.profiles[db.index];showMap();tell('Welcome, '+name)}
  else{s.name=name;crews()}save();break
 }
 case 'vote':{
   let key=weekly().id
   if(+v===db.index)preview(s.week[key])
   else if(db.profiles[v].week[key]){s.votes[key]=+v;save();club()}break
 }
 case 'workshop':workshop();break
 case 'mill':mill();break
 case 'tree':case 'buy':case 'sell':case 'upgrade':case 'harvest':case 'cut':case 'replant':woodAction(a,v);break
 case 'sound':db.sound=!db.sound;save();menu();break
 case 'full':closeBox();(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>tell('Full screen unavailable in this browser.'));break
 case 'portfolio':portfolio();break
 case 'see':preview([...s.done,...s.free][+v]);break
 case 'remix':openDesign('free',plan);break
 case 'tab':tab=tab===v?'':v;sub='';refresh();if(tab==='Extras')tell('Tap an item to add or remove it. Drag it to move.',2650);break
 case 'sub':sub=v;tools();break
 case 'set':
   if(v==='wood'&&+x===3&&locked('composite'))return tell('Composite unlocks after 2 jobs.')
   mutate(()=>{plan[v]=+x})
   if(v==='shape'&&+x===4){sub='Edges';tools();tell('Adjust each section separately.')}break
 case 'item':
   if(locked(v))return tell(items[v][0]+' unlocks after '+lockList[v]+(lockList[v]===1?' job.':' jobs.'))
   mutate(()=>{if(plan.things[v])delete plan.things[v];else plan.things[v]=items[v][3]?items[v].slice(-2):[0,0]})
   if(metrics.overlap.length)tell('Drag the highlighted items apart.')
   break
 case 'more':case 'less':case 'size':
   if(a!=='size'||!e.detail)mutate(()=>resizePart(plan,v,a==='less'?-2:2))
   break
 case 'undo':if(undo.length){plan=undo.pop();persist();refresh()}break
 case 'night':night=!night;if(screen==='edit')refresh();else previewUI();break
 case 'preview':preview();break
 case 'edit':editAgain();break
 case 'adjust':
   tab=['area','split','path'].includes(v)?'Shape':['glass','cable'].includes(v)?'Rails':['budget','diamond','dark','border','composite'].includes(v)?'Boards':'Extras'
   sub=v==='split'?'Footprint':v==='path'?'Steps':v==='diamond'||v==='border'?'Inlay':''
   editAgain();tell(hints[v]||'Add '+labels[v]+' using Extras.');break
 case 'before':compare=!compare;walk=false;previewUI();break
 case 'photo':photo().catch(()=>tell('Could not save the photo. Please try again.'));break
 case 'walk':compare=false;walk=!walk;previewUI();if(walk)routeLoop(performance.now());break
 case 'review':review();break
 case 'build':finish();break
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]')
 if(!b||b.disabled||building)return
 let [a,v,x]=b.dataset.a.split(':')
 if(a!=='size'&&a!=='chop')hit();act(a,v,x,e)
})
document.addEventListener('keydown',e=>{
 if(building||dialogKind)return
 if(e.key==='Escape'){
  if(screen==='preview')editAgain()
  else if(screen==='edit'&&tab){tab='';refresh()}
  else if(screen==='map')menu()
  else showMap()
 }
 if(screen==='edit'&&(e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();act('undo')}
 if(e.target.dataset.h&&e.key.startsWith('Arrow')){e.preventDefault();act(['ArrowUp','ArrowRight'].includes(e.key)?'more':'less',e.target.dataset.h)}
})
showMap();save();tick();setInterval(tick,350)
if(!storeOK)tell('Storage unavailable. Keep this tab open to keep playing.',5500)


