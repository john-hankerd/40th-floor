// Use the existing 40th Floor GA4 property. The tag is optional, never awaited.
const measurement='G-ZEPFLRSCPX';
const locationOverride='https://40thfloor.com/party/';
const allowed=new Set([
  'party_open','party_tv_open','party_room_created','party_player_joined',
  'party_game_started','party_solo_started','party_rematch_started',
  'party_player_active','party_group_played','party_group_finished','party_solo_finished'
]);

export function startAnalytics(page=window){
  const off=()=>{};
  try{
    const {location,navigator,document}=page;
    if(!['40thfloor.com','www.40thfloor.com'].includes(location.hostname) ||
       location.protocol!=='https:' || navigator.globalPrivacyControl ||
       navigator.doNotTrack==='1' || page['ga-disable-'+measurement])return off;

    const queue=page.dataLayer=page.dataLayer||[];
    function tag(){queue.push(arguments)}
    page.gtag=tag;
    // Invitation links contain private room codes. Never pass a full URL,
    // game state, nicknames, IDs or answer values to analytics.
    let referrer='';
    try{referrer=new URL(document.referrer).origin+'/'}catch{}
    const context={page_location:locationOverride,page_referrer:referrer,page_title:'Party Room · 40th Floor'};
    tag('js',new Date());
    tag('config',measurement,{...context,send_page_view:false,
      allow_google_signals:false,allow_ad_personalization_signals:false});
    tag('event','page_view',context);
    const script=document.createElement('script');
    script.async=true;
    script.referrerPolicy='no-referrer';
    script.src='https://www.googletagmanager.com/gtag/js?id='+measurement;
    document.head.append(script);

    return (name,state)=>{
      if(!allowed.has(name))return;
      try{
        const fields={...context};
        if(state){
          if(['mix','trivia','holiday'].includes(state.mode))fields.game_mode=state.mode;
          if([5,10,20,30].includes(state.rounds))fields.round_count=state.rounds;
          const n=state.players?.length;
          if(Number.isInteger(n)&&n>=1&&n<=24)fields.player_count=n;
        }
        tag('event',name,fields);
      }catch{} // A blocked tag or broken queue must not interrupt play.
    };
  }catch{return off}
}
