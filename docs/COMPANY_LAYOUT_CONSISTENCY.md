# 회사 홈페이지 공통 화면 구성

## 범위와 통합 경계

2026-12-13 사용자 목표: 승인된 문구·정보 구조·기능을 보존하고 한영 회사 홈페이지의
카드 전환, 제목, 여백, 액션, 링크, 반응형 동작을 공통화한다.
플랫폼에서 진행 중인 통합과 분리해 `session/npq-homepage`에서 구현·검증·일반 push한다.
이 작업에서는 재통합·공용 staging 게시·운영 main 반영을 실행하지 않는다.
완료 후 사용자가 진행할 통합에는 이 브랜치의 exact SHA를 사용한다.

## 정본과 구성

- 색·서체·행간·두께·모서리: 기존 `styles/design-system.css`의 NPQ 토큰.
- 회사 페이지의 조합 간격: `styles/company-layout.css`의 역할별 간격.
  8/16/24/32/48px은 이 사이트에서 선택한 구성 값이며 보편적인 웹 표준 수치가 아니다.
- `scripts/company-layout.mjs`: 기존 HTML의 텍스트·링크·폼·원시 script를 유지하고
  빌드 시 공통 페이지·카드·액션 속성을 추가한다. 외부 HTML 파서나 UI 프레임워크를 추가하지 않는다.
- `scripts/card-stack.js`: 모든 페이지에서 동일한 카드 높이·고정 위치·마지막 머무름을 계산한다.
  화면·카드·헤더 크기 변경, 폰트·이미지 로드, 기존 hidden 상태 변경에만 반응한다.
  타이머·주기 API 요청·스크롤 입력 가로채기를 추가하지 않는다.
- `scripts/site-shell.js`: 현재 메뉴 식별과 메뉴 닫기·Escape 복귀를 공통 처리한다.
- `scripts/build-firebase-dist.mjs`: 제품 주소 분리 → 공통 구성 → 자산 최적화 순서.
  `dist/layout-manifest.json`에 실제 HTML별 카드 수와 검색엔진 확인 파일 제외를 기록한다.
- 기존 페이지·인라인 CSS는 `@layer site-base`로 묶고 공통 구성은 그 밖에 둔다.
  페이지별 selector의 우연한 우선순위가 공통 서체·버튼 규칙을 덮지 않도록 한다.
  기존의 명시적 hidden·honeypot 보호와 인라인 사용자 상태는 유지한다.

## 페이지별 구성

| 유형 | 공통 카드 단위 | 유지하는 동작 |
|---|---|---|
| 메인 | 슬로건 / 제품 요약 | 설치 / 내팝퀴즈 알아보기와 헤더 중복 제거 |
| 회사소개 | 소개 / 미션 / 비전 / 가치 / 연혁 | 기존 승인 문구와 목록 |
| 제품소개 | 앱 / 스튜디오 | 같은 설명·액션·이미지 구조, 이미지 원본 비율 |
| 리서치 | 소개와 첫 분류 / 이후 연구 분류 / 앱 기능 표 / 액션 | 논문·요약·분류·표 본문 |
| 풀고 있는 문제 | 소개 / 문제 목록, 상세의 기존 본문 단위 | 제안 폼·모집 상태·기존 URL |
| 크리에이터 | 목차와 본문을 한 카드에 유지 | 768px 이상 선택 본문, 미만 연속 읽기 |
| 채용 | 기존 로딩 / 목록 / 상세 상태별 카드 | hidden 상태·job_id·지원 목적지 |
| IR | 요청 / 개인정보 안내 | 기존 입력·동의·제출·상태 표시 |
| 공고 | 목록 또는 상세 | 기존 공고 링크·본문 |
| 법률·연락 문서 | 기존 문서 전체를 긴 카드로 유지 | 본문·앵커·외부 자료 |
| 설치 / 데이터 삭제 | 기존 내용을 공통 헤더·푸터와 연결 | 스토어 이동·복귀 / 기존 JSON 언어 선택 |
| 없는 페이지 | 공통 화면과 홈 복귀 | 한영 404 화면 |

긴 카드는 고정 높이로 자르지 않는다. 본문 아래까지 읽은 후 다음 카드가 진입한다.
마지막 카드에도 동일한 머무름 구간을 두고 그 뒤에 푸터가 나온다.
원래 별도 높이를 계산하던 제품·홈의 중복 CSS는 공통 파일로 옮긴다.
문서 소개만으로 빈 화면을 만들지 않고 첫 본문과 한 카드에 둔다.
제품의 등록된 기기 이미지는 원본 비율을 유지하며 첫 화면에 보이는 이미지를 즉시 로드한다.
그 외 이미지는 기기 프레임의 viewport 진입 이벤트에서만 로드한다.
영문 전용 이미지가 등록되지 않은 카드는 빈 이미지 열을 만들지 않고 같은 컴포넌트의 단일 열을 사용한다.
설치·데이터 삭제는 `/en/install`, `/en/data-deletion`에도 같은 틀을 생성한다.
기존 `?lang=en` 주소는 대응하는 영문 화면으로 연결하며 데이터 삭제 JSON의 본문은 변경하지 않는다.

## 액션과 링크

- 주요 액션: 설치·스튜디오 시작·제안 작성·제출·지원.
- 보조 액션: 상세 알아보기·돌아가기·문의 등.
- 같은 액션 위계는 같은 높이, 패딩, NPQ button radius, 글자 스타일을 사용한다.
- 이동은 기존 anchor, 창 열기·제출은 기존 button의 의미를 보존한다.
- 본문 출처·법률 링크·목차·헤더 내비게이션은 참조 링크로 유지한다.
- 기존 내용 묶음의 여백·테두리·배경·모서리를 공통화하며 새 홍보 박스를 추가하지 않는다.
- 앱 설치 창의 기존 native dialog·Escape·배경 클릭·포커스·스크롤 복귀를 보존한다.
- 제품소개 언어 전환은 같은 제품소개로 이동한다. 내부 `.html` 링크는 실제 게시 목록에
  있는 회사 페이지만 대응 clean URL로 정리한다. 외부·미등록 주소·인증·콜백 주소는 변경하지 않는다.
- 채용 상세에서 표시하던 내부 job_id 칩만 제거하고 실제 탐색 query와 지원 연결은 보존한다.

## 검증 방법

1. `npm run check:layout`: 최종 산출물을 빌드하고 모든 HTML의 공통 구성·자산·script와
   소스 문구·폼 결속·hidden 상태 보존 검사를 수행한다.
2. `npm run check`, `bash tools/verify_no_secrets.sh`, `git diff --check`.
3. `npq resource run --label company-local-preview -- node scripts/serve-company-preview.mjs`.
   설치된 Node로 127.0.0.1:4174에만 정적 산출물을 제공한다. cloud 리소스·서버 API를 생성하지 않는다.
4. 관리 Windows Chrome에서 `npq browser run --session npq_homepage -- node scripts/verify-company-layout.mjs`.
   브라우저 상태·입력·캡처는 소유 CDP로만 수행하고 창을 앞으로 가져오거나 닫지 않는다.
5. 구조 행렬: 모든 화면 × 360×800, 740×390, 768×1024, 1024×768, 1440×900, 1920×540.
6. `COMPANY_VERIFY_MODE=flows`: 설치 창·Escape 복귀, 실제 wheel,
   푸터 도달, 크리에이터 선택·화면 폭 전환, 잘못된 폼 제출의 입력 보존,
   200%/400% 상당 가용 폭 검사를 수행한다.
7. `COMPANY_VERIFY_CAPTURE=1`은 대표 한영 화면 캡처를 추가한다.
   캡처 시간 초과나 입력 전달 실패는 구조 PASS로 대체하지 않는다.
8. `COMPANY_VERIFY_MODE=navigation`은 한영 주 메뉴 16개에서 실제 클릭·새로고침·언어 전환·뒤로가기를 확인한다.
9. 채용 페이지는 DOM 변경 이벤트로 실제 데이터 로딩 종료를 기다린다.
   로딩 화면 검사를 목록·상세 검사 PASS로 대체하지 않는다.
10. `COMPANY_VERIFY_SWEEP=1`과 exact `COMPANY_VERIFY_ROUTES`는 360~1600px 사이의
    39개 순방향·역방향 폭 변경을 수행한다. 767/768, 920/921, 1200/1201 경계와 690/820px 폴더블 폭을 포함한다.

검증 결과는 실행 시 `/tmp/company-layout-*.log`, `/tmp/company-layout-*-results.json`,
`/tmp/company-layout-*.png`에 보관한다. 자격 증명·계정 내용은 기록하지 않는다.
결과에는 로컬 산출물과 통합 후 staging 실측을 구분한다.

`COMPANY_VERIFY_SYNTHETIC_RESIZE=1`은 실제 resize 이벤트 전달과 분리해서 계산 경로를
진단하는 합성 모드다. 결과 파일도 synthetic으로 분리하며 실제 창 크기 전환 PASS로
대체하지 않는다. 기본 검사는 이 모드를 사용하지 않는다.

## 참고 근거

- [Carbon spacing](https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview): 간격 단계의 공통 사용.
- [GOV.UK buttons](https://design-system.service.gov.uk/components/button/),
  [links](https://design-system.service.gov.uk/styles/links/): 액션·참조의 위계와 식별.
- [CSS Scroll Snap](https://www.w3.org/TR/css-scroll-snap-1/): 스크롤 정렬에 관한 웹 규격.
  현재 사이트의 겹침 효과는 기존 sticky 방식을 공통화하며 무조건 snap으로 교체하지 않는다.
- [CSS cascade layers](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Cascade_layers): 공통 구성과 페이지 스타일의 적용 우선순위.
- [WAI modal pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): 설치 창의 포커스·키보드·복귀.
- [Atomic Design](https://atomicdesign.bradfrost.com/chapter-2/),
  [Every Layout](https://every-layout.dev/),
  [Design Systems](https://www.smashingmagazine.com/design-systems-book/): 공통 요소와 템플릿의 조합·유지 방법.

## 남은 확인을 숨기지 않는 기준

- 공개 인입 API는 기존 배포 정책대로 기본 비활성 상태를 보존한다.
  실제 접수·영속화의 staging 검증은 사용자의 후속 통합 이후 별도로 확인한다.
- 영어 제품 스크린샷은 기존 자산 등록 여부를 대조한다. 한영 화면의 설명·레이아웃 확인이
  영어 기기 스크린샷 확보를 증명하지 않는다.
- 사용자가 이번 작업을 통합과 분리했으므로 branch/local 검증만으로 staging 완료를 주장하지 않는다.

## 이번 실행의 검증 상태

- 현재 빌드 목록은 51개 사용자 화면이다. Google/Naver 소유 확인 HTML 두 개만 UI 검사에서 제외한다.
- `check:layout`의 9개 검사, 자산·기존 `check`의 10개 검사, 소스 구문·비밀 경로 검사를 통과했다.
- 로컬 clean URL의 홈·제품·문제·영문 문제·설치·영문 설치·영문 데이터 삭제는 HTTP 200,
  없는 한영 주소는 공통 화면으로 HTTP 404를 반환한다.
- 관리 Chrome `a2db8db3-a4b7-4f0b-9d71-70edd9b40784`에서 캡처·마우스 입력 시간 초과가 발생했다.
  exact window 392640595의 상태를 단발 조회했을 때 minimized였고 모든 확인한 문서는 hidden이었다.
  사용자가 기존 세션 창을 복원한 후 실제 검증을 재개했다.
  기존 창을 강제로 복원하거나 새 창으로 대체하지 않았다.
- 검사 중 헤더의 실제 높이를 헤더 자체 크기 토큰에 다시 넣는 피드백 가능성을 발견해
  별도 `--company-header-height` 측정값으로 분리했다. 카드 복귀 시 pageshow/visibilitychange에서도 갱신한다.
- 크리에이터의 모바일 표시 전환은 JS hidden 해제 시점에 의존하지 않고 CSS가 직접 결정한다.
- 스크립트에 직렬화된 영문 404 조각은 중복 UI가 아니므로 검증은 실제 HTML 제어 수를 센다.
  원래의 단일 푸터 테마 제어·헤더 배제·푸터 위치 조건은 그대로 유지한다.
- 통합·배포는 실행하지 않았다. 후속 staging 실제 확인과 제출 결과 read-back은 아직 남아 있다.

### 추가 완료 감리: 밝은 테마 대비 보완

아래 레이아웃·동작 검사 통과에는 색 대비 검사가 포함되지 않았다. 따라서 접근성 항목과
전체 목표를 완료로 판정하지 않는다. App 정본과 생성된 웹 토큰에서 밝은 테마의
`primary=#00BFA5`, `onPrimary=#FFFFFF` 조합은 2.334:1이다. 연구 목록 링크의 hover도
primary 글자와 흰 배경을 사용한다. 일반 글자 기준 4.5:1에 미달한다.
근거는 [WCAG 2.2 SC 1.4.3 설명](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)이다.

| 조합 | 대비 | 상태 |
|---|---:|---|
| 보완 전 민트 배경 + 흰 글자 | 2.334:1 | 미충족 |
| 기존 민트 배경 + 기존 onSurface 짙은 글자 | 7.599:1 | 사용자 선택·회사 CSS 반영 |
| 기존 primaryContainer 연한 민트 + onPrimaryContainer 짙은 민트 글자 | 7.582:1 | 비교안, 미적용 |
| 기존 onPrimaryContainer 짙은 민트 링크 + 흰 배경 | 8.632:1 | 본문 링크 hover 보완안 |

이는 기존 정본 토큰의 색 조합 계산 근거다. 실제 테마 UI의 측정 결과는
`/tmp/company-contrast-live.json`에 별도로 기록할 예정이며 아직 실측하지 못했다. 본문·보조 글자·오류 색·어두운 테마의
확인한 조합은 `/tmp/company-contrast-inventory.json`에서 기준을 충족했다.
수치는 표시용으로 반올림하며 판정에는 반올림 전 값을 사용한다.

사용자는 “민트 배경 유지 + 짙은 본문색 글자”를 선택했다. 회사의
`--company-primary-action-foreground`만 밝은 테마에서 onSurface로 연결했다.
어두운 테마는 기존 onPrimary 결속을 유지하고 App 공통 토큰은 변경하지 않았다.
본문 참조 링크의 밝은 테마 hover는 기존 onPrimaryContainer로 연결했다.
`test-company-contrast.mjs`의 세 회귀는 실제 CSS 선언과 정본 토큰을 해석해 반올림 전
대비를 검사하며 밝은 버튼·어두운 버튼·밝은 링크 hover 모두 통과했다.
전체 정적 검사는 구성·대비 12개, 자산·기존 검사 10개를 통과했다.

실측 시작 전 관리 브라우저가 DISCONNECTED가 되었고, 해당 관리 로그에서
“Session identification tab was closed”, “Existing session identification mismatch; preserve its window”를 확인했다.
공식 installed/source open 경로 모두 같은 연결 보호에 걸려 검증 명령이 실행되지 않았다.
창·프로필·로그인 상태는 보존했고 사용자에게 기존 연결 확인 탭 복원을 요청했다.
fresh ownership 확인 전 CDP에 우회 연결하지 않는다.
2026-12-14 관리 경로 복구 후 실제 Windows Chrome에서 검증했다.
밝은 버튼 7.599055446:1, 어두운 버튼 7.884286639:1, 밝은 링크 hover
8.632329186:1로 모두 4.5:1 이상이며 원래 테마 선택도 복구했다.
실측 영수증은 `/tmp/company-contrast-live.json`이다. 앞의 미실측 기록은
복구 전 상태를 설명하는 과거 증거다.
후속 통합과 staging 검증도 별도 남은 단계다.

### 2026-12-14 사용자 스크린샷 정정: 제목·Studio 액션

메인 슬로건만 display(56px)를 사용하고 크리에이터 항목 제목은 title(22px)을 사용해
같은 급의 제목이 달라 보이는 문제가 있었다. 메인·일반 카드·크리에이터 항목 제목을
headlineLarge(32px), 모바일 headlineSmall(24px)로 통일한다. 본문 안의 실제 소제목은
기존 titleLarge 위계를 유지한다. 임의 크기나 App 공통 토큰 변경은 추가하지 않는다.
크리에이터의 Studio 시작 액션은 소개에 한 번만 제공하고, 문의 영역은 협업 문의
액션만 제공한다. 한영 생성 정본과 결과 페이지를 같이 반영한다.

### 2026-12-14 사용자 정정: 내부 박스와 채용 스피너

바깥 페이지 카드만 공통화한 상태에서 일반 설명 항목의 배경·둥근 박스가 남아 있었다.
회사 핵심가치, 채용 안내·기술 항목, IR 안내·절차·폼, 문제 목록·상세·제안 영역은
투명 배경·구분선·공통 32px 세로 간격의 문서 목록으로 통일한다. 해당 일반 항목 그룹은
단일 열을 사용한다. 바깥 카드 전환, 버튼·입력 컨트롤, 설치 dialog, 크리에이터 목차의
선택 표시는 기존 역할을 유지한다. 기존 선택·제출 동작과 문구는 변경하지 않는다.

한국어 채용의 전체 화면 loading section·spinner·animation과 소비 코드를 제거했다.
소개와 정적 채용 안내를 먼저 표시하며 실제 데이터 도착 전에는 공고 수·필터·데이터 기반
안내를 숨긴다. 목록·상세의 데이터 우선순위와 단발 조회·기존 3초 상한은 유지한다.
`aria-busy`가 실제 완료·실패에 연결되며 실패를 0건으로 표시하지 않는다.
검증기도 사라진 loading section 대신 실제 busy 해제 이벤트를 기다린다.

관리 Windows Chrome의 로컬 한영 8개 화면 × 2개 폭 16조건에서 내부 항목 104건의
계산된 배경·모서리·그림자·그룹 단일 열을 확인해 모두 통과했다.
데이터 요청을 지연/실패시킨 실제 브라우저 시나리오 2건에서 소개 즉시 표시,
스피너 부재, 미확정 공고 수 숨김, 완료 후 필터/공고 수 표시 및 실제 실패 안내를 확인했다.
이 로컬 진단은 외부 Firebase 모듈·DB 요청을 차단했으며 원격 DB 성공 증거가 아니다.
근거는 `/tmp/company-flat-style-results.json`, `/tmp/company-careers-no-spinner.json`이다.
별도 전체 캡처 검증은 `Page.captureScreenshot timeout`으로 중단됐고 통과로 계상하지 않았다.
해당 로그는 `/tmp/company-flat-local-validation.log`다.

### 2026-12-14 후속 사용자 정정: 가치 묶음·리서치·채용 타일

일반 항목의 단일 열 규칙을 핵심가치에도 일괄 적용해 다섯 가치를 비교하기 어려웠다.
핵심가치는 넓은 화면과 태블릿에서 3개+2개, 모바일에서 한 열로 배치한다.
한 개의 기존 화면 전환 카드 안에 묶고 개별 배경 박스는 만들지 않는다.

논문과 채용 공고는 같은 항목 간격(24px), 제목(titleLarge 22px), 설명(bodyLarge 16px),
설명 앞 간격(8px), 보조 날짜/분류(bodySmall), 구분선을 사용한다. 채용 분류 칩은
장식 박스 대신 보조 정보로 표시한다. 표도 공통 본문·헤더·셀 간격·구분선 규칙을 따른다.

한국어 채용의 실제 비동기 조회 중에는 공고 행 자리에 스켈레톤 3개를 표시한다.
이는 실제 공고 수가 아니므로 aria-hidden으로 보조기술에서 제외하고 확정 공고 수는
계속 숨긴다. 회색 토큰과 은은한 빛 이동 효과를 사용하며 동작 감소 설정에서는
애니메이션을 끈다. 조회 성공·실패 모두에서 스켈레톤을 제거한다. 영문은 공고를
HTML에 이미 제공하므로 허위 로딩 상태를 추가하지 않는다. 새 API·조회·재시도는 없다.

로컬 실제 Windows Chrome에서 한영 회사·채용·리서치·IR 8개 화면 × 두 폭의 공통
항목 스타일을 확인했다. 채용 지연·실패 시 각각 스켈레톤 3개·빛 이동·미확정 수 숨김,
동작 감소 시 애니메이션 정지, 처리 종료 시 스켈레톤 제거를 통과했다.
외부 DB는 차단한 검증으로 실제 원격 채용 DB 성공과 구분한다. 근거는
`/tmp/company-careers-skeleton-local.json`, `/tmp/company-research-careers-rhythm-local.json`이다.

### 2026-12-14 후속 통합·staging 검증

사용자가 선행 통합 완료를 통보한 후 이번 exact 입력 `08d156621ab5718bcdc6e8c3a964436d0cce6a00`을
`NPQ-HOMEPAGE-COMPANY-LAYOUT-20261214`로 통합했다. 실행
`cadd4fc5-ecff-49f6-b83a-90bd418d5cd2`는 종료 상태 COMPLETED이며 PR #51의 merge SHA는
`f1cb294fa455a9dbf034c92b7ad4f1c9bc88b090`이다. 등록 회사 사본 12개를 같은 SHA로
fast-forward·일반 push한 영수증을 확인했다. 운영 main은 변경하지 않았다.

통합 pipeline에는 회사 Hosting 게시 단계가 없어 기존
`tools/deploy_company_staging.py`를 `npq owner-operation run` staging 경로로 실행했다.
빌드·구성/대비 테스트 12개와 92개 공개 파일 검사를 통과하고 기존 `npq-company-dev`에
게시됐다. 실제 `company-dev.netmelonai.com/release-manifest.json` 응답에서 위 merge SHA,
clean source, noindex와 `publicIntakeConfigured=false` 보존을 확인했다.
Cloud Build 제출·새 리소스·운영 게시·주기 작업 활성화는 수행하지 않았다.

실제 Windows Chrome의 staging 화면 51개 × 6개 크기 306/306과 사용자 흐름 40/40이
통과했다. 설치 창 닫기·포커스·스크롤·메뉴·크리에이터·채용·입력 보존·언어별 404·설치,
확대 상당 폭·동작 감소 설정을 포함한다. 로그는 `/tmp/company-staging-layout-matrix.log`,
`/tmp/company-staging-managed-input-flows-final.log`다.

최초 입력 검증은 hidden Chrome 입력 시간 초과로 실패했다. 회사의 비로그인 renderer
focus에도 Google 계정 origin 검사가 적용된 관리 결함을 수정했다. 회사 exact HTTPS
origin·기본 port·빈 역할에만 focus를 허용하고 Google 로그인/계정 origin은 그대로
거부한다. 관리 회귀 19개와 위 실제 사용자 흐름을 통과했으며 창·로그인 프로필을 보존했다.
최초 실패는 `/tmp/company-staging-flows.log`, 관리 거부는
`/tmp/company-staging-managed-input-flows.log`에 별도 보존했다.

기존 staging 접수 API 비활성 상태는 유지했다. 따라서 실제 IR·제안 제출의 서버 저장과
관리자 read-back은 미검증이다. 입력 보존 검사를 접수 성공으로 보고하지 않는다.

한영 주 메뉴 16/16도 실제 클릭·새로고침·언어 전환·뒤로가기를 통과했다.
첫 실행의 뒤로가기 5건 실패는 고정 200ms 대기만으로 실제 탐색 완료를 판정한
검증 준비 결함이었다. `Page.loadEventFired` 또는 주 프레임의
`BackForwardCacheRestore` 이벤트를 기다린 후 실제 렌더와 동일 URL·카드 준비 assertion을
확인하도록 보완했다. 제품 navigation은 변경하지 않았다. 최초/최종 로그는
`/tmp/company-staging-menu-navigation.log`, `/tmp/company-staging-menu-navigation-final.log`다.
실제 staging 대비는 밝은 버튼 7.599:1, 어두운 버튼 7.884:1, 링크 hover 8.632:1이며
원래 테마 선택도 복구했다. 영수증은 `/tmp/company-staging-contrast.json`이다.

### 로컬 사용자 화면 검증 결과

추가 감리에서 새 관리 창이 최소화된 상태에서는 Chrome이 resize 전달을 실제 렌더까지
미뤄 정지 위치가 이전 크기 값으로 측정되는 현상을 확인했다. 대표 화면의 실제 프레임을
요청한 뒤에는 6개 크기가 모두 통과했다. 검증기는 각 크기 변경 뒤
`Page.captureScreenshot`으로 실제 렌더 프레임을 요청하고 측정한다.
제품 resize 이벤트나 update 함수를 합성 호출하지 않으며 기존 assertion은 유지한다.
초기 실패 로그는 `/tmp/company-final-artifact-browser.log`, 렌더 후 전체 재검증 로그는
`/tmp/company-rendered-final-matrix.log`로 구분해 보존한다.
재검증은 소스 `be69cab5e557e9397f8c9e4e8e43f305dc084c02`의 clean 재빌드 산출물에
대해 실제 Windows Chrome 51개 화면 × 6개 크기, 306/306을 통과했다.
검증기에만 위 렌더 동기화 보완을 적용했고 제품 실행 소스는 변경하지 않았다.

| 범위 | 확인 | 결과 |
|---|---|---|
| 한영 사용자 화면 51개 × 6개 크기 | 카드 폭·높이·고정 위치, 가로 넘침, 제목 서체·크기, 버튼 크기·모서리, 상단 여백 | 306/306 통과 |
| 한영 제품·크리에이터·리서치·IR 8개 × 연속 폭 39개 | 접힘·펼침 경계와 순방향·역방향 resize | 312/312 통과 |
| 설치·탐색·폼·채용 상태 | 포커스 유지, Tab/Escape·뒤로가기·배경 닫기, wheel, 푸터, 메뉴, 크리에이터, 입력 보존, 채용 상세·복귀, 언어별 404·설치, 확대 상당 폭, 동작 감소 | 40/40 통과 |
| 한영 주 메뉴 16개 | 실제 클릭·reload·언어 전환·브라우저 뒤로가기 | 16/16 통과 |

대표 캡처는 한영 홈·회사·제품 두 카드·리서치·크리에이터·IR와 설치 창을 포함한다.
제품 캡처는 viewport에 들어온 이미지의 src 결속과 실제 로딩·naturalWidth를 확인한 후 저장한다.
합성 resize 결과를 위 실제 화면 결과로 대체하지 않는다.
200%/400% 검사는 각각 640/320 CSS px의 동등 가용 폭 reflow 확인이며 네이티브 Safari·실기기 검증은 아니다.

최종 로그는 `/tmp/company-layout-final-matrix.log`, `/tmp/company-layout-final-resize.log`,
`/tmp/company-layout-last-user-flows.log`, `/tmp/company-layout-final-menu-navigation.log`에 있다.
최종 소스 커밋 뒤 재빌드한 공개 파일은 `/tmp/company-layout-tested-artifact.json`과 비교한다.
빌드 시각·소스 SHA가 포함된 release-manifest만 비교에서 제외하며, 사용자에게 제공하는 실제 HTML/CSS/JS/이미지는 동일해야 한다.
