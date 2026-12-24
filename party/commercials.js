// Marks and photographs from the four businesses' public websites.
// Serve local copies so players do not need to contact four other sites mid-game.
export const spots={
  popcorn:{short:'Popcorn',name:'Wooden Crate Popcorn Co.',id:'wc',images:['crate','city','gift'],render:popcorn,
    lines:[['Michigan grown','Pass the popcorn.'],['Sweet meets savory','Big City Popcorn'],['Gift samplers','Pick a few flavors.'],['Order online','WoodenCratePopcorn.com']]},
  blooms:{short:'Flowers',name:'Rollin’ Blooms',id:'rb',images:['shop','red','white'],render:blooms,
    lines:[['Owosso, Michigan','Rollin’ Blooms'],['Fresh roses','Just because.'],['Same-day delivery','Owosso and nearby towns'],['RollinBlooms.com','989-413-4071']]},
  john:{short:'John Hankerd',name:'Kori Shook & Associates',id:'ks',images:['home','farm','john'],render:property,
    lines:[['Owosso real estate','Room to gather.'],['Buying or selling?','Let’s talk about home.'],['Meet your local agent','John Hankerd'],['Call John Hankerd','989-277-9003']]},
  decks:{short:'Decks',name:'Premier Deck Builders',id:'pd',images:['1','2','3'],render:deck,
    lines:[['Britton, Michigan','Take game night outside.'],['Custom decks','Built for your backyard.'],['Decks and railings','Make room for friends.'],['Free estimates','734-474-8895']]}
};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');
const rect=(x,y,w,h,color)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
const pic=(key,x=0,y=0,w=640,h=500,fit='slice')=>
  `<image href="./${key}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid ${fit}"/>`;
const mark=(k,x,y,w,h)=>pic(k+'-m',x,y,w,h,'meet');
const label=(str,x,y,size,fill,kind='',anchor='start',max=548)=>
  `<text class="ad-${kind}" text-anchor="${anchor}" data-max="${max}" x="${x}" y="${y}" font-size="${size}" fill="${fill}">${esc(str)}</text>`;
const center=(str,y,size,color,kind='')=>label(str,320,y,size,color,kind,'middle');
const lift=art=>`<g class="spot-copy">${art}</g>`;
const full=(k,art)=>`<g class="spot-photo">${pic(k)}</g>`+rect(0,0,640,500,'url(#ad-shade)')+lift(art);
const strip=(k,y,h)=>pic(k,0,y,640,h);
const white='#fff';
export function preloadSpot(id){
  const ad=spots[id]||spots.popcorn;
  for(const asset of [...ad.images,'m']){
    const img=new Image();
    img.src='./'+ad.id+'-'+asset+'.webp';
  }
}
export function filmFrame(ad,i){
  const copy=ad.lines[i];
  return `<svg viewBox="0 0 640 500" role="img" aria-label="${esc([ad.name,...copy].join(' '))}" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="ad-shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="#060809" stop-opacity="0"/><stop offset="1" stop-color="#060809" stop-opacity=".92"/></linearGradient></defs>
    ${ad.render(i,...copy)}
  </svg>`;
}
function popcorn(i,tag,headline){
  const ink='#231912',gold='#ffe1a3';
  switch(i){
    case 0:return full('wc-crate',label(tag.toUpperCase(),44,369,26,gold,'wide')+label(headline,40,446,65,white,'strong'));
    case 1:return full('wc-city',rect(44,321,75,6,gold)+label(tag.toUpperCase(),44,377,25,gold,'wide')+label(headline,40,448,64,white,'strong'));
    case 2:return rect(0,0,640,500,'#f6ecdb')+pic('wc-gift',324,0,316,500)+lift(
      label('SAMPLERS',36,117,23,ink,'wide')+rect(36,143,68,5,'#cc8243')+
      ['Pick','a few','flavors.'].map((s,j)=>label(s,34,225+j*62,57,ink,'strong','start',270)).join('')+mark('wc',35,387,237,60));
    default:return rect(0,0,640,500,white)+strip('wc-city',0,151)+mark('wc',131,190,378,94)+
      lift(center(tag.toUpperCase(),358,24,ink,'wide')+rect(0,384,640,116,ink)+center(headline,453,41,white,'semibold'));
  }
}
function blooms(i,tag,headline){
  const plum='#59283d',rose='#ae3857',blush='#fcf2f3';
  switch(i){
    case 0:return rect(0,0,640,500,blush)+strip('rb-shop',0,326)+lift(center(headline,404,72,plum,'italic')+center(tag.toUpperCase(),458,23,rose,'wide'));
    case 1:return rect(0,0,640,500,blush)+pic('rb-red',262,0,390,500)+
      lift(label('FRESH ROSES',38,147,21,rose,'wide')+label('Just',36,232,77,plum,'italic')+label('because.',36,299,64,plum,'italic')+rect(40,341,85,3,rose));
    case 2:return full('rb-white',label(tag,36,384,63,white,'italic')+label(headline,40,441,34,'#ffe5ed','semibold'));
    default:return rect(0,0,640,500,white)+mark('rb',142,18,356,265)+
      `<path d="M0 320Q323 260 640 320V500H0Z" fill="${plum}"/>`+
      lift(center(tag,378,51,white,'serif')+center(headline,450,52,'#ffe1e5','semibold'));
  }
}
function property(i,tag,headline){
  const green='#426d27',dark='#24332d';
  switch(i){
    case 0:return full('ks-home',rect(0,0,305,112,white)+mark('ks',36,13,244,89)+label(tag.toUpperCase(),41,368,25,'#e0f4bf','wide')+label(headline,38,448,72,white,'serif'));
    case 1:return pic('ks-farm',0,0,640,338)+rect(0,338,640,162,dark)+rect(0,332,640,6,'#a7c879')+lift(center(tag.toUpperCase(),387,25,'#e0efcd','wide')+center(headline,456,52,white,'serif'));
    case 2:return rect(0,0,640,500,white)+pic('ks-john',0,0,309,500)+rect(309,0,6,500,green)+mark('ks',343,57,257,96)+
      lift(label('LOCAL AGENT',345,228,22,green,'wide')+label('John',343,301,66,dark,'serif')+label('Hankerd',343,369,61,dark,'serif')+label('Owosso, MI',345,425,30,green,'semibold'));
    default:return rect(0,0,640,500,white)+mark('ks',104,37,432,162)+rect(0,227,640,273,dark)+lift(center(tag,301,48,white,'serif')+center(headline,386,68,'#d8f3b8','semibold')+center('Office  989-720-4242',450,28,white,'semibold'));
  }
}
function deck(i,tag,headline){
  const pine='#102921',mint='#bcf2d0',fog='#e7ede6';
  switch(i){
    case 0:return full('pd-1',rect(0,0,317,125,fog)+mark('pd',38,24,251,79)+label(tag.toUpperCase(),42,369,25,mint,'wide')+label(headline,40,442,54,white,'strong'));
    case 1:return strip('pd-2',0,315)+rect(0,315,640,185,pine)+lift(rect(42,348,6,98,mint)+label(tag.toUpperCase(),72,378,26,mint,'wide')+label(headline,70,439,48,white,'strong','start',530));
    case 2:return full('pd-3',label(tag.toUpperCase(),42,370,24,mint,'wide')+label(headline,39,443,53,white,'strong'));
    default:return rect(0,0,640,500,fog)+mark('pd',110,51,420,148)+rect(0,246,640,254,pine)+lift(center(tag.toUpperCase(),322,27,mint,'wide')+center(headline,400,73,white,'strong')+center('Britton, Michigan',456,30,mint,'semibold'));
  }
}
