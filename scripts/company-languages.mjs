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
  const status=advanced?(ko?'뜻 · 기본 음성 · 고급 음성':'Meaning · Basic Voice · Premium Voice'):
    basic?(ko?'뜻 · 기본 음성':'Meaning · Basic Voice'):(ko?'뜻':'Meaning');
  return `<li lang="${lang}" data-voice="${language}"><span class="voice-name">${icons}<span>${names.of(code)}</span></span>${defer?'<small>'+status+'</small>':''}</li>`;
 };
 const sorted=[...policy.translationPreferences].sort((a,b)=>names.of(a).localeCompare(names.of(b),lang));
 return `<ul class="training-languages">${training.map(code=>row(code,false)).join('')}</ul>
 <button type="button" class="language-open" aria-haspopup="dialog" aria-controls="language-options">${ko?'뜻을 제공하는 언어 보기':'View meaning languages'}</button>
 <dialog id="language-options" aria-labelledby="language-title">
 <form method="dialog"><h3 id="language-title">${ko?'뜻을 제공하는 언어':'Meaning languages'}</h3><button autofocus>${ko?'닫기':'Close'}</button></form>
 <p>${ko?'콘텐츠마다 뜻을 제공하는 언어가 다릅니다. 기본 음성은 기기에 설치된 언어에 따라 달라집니다.':'Available meaning languages vary by content. Basic Voice depends on the languages installed on your device.'}</p>
 <ul>${sorted.map(code=>row(code,true)).join('')}</ul></dialog>`;
}
