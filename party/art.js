const ink='#221943';
const glyph={
 P:'M1 0H39Q78 0 78 36Q78 73 34 71V98H1ZM34 24V46Q48 47 48 35Q48 23 34 24Z',
 A:'M-4 98L18 0H63L86 98H52L49 81H31L28 98ZM34 58H46L40 24Z',
 R:'M1 0H41Q78 0 78 33Q78 55 61 61L83 98H44L32 68V98H1ZM32 24V45Q47 46 47 34Q47 23 32 24Z',
 T:'M-3 0H77V29H54V98H20V29H-3Z',
 Y:'M-5 0H31L41 35L51 0H86L57 64V98H24V64Z',
 F:'M2 0H74V27H35V40H65V66H35V98H2Z',
 L:'M1 0H35V69H71V98H1Z',
 O:'M43 -2Q85 -2 85 49Q85 100 43 100Q1 100 1 49Q1 -2 43 -2ZM43 24Q34 24 34 49Q34 74 43 74Q52 74 52 49Q52 24 43 24Z'
};
function word(s,x,y,offsets,color){
  const paths=Array.from(s,(c,i)=>{
    const [dx,dy,tilt]=offsets[i];
    return '<path transform="translate('+dx+' '+dy+') rotate('+tilt+' 40 49)" d="'+glyph[c]+'"/>';
  }).join('');
  return `<g transform="translate(${x} ${y})" fill-rule="evenodd" stroke-linejoin="round">
  <g stroke="${ink}" stroke-width="14" fill="${ink}" transform="translate(2 11)">${paths}</g>
  <g stroke="${ink}" stroke-width="14" fill="${ink}">${paths}</g>
  <g fill="${color}" stroke="${color}" stroke-width="1">${paths}</g></g>`;
}
const sparkle='<path d="M0 -22 Q2 -3 17 0 Q2 3 0 22 Q-2 3 -17 0 Q-2 -3 0 -22Z" fill="#fffef2" stroke="#221943" stroke-width="3"/>';
function face(blink){
  return `<g fill="${ink}" stroke="none"><ellipse cx="-19" cy="-7" rx="6.3" ry="13"/>
  ${blink?'<path d="M11 -3 Q19 -13 28 -6" stroke="#221943" stroke-width="6" fill="none"/>':'<ellipse cx="19" cy="-7" rx="6.3" ry="13"/>'}
  <path d="M-17 11 Q0 18 18 9 Q15 33 1 33 Q-12 33 -17 11Z"/><path fill="#ff7169" d="M-7 26Q1 20 10 25 Q2 34 -7 26"/>
  <ellipse cx="-34" cy="8" rx="8" ry="4.5" fill="#fb8052"/><ellipse cx="34" cy="8" rx="8" ry="4.5" fill="#fb8052"/></g>`;
}
export const logo=`<svg role="img" aria-label="Party Floor" class="logo" viewBox="0 0 800 286" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <g stroke="${ink}" stroke-width="6">
  <g class="pal left"><g transform="translate(101 165) rotate(-18)">
    <path d="M-18 44Q-40 99 -63 65M17 47Q29 90 38 85" stroke-width="10"/>
    <path fill="#fffdf2" d="M-45 72Q-59 94 -81 77C-100 62 -89 40 -71 48Q-56 52 -45 72ZM27 82Q57 77 69 93Q79 109 34 106Q21 103 27 82Z"/>
    <path d="M-86 64Q-79 77 -54 79M27 97H69" stroke-width="3"/>
    <path fill="#ffcf36" d="M-14 -62Q0 -94 14 -62L28 -32L64 -29Q88 -26 68 -5L42 18L48 53Q52 79 28 66L0 50L-30 66Q-54 78 -48 51L-42 18L-69 -7Q-87 -27 -62 -29L-29 -32Z"/>
    <path d="M-36 42L-39 54L-17 43M-56 -18L-39 -19" stroke="#fff4a2" stroke-width="6"/>
    ${face(true)}
  </g></g>
  <g class="pal right"><g transform="translate(694 148) rotate(17)">
    <path d="M-18 42Q-22 94 -49 86M21 47Q44 82 56 58" stroke-width="10"/>
    <path fill="#fffdf2" d="M-36 81Q-65 68 -76 87Q-82 105 -39 103Q-30 99 -36 81ZM42 66Q50 40 68 42C94 44 78 83 54 80Z"/>
    <path d="M-74 94L-35 95M53 76Q77 66 75 48" stroke-width="3"/>
    <path d="M-54 20Q-91 26 -88 -7M54 10Q94 4 80 -26" stroke-width="8"/>
    <circle r="61" fill="#ff83ad"/>
    <path d="M-43 -26Q-48 -19 -49 -11" stroke="#ffd2de" stroke-width="8"/>
    <path d="M-35 -51L2 -111L34 -51Q0 -39 -35 -51Z" fill="#9964fc"/>
    <path d="M-19 -77L14 -88L21 -74L-29 -58Z" fill="#ffe145" stroke-width="3"/>
    <circle cx="2" cy="-112" r="10" fill="#ffe145"/>
    ${face(false)}
  </g></g></g>
  <g transform="rotate(-4 400 143)">
    ${word('PARTY',193,29,[[0,6,-6],[81,-1,-3],[170,-4,0],[254,-1,2],[336,6,6]],'#fffdf3')}
    ${word('FLOOR',188,139,[[0,2,-4],[81,1,-3],[157,1,0],[248,3,3],[342,7,6]],'#ffdb3e')}
  </g>
  <g transform="translate(141 54) rotate(-12)">${sparkle}</g>
  <g transform="translate(651 235) scale(.84)">${sparkle}</g>
  <g transform="translate(31 90) scale(.6)">${sparkle}</g>
  <g transform="translate(782 185) scale(.7)">${sparkle}</g>
  <path d="M168 95l-15 -7M179 79l-6 -15M623 60l15 -15M633 75l19 -4" stroke="${ink}" stroke-width="6"/>
</svg>`;
const pics={
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 1.5-2 2.5M12 17h.01"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 crown:'<path d="M4 17 2 6l6 5 4-8 4 8 6-5-2 11ZM5 21h14"/>',
 tv:'<rect x="2" y="4" width="20" height="14" rx="3"/><path d="M8 21h8"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 people:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2q0-5 7-5t7 5v2M16 5q6 3 0 6M18 15q4 1 4 6"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M4 16Q2 16 2 13V5Q2 2 5 2H13Q16 2 16 5"/>',
 play:'<path d="M6 3v18l14-9z" fill="currentColor"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 check:'<path d="M3 12l6 6L21 5"/>',
 exit:'<path d="M11 4H4v16h7m5-13 5 5-5 5m5-5H9"/>',
 trophy:'<path d="M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 8 6 7m10-7h4q0 8-6 7M12 15v6m-5 0h10"/>'
};
export function icon(id){
  return '<svg class="icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+pics[id]+'</svg>';
}
export const avatars=['🦊','🐸','🐼','🐯','🐵','🐧','🦁','🐨'];
export function scatter(){
  const shapes=['M1 8Q10 -5 13 10T26 10','M4 5L8 16','M2 10L8 2L14 12L21 4','M4 7A5 5 0 1 0 14 7A5 5 0 1 0 4 7'];
  let seed=54; const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  return Array.from({length:58},(_,i)=>{
    const x=(i%10+rand())*10,y=(Math.floor(i/10)+rand())*16.6;
    if(x>29 && x<71) return '';
    return `<svg style="left:${x}%;top:${y}%;transform:rotate(${rand()*360}deg);width:${12+rand()*23}px" viewBox="-4 -5 36 28"><path d="${shapes[i%4]}" fill="none" stroke="${['#fff9de','#f55491','#8061ec','#ffda3b','#127f94'][i%5]}" stroke-width="${i%4===1?8:4}" stroke-linecap="round"/></svg>`;
  }).join('');
}
