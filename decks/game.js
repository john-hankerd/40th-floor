'use strict'
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)), copy=x=>JSON.parse(JSON.stringify(x))
const items={
 table:['Dinner for six',130,6,6.5,4.3,.26,.44], chairs:['Lake chairs',80,2,4.6,2.5,.81,.29],
 bench:['Sunset bench',40,2,4.6,1.5,.78,.79], grill:['Grill',140,0,3.2,1.8,.16,.13],
 flower:['Hydrangeas',35,0,1.6,1.6,.94,.62], lights:['Step lights',85],
 shade:['Pergola',260], kitchen:['Kitchen',320,0,5.1,2.1,.20,.14],bar:['Tiki bar',290,0,5.2,2.5,.76,.22]
}
const woods=['Cedar','Walnut','Driftwood','Composite'],rails=['Open','Glass','Cable','Timber'],patterns=['Straight','Border','Diamond','Chevron'],shapes=['Classic','Wrap','Bay','Split level','Custom']
const yards=['blue','fall','pool','lodge']
const jobs=[
 ['Sunday dinner for six','The Parkers','We eat outside every Sunday. Can we seat six and still get to the dock without moving a chair?',0,192,880,1290,['table','path'],['chairs','bench'],[16,12],'The Martins loved your work. They want somewhere to watch the sunset.'],
 ['Sunset point','The Martins','Our cabin faces west. Give us four seats behind a glass rail so we can watch the lake.',1,220,1075,1540,['seats4','glass'],['bench'],[18,14],'The neighbors noticed the view through your railing. They have a backyard pool.'],
 ['Pool party','The Reyes family','We want to grill while everyone swims. Fit a dining set and leave an easy path to the water.',2,260,1250,1870,['table','grill','path'],['lights'],[20,14],'A guest from Onsted would love your help restoring a lakeside deck.'],
 ['Onsted lakefront','The Wilsons','We saved the old glass rail. Reuse it on a bigger deck with dark boards and a view.',0,300,1550,2100,['glass','dark','chairs'],['diamond'],[22,14],'The owners of a tiki bar in Saline saw your lakefront photos.'],
 ['Saline tiki nights','The Bennetts','We need space to serve drinks outside. Add a bar, cable rail and lights for the steps.',1,350,1850,2550,['bar','cable','lights'],['border'],[24,16],'A couple at the opening wants a shaded deck with room for eight.'],
 ['The garden room','The Chens','We love to garden. Shade our table, add flowers and leave space for eight people.',2,405,2100,2950,['shade','flower','seats8'],['composite'],[26,16],'Your garden deck landed you a job with the sailing club.'],
 ['Sailing club','The Commodore','Give us a split-level lookout with lighted steps and a diamond set into the boards.',0,480,2450,3400,['split','lights','diamond'],['glass'],[28,18],'A family from the sailing club wants a deck for its annual reunion.'],
 ['Family reunion','The Mitchells','We’re feeding a crowd at the pool. We need an outdoor kitchen, seats for ten and a clear walkway.',2,560,2780,3900,['kitchen','seats10','path'],['shade'],[32,18],'All eight cottages are finished. The lodge has one last request for July Fourth.'],
 ['July Fourth at the lodge','Horseshoe Lodge','The whole lake is coming. Build a two-level terrace with a shaded dining area, glowing steps and a clear way to the lawn.',3,660,3700,5000,['split','shade','table','lights','path'],['diamond'],[34,20],'The fireworks have started. The neighbors you built for are all here.']
].map(([name,owner,brief,yard,area,budget,pay,need,bonus,size,next],id)=>({id,name,owner,brief,yard,area,budget,pay,need,bonus,size,next}))
jobs[3].link='https://premierdeckbuildersllc.com/projects/onsted-lakefront-deck-restoration-and-expansion/'
jobs[4].link='https://premierdeckbuildersllc.com/projects/saline-tiki-bar-deck-timbertech-antique-leather/'
jobs[6].link='https://premierdeckbuildersllc.com/services/deck-inlays-contractor/'
const weekOf=()=>Math.floor((Date.now()-345600000)/604800000)
function weekly(w=weekOf()){
 return {...jobs[[1,2,3,4,5,6][w%6]],id:'w'+w,pay:0,owner:'Weekly challenge',size:[24,16],budget:2200}
}
const labels={path:'Clear walkway',glass:'Glass rail',dark:'Walnut or composite',cable:'Cable rail',split:'Split level',border:'Picture frame',diamond:'Diamond inlay',seats4:'4 seats',seats8:'8 seats',seats10:'10 seats',composite:'Composite boards',...Object.fromEntries(Object.entries(items).map(([k,v])=>[k,v[0]]))}
const hints={path:'Drag furniture away from the walkway or move the steps in Shape.',glass:'Pick Glass in Rails.',cable:'Pick Cable in Rails.',split:'Pick Split level in Shape.',dark:'Choose Walnut or Composite in Boards.',composite:'Pick Composite in Boards.',border:'Select Border in Boards.',diamond:'Select Diamond in Boards.',area:'Increase width or depth in Shape.',budget:'Try a smaller deck or use less expensive finishes.',overlap:'Drag the highlighted furniture apart.'}
function fresh(name='My crew'){
 return {name,coins:2450,boards:0,logs:0,trees:[0,0,0,0,0,0],mill:null,done:[],drafts:{},free:[],week:{},votes:{},up:{saw:0,truck:0,crew:0},gifts:[]}
}
function startPlan(job){
 const [w,d]=job.size
 return {w,d,shape:0,offset:[0,0,0,0],wood:0,rail:job.id===0?1:0,pattern:job.id===0?2:0,steps:1,yard:job.yard,things:job.id===0?{table:[.26,.44],chairs:[.81,.29]}:{}}
}
const spans=p=>p.shape===4?p.offset.map(v=>p.d+v):p.shape===1?[p.d,p.d,p.d+4,p.d+4]:[p.d,p.d,p.d,p.d]
const stepX=p=>[.25,.50,.75][p.steps]
function reach(p,x){
 if(p.shape===2)return p.d-Math.max(0,2-Math.min(x,1-x)*p.w)
 return spans(p)[clamp(Math.floor(x*4),0,3)]
}
function stepY(p){
 const x=stepX(p);return Math.min(reach(p,x-.01),reach(p,x+.01))
}
function settle(p){
 for(const [k,pos] of Object.entries(p.things)){
   let def=items[k];if(!def[3])continue
   const rx=def[3]/(2*p.w),ry=def[4]/(2*p.d)
   pos[0]=clamp(pos[0],rx+.012,1-rx-.012)
   let depth=Math.min(...[pos[0]-rx,pos[0],pos[0]+rx].map(x=>reach(p,x)))
   pos[1]=clamp(pos[1],ry+.03,depth/p.d-ry-.025)
 }
 return p
}
function outline(p){
 let {w,d}=p
 if(p.shape===2)return [[0,0],[w,0],[w,d-2],[w-2,d],[2,d],[0,d-2]]
 let v=spans(p),poly=[[0,0],[w,0],[w,v[3]]]
 for(let i=3;i>=1;i--)if(v[i]!==v[i-1])poly.push([i*w/4,v[i]],[i*w/4,v[i-1]])
 return poly.concat([[0,v[0]]])
}
function pathCheck(p){
 // Breadth-first search for a continuous two-foot route from the door to the stairs.
 const boxes=Object.entries(p.things).filter(([k])=>items[k][3]).map(([k,[a,b]])=>[a*p.w,b*p.d,items[k][3]/2,items[k][4]/2,k])
 let collisions=new Set()
 for(let [x,y,r,s,k]of boxes)for(let [X,Y,R,S,K]of boxes)if(k!==K&&Math.abs(x-X)<r+R-.3&&Math.abs(y-Y)<s+S-.2){collisions.add(k);collisions.add(K)}
 const ok=(x,y)=>x>=1&&x<=p.w-1&&y>=.5&&y<=reach(p,x/p.w)&&!boxes.some(([a,b,r,s])=>Math.abs(x-a)<r+.93&&Math.abs(y-b)<s+.93)
 const goal=stepX(p)*p.w, end=stepY(p),queue=[],seen=new Set()
 const push=(x,y,prev)=>{let key=x*100+y;if(seen.has(key))return;seen.add(key);if(ok(x,y))queue.push([x,y,prev])}
 for(let delta of [0,-.5,.5,-1,1])push(Math.round(p.w*.94)/2+delta,.5,null)
 let route=[]
 for(let i=0;i<queue.length;i++){
   let cur=queue[i],[x,y]=cur
   if(y>=end-.5&&Math.abs(x-goal)<1.1){for(let q=cur;q;q=q[2])route.unshift(q.slice(0,2));break}
   push(x,y+.5,cur);push(x+(x<goal?.5:-.5),y,cur);push(x+(x<goal?-.5:.5),y,cur);push(x,y-.5,cur)
 }
 return {route,overlap:[...collisions]}
}
function evaluate(p,j,crew=0){
 const area=spans(p).reduce((a,b)=>a+b)*p.w/4-(p.shape===2?4:0),t=p.things
 let seats=0,extras=0
 for(let k in t){seats+=items[k][2]||0;extras+=items[k][1]}
 let boards=Math.ceil(area*.375)+(t.bench?12:0)+(t.shade?16:0)+(p.shape===3?8:0)
 let cost=Math.round(area*(2+[0,.45,.25,1][p.wood]))+[0,120,95,65][p.rail]+[0,40,85,80][p.pattern]+(p.shape===3?80:0)+extras
 const {route,overlap}=pathCheck(p)
 const checks={...t,path:route.length>0,glass:p.rail===1,cable:p.rail===2,dark:p.wood===1||p.wood===3,split:p.shape===3,border:p.pattern===1,diamond:p.pattern===2,seats4:seats>=4,seats8:seats>=8,seats10:seats>=10,composite:p.wood===3}
 const goals=[['area',area+' / '+j.area+' sq ft',area>=j.area],...j.need.map(key=>[key,labels[key],!!checks[key]]),['budget',cost.toLocaleString('en-US')+' / '+j.budget.toLocaleString('en-US')+' coins',cost<=j.budget]]
 if(overlap.length)goals.push(['overlap','Space out furniture',false])
 let valid=goals.every(g=>g[2]),bonus=j.bonus.some(key=>checks[key])
 const stars=valid?3+Number(!!route.length)+Number(bonus):0
 const pay=j.pay?j.pay+(stars>=4?100:0)+(bonus?150:0)+crew*75:0
 return {area,boards,cost,seats,goals,route,overlap,valid,bonus,stars,pay}
}
function settleMill(s,now=Date.now()){
 if(s.mill&&s.mill.end<=now){s.boards+=s.mill.qty;s.mill=null;return true}
 return false
}

// Each job has a complete, ready-to-build plan. The same checks and costs
// apply to these plans and to custom designs.
const housePlans=[
 {rail:1,pattern:2,add:['table','chairs']},
 {rail:1,wood:1,add:['chairs','bench','flower']},
 {rail:2,wood:2,add:['table','grill','lights']},
 {wood:1,rail:1,pattern:2,add:['chairs','flower','bench']},
 {rail:2,pattern:1,add:['bar','lights','flower','grill']},
 {wood:3,add:['table','shade','chairs','flower']},
 {shape:3,rail:1,pattern:2,wood:2,add:['chairs','lights']},
 {rail:2,pattern:1,add:['table','chairs','bench','kitchen','shade']},
 {shape:3,pattern:2,rail:1,add:['table','shade','lights','bench','bar','flower']}
]
function readyPlan(j){
 const {add,...details}=housePlans[j.id]
 const p={...startPlan(j),...details,things:{}}
 for(const k of add)p.things[k]=items[k][3]?items[k].slice(-2):[0,0]
 return settle(p)
}
function boardsPerTree(player){
 return 3*(8+4*player.up.saw)
}
function cutPine(player){
 const gain=boardsPerTree(player)
 player.boards+=gain
 return gain
}
