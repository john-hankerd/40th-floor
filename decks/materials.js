'use strict'
const rankCard=kind=>btn('grades:'+kind,'','rankCard','id="rankCard"')
function resourceEffect(kind,material){
 if(kind==='forest')return forestYield(s,material)+' boards per tree'
 return oreYield(s,material)+' ore per tap'+(material.faster?' · '+material.faster+'% less forge time':'')
}
function rankStamp(kind,mat){
 return '<i class="sample" style="--tone:'+mat.tint+'">'+icon(kind==='forest'?'tree':'ore')+'</i>'
}
function showRank(kind){
 const r=rankOf(s,kind),el=$('rankCard'),left=r.next?r.next.at-r.count:0
 const unit=kind==='forest'?'tree':'strike'
 const tip=left?left+' more '+unit+(left===1?'':'s')+' to unlock '+r.next.name:'All five materials unlocked'
 const earlier=Number(el.dataset.level)
 if(earlier&&r.level>earlier){
  el.classList.remove('rankUp');void el.offsetWidth;el.classList.add('rankUp')
 }
 el.dataset.level=r.level
 put(el,rankStamp(kind,r.material)+'<span><b>Level '+r.level+' · '+r.material.name+'</b><small>'+tip+'</small></span><span class="seeGrades">Levels ›</span>')
 return r
}
function gradeList(kind){
 const r=rankOf(s,kind),isWood=kind==='forest',unit=isWood?'trees cut':'rock strikes'
 const rows=resources[kind].map((mat,i)=>{
  const state=i+1===r.level?'Current':i+1<r.level?'Unlocked':fmt(mat.at)+' '+unit
  return '<div class="gradeRow'+(i+1===r.level?' today':'')+'">'+rankStamp(kind,mat)+
  '<span><b>'+(i+1)+'. '+mat.name+'</b><small>'+resourceEffect(kind,mat)+'</small></span><strong>'+state+'</strong></div>'
 }).join('')
 popup('grades',fmt(r.count)+' '+unit,isWood?'Forest levels':'Mine levels',
  '<div class="note">'+(isWood?'Both lake pines and forest trees count. Forest trees give more boards as new species unlock.':'Every tap counts. Faster forging applies to new batches. The steel pickaxe doubles your ore.')+'</div>'+
  '<div class="gradeList">'+rows+'</div>'+btn(kind,isWood?'Back to forest':'Back to mine','btn gold'))
}
// Deciduous canopies for the higher forest levels, drawn once per tree.
const hardwoodCache=new Map()
function drawSpecimen(n,level){
 if(level<3)return drawPine(n)
 const key=10*level+n
 if(hardwoodCache.has(key))return hardwoodCache.get(key)
 const palette=[
  ['#542414','#75260d','#a6330a','#c4410b','#e26215','#f2810e','#f7a21d','#ffc239','#ffe576'],
  ['#35300b','#594509','#785c0c','#94780c','#ad8e1e','#c9a02d','#daba37','#edd058','#fff298'],
  ['#102514','#1d3717','#284d19','#386022','#4d7829','#61912a','#87a331','#afbf4a','#d9dd70']
 ][level-3]
 const art=document.createElement('canvas');art.width=380;art.height=640
 const c=art.getContext('2d')
 let seed=17509+key*122
 const rand=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 function limb(x,y,u,v,w){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle='#472715';c.stroke()
  c.beginPath();c.moveTo(x-w*.23,y);c.lineTo(u-w*.23,v);c.lineWidth=w*.3;c.strokeStyle='#95633c';c.stroke()
 }
 limb(190,629,185,440,29);limb(185,449,194,225,18)
 const clusters=[]
 for(let i=0;i<36;i++){
  const theta=rand()*2*Math.PI,r=Math.sqrt(rand())
  const y=289+Math.sin(theta)*r*190,x=185+Math.cos(theta)*r*(level===4?142:128)
  clusters.push([x,y]);limb(185,460-rand()*90,x,y,6+rand()*9)
 }
 clusters.sort((a,b)=>b[1]-a[1])
 for(const [x,y] of clusters){
  const size=45+rand()*26
  const tone=3+(175-x)/130+(300-y)/170
  c.fillStyle=palette[0];c.beginPath();c.ellipse(x,y,size*.7,size*.87,0,0,Math.PI*2);c.fill()
  for(let i=0;i<350;i++){
   let a=rand()*2*Math.PI,rad=Math.sqrt(rand()),u=Math.cos(a)*rad,v=Math.sin(a)*rad
   c.fillStyle=palette[clamp(Math.floor(tone-1.4*u-2.5*v+rand()*3-1.5),0,8)]
   c.beginPath();c.ellipse(x+u*size*.84,y+v*size,3+rand()*5,2+rand()*3,a,0,Math.PI*2);c.fill()
  }
 }
 hardwoodCache.set(key,art)
 return art
}
function drawGrove(level){
 const node=document.querySelector('.grove')
 if(!node||+node.dataset.grade===level)return
 node.dataset.grade=level
 node.querySelectorAll('canvas').forEach((canvas,n)=>{
  const c=canvas.getContext('2d')
  c.clearRect(0,0,380,640);c.drawImage(drawSpecimen(n,level),0,0)
 })
}
