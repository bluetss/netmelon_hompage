import {readFileSync} from 'node:fs';
const policy=JSON.parse(readFileSync(new URL('../data/voice-schedule.json',import.meta.url),'utf8'));
// Representative regions only. Availability is keyed by language.
export const regions = {
  "ko": "kr",
  "en": "us+gb+in+ph",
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
  "sv": "se+fi",
  "tr": "tr",
  "uk": "ua",
  "yue": "hk",
  "ca": "es",
  "ms": "my",
  "nb": "no",
  "ta": "in+lk",
  "he": "il",
  "bn": "bd+in",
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
  "ur": "pk+in",
  "bs": "ba",
  "cy": "gb",
  "fil": "ph",
  "is": "is",
  "km": "kh",
  "ku": "iq",
  "la": "va",
  "si": "lk",
  "sr": "rs+ba",
  "su": "id"
};
export const training=['ko','en','ja','th'];
const choices=policy.translationPreferences;
export const options=choices.length;
export const languageCount=new Set(choices.map(code=>code.split('-')[0])).size;

export function languageList(lang){
 const ko=lang==='ko';
 const names=new Intl.DisplayNames(lang,{type:'language'});
 const countries=new Intl.DisplayNames(lang,{type:'region'});
 function regionMarks(tag,compact=false){
   const codes=regions[tag].split('+');
   const images=codes.slice(0,compact?2:codes.length).map(code=>{
     const name=countries.of(code.toUpperCase());
     return `<img data-region="${code}" data-src="/images/language-flags/${code}.svg" width="18" height="14" alt="${name}" title="${name}">`;
   });
   return `<span class="language-regions">${images.join('')}</span>`;
 }
 const title=ko?'언어별 지원 기능':'Language support';
 const search=ko?'언어 또는 국가 검색':'Search languages or countries';
 const headings=ko?['언어','말하기 훈련','뜻','기본 음성','고급 음성']:['Language','Speaking practice','Meaning','Basic Voice','Premium Voice'];
 const sorted=[...training,...choices.filter(code=>!training.includes(code))
   .sort((a,b)=>names.of(a).localeCompare(names.of(b),lang))];
 function row(tag){
   const code=tag.split('-')[0];
   const name=names.of(tag);
   const native=new Intl.DisplayNames(tag,{type:'language'}).of(tag);
   const flags=[training.includes(tag),policy.meaningSample.includes(code),policy.basicPlayback.includes(code),
     policy.advancedPlayback.includes(code)&&!policy.androidDebugOnly.includes(code)];
   const cells=flags.map(yes=>`<td aria-label="${yes?(ko?'지원':'Supported'):(ko?'미지원':'Unavailable')}">${yes?'✓':'—'}</td>`).join('');
   return `<tr data-language="${tag}" data-voice="${code}" data-search="${name} ${native} ${tag} ${regions[tag].split('+').map(code=>countries.of(code.toUpperCase())).join(' ')}"><th scope="row">${name}${regionMarks(tag)}</th>${cells}</tr>`;
 }
 return `<button type="button" class="language-open" hidden aria-haspopup="dialog" aria-controls="language-options">
 <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M2.5 12h19"/></svg>
 ${ko?'지원 언어':'Languages'}</button>
 <dialog id="language-options" lang="${lang}" aria-label="${ko?'지원 언어':'Languages'}">
 <form method="dialog"><h3>${ko?'말하기 훈련 언어':'Speaking practice languages'}</h3><button aria-label="${ko?'닫기':'Close'}">×</button></form>
 <div class="language-summary">
 <ul class="training-languages">${training.map(code=>`<li data-language="${code}">${regionMarks(code,true)}${names.of(code)}</li>`).join('')}</ul>
 <p>${ko?'말하기 훈련을 지원하는 언어는 계속 추가될 예정입니다.':'More languages will be added for speaking practice.'}</p></div>
 <h3 id="language-title">${title}</h3>
 <input type="search" autocomplete="off" aria-label="${search}" placeholder="${search}">
 <div class="language-scroll"><table aria-labelledby="language-title">
 <thead><tr>${headings.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead>
 <tbody>${sorted.map(row).join('')}</tbody></table>
 <div role="status" hidden>${ko?'일치하는 언어가 없습니다.':'No matching languages.'}</div></div></dialog>`;
}
