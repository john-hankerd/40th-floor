const $=id=>document.getElementById(id);
const icons={
coin:'<path fill="#ffad00" stroke="#6f3907" d="M7 1h10v2h4v4h2v10h-2v4h-4v2H7v-2H3v-4H1V7h2V3h4z"/><path fill="#ffe737" d="M7 2h10v2h3v3h2v8h-3v3h-3v2H7v-2H4v-3H2V7h2V4h3z"/><path fill="#f79200" d="M9 6h6v12H9z"/><path fill="#fffa94" d="M7 3h8v2H8v2H5v5H3V7h2V5h2zM11 7h4v9h-4z"/>',
cup:'<path fill="#ffd62c" d="M5 2h14v2h5v6h-2v2h-4v2h-2v2h-2v3h5v3H5v-3h5v-3H8v-2H6v-2H2v-2H0V4h5zm0 4H2v3h3zm14 0v3h3V6z" fill-rule="evenodd"/><path fill="#f68e03" d="M15 2h4v10h-2v2h-2v2h-3v-4h3zM5 21h14v2H5z"/><path fill="#fff7ae" d="M7 3h3v8H7z"/>',
play:'<path fill="white" stroke="#101e31" stroke-width="1.8" stroke-linejoin="round" d="M5 2L22 12 5 22Z"/>',
tool:'<path fill="white" stroke="#101e31" stroke-width="1.7" stroke-linejoin="round" fill-rule="evenodd" d="M21.7 5.8L17 10l-3-3 4.3-4.6Q9 0 9.3 10.3L2 17.6Q0 23 6 22l7.8-7.7Q24 15 21.7 5.8ZM4.7 18.5h1v1h-1z"/>',
help:'<circle cx="12" cy="12" r="10" fill="white"/><path fill="none" stroke="#132744" stroke-width="3" d="M8.4 9Q8 5.8 12 5.8T15.3 10L12 13v1.8M12 16.2v2.5"/>',
full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
sound:'<path fill="white" stroke="none" d="M1 8h5l6-5v18l-6-5H1Z"/><path d="M15 8q4 4 0 8m3-12q8 8 0 16"/>',
mute:'<path fill="white" stroke="none" d="M1 8h5l6-5v18l-6-5H1Z"/><path d="M15 9l7 7m0-7l-7 7"/>',
pause:'<path stroke-width="5" d="M7 3v18M17 3v18"/>',x:'<path d="M4 4l16 16M20 4L4 20"/>',
hands:'<circle cx="12" cy="5" r="2"/><path d="M12 9V16M3 4l5 7h8l5-7M7 22l5-6 5 6"/>',
fly:'<circle cx="17" cy="8" r="2"/><path d="M2 9l8 4 12-1M2 17l8-4M14 13l7 6"/>',
flip:'<path d="M6 5a9 9 0 1 1-2.7 9M5 0v7h7"/>',
jump:'<path stroke-width="3.5" d="M3 12l9-8 9 8M3 21l9-8 9 8"/>'};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" '+(['full','sound','mute','pause','x','hands','fly','flip','jump'].includes(k)?'fill="none" stroke="white" stroke-width="2.5"':'')+'>'+icons[k]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const letters={
M:[88,'M0 100V0H30L44 40 58 0H88V100H63V48L50 84H38L25 48V100Z'],
O:[69,'M0 12L12 0H57L69 12V88L57 100H12L0 88ZM26 23V77H43V23Z'],
T:[68,'M0 0H68V24H47V100H21V24H0Z'],
R:[71,'M0 0H57L69 12V53L57 64 73 100H44L31 67H26V100H0ZM26 22V45H43V22Z'],
B:[70,'M0 0H57L68 11V40L59 49 70 58V88L58 100H0ZM26 21V40H42V21ZM26 60V79H44V60Z'],
I:[28,'M0 0H28V100H0Z'],
K:[73,'M0 0H26V37H30L44 0H73L51 48 74 100H44L30 62H26V100H0Z'],
E:[61,'M0 0H61V23H26V39H56V60H26V77H61V100H0Z'],
F:[62,'M0 0H62V23H27V41H57V64H27V100H0Z'],
N:[73,'M0 0H26L48 48V0H73V100H48L25 52V100H0Z'],
Z:[66,'M0 0H66V21L30 77H66V100H0V78L36 23H0Z'],
S:[68,'M0 12L12 0H56L68 12V33H42V22H26V37L58 43 68 53V88L56 100H12L0 88V67H26V78H42V62L10 56 0 46Z']};
function word(s,y,w,col){
let x=0,p='';
for(let l of s){let [a,d]=letters[l];p+='<path fill-rule="evenodd" transform="translate('+x+')" d="'+d+'"/>';x+=a+6}
return '<g transform="translate('+((700-w)/2+9)+' '+y+') skewX(-11) scale('+w/(x-6)+' 1)"><defs><g id="'+col+'">'+p+'</g></defs>'+[13,9,5,0].map(v=>'<use href="#'+col+'" y="'+v+'" stroke="#081528" stroke-width="15" stroke-linejoin="round"/>').join('')+'<use href="#'+col+'" y="7" fill="'+(y<50?'#637e9e':'#c84b04')+'"/><use href="#'+col+'" fill="url(#g'+col+')" stroke="'+(y<50?'white':'#fff785')+'" stroke-width="1.4"/></g>'}
$('logo').innerHTML='<svg aria-hidden="true" viewBox="0 0 700 251"><defs><linearGradient id="ga" x2="0" y2="1"><stop stop-color="white"/><stop offset=".52" stop-color="#fff"/><stop offset=".53" stop-color="#e4ecf5"/><stop offset="1" stop-color="#b6cbde"/></linearGradient><linearGradient id="gb" x2="0" y2="1"><stop stop-color="#fff857"/><stop offset=".5" stop-color="#ffda05"/><stop offset=".51" stop-color="#ffc505"/><stop offset="1" stop-color="#ff8a05"/></linearGradient></defs>'+word('MOTORBIKE',10,652,'a')+word('FRENZIE',122,564,'b')+'</svg>';
