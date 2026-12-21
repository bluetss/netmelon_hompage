# 회사 홈페이지 표시 언어

언어 선택 기준은 앱에서 뜻을 표시할 수 있는 언어 목록인 `data/voice-schedule.json`의
`translationPreferences`다. 한국어와 영어는 기존 페이지를 사용한다. 나머지는 영문 경로와
`?lang=ja` 같은 언어 선택 값을 함께 쓴다. 중국어 간체와 번체를 각각 선택할 수 있다.

## 문구 관리

- 영문 게시 문구에서 연속 공백을 하나로 줄여 `data/site-locales/en.json`에 등록한다.
  각 언어 파일은 이 문구를 키로 사용한다. 번역을 바꿔도 다른 언어의 순서에 영향을 주지 않는다.
- 문구를 추가할 때 모든 언어에 같은 키를 추가하고 `npm run check`를 실행한다.
  `npm run build:firebase:staging`은 선택한 파일만 브라우저가 읽도록 언어마다 별도 주소를 만든다.
  `npm run check:firebase:staging`으로 게시 파일을 확인한다.
- CMS에서 새로 게시한 글에 기존 번역이 일치하지 않으면 영어 원문이 표시된다.
  새 글은 다음 배포 전에 번역을 추가한다. 기존 CMS 게시본과 사용자 입력은 수정하지 않는다.
  외부 페이지와 영상·이미지 자체에 들어 있는 글자는 이 번역의 범위 밖이다.
- 표시 언어를 변경해도 앱의 훈련 언어, 음성 지원 범위, 신청 양식의 전송값은 바뀌지 않는다.
  오른쪽에서 왼쪽으로 읽는 언어는 아랍어, 페르시아어, 히브리어, 우르두어, 쿠르드어(소라니)다.

## 번역 출처 및 검토 범위

앱의 기존 다국어 문구와 직접 작성한 메뉴 문구를 사용하고, 나머지 초안은 로컬에서 생성했다.
전체 모국어 감수나 법률 검토를 거친 번역은 아니다. 게시 전 요금, 기간, 개인정보 관련 문장은 별도로 확인한다.
모델 파일은 사이트에 포함하지 않는다. 앱의 `NPQ-LOCALIZATION-GLOBAL-UI-LANGUAGES-20261023/translation_provenance.json`과 같은 모델을 사용한다.

- gn64/M2M100_418M_CTranslate2, MIT
- adalat-ai/ct2-rotary-indictrans2-en-indic-dist-200M, MIT
- Nextcloud-AI/madlad400-3b-mt-ct2-int8, Apache-2.0
- [OPUS-MT / Tatoeba Challenge](https://object.pouta.csc.fi/Tatoeba-MT-models/eng-zho/opus-2021-02-23.zip),
  Jörg Tiedemann and contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  광둥어와 우어 초안에 사용했고 일부 문구는 중국어 문어체로 보완했다.
  중국어 간체와 번체 표기는 OpenCC로 변환한 뒤 주요 문구를 편집했다.

## 초기 언어와 언어 선택창

명시 URL 언어, 명시 영문 경로, 저장한 직접 선택, 브라우저의
navigator.languages 순서로 결정한다. 지원하지 않는 선호 언어는 다음 후보를 확인하고
일치하는 언어가 없으면 영어를 사용한다. 중국어는 문자·지역으로 간체/번체를 구분한다.
직접 선택은 netmelon-language 키에 저장한다. 저장이 차단돼도 URL로 선택을 유지한다.
OS 설정을 별도로 수집하지 않는다.

헤더와 모바일 메뉴는 같은 언어 버튼과 76개 언어 목록을 사용한다.
선택창은 언어의 원어 이름, 현재 표시 언어 이름, 영어 이름, 코드로 검색한다.
데스크톱은 중앙 모달, 태블릿·모바일은 바텀시트다.
