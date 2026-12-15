import {readFileSync} from 'node:fs';
const policy=JSON.parse(readFileSync(new URL('../data/voice-schedule.json',import.meta.url),'utf8'));
export const regions = {
  "ko": "kr",
  "en": "us+gb",
  "ar": "sa",
  "hi": "in",
  "ja": "jp",
  "zh-Hans": "cn",
  "zh-Hant": "tw",
  "vi": "vn",
  "es": "es+mx",
  "th": "th",
  "fr": "fr",
  "de": "de",
  "it": "it",
  "pt": "pt+br",
  "bg": "bg",
  "cs": "cz",
  "da": "dk",
  "el": "gr",
  "et": "ee",
  "fi": "fi",
  "hr": "hr",
  "hu": "hu",
  "id": "id",
  "lt": "lt",
  "lv": "lv",
  "nl": "nl",
  "pl": "pl",
  "ro": "ro",
  "ru": "ru",
  "sk": "sk",
  "sl": "si",
  "sv": "se",
  "tr": "tr",
  "uk": "ua",
  "yue": "hk",
  "ca": "es",
  "ms": "my",
  "nb": "no",
  "ta": "in+lk",
  "he": "il",
  "bn": "bd",
  "gu": "in",
  "kn": "in",
  "ml": "in",
  "mr": "in",
  "pa": "in",
  "te": "in",
  "ne": "np",
  "sq": "al",
  "fa": "ir",
  "or": "in",
  "as": "in",
  "bho": "in",
  "brx": "in",
  "doi": "in",
  "eu": "es",
  "gl": "es",
  "kk": "kz",
  "kok": "in",
  "mai": "in",
  "mni": "in",
  "sa": "in",
  "wuu": "cn",
  "jv": "id",
  "sw": "ke+tz",
  "ur": "pk",
  "bs": "ba",
  "cy": "gb",
  "fil": "ph",
  "is": "is",
  "km": "kh",
  "ku": "iq",
  "la": "va",
  "si": "lk",
  "sr": "rs",
  "su": "id"
};
export const training=['en','ko','ja','th'];
export const options=Object.keys(regions).length;
export const languageCount=new Set(Object.keys(regions).map(code=>code.split('-')[0])).size;
export function languageList(lang){
 const ko=lang==='ko';
 const names=new Intl.DisplayNames(lang,{type:'language'});
 const countries=new Intl.DisplayNames(lang,{type:'region'});
 const row=(code,defer)=>{
  const icons=regions[code].split('+').map(country=>{
   const label=countries.of(country.toUpperCase());
   return `<img ${defer?'data-src':'src'}="/images/language-flags/${country}.svg" width="20" height="15" alt="${label}" title="${label}">`;
  }).join('');
  const language=code.split('-')[0];
  const basic=policy.basicPlayback.includes(language);
  const advanced=policy.advancedPlayback.includes(language) && !policy.androidDebugOnly.includes(language);
  const status=advanced?(ko?'기본 · 고급':'Basic · Advanced'):
    basic?(ko?'기본':'Basic'):(ko?'확인된 음성 없음':'No verified voice');
  return `<li lang="${lang}" data-voice="${language}"><span class="voice-name">${icons}<span>${names.of(code)}</span></span>${defer?'<small>'+status+'</small>':''}</li>`;
 };
 const sorted=[...policy.translationPreferences].sort((a,b)=>names.of(a).localeCompare(names.of(b),lang));
 return `<ul class="training-languages">${training.map(code=>row(code,false)).join('')}</ul>
 <button type="button" class="language-open" aria-haspopup="dialog" aria-controls="language-options">${ko?'번역 언어 설정 보기':'View translation settings'}</button>
 <dialog id="language-options" aria-labelledby="language-title">
 <form method="dialog"><h3 id="language-title">${ko?'번역 언어 설정':'Translation settings'}</h3><button autofocus>${ko?'닫기':'Close'}</button></form>
 <p>${ko?'훈련할 때 읽고 싶은 번역 언어를 고르세요. 콘텐츠마다 제공되는 번역이 다르며, 언어를 고르는 것만으로 새 번역이 만들어지지는 않습니다. 국기는 사용 국가와 지역의 예시입니다.':'Choose your preferred translation language. Availability varies by content. Selecting a language does not create a new translation. Flags show example countries and regions.'}</p>
 <p>${ko?'Android 시험 기기에서 확인한 번역 음성입니다. 기본 음성은 기기에 따라 다릅니다. 중국어와 태국어의 고급 음성은 시험 버전 한정이며, 중국어는 간체와 번체를 따로 시험하지 않았습니다.':'Translation audio tested on an Android device. Basic voices vary by device. Advanced Chinese and Thai voices were tested only in a test build. Chinese scripts were not tested separately.'}</p>
 <ul>${sorted.map(code=>row(code,true)).join('')}</ul></dialog>`;
}
