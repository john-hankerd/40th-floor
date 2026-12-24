// Use the same calendar in every room, including for guests outside Michigan.
const eastern = new Intl.DateTimeFormat('en-US', {
  timeZone:'America/Detroit', year:'numeric', month:'numeric', day:'numeric'
});

// Gregorian Easter, returned as a UTC date for calendar-day arithmetic only.
export function easter(year){
  const a=year%19, b=Math.floor(year/100), c=year%100;
  const d=Math.floor(b/4), e=b%4;
  const f=Math.floor((b+8)/25), g=Math.floor((b-f+1)/3);
  const h=(19*a+b-d-g+15)%30;
  const i=Math.floor(c/4), k=c%4;
  const l=(32+2*e+2*i-h-k)%7;
  const m=Math.floor((a+11*h+22*l)/451);
  const marchOffset=h+l-7*m+114;
  return Date.UTC(year,Math.floor(marchOffset/31)-1,marchOffset%31+1);
}

export function seasonAt(instant=Date.now()){
  const parts=Object.fromEntries(eastern.formatToParts(instant).map(p=>[p.type,Number(p.value)]));
  const {year,month,day}=parts;
  if(month===12 && day<=25)return 'christmas';
  if((month===12 && day===31)||(month===1 && day===1))return 'newyear';
  if(month===2 && day<=14)return 'valentine';
  if(month<=2 || month===12)return 'winter';
  if(month<=5){
    const daysToEaster=(easter(year)-Date.UTC(year,month-1,day))/86400000;
    return daysToEaster>=0 && daysToEaster<=7?'easter':'spring';
  }
  if(month<=8)return 'summer';
  if(month===10 && day>=15)return 'halloween';
  return 'fall';
}
