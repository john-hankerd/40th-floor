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
let task=null,turn=0
function planTask(){
 const j=jobs[s.done.length]
 if(!j)return null
 const p=readyPlan(j)
 return {j,p,need:evaluate(p,j).boards}
}
function stand(){
 const pines=[0,1,2].map(i=>btn('chop:'+i,
  '<span class="stump"></span><canvas width="380" height="640"></canvas><span class="axe">'+icon('axe')+'</span>',
  'pine','aria-label="Cut tree '+(i+1)+'"')).join('')
 return `<div id="stand">${pines}</div>
 <div class="lumber glass">
   <div class="woodProgress" aria-live="polite" aria-atomic="true">
    <div class="goalLine"><b id="direction"></b><span id="amount"></span></div>
    <div class="meter"><i id="woodFill"></i></div>
   </div>
   ${btn('chop','Cut tree','gold big','id="mainAct"')}
 </div>`
}
function refreshTask(){
 if(screen!=='map'||!task||!$('stand'))return
 let enough=s.boards>=task.need
 const left=Math.ceil((task.need-s.boards)/boardsPerTree(s))
 $('direction').textContent=enough?'Ready to build!':left===1?'1 tree left':left+' trees left'
 $('amount').textContent=s.boards+' / '+task.need+' boards'
 $('woodFill').style.width=Math.min(100,100*s.boards/task.need)+'%'
 let action=enough?'assemble':'chop'
 let b=$('mainAct')
 b.dataset.a=action
 b.innerHTML=icon(enough?'hammer':'axe')+(enough?'Build deck':'Cut tree')
 $('stand').classList.toggle('ready',enough)
 for(let tree of $('stand').children)tree.disabled=enough||tree.classList.contains('felled')
 const site=$('sitepin')
 site.setAttribute('aria-label',enough?'Build at '+task.j.owner:'Cut wood for deck '+(task.j.id+1))
 site.dataset.a=enough?'assemble':'chop'
 site.lastElementChild.textContent=enough?'Build deck':'Deck '+(task.j.id+1)+' of 9'
}
function chopTree(index){
 if(screen!=='map'||!task||s.boards>=task.need)return
 const trees=[...$('stand').children]
 let tree=trees[index]
 if(!tree){
  let i=[0,1,2].map(k=>(turn+k)%3).find(k=>!trees[k].disabled)
  if(i===undefined)i=turn
  tree=trees[i];turn=(i+1)%3
 }
 if(tree.classList.contains('felled')){
  // Even very fast taps on the main button can keep collecting wood.
  tree.classList.remove('felled');void tree.offsetWidth
 }
 const gain=cutPine(s)
 hit(true);save()
 tree.classList.add('felled')
 const token=tree.tag=performance.now()
 const plus=document.createElement('span')
 plus.className='boardGain';plus.innerHTML=icon('wood')+'+'+gain
 tree.append(plus)
 setTimeout(()=>plus.remove(),900)
 setTimeout(()=>{
  if(tree.tag!==token||!tree.isConnected||!task||s.boards>=task.need)return
  tree.classList.remove('felled');tree.disabled=false
 },850)
 if($('stock'))$('stock').textContent=s.boards
 refreshTask()
}
function buildForMe(){
 if(building||screen!=='map'||!task||task.j.id!==s.done.length||s.boards<task.need)return
 // No editor or confirmation step. Material costs come out of the payout.
 job=task.j;plan=copy(task.p);metrics=evaluate(plan,job,s.up.crew)
 if(!metrics.valid||metrics.pay<metrics.cost)return
 mode='job';night=job.id===8;screen='preview';savedRec=null;tab='';drag=null
 $('map').hidden=true;$('designer').hidden=false
 $('designer').classList.remove('expanded');$('stage').className=''
 document.body.className='preview showcase';$('message').textContent='';$('handles').innerHTML=''
 finish(true)
}
function showWin(rec){
 const final=rec.id===8
 $('tools').innerHTML=`<div class="win glass">
 <div><strong>${final?'Lake complete!':'Deck complete!'}</strong>
 <span>${rec.area} ft² · ${icon('coin')}+${fmt(rec.pay-rec.cost)}</span></div>
 ${btn(final?'newlake':'map',final?'Play again':'Next deck','gold big')}
 </div>`
}

