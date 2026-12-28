'use strict'
// A small stand of pines in the foreground of the lake map.
const pineCache=[]
function drawPine(n){
 if(pineCache[n])return pineCache[n]
 const art=document.createElement('canvas')
 art.width=380;art.height=640
 const c=art.getContext('2d')
 let seed=491+n*91
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const twig=(x,y,u,v,w,col)=>{
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 c.lineCap='round'
 for(let i=-13;i<=13;i++){
  let x=i+190
  twig(x,626,190+i*.04,24,2,i>2?'#48271b':i>-8?'#815233':'#c2935c')
  for(let j=0;j<8;j++){let y=492+rnd()*128;twig(x,y,x,y+rnd()*12,1.6,rnd()>.6?'#dda761':'#3c2316')}
 }
 const colors=['#0b2117','#0d301e','#1a4126','#1f5028','#335b26','#477127','#5f8329','#7d972c','#a1b541','#d3ca50','#f1da69']
 const ink=v=>colors[clamp(Math.floor(v),0,colors.length-1)]
 for(let i=0;i<26;i++){
  const z=i/26,y=476-z*440,spread=(158-155*z)*(.82+.28*rnd())
  for(let b=0;b<9;b++){
   const a=Math.PI*(b/8-.5)+rnd()*.22
   let w=spread*(.7+.38*rnd()),vx=w*Math.sin(a),vy=(.24+.32*Math.cos(a))*w+6
   const light=2.7-2.1*Math.sin(a)+1.25*rnd()+z*.95
   twig(190,y,190+vx,y+vy*.78,5-3*z,'#302718')
   for(let k=1;k<=15;k++){
    const f=k/15,x=190+vx*f,h=y+vy*f-26*f*f
    const lx=x+(rnd()-.51)*(45-23*z),ly=h-(.23+rnd()*.65)*(45-16*z)
    const bright=light+1.5*f+rnd()*2.4-2
    twig(x,h+4,lx,ly,9-4*z,ink(bright-2))
    for(let l=0;l<13;l++){
     const g=rnd(),m=x+(lx-x)*g,o=h+(ly-h)*g,d=(rnd()-.5)*(38-z*16)
     twig(m,o,m+d,o-4-rnd()*17,1+rnd()*4,ink(bright+g*3+rnd()*1.9-2))
    }
   }
  }
 }
 return pineCache[n]=art
}

let task=null,workFrame=-1,decorIndex=0
function planTask(){
 const j=jobs[s.done.length]
 if(!j)return null
 const p=readyPlan(j)
 return {j,p,need:evaluate(p,j).boards}
}
function stand(){
 const pines=[0,1,2].map(i=>btn('chop:'+i,
  '<span class="stump"></span><canvas width="380" height="640"></canvas><span class="axe"></span>',
  'pine','aria-label="Cut tree '+(i+1)+'"')).join('')
 return `<div id="stand">${pines}</div>
 <div class="lumber glass">
  <div class="woodProgress" aria-live="polite">
   <div class="goalLine"><b id="direction"></b><span id="amount"></span></div>
   <div class="materials"><span id="matWood" title="Boards"></span><span id="matNails" title="Nails"></span></div>
   <div class="meter"><i id="woodFill"></i></div>
  </div>
  ${btn('chop','Use axe','gold big','id="mainAct"')}
 </div>`
}
function stations(){
 const l=lvl(s).level
 return btn('workshop',icon('tools')+'Shop','pin glass','id="tradeShop"')+
 btn('mine',icon('pick')+'<span>Mine</span>','pin glass','id="tradeMine" aria-label="Mine"')+
 btn('forest',icon('tree')+'Forest','pin glass','id="tradeForest"')+
 ((l>=5||s.trade.owned.mill)?btn('mill',icon('saw')+'<span>Sawmill</span>','pin glass','id="tradeMill"'):'')
}
const put=(el,code)=>{if(el&&el._paint!==code){el.innerHTML=code;el._paint=code}}
function refreshTask(now=Date.now()){
 if(screen!=='map')return
 const a=s.trade,t=lvl(s),w=a.work
 if($('tradeMill'))put($('tradeMill').lastElementChild,a.stock?'+'+a.stock+' boards':a.orders.mill?leftAt(a.orders.mill.end,now):'Sawmill')
 if($('tradeMine'))put($('tradeMine').lastElementChild,'Mine'+(a.forge?'<small>'+leftAt(a.forge.end,now)+'</small>':a.ore?'<small>'+fmt(a.ore)+' ore</small>':''))
 if(!$('stand'))return
 const readyWood=task&&s.boards>=task.need,readyNails=a.nails>=t.nails
 const mature=v=>v>=0&&v<=now
 const hasTrees=a.plots.some(mature),hasStumps=a.plots.includes(-1)
 const waitTo=Math.min(...a.plots.filter(v=>v>now))
 const readyBuild=!w&&readyWood&&readyNails
 const done=w&&w.end<=now
 const tool=a.owned.chain?'chain':'axe'
 for(let [i,tree] of Array.from($('stand').children).entries()){
  let end=a.plots[i],badge=tree.querySelector('.axe')
  let action=end===-1?'plant':end>now?'grow':'cut',isCut=action==='cut'
  let growth=action==='grow'?clamp((now-a.planted[i])/(end-a.planted[i]),0,1):1
  tree.classList.toggle('growing',action==='grow')
  tree.classList.toggle('bare',action==='plant')
  if(isCut)tree.classList.remove('felled')
  tree.classList.toggle('notched',isCut&&!!a.hits[i]&&!a.owned.chain)
  tree.style.setProperty('--growth',(.16+.79*growth).toFixed(2))
  tree.dataset.a=(action==='plant'?'plant:':'chop:')+i
  tree.disabled=action==='grow'||tree.classList.contains('felled')
  const desc=isCut?(a.owned.chain?'Chainsaw':a.hits[i]?'Finish cutting':'Swing axe at')+' tree '+(i+1):action==='plant'?'Plant tree '+(i+1):'Growing · '+leftAt(end,now)
  tree.setAttribute('aria-label',desc)
  put(badge,isCut?icon(tool):action==='plant'?icon('extras')+'Plant':leftAt(end,now))
 }
 let action,txt,ic,big,sub
 const earn=w?fmt(w.rec.pay-w.rec.cost):''
 const forgeDone=Math.min(a.forge?.end||Infinity,a.parcel?.end||Infinity)
 let pct=task?(Math.min(1,s.boards/task.need)+Math.min(1,a.nails/t.nails))/2:1
 if(t.level===1)pct=Math.min(1,s.boards/task.need)
 if(!task){
  big='Lake complete!';sub='9 / 9'
  action='newlake';txt='Play again';ic='trophy'
 }else if(w){
  pct=clamp((now-w.start)/(w.end-w.start),0,1)
  big=done?'Complete!':'Building · '+leftAt(w.end,now)
  sub=done?'+'+earn+' coins':Math.floor(100*pct)+'%'
  if(done){action='claim';txt='Collect';ic='coin'}
  else if(hasStumps){action='plantAll';txt='Plant trees';ic='extras'}
  else if(hasTrees){action='chop';txt=a.owned.chain?'Chainsaw':a.hits.some(Boolean)?'Cut again':'Swing axe';ic=tool}
  else {action='jobsite';txt='See build';ic='hammer'}
 }else{
  big='Level '+t.level
  sub=spanTime(buildingTime(s))+' build'
  if(readyBuild){big='Ready!';action='assemble';txt='Build deck';ic='hammer'}
  else if(!readyWood&&a.stock){action='takeStock';txt='Get boards';ic='wood'}
  else if(!readyWood&&hasTrees){
   action='chop';txt=a.owned.chain?'Chainsaw':a.hits.some(Boolean)?'Cut again':'Swing axe';ic=tool
  }else if(!readyWood&&hasStumps){
   action='plantAll';txt='Plant trees';ic='extras';sub=spanTime(t.grow)+' to grow'
  }else if(!readyNails&&!a.forge&&needOre()>0){
   const canForge=a.ore>=needOre()
   action='mine';txt=canForge?'Make nails':'Mine ore';ic=canForge?'nail':'pick'
  }else if(!readyWood){
   big='Trees · '+leftAt(waitTo,now);sub=''
   if(!readyNails&&a.forge){action='mine';txt='View forge';ic='nail'}
   else{action='forest';txt='Cut wood';ic=tool}
  }else{
   big='Nails · '+leftAt(forgeDone,now);sub=''
   if(hasStumps){action='plantAll';txt='Plant trees';ic='extras'}
   else{action=a.forge?'mine':'workshop';txt=a.forge?'View forge':'Shop';ic=a.forge?'nail':'tools'}
  }
 }
 put($('direction'),big);put($('amount'),sub)
 put($('matWood'),icon('wood')+fmt(s.boards)+(w||!task?' boards':' / '+task.need))
 put($('matNails'),icon('nail')+fmt(a.nails)+(w||!task?' nails':' / '+t.nails))
 $('matWood').classList.toggle('gathered',!w&&readyWood)
 $('matNails').classList.toggle('gathered',!w&&readyNails)
 $('woodFill').style.width=100*pct+'%'
 const b=$('mainAct'),site=$('sitepin')
 b.dataset.a=action;put(b,icon(ic)+txt)
 if(!task)return
 site.dataset.a=done?'claim':w?'jobsite':readyBuild?'assemble':'levels'
 put(site.lastElementChild,done?'Collect':w?leftAt(w.end,now):readyBuild?'Build deck':'Level '+t.level)
}
function chip(tree,text){
 const x=document.createElement('span')
 x.className='boardGain';x.innerHTML=text;tree.append(x)
 setTimeout(()=>x.remove(),850)
}
function chopTree(index){
 if(screen!=='map')return
 const now=Date.now(),a=s.trade
 if(index==null){
  index=a.hits.findIndex((hit,i)=>hit&&a.plots[i]>=0&&a.plots[i]<=now)
  if(index<0)index=a.plots.findIndex(t=>t>=0&&t<=now)
 }
 const tree=$('stand').children[index]
 if(!tree||tree.disabled)return
 const gain=fell(s,+index,now)
 if(gain<0)return
 hit(true)
 if(!gain){
  tree.classList.remove('swing');void tree.offsetWidth;tree.classList.add('swing')
  chip(tree,'1 / 2')
 }else{
  tree.classList.add('felled')
  chip(tree,icon('wood')+'+'+gain)
  setTimeout(()=>{if(tree.isConnected){tree.classList.remove('felled','swing');refreshTask()}},560)
 }
 save();refreshTask()
}
function plantPlot(i){
 const now=Date.now()
 let count=0
 for(let k=0;k<3;k++)if((i===undefined||k===+i)&&plant(s,k,now))count++
 if(!count)return refreshTask()
 save();refreshTask()
 tell(count+(count===1?' tree planted':' trees planted')+' · '+spanTime(lvl(s).grow)+' to grow',1650)
}
function buildForMe(){
 if(screen!=='map'||!task)return
 if(beginDeck(s,task.p,true,task.j.id===8,Date.now())){save();jobsite()}else refreshTask()
}
function jobsite(){
 const w=s.trade.work
 if(!w)return showMap()
 closeBox();screen='site';mode='job';compare=walk=false;night=w.rec.night;drag=null
 job=jobs[w.rec.id];plan=w.rec.plan;metrics=w.rec;workFrame=-1
 $('map').hidden=true;$('designer').hidden=false;$('designer').classList.remove('expanded')
 $('stage').className='';document.body.className='preview showcase'
 $('route').getContext('2d').clearRect(0,0,1672,941)
 $('message').textContent=$('goals').innerHTML=$('handles').innerHTML=$('utilities').innerHTML=''
 $('buildStatus').hidden=true
 $('jobinfo').innerHTML='<div class="reviewtitle glass"><b>'+job.name+'</b><small>Level '+(job.id+1)+' · '+w.rec.area+' ft²</small></div>'
 $('tools').innerHTML='<div class="workActions">'+btn('forest',icon('tree')+'Cut wood','glass')+btn('mine',icon('pick')+'Mine ore','glass')+'</div>'+
 '<div class="win glass" id="workpanel"><div><strong id="workCaption"></strong><span id="workTime"></span><div class="meter"><i id="workBar"></i></div></div>'+btn('map','Back to lake','gold big','id="workBtn"')+'</div>'
 updateSite(Date.now())
}
function updateSite(now){
 let w=s.trade.work
 if(!w||screen!=='site')return
 const v=clamp((now-w.start)/(w.end-w.start),0,1),frame=Math.floor(v*48)
 if(workFrame!==frame){
  if(workFrame>=0&&frame%6===0)hit(true)
  workFrame=frame;paint({stage:Math.max(.015,v)})
 }
 const done=now>=w.end
 put($('workCaption'),done?'Deck complete!':v<.2?'Framing':v<.64?'Laying boards':v<.78?'Finishing edges':'Furnishing')
 put($('workTime'),done?'+'+fmt(w.rec.pay-w.rec.cost)+' coins':leftAt(w.end,now)+' left · '+Math.floor(v*100)+'%')
 $('workBar').style.width=100*v+'%'
 const b=$('workBtn')
 b.dataset.a=done?'claim':'map';put(b,done?'Collect':'Back to lake')
}
function claimJob(){
 const rec=collectDeck(s,Date.now())
 if(!rec)return
 save();hit(true);preview(rec,true)
 if(rec.id<8)tell('Level '+(rec.id+2)+' · '+tiers[rec.id+1].unlock,3500)
}
function showWin(rec){
 const final=rec.id===8
 $('tools').innerHTML=`<div class="win glass reward">
 <div><strong>${final?'Lake complete!':'Deck complete!'}</strong>
 <span>${rec.area} ft² · ${icon('coin')}+${fmt(rec.pay-rec.cost)}</span></div>
 <div class="duo">${btn('furnish:'+rec.id,'Furnish','btn secondary')}${btn('map',final?'Lake':'Next deck','btn gold')}</div>
 </div>`
}

