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

### 크리에이터 안내

- `/creators`와 `/en/creators`는 언어를 고르는 시점에 읽고 있는 항목을 유지한다.
  예를 들어 수익 배분에서 채널 소유권 이전으로 이동한 뒤 언어를 바꾸면 `#ownership`으로 열린다.
- 브라우저가 탭 이름 앞에 표시를 붙인 경우, 뒤쪽이 게시된 `og:title`과 일치하고
  번역이 있을 때 해당 제목만 번역한다. 앞쪽 표시와 별도로 설정한 제목을 보존한다.
- `scripts/test-site-locales.mjs`는 생성된 영문 안내의 제목·목차·본문과 접근성 이름을
  번역 원문 목록과 대조하고 각 언어의 항목 누락을 검사한다. 새 안내 문구 80개는
  직접 작성한 번역과 로컬 MADLAD400·IndicTrans2 초안을 편집해 추가했다.
  언어별 원어민 감수를 뜻하지 않는다.
- 검토할 때는 교재 주문·결제가 외부 판매처에서 진행된다는 점, 수익화 승인과 유료 회원의
  유효 쉐도잉 시간, 무료 프로모션 제외, 개인 기록과 권한의 이전 범위를 확인한다.
  스튜디오는 앱의 표시 언어 선택을 따르며 회사 홈페이지가 해당 설정을 변경하지 않는다.
- 크리에이터 안내는 `scripts/generate-creators.mjs`에서 국·영문을 함께 작성한다.
  한국어 제품 문구는 '훈련'으로 통일하고, 74개 추가 언어에도 같은 신청·정산 조건을 반영한다.
  번역은 검토용 초안이며 신청 화면의 약관이나 개인정보 동의를 대신하지 않는다.

### 크리에이터 신청 안내 검토 기준

아래 조건과 버전은 2026-12-30 대조 당시의 기록이다. 다음 작업에서는
[크리에이터 안내 사전 확인 절차](CREATOR_GUIDE_PREFLIGHT.ko.md)에 따라 UGC 게시본과 Billing의 최신 변경을 먼저 확인한다.

- 일반 채널 개설·공개와 수익화 신청을 구분한다. 현재 소유자가 채널별로 신청한다.
  개인은 거주국, 개인사업자와 법인은 등록국을 기준으로 신청하고 세무상 거주국을 별도로 신고한다.
  수익을 받을 명의와 채널 신청 권한은 별개다.
- 국가 목록은 신청 시점의 프로그램, 시행 중인 국가별 약관, 서류 접수 조건을 따른다.
  앱 채널 관리와 웹 스튜디오 내 채널의 수익화 신청 화면으로 안내한다.
  국가 코드나 약관 초안만으로 접수나 지급을 공지하지 않는다.
- 수취인별 이월액을 포함한 확정 잔액이 세금·수수료 공제 전 100,000원 이상이면
  금액 기준을 충족한다. 기준 미달액은 이월한다. 공제 후 입금액에 기준을 다시 적용하지 않는다.
  본문과 FAQ는 같은 문구를 사용한다. 약관 재동의, 채널 이전, 이의제기와 탈퇴 안내도 함께 확인한다.
- 2026-12-30 대조한 Server `69e0a935b3a609884a99f62dd64776207ea764c9`의
  `docs/CREATOR_MONETIZATION_SELF_SERVICE_POLICY_AND_PLAN.ko.md`,
  `docs/CREATOR_MONETIZATION_AND_PAYOUT_POLICY.md`,
  `functions/utils/creator_monetization_service.py`, `creator_payout_onboarding.py`,
  `creator_revenue_payout_review.py` 및 `creator_revenue_payouts.py`를 따른다.
  App `7531cb36de8a`의 `creator_enrollment_panel.dart`와
  Web `3611984a169a`의 `CreatorMonetizationPanel.tsx`에서 실제 선택 순서를 확인한다.
- `scripts/test-company-contracts.mjs`는 두 원본의 소유자·신청 조건과 공제 전 금액을 검사한다.
  `scripts/test-site-locales.mjs`는 각 번역본의 금액, 원화 표기, 새 문구 등록을 검사한다.

### IR 문의와 개인정보 안내 링크

`scripts/ir-request.mjs`가 두 언어의 문의 화면을 생성한다. 첫 카드에는 대표가 직접 연락한다는 안내와 이메일 입력란만 두고, 발송 확인 후에는 메일함 확인과 회신 대기 상태만 표시한다. `scripts/test-site-locales.mjs`에서 74개 추가 언어의 제목, 안내, 입력란 이름, 버튼, 개인정보 이용 안내와 링크 문구를 검사한다.

한국어 IR 양식은 `/company-privacy?lang=ko`를 연다. 원본 언어는 URL에 명시해 새 탭에서
브라우저 언어나 저장된 선호 언어로 바뀌지 않도록 한다. 영어는 `/en/company-privacy`를 사용한다.
`scripts/test-company-public-contact.mjs`에서 반대 언어의 브라우저와 저장 설정을 대조한다.

회신용 링크는 한국어 `/ir?lang=ko` 또는 영어 `/en/ir?lang=en`으로 연다.
`scripts/ir-reply.js`가 주소의 비공개 조각을 읽어 즉시 지운 뒤, 기존 투자 문의 양식의
자료 선택과 연락처를 보여 준다. 이메일 주소를 다시 받지 않는다. 원래 페이지와 회신 페이지 모두
서버가 대표 알림과 감사 메일 발송을 확인한 경우에만 완료로 바뀐다. 발송 환경이 이전 버전이면
메일함 확인만 안내한다. 최초 접수와 회신은 실제 메일을 발송하지 않고 격리 시험으로 대조한다.

폼을 바꿀 때는 스테이징 산출물의 `scripts/runtime-config.js`에 지정된 **접수 전용 서비스**까지 확인한다.
공용 서버와 접수 전용 서비스는 각각 요청을 검사한다. 두 곳의 배포 시점이 다르면 정상 이메일도
구형 양식의 필수 항목 누락으로 거절될 수 있다. Server의 `docs/PUBLIC_WEBSITE_INTAKE_PROTECTION.md`
절차에 따라 외부 발송 없이 요청 형식과 전달을 확인한다.
주소 형식 오류가 명시된 경우에만 입력란에 오류를 표시한다. 다른 거절은 입력값과 요청 키를 유지한다.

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
