// Four five-second illustrated scenes. All artwork and copy are local to the game.
// Product details: woodencratepopcorn.com/collections/gourmet-caramel-corn
// Delivery: rollinblooms.com | Agent: korishook.com/agents/john-hankerd
// Services and estimates: premierdeckbuildersllc.com
export const spots={
  popcorn:{
    short:'Popcorn',name:'Wooden Crate Popcorn Co.',size:41,ink:'#761f21',paper:'#fff6d9',sun:'#ffcc59',art:popcorn,
    lines:[
      ['Game night?','Pass the popcorn!'],
      ['Buttery Caramel','or White Cheddar?'],
      ['Can’t decide?','Make it a gift basket.'],
      ['Pick your favorites','WoodenCratePopcorn.com']
    ]
  },
  blooms:{
    short:'Flowers',name:'Rollin’ Blooms',size:61,ink:'#6c143e',paper:'#fff5ee',sun:'#ffbbcb',art:bouquet,
    lines:[
      ['A birthday coming up?','Say it with flowers.'],
      ['Or surprise someone','just because.'],
      ['Same-day delivery','in and around Owosso'],
      ['RollinBlooms.com','989-413-4071']
    ]
  },
  john:{
    short:'John Hankerd',name:'Kori Shook & Associates',size:44,ink:'#12294b',paper:'#fff8e4',sun:'#93d6eb',art:homes,
    lines:[
      ['Buying in Owosso?','Talk to John Hankerd.'],
      ['Ready to sell?','Ask John about pricing.'],
      ['John Hankerd','Mr. Owosso 2024–25'],
      ['Call John Hankerd','989-277-9003']
    ]
  },
  decks:{
    short:'Decks',name:'Premier Deck Builders',size:48,ink:'#143b34',paper:'#fff6d6',sun:'#ffc477',art:porch,
    lines:[
      ['Next game night?','Take it outside.'],
      ['Custom decks','built for your backyard'],
      ['Add deck lighting','and play past sunset.'],
      ['Call for a free estimate','734-474-8895']
    ]
  }
};
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(x,y,art,scale=1,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${art}</g>`;
const motion=(cls,art,delay=0)=>`<g class="film-${cls}" style="animation-delay:${delay}s">${art}</g>`;
const star='<path d="M0-23Q3-4 19 0Q3 3 0 23Q-3 3-19 0Q-3-3 0-23" fill="#fffdf0"/>';
const shine=()=>[[80,182],[162,295],[471,135],[561,267],[134,117],[500,322]].map(([x,y],i)=>group(x,y,motion('twinkle',star,-i*.52),.65+(i%2)*.45)).join('');
function text(y,value,size,color,face='Trebuchet MS, sans-serif'){
  return `<text x="320" y="${y}" font-family="${face}" font-size="${size}" fill="${color}" stroke="${color}" stroke-width=".75" font-weight="900" text-anchor="middle" letter-spacing="-1">${value.replaceAll('&','&amp;')}</text>`;
}
export function filmFrame(ad,i){
  const [headline,line]=ad.lines[i];
  const {paper,ink,sun,name}=ad;
  return `<svg viewBox="0 0 640 500" role="img" aria-label="${[name,headline,line].join(' ').replaceAll('&','&amp;')}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="skyspot" x2="0" y2="1"><stop stop-color="${paper}"/><stop offset="1" stop-color="${sun}"/></linearGradient>
    <pattern id="halftone" width="9" height="9" patternUnits="userSpaceOnUse"><circle r="1.6" cx="3" cy="3" fill="${ink}" opacity=".14"/></pattern>
  </defs>
  <rect width="640" height="500" fill="url(#skyspot)"/>
  <rect width="640" height="500" fill="url(#halftone)"/>
  ${ad.art(i)}
  <path d="M0 0H640V79Q320 102 0 79Z" fill="${ink}"/>
  <path d="M0 0H640V73Q320 96 0 73Z" fill="${paper}"/>
  ${text(60,name,ad.size,ink,'Georgia, serif')}
  <path d="M0 366Q320 343 640 366V500H0Z" fill="${paper}"/>
  <path d="M0 374Q320 351 640 374V500H0Z" fill="${ink}"/>
  ${motion('caption',text(417,headline,headline.length>20?42:49,paper)+text(470,line,line.length>22?38:line.length>18?43:51,'#ffdf80'))}
  </svg>`;
}

function kernel(color){
  return `<path d="M-17 7Q-31-5-17-15Q-11-30 4-22Q20-25 21-10Q34 2 20 12Q17 28-1 21Q-21 29-17 7Z" fill="${color}" stroke="#8a491e" stroke-width="3"/>
  <path d="M-14-6Q-10-17 0-13M7 3Q6 11 14 11" fill="none" stroke="#fff" opacity=".75" stroke-width="5" stroke-linecap="round"/>
  <path d="M-6 8Q-4-5 4 0Q-2 3-1 10" fill="#b86624"/>`;
}
function popcorn(i){
  const corn=n=>kernel(n%3?'#fff8d7':'#ffb044');
  const pile=repeat(20,n=>group((n%7-3)*33+(n>13?15:0),-69-Math.floor(n/7)*23+Math.abs(3-n%7)*8,motion('bounce',corn(n),n*.027),1,n*71));
  const box=`${pile}<path d="M-123-50H123L97 115H-97Z" fill="#fff2ce" stroke="#6d2d22" stroke-width="7"/>
    ${repeat(5,n=>`<path d="M${-112+n*49}-48h27L${-70+n*39} 112h-23Z" fill="#e93e30"/>`)}
    <rect x="-128" y="-63" width="256" height="23" rx="8" fill="#ff5840" stroke="#6d2d22" stroke-width="6"/>
    <ellipse cy="32" rx="86" ry="53" fill="#ffdb56" stroke="#75281b" stroke-width="5"/>
    <text y="49" text-anchor="middle" font-size="56" font-family="Georgia, serif" font-weight="900" fill="#75281b" transform="rotate(-7)">POP!</text>`;
  const rays=group(320,230,motion('rays',repeat(24,n=>`<path transform="rotate(${n*15})" d="M0 0L-26-420H26Z" fill="#ffad22" opacity=".24"/>`)));
  const shower=repeat(9,n=>group(42+n*70,180+(n%3)*66,motion('pop',corn(n),-n*.49),.8+n%3*.2));
  let art;
  if(i===1){
    art=[0,1].map(n=>group(182+n*276,219,motion('float',kernel(n?'#fff9de':'#e9962a'),-n*1.5),4.1,n?10:-12)).join('');
  }else if(i===2){
    art=group(320,230,motion('bounce',`${pile}
      <path d="M-170-26H170L142 100H-142Z" stroke="#663318" stroke-width="8" fill="#bf6735"/>
      <path d="M-163 14H163M-152 59H152" stroke="#71341b" stroke-width="7"/>
      <path d="M-20-26H20V101H-20Z" fill="#fc3f36"/>
      <path d="M0-25C-170-146-148 56 0-25C170-146 148 56 0-25Z" fill="#f83e37" stroke="#962020" stroke-width="8"/>
      <circle cy="-23" r="22" fill="#ff6052"/>`));
  }else art=group(320,228,motion('float',box),i===3?.93:1,i===3?8:-6);
  return rays+shower+art+shine();
}

function flower(color,petals=9){
  return `${repeat(petals,n=>`<ellipse rx="14" ry="26" cy="-24" fill="${color}" stroke="#852044" stroke-width="2.5" transform="rotate(${n*360/petals})"/>`)}
   <circle r="19" fill="#ffca4e" stroke="#8a4c12" stroke-width="3"/><circle r="12" fill="#f8912c"/>`;
}
function bouquet(i){
  const shades=['#ff527c','#fffcde','#ffa462','#f685c2','#ff3459'];
  const leaf='<path d="M0 0Q-40-60 23-105Q57-51 0 0" fill="#32896c" stroke="#1d564b" stroke-width="5"/>';
  const blooms=repeat(7,n=>group([-119,108,0,-65,62,-66,6][n],[-20,-10,-76,-55,-63,18,6][n],motion('bounce',flower(shades[(n+i)%5]),n*.12),[.83,.96,1.12,1,.82,.84,1.13][n],n*51));
  const bunch=repeat(7,n=>group(0,40,leaf,1.56,n*27-86))+blooms+`
    <path d="M-125 38L78 130H-54Z" fill="#e1a676" stroke="#874234" stroke-width="4"/>
    <path d="M-64 130L122 33L55 130Z" fill="#ffdeb0" stroke="#874234" stroke-width="4"/>
    <path d="M0 86C-104 23-99 138 0 86C104 23 99 138 0 86Z" fill="#fa3778" stroke="#971738" stroke-width="5"/>`;
  const heart='<path d="M0-15C-38-70-85-5 0 46C85-5 38-70 0-15" fill="#eb4274" stroke="#fff" stroke-width="6"/>';
  const petals=repeat(6,n=>group([50,139,530,569,96,501][n],137+(n*73)%188,motion('float',n%2?heart:flower(shades[n%5]),-.7*n),.53,n*55));
  if(i===1)return petals+group(320,220,motion('float',`<rect x="-168" y="-84" width="336" height="177" rx="17" fill="#fff9e9" stroke="#8e2859" stroke-width="7"/><path d="M-167-78L0 32L167-78M-164 86L-36 9M164 86L36 9" fill="none" stroke="#8e2859" stroke-width="6"/>${motion('bounce',heart)}`),1.08,-6)+shine();
  if(i===2){
    const van=`<path d="M-173 67V-81Q-173-98-156-98H45V-35H133L179 26V67Z" fill="#fb557d" stroke="#692345" stroke-width="7"/>
      <path d="M63-18H122L152 22H63Z" fill="#f4ffe8" stroke="#692345" stroke-width="5"/>
      ${group(-60,-16,flower('#fffceb'),1.22)}
      ${[-97,105].map(x=>`<circle cx="${x}" cy="70" r="35" fill="#432343"/><circle cx="${x}" cy="70" r="16" fill="#fff1c9"/>`).join('')}`;
    return petals+group(320,221,motion('drive',van))+shine();
  }
  return petals+group(320,225,motion('float',bunch),1,i===3?7:-5)+shine();
}

function landscape(night){
  const tree=`<path d="M-14 16V-126H14V16" fill="#6b402d"/>
    <path d="M0-220L-53-126H-32L-67-60H-41L-75-4H69L39-60H60L28-126H49Z" fill="${night?'#14474c':'#217b63'}"/>
    <path d="M0-220L-53-126H-32L-67-60H-41L-75-4H0Z" fill="#103844" opacity=".42"/>`;
  return `${night?'<rect width="640" height="400" fill="#38547b"/>':''}
    <circle cx="467" cy="164" r="71" fill="${night?'#fff4cf':'#ffbd48'}"/>
    ${night?'<circle cx="489" cy="139" r="61" fill="#38547b"/>':''}
    ${motion('cloud','<path d="M20 159q24-26 50-22q33-70 89-6q49-1 62 28M360 220q10-23 43-17q27-58 80 0q50-3 59 17" fill="white" opacity=".7"/>')}
    <path d="M0 265Q110 170 312 262T640 197V400H0" fill="${night?'#14616b':'#74ba89'}"/>
    <path d="M0 274Q170 352 360 280T640 279V400H0" fill="${night?'#0e4559':'#45a383'}"/>
    ${[[21,1.09],[95,.75],[548,.87],[621,1.13]].map(([x,k])=>group(x,311,tree,k)).join('')}`;
}
function homes(i){
  const key=`<path d="M-85-21H151V39H113V16H87V42H48V20H-85" fill="#ffca32" stroke="#6a4527" stroke-width="8"/>
  <circle cx="-92" r="68" fill="#ffd84d" stroke="#6a4527" stroke-width="8"/><circle cx="-109" r="23" fill="#feffea" stroke="#936421" stroke-width="7"/>
  <path d="M-78-40L-60-27M-20-7H127" stroke="#fff4ad" stroke-width="10" stroke-linecap="round"/>`;
  const cottage=`<path d="M-92 16V-84H-54V16" fill="#d8643d" stroke="#2c394a" stroke-width="6"/>
    <path d="M-134-9L0-88L134-9V103H-134Z" fill="#fff7da" stroke="#1a3450" stroke-width="8"/>
    <path d="M-165 0L0-109L165 0L151 19L0-76L-151 19Z" fill="#de5137" stroke="#1a3450" stroke-width="8" stroke-linejoin="round"/>
    <rect x="-29" y="13" width="58" height="90" rx="3" fill="#e95534" stroke="#1a3450" stroke-width="6"/>
    <circle cx="14" cy="58" r="5" fill="#ffdd66"/>
    ${[-83,83].map(x=>group(x,36,motion('bounce','<rect x="-26" y="-28" width="52" height="56" fill="#9bd9e1" stroke="#1a3450" stroke-width="6"/><path d="M0-29V29M-26 0H26" stroke="#1a3450" stroke-width="5"/>',.3))).join('')}
    <path d="M-42 107H42" stroke="#293441" stroke-width="14"/>`;
  let art;
  if(i===1)art=group(238,237,cottage,.86)+group(437,228,motion('bounce',`<path d="M-70 120V-99M-94-77H126" stroke="#29354a" stroke-width="22"/><path d="M-70 120V-99M-94-77H126" stroke="#fffceb" stroke-width="13"/>
      <rect x="-43" y="-56" width="165" height="129" rx="8" stroke="#fffcdf" stroke-width="6" fill="#be3e2f"/>
      <text x="42" y="-2" text-anchor="middle" fill="#fffdeb" font-size="48" font-weight="900">FOR</text><text x="42" y="56" text-anchor="middle" font-size="48" fill="#fffdeb" font-weight="900">SALE</text>`));
  else if(i===2)art=group(320,220,motion('float',`
    <path d="M-60 60L-104 136L-47 124L-19 144L8 56M60 60L104 136L47 124L19 144L-8 56" fill="#d13934" stroke="#782939" stroke-width="6"/>
    <circle r="105" fill="#f3ae28" stroke="#ffe875" stroke-width="12"/>
    <circle r="86" fill="#172b50" stroke="#fff4db" stroke-width="6"/>
    <path d="M-56-29L-27-12L0-49L27-12L56-29L44 27H-44ZM-43 33H43V44H-43Z" fill="#ffce48"/>`),.95)+shine();
  else if(i===3) art=group(320,218,motion('float',key),1.14,-22)+shine();
  else art=group(320,227,motion('bounce',cottage));
  return landscape(false)+art;
}
function porch(i){
  const night=i>=2;
  const chair=`<path d="M-47 61L-64-33Q-65-55 0-58T64-33L47 61" fill="${night?'#ec804d':'#f8f1ce'}" stroke="#582f25" stroke-width="6"/>
    <path d="M-37-48L-27 38M-13-52L-7 38M13-52L7 38M37-48L27 38" stroke="#9d5032" stroke-width="5"/>
    <path d="M-69 24H-47V89H-69ZM47 24H69V89H47Z" fill="#82452e"/>
    <path d="M-78 13H-39V27H-78ZM39 13H78V27H39ZM-50 46H50V66H-50Z" fill="#ffc572" stroke="#663623" stroke-width="6"/>`;
  const deck=`<path d="M0 284H640V385H0Z" fill="#b96439"/>
    <path d="M0 302H640M0 330H640" stroke="#783e2e" stroke-width="4"/>
    ${repeat(12,n=>`<path d="M${n*62} 284l${(n-5)*23} 104" stroke="#783e2e" stroke-width="4"/>`)}
    ${repeat(21,n=>`<path d="M${n*32} 221V284" stroke="#34283a" stroke-width="7"/>`)}
    <path d="M0 220H640M0 281H640" stroke="#462a23" stroke-width="15"/>
    <path d="M0 210H640" stroke="#e29558" stroke-width="9"/>
    ${repeat(5,n=>`<path d="M${n*160} 203V290" stroke="#573327" stroke-width="16"/>`)}`;
  const lights=`<path d="M0 82Q320 181 640 82" stroke="#322e31" stroke-width="5" fill="none"/>
    ${repeat(11,n=>group(43+n*55,148-1.42*(n-5)**2,motion('light','<circle r="22" fill="#ffcb58" opacity=".32"/><path d="M0-17V-5" stroke="#352c26" stroke-width="7"/><circle r="9" fill="#fff3ae"/>',n*.12)))}`;
  const chairs=group(190,265,motion('bounce',chair,.1),.92,-5)+group(450,265,motion('bounce',chair,.3),.92,5);
  const location=`<rect x="184" y="153" rx="15" width="272" height="54" fill="#143b34"/>${text(193,'Britton, MI',43,'#fff6da')}`;
  return landscape(night)+motion('build',deck)+(night?lights:'')+(i!==1?chairs:'')+([1,3].includes(i)?location:'');
}
