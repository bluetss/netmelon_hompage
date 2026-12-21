export function premiumComparison(locale,{titleId="chapter-premium",trialId="voice-trial-note"}={}){
 const t=(ko,en)=>locale==="ko"?ko:en;
 return `<table class="plan-compare" aria-labelledby="${titleId}">
   <thead><tr><th scope="col">${t('앱 기능','App features')}</th><th scope="col">${t('무료','Free')}</th><th scope="col">${t('프리미엄','Premium')}</th></tr></thead>
   <tbody>${[
     [t('듣기·쉐도잉','Listening & shadowing'),true],
     [t('기본 음성','Standard voices'),true],
     [t('고급 음성','Advanced voices'),'*'],
     [t('광고 없는 재생','Ad-free playback'),false],
     [t('잠금화면 재생','Lock screen & background play'),false],
     [t('스튜디오 콘텐츠 생성','Studio content creation'),false],
     [t('에이전트','Agent'),false],
     [t('오프라인 저장','Offline saves'),false],
     [t('크레딧 구매','Credit packs'),false]
   ].map(([feature,free])=>{
     const yes=`<span class="plan-check" role="img" aria-label="${t('이용 가능','Available')}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5 9.5 17 19 7"></path></svg></span>`;
     const no=`<span role="img" aria-label="${t('이용 불가','Unavailable')}">—</span>`;
     return `<tr><th scope="row">${feature}</th><td${free==='*'?` aria-describedby="${trialId}"`:''}>${free===true?yes:free||no}</td><td>${yes}</td></tr>`;
   }).join('')}</tbody>
 </table>
 <p class="plan-credit" id="${trialId}">* ${t('처음 가입한 분에 한해 고급 음성을 7일간 무료로 체험할 수 있어요.','Only first-time sign-ups can try advanced voices free for 7 days.')}</p>`;
}
