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

## 페이지별 구성

| 유형 | 공통 카드 단위 | 유지하는 동작 |
|---|---|---|
| 메인 | 슬로건 / 제품 요약 | 설치 / 내팝퀴즈 알아보기와 헤더 중복 제거 |
| 회사소개 | 소개 / 미션 / 비전 / 가치 / 연혁 | 기존 승인 문구와 목록 |
| 제품소개 | 앱 / 스튜디오 | 같은 설명·액션·이미지 구조, 이미지 원본 비율 |
| 리서치 | 소개 / 각 연구 분류 / 앱 기능 표 / 액션 | 논문·요약·분류·표 본문 |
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
- `check:layout`의 6개 검사, 기존 `check`의 9개 검사, 소스 구문·자산·비밀 경로 검사를 통과했다.
- 로컬 clean URL의 홈·제품·문제·영문 문제·설치·영문 설치·영문 데이터 삭제는 HTTP 200,
  없는 한영 주소는 공통 화면으로 HTTP 404를 반환한다.
- 브라우저 검사에서 가로 넘침과 버튼 높이는 확인했지만 전체 검증 PASS가 아니다.
  실제 resize 전달 뒤의 카드 고정 위치, 캡처·wheel·Escape 검증은 남아 있다.
- 관리 Chrome `a2db8db3-a4b7-4f0b-9d71-70edd9b40784`에서 캡처·마우스 입력 시간 초과가 발생했다.
  exact window 392640595의 상태를 단발 조회했을 때 minimized였고 모든 확인한 문서는 hidden이었다.
  사용자에게 기존 세션 창 복원을 요청했다. 기존 창을 강제로 복원하거나 새 창으로 대체하지 않았다.
- 검사 중 헤더의 실제 높이를 헤더 자체 크기 토큰에 다시 넣는 피드백 가능성을 발견해
  별도 `--company-header-height` 측정값으로 분리했다. 카드 복귀 시 pageshow/visibilitychange에서도 갱신한다.
- 크리에이터의 모바일 표시 전환은 JS hidden 해제 시점에 의존하지 않고 CSS가 직접 결정한다.
- 통합·배포는 실행하지 않았다. 후속 staging 실제 확인과 제출 결과 read-back은 아직 남아 있다.
