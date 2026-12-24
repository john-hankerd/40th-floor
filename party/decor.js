
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const use=(name,x,y,size=1,rot=0,color='inherit')=>`<use href="#pf-${name}" transform="translate(${x} ${y}) rotate(${rot}) scale(${size})" color="${color}"/>`;
const heart='<path fill="currentColor" d="M0 15C-40 -10 -11 -29 0 -13C11 -29 40 -10 0 15Z"/>';
const flower=repeat(7,i=>`<ellipse rx="7" ry="12" cy="-11" fill="currentColor" transform="rotate(${i*360/7})"/>`)+'<circle r="8" fill="#ffcb34"/>';
const leaf='<path d="M0 22Q-3 10 -20 8L-13 3 -23 -8 -10 -6 -10 -16 -5 -11 0 -24 6 -11 11 -17 11 -5 22 -8 14 3 21 8Q4 9 0 22Z" fill="currentColor"/><path d="M0 21V-8M0 7L-9 1M0 7L10 -1" stroke="#a34733" stroke-width="2"/>';
const hat={
  christmas:`<path fill="#eb3545" d="M-47 -36C-48 -92 -28 -114 2 -106Q44 -94 69 -50Q34 -69 36 -44Z"/>
    <path d="M-35 -71Q-25 -94 -10 -94" stroke="#ff7770" stroke-width="8"/>
    <path d="M34 -58L30 -76Q24 -62 26 -54" fill="#a51b38" stroke="none"/>
    <path fill="#fffcf2" d="M-57 -40Q-60 -53 -44 -58Q4 -75 44 -55Q58 -49 51 -34Q48 -24 33 -30Q-9 -43 -40 -29Q-54 -23 -57 -40Z"/>
    <circle cx="68" cy="-48" r="16" fill="#fffdf6"/>`,
  winter:`<circle cx="-7" cy="-104" r="17" fill="#fffdf9"/>
    <path d="M-52 -38Q-52 -93 -6 -94Q46 -92 51 -38Z" fill="#5a69ea"/>
    <path d="M-36 -69Q-3 -55 37 -68" stroke="#b6eaff" stroke-width="9"/>
    <rect x="-57" y="-51" width="114" height="24" rx="11" fill="#fff9da"/>
    <path d="M-40 -45v12m20 -12v12m20 -12v12m20 -12v12m20 -12v12" stroke-width="3"/>`,
  valentine:`<path d="M-52 -33Q0 -90 52 -33M-18 -54L-33 -89M20 -54L36 -89" />
    <g color="#ff355e" stroke-width="4"><g transform="translate(-34 -92) rotate(-18)">${heart}</g><g transform="translate(37 -92) rotate(18)">${heart}</g></g>`,
  spring:`<g transform="translate(22 -56) scale(1.3)" color="#fffbf3" stroke-width="2">${flower}</g>`,
  summer:`<path fill="#ff8a40" d="M-54 -36C-44 -96 24 -99 46 -38Z"/><path d="M-48 -50 Q10 -61 48 -46 Q90 -35 45 -28Z" fill="#ffcf44"/>`,
  easter:`<path d="M-34 -46C-94 -133 -29 -165 -10 -56M8 -56C19 -176 89 -126 36 -41" fill="#fffbf8"/><path d="M-29 -66L-45 -102M28 -66L41 -102" stroke="#ff92be" stroke-width="12"/>`,
  fall:`<path d="M-53 -28Q-43 -90 -11 -81L26 -74Q50 -72 53 -32Q-2 -52 -53 -28Z" fill="#ed7043"/><path d="M-6 -83L-13 -99" stroke-width="10"/><g transform="translate(35 -55) rotate(25) scale(.7)" color="#ffc336" stroke-width="2">${leaf}</g>`,
  halloween:`<path d="M-42 -46L-12 -119L37 -103L9 -99L41 -45Z" fill="#6635ab"/><path d="M-33 -68L30 -68L36 -52H-38Z" fill="#ff9d34"/><ellipse cy="-43" rx="67" ry="11" fill="#40245d"/>`,
  newyear:`<path d="M-37 -49L-46 -116H46L37 -49Z" fill="#433280"/><path d="M-39 -69H39L37 -51H-37Z" fill="#ffca46"/><rect x="-57" y="-54" width="114" height="15" rx="6" fill="#624aaf"/>`
};
const pine=`<path d="M-12 -30H12V8H-12Z" fill="#754442"/>
  ${repeat(3,i=>`<g transform="translate(0 ${-12-i*48}) scale(${1-i*.196})">
    <path d="M0 -129Q24 -74 86 -11Q93 0 58 -2Q24 6 0 6Q-45 7 -82 0Q-95 -4 -83 -16Q-28 -73 0 -129Z" fill="${['#076256','#07836a','#10a781'][i]}" stroke="#103c48" stroke-width="5"/>
    <path d="M-83 -13Q-18 -92 0 -126Q20 -84 82 -12Q87 -2 68 -8Q51 -7 36 -24Q15 -9 -5 -30Q-32 -15 -49 -24Q-83 -5 -83 -13Z" fill="#c5ecfa"/>
    <path d="M-80 -14Q-38 -55 0 -132Q35 -64 74 -20Q45 -26 35 -35Q12 -22 -4 -44Q-27 -27 -44 -35Q-59 -21 -80 -14Z" fill="#fffefa"/>
  </g>`)}
`;
const decorated=`${use('pine',0,0)}
  <path d="M-39 -114Q6 -83 46 -111M-53 -69Q-13 -42 57 -65" stroke="#ffdb62"/>
  ${[[-36,-108],[-12,-99],[26,-102],[7,-143],[-55,-53],[-21,-46],[18,-47],[49,-55],[-40,-21],[10,-24],[68,-25]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="8" fill="${['#ff4a54','#ffe043','#fd90bf'][i%3]}" stroke="#123946" stroke-width="2"/><circle cx="-2.5" cy="-2" r="2.2" fill="white" stroke="none"/></g>`).join('')}
  <path transform="translate(0 -190)" d="M0 -24L7 -8L24 -6L11 6L14 22L0 14L-15 22L-12 5L-24 -6L-7 -8Z" fill="#ffda3f"/>`;
const parcel=`<rect x="-34" y="-50" width="68" height="50" fill="currentColor" rx="5"/>
  <rect x="-40" y="-56" width="80" height="17" fill="currentColor" rx="4"/>
  <path fill="#ffcf36" d="M-7 0V-56H7V0ZM0 -57C-48 -56 -27 -97 0 -57C23 -94 48 -57 0 -57Z"/>`;
const snowman=`<g stroke="#23466b" stroke-width="3"><circle cy="-40" r="46" fill="white"/><circle cy="-102" r="36" fill="white"/>
  <path d="M-34 -80Q-14 -71 33 -82L35 -66L19 -64L29 -35L12 -31L4 -63L-34 -65Z" fill="#fc5868"/>
  <path d="M-35 -112Q0 -125 36 -112Q25 -170 -14 -146Q-34 -143 -35 -112Z" fill="#6951c6"/>
  <path d="M-38 -114Q-4 -122 38 -113" stroke="#98b4ff" stroke-width="13"/><circle cy="-151" r="10" fill="white"/>
  <path d="M8 -93L42 -87L8 -84Z" fill="#ff8b28" stroke="#cb571d" stroke-width="2"/>
  <g fill="#17305b"><circle cx="-6" cy="-98" r="3"/><circle cx="19" cy="-98" r="3"/><circle cy="-46" r="3"/><circle cy="-24" r="3"/></g></g>`;
const egg=`<path d="M0 0C-62 0 -32 -94 0 -94C32 -94 62 0 0 0Z" fill="currentColor"/>
<path d="M-29 -31L-13 -45L0 -32L14 -45L30 -31M-24 -60H24" fill="none" stroke="#fff9cf" stroke-width="7"/>
<path d="M-15 -18H15" stroke="#fff9cf" stroke-width="6" stroke-dasharray="1 14"/>`;
const pumpkin=`<path d="M0 -61L-4 -87L9 -89L5 -61" fill="#648439"/>
<g fill="currentColor"><ellipse cx="-19" cy="-36" rx="30" ry="36"/><ellipse cx="19" cy="-36" rx="30" ry="36"/><ellipse cy="-35" rx="23" ry="37"/></g>`;
const jack=`${use('pumpkin',0,0,1,0,'#ff912a')}<path fill="#52275b" stroke="none" d="M-31 -38L-16 -54L-8 -38ZM9 -38L16 -54L30 -38ZM-28 -31L-13 -24V-19H-6V-23L6 -23V-19H13V-24L28 -31Q0 9 -28 -31Z"/>`;
const daisy=`<path d="M0 -2Q2 -56 -5 -89" stroke="#168662" stroke-width="6"/>
<path fill="#2da86c" stroke="#168662" d="M0 -12Q-29 -9 -32 -47Q-10 -41 0 -12Q3 -47 30 -50Q24 -15 0 -12"/>
<g transform="translate(-5 -93) scale(1.4)" stroke-width="1.3" stroke="#925871">${flower}</g>`;
const palm=`<path d="M-18 0Q0 -95 0 -157Q16 -130 19 -2Z" fill="#cf7741" stroke="#703f45"/>
<path d="M-6 -43L12 -49M-2 -76L11 -81M2 -107L7 -109" stroke="#96462a" />
${[-84,-35,20,70,119].map((angle,i)=>`<path transform="translate(0 -150) rotate(${angle})" fill="${i%2?'#16af74':'#0d936b'}" stroke="#186653" d="M0 0Q40 -93 103 4L74 -5L66 -22L65 -6Q20 -10 0 0Z"/>`).join('')}`;
const ball=`<circle cy="-41" r="41" fill="#fff6ee"/><path d="M-23 -57Q0 -84 29 -66Q7 -92 -24 -74ZM-23 -57Q14 -65 40 -35Q36 -9 11 -2Q14 -40 -23 -57ZM-23 -57Q-42 -46 -26 -9Q-39 -20 -40 -41Z" fill="#ff5252" stroke="none"/><circle cx="-23" cy="-57" r="7" fill="#ffdc42" stroke-width="2"/>`;
const snow=repeat(6,i=>`<path transform="rotate(${i*60})" d="M0 0V-20M-5 -15L0 -10L5 -15" fill="none" stroke="currentColor" stroke-width="3"/>`);
const spark='<path d="M0 -21 Q2 -3 15 0 Q2 3 0 21 Q-2 3 -15 0 Q-2 -3 0 -21Z" fill="currentColor"/>';
const fireworks=repeat(15,i=>`<path transform="rotate(${i*24})" d="M0 -13V-${i%2?34:26}M0 -${i%2?41:33}v-1" stroke="currentColor" stroke-width="2.4"/>`);
const defs={leaf,heart,flower,spark,fireworks,snow,pine,decorated,parcel,snowman,egg,pumpkin,jack,daisy,palm,ball};

export {hat,defs,repeat,use};
