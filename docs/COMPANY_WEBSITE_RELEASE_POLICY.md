# 회사 홈페이지 staging·운영 배포 정책

## 현재 적용 기준 — 2026-12-29

- 회사 통합 대상은 `integration/company-homepage-preview`다. 운영 `main`, GitHub Pages,
  DNS 및 production traffic은 별도 exact 승인 전 변경하지 않는다.
- 회사 staging은 `https://company-dev.netmelonai.com`, App 및 통합 Studio는 각각
  `https://app-dev.naepopquiz.com/`, `https://app-dev.naepopquiz.com/studio`다.
  별도 Studio 저장소/호스트를 제품 대상으로 사용하지 않는다. 과거 인증 callback은
  이 문서의 URL 정리와 별개로 보존한다.
- 채용 Preview는 같은 배포본의 한국어 JSON과 영어 페이지를 사용한다. 한국어
  미리보기에서 운영 Firestore를 조회하지 않는다. 한영 목록은 현재 필터에 맞는
  공고만 채용 중·인재풀·포지션 소개로 구분해 집계한다. 인재풀은 보관 동의 후에만
  등록 메일을 작성할 수 있고, 소개에는 지원 링크를 표시하지 않는다. 미리보기
  분류는 운영 채용 상태나 지원 접수를 변경하지 않는다.
- 최신 사용자 결정에 따라 테마는 데스크톱 헤더의 언어 선택 왼쪽, 모바일 전체 화면
  메뉴의 언어 선택 위에 둔다. 푸터에 테마/개인정보 링크를 다시 추가하지 않는다.
  접수면에서 필요한 개인정보 안내와 법률 게시 경계는 별개다.
- IR 문의는 한영 양식 모두 이메일 한 칸과 개인정보 이용에 동의하는 발송 버튼을 사용한다.
  추가 정보는 확인 메일의 회신 링크 또는 해당 메일에 대한 답장으로 받는다. 회신 양식은
  이름, 연락처, 투자자 유형, 기관 투자자의 소속과 직함, 요청 자료와 추가 요청 사항을 받는다.
  회사 개인정보 안내 초안은 최초 접수와 회신 단계를 구분한다. 보유 기간과 법률 게시 상태는 유지한다.
  홈페이지에서 자료를 제공하거나 대표의 이메일 주소를 공개하지 않는다.
- `scripts/build-firebase-dist.mjs`의 현재 공개 산출물 빌드는 staging 전용이다.
  이 산출물을 운영으로 그대로 복사하거나 raw source를 현대화된 게시본과 같다고
  간주하지 않는다. 운영 산출물·origin·접수 설정·rollback을 먼저 결속한다.
- 아래 날짜별 기록은 과거 증거다. 최신 기준과 충돌하는 UI/호스트 지시는 재적용하지 않는다.
  현재 검증과 출시 미완료 항목은 [출시 준비 점검](RELEASE_READINESS_20261223.md)을 따른다.

## 배포 경계

### 과거 테마 결정 (2026-10-06; 현재 배치 위치는 위 기준으로 대체)


2026-10-06 웹 테마: 기존 앱 light/dark 색상 정본을 생성해 활성 테마에
연결한다. 기본 system, 명시적 light/dark 우선이며 origin별
`appearance.theme_mode`만 저장한다. 공통 동작/선택 UI는
`../npq_web_system/design/web-theme.{js,css}`를 기존 디자인 동기화 명령으로
소비한다. 화면 테마 선택은 헤더가 아닌 푸터에만 배치하며 모바일에서는
바텀시트 형태의 native dialog로 연다. 기본 system과 사용자 선택 우선은 유지한다.
테마는 개인정보처리방침과 같은 좌측 보조 링크 행에 놓고 동일한 home-label
글자 크기를 사용한다. 별도 우측 행, 버튼 배경/테두리를 만들지 않으며 48px
터치 영역과 muted 색상의 keyboard focus는 유지한다. Publisher 공개 데이터와
법률 본문은 변경하지 않고 기존 footer 렌더러의 표시 구성만 조정한다.
영문 선택지, 하위 페이지, 재접속/OS 변경/동일 origin 탭 동기화와
storage 차단을 `tools/verify_theme_browser.cjs`에서 검증한다.
Firebase build는 모든 site-header 페이지에 hash-versioned 초기 script를
보장하며 회사 브랜드와 원문/법률 본문은 변경하지 않는다.
`tools/theme_staging_operation.py`는 세 사이트의 read-only 실배포 검증용이다.
새 telemetry/API/권한/리소스는 추가하지 않는다.

회사 홈페이지의 모든 수정본은 Firebase Hosting site `npq-company-dev`에서 먼저
build, deploy, smoke test한다. 최종 사용자 승인 전에는 GitHub Pages 운영 사이트
`netmelonai.com`, 운영 배포 branch, `CNAME`을 변경하지 않는다.

Firebase staging에는 저장소 root가 아니라 `dist/` 공개 산출물만 배포한다. staging은
`X-Robots-Tag: noindex, nofollow, noarchive`와 전체 차단 `robots.txt`를 유지한다.

## 환경 연결

| 환경 | 회사 홈페이지 | 앱 랜딩 링크 | Studio 링크 | 공개 인입 API | 데이터 |
| --- | --- | --- | --- | --- | --- |
| local | local server | local preview 또는 명시한 staging origin | 명시한 staging origin | 기본 disabled | local snapshot 또는 명시한 staging source |
| staging | `https://company-dev.netmelonai.com` | `https://app-dev.naepopquiz.com` | `https://app-dev.naepopquiz.com/studio` | staging 전용 public-intake Cloud Run | OIDC core를 통한 staging 저장소 |
| production | `https://netmelonai.com` | `https://naepopquiz.com` | 운영 통합 Studio 경로 확정 필요 | production 전용 public-intake Cloud Run | OIDC core를 통한 production 저장소 |

회사 홈페이지의 앱·Studio 링크는 빌드 환경 설정으로 resolve한다. staging 산출물에 production 교차 사이트 origin이 있거나 production 산출물에 `*-dev`, staging `web.app` origin이 있으면 배포 검사를 실패시킨다. CMS 문구에 환경별 절대 URL을 저장하지 않는다.

세 staging custom domain은 Firebase ownership과 `CERT_ACTIVE` 확인 뒤 단기 검수 기간에만 Cloudflare Proxy와 Access를 사용할 수 있다. Firebase 기본 `npq-company-dev.web.app`, `npq-landing-dev.web.app`, `npq-studio-dev.web.app`은 Cloudflare를 우회하므로 동일한 접근 통제를 받는다고 간주하지 않는다. 기본 origin의 staging 산출물에는 비밀, 사용자 데이터 또는 관리자 기능을 포함하지 않고 `noindex`를 유지한다. production custom domain은 기본적으로 `DNS only`로 Firebase Hosting CDN에 직접 연결하며, 홈페이지 Proxy는 public-intake 또는 core API의 DDoS 방어를 대체하지 않는다.

로컬·staging build에서 제품 핵심 Cloud Run 주소를 직접 쓰지 않는다. 명시 API 설정이
없을 때 staging 산출물의 IR과 문제 제안은 `company-dev.netmelonai.com`에서만 등록된
격리 접수 서비스를 사용한다. 로컬 비교본 및 다른 호스트에서는 이 주소를 주입하지 않는다.
메일 문의 링크만 있을 때 웹 접수 성공을 표시하지 않는다.

IR의 실제 동작에는 회사 사이트와 격리 접수 서비스, core의 이메일 단일 필드 계약,
하이웍스 발신·회신 주소 및 인증된 수신 이벤트 전달이 함께 필요하다. Server의
`docs/PUBLIC_WEBSITE_INTAKE_PROTECTION.md`에서 수신 연결과 복구 조건을 확인한다.
회사 사이트를 빌드해도 메일 연결이나 공용 인입 제어 상태가 바뀌지 않는다.
브라우저는 429·503이나 연결 실패를 자동 재시도하지 않는다. 같은 문의의 재확인에는
기존 요청 키를 쓴다. 서버가 명시적으로 재전송을 허용한 확정 실패에만 사용자가
한 번 더 보낼 수 있다. SMTP 수락이 확인되지 않으면 발송 완료로 표시하지 않는다.

홈페이지는 격리 public-intake URL만 안다. Firestore·SMTP가 있는 core URL과 내부 경로를
브라우저에 직접 연결하지 않는다. 격리 서비스는 body·origin·rate·전역 상한을 통과한
요청만 서비스 계정 OIDC로 core에 전달하며, 실패 시 양식만 일시 중단 안내를 표시한다.

## 승인 순서

1. Studio에서 회사 CMS 공개본을 발행한다.
2. 회사 저장소에서 환경을 명시해 `dist/`를 생성한다.
3. 정적 release 검사와 `noindex` 검사를 통과한다.
4. Firebase `npq-company-dev`에 배포한다.
5. 데스크톱·모바일·링크·CMS 자원·폼 상태를 smoke test한다.
6. 수정과 staging 재배포를 반복한다.
7. 사용자가 최종 승인한 뒤에만 승인된 commit을 GitHub 운영 배포 branch에 반영한다.
8. 운영 smoke가 통과한 뒤 기존 핵심 서버의 공개 인입 호환 route를 닫는다.

Firebase production 이전은 이 정책의 자동 후속 단계가 아니다. 별도 사용자 승인과 DNS,
rollback, cache, 비용 검토가 있어야 한다.

## 2026-09-01 staging 기준선

| 항목 | 값 |
| --- | --- |
| Hosting site/version | `npq-company-dev` / `43a3ba9829f1b316` |
| URL | `https://company-dev.netmelonai.com` |
| 공개 인입 API | `https://npq-public-intake-dwg6e75nqq-uc.a.run.app` |
| 산출물 | 59 files, `publicIntakeConfigured=true` |
| staging header | `noindex, nofollow, noarchive`; `no-cache, no-store, must-revalidate` |
| 운영 보호 | GitHub Pages, `netmelonai.com`, `CNAME`, 운영 branch 변경 없음 |

## 산출물 계약

`dist/`에는 공개 HTML, runtime CSS·JavaScript, 이미지, 필요한 공개 JSON, 검색·도메인
검증 파일과 release manifest만 들어간다. template, CMS 편집 원본, build/fetch/import
script, `.git`, CLI token, 환경 파일과 secret은 배포하지 않는다.

`release-manifest.json`은 environment, source commit, dirty 여부, build 시각, 회사·앱 랜딩·Studio의 resolved origin, public-intake API 연결 여부와 CMS source version/hash를 기록한다. secret이나 인증 token은 기록하지 않는다.

## 2026-11-06 회사 홈페이지 자산 경량화

사용자 요청으로 회사 staging의 전체 폰트 다운로드와 참조되지 않는 장식·중복
이미지를 제거했다. 삭제한 raw 파일은 총 11,490,471bytes이며 폰트가
6,739,336bytes다. App 정본 색상·타입 크기·행간·간격·아이콘 bytes를 유지하고,
글꼴은 기존 `--npq-font-family-base`의 시스템 fallback을 사용한다.
크리에이터 안내의 로컬 타입 크기와 weight도 기존 App 타입 토큰으로 연결했다.

`build-firebase-dist.mjs`는 페이지별 모든 stylesheet와 inline style을 기존 순서로
묶어 단일 CSS를 만든다. 중첩 @import 요청은 없다. CSS·JS·CSS 이미지와 로고는
내용 SHA256을 포함한 `/assets/` URL이며 그 경로에만 immutable 캐시를 적용한다.
HTML·JSON·runtime endpoint config와 기타 응답의 no-store 정책은 유지한다.
파일명이 고정된 자산에 장기 캐시를 확대하지 않는다. 실제 참조되지 않는 원본
images/styles/scripts는 dist에 게시하지 않는다.

제품 스크린샷의 exact published binding·alt·width·height는 유지하며, viewport
160px 부근에서만 원본 URL을 연결한다. noscript fallback 및 IntersectionObserver
미지원 fallback이 있다. 다운로드 완료나 실제 사용자 스크롤을 새로운 telemetry로
수집하지 않는다. 채용은 기존 JSON과 DB 조회를 함께 시작한다. 공개·closed preview
필터 및 DB 결과 우선순위, 기존 3초 제한과 지원 제출 경계는 유지한다.

로컬 산출물은 75files/1,623,391bytes였다(배포 manifest의 commit/time에 따라 작은
차이는 가능). 이는 사이트 전체 산출물이며 방문 1회의 wire byte가 아니다.
로컬 검증은 Node 회귀9개, `npm run check`, staging build/check, secret-path gate,
`git diff --check` 통과다. 관리 Windows Chrome에서 40개 한·영 HTML ×390/1440px의
80조건 모두 HTTP200/로드 완료/폰트 요청0/중첩 CSS 요청0/가로 넘침0/페이지 오류0을
확인했다. 홈·크리에이터·채용의 라이트/다크, footer dialog 닫힘, 모바일 메뉴
열기/닫기6조건과 홈 두 너비의 viewport image activation도 통과했다.
이는 loopback에서 외부 요청을 차단한 UI 검사이며 실제 staging 2초 SLO나
외부 screenshot 성공·실제 지원 제출·실 DB 동시 실행의 증거로 사용하지 않는다.
신규 이벤트·외부 추적·계정·provider 실행은 추가하지 않았다.

원본은 `/tmp/npq-company-functional-browser.jsonl`, 화면은
`/tmp/npq-company-lean-{index,creators,careers}-{390,1440}.png`다.
원격 baseline의 공개 manifest는 source `07f4415bd6ddd10e96714a3fbd167bfed4ae913c`,
clean, publicIntakeConfigured=false, company/app-dev/통합 Studio origin을 가리켰다.
이후 배포도 그 공개 인입 활성 상태와 origin을 보존해야 한다.

## 2026-12-13 회사 콘텐츠·탐색 개편

- 사용자 요청으로 회사 소개를 짧게 정리하고 앱과 Studio를 말하기 훈련·훈련 콘텐츠 제작으로 연결한다. 한영 문구는 각 company-source 파일과 생성 페이지를 함께 검증한다.
- 주 메뉴는 연구와 과제 한 항목을 사용한다. /research와 /en/research에 기존 논문 목록·구현 체크리스트와 현재 9개 문제 전체를 함께 표시한다. 과거 문제 목록·상세 URL은 보존한다.
- 공식 문서는 홈의 공식 문서 영역에서 앱 기능 안내, 사용 안내 및 지원, 약관 및 정책, 크리에이터 안내로 연결한다. 기존 App 공개 경로를 소비하며 서비스 정책 본문을 복제하지 않는다.
- 공개 staging CMS 공고를 언어별 단발 조회했을 때 한국어는 test 1건, 영어는 0건이었다. 홈페이지 Preview에는 사용자가 요청한 제품·공식 문서 안내 공고를 한영 편집본으로 작성했다. snapshot의 source=company-website-editorial-preview는 홈페이지 편집 후보이며 원격 CMS 게시 증거가 아니다. CMS로 새로 받기 전에 편집 후보를 대조·게시해야 한다.
- npm run build 및 build:english는 update-company-navigation.mjs로 최종 탐색·공식 문서·통합 연구 화면을 생성한다. 기존 논문 내용과 공고 목록→상세→제품 안내 연결을 검증한다.
- 모든 변경은 등록 session/npq-homepage에 일반 push하고 integration/company-homepage-preview 경로로 통합한다. 운영 main 반영은 별도 사용자 승인 대상이다.
- telemetry 영향은 정적 문구와 기존 페이지 탐색 연결이다. 새 수집기·이벤트·백그라운드 요청은 추가하지 않는다.

### 2026-12-13 사용자 후속 정정

리서치와 풀고 있는 문제는 기존 두 메뉴·페이지로 복구한다. 공식 문서는 /documents와 /en/documents의 독립 페이지에서 앱 기능·도움말·정책·Studio 안내를 제공한다. 홈의 sticky 영역에 넣었던 공식 문서 섹션은 Studio 패널의 z-index에 가려질 수 있어 제거한다. 각 페이지의 본문이 실제 viewport 안에 표시되는지 Chrome으로 검증한다.

### 제품 안의 Studio·공식 문서와 AI 시대 회사소개

사용자 후속 요청에 따라 제품소개는 내팝퀴즈 한 제품으로 설명한다. Studio는 제품 article 안의 주요 기능 section으로, 공식 문서는 같은 제품 article 안의 section으로 배치한다. 주 메뉴는 회사소개·제품소개·리서치·풀고 있는 문제·채용·IR·회사 공고이며 과거 /documents 진입 주소는 보존한다. 제품 article은 일반 문서 흐름을 사용해 하위 기능과 문서가 sticky 패널에 가리지 않게 한다. 회사소개는 개인의 맥락에 맞춘 AI 콘텐츠 제작, 직접 발화하는 반복 훈련, 연구·실사용 근거, 사람의 확인과 수정이라는 원칙으로 한영 미션·비전·핵심 가치를 정리한다. 성능·훈련 효과의 신규 수치나 확정적 성과를 주장하지 않는다.

### 사용자 문구 정정

회사소개와 제품 설명은 말하기 훈련과 사용자 가치에 집중한다. AI를 강조한 회사소개·미션·핵심 가치·Studio 문구는 한영 모두 제거한다. 제품 내부의 Studio·공식 문서 배치는 유지한다.

### 회사 및 제품 소개 개편
- 한영 대표 문구와 미션, 비전, 핵심 가치 다섯 가지는 company-source에서 관리한다. 회사의 목적과 제품의 훈련 기능을 구분한다.
- 회사소개, 풀고 있는 문제, 제품소개, 리서치, 크리에이터, 채용, IR, 회사 공고 순으로 연결한다. 고객이 겪는 여섯 가지 문제 뒤에 기존 협업 접수를 유지한다.
- 제품 안에 스튜디오와 공식 문서를 둔다. 기존 연구 목록과 구현 표를 보존하고 IR 사업 방향을 실적이나 수익 보장으로 표현하지 않는다.

### 홈과 제품 전용 주소 분리
- 스테이징 빌드에서 한영 제품 원본을 /products/naepopquiz 및 /en/products/naepopquiz로 분리한다. 홈은 슬로건과 짧은 제품 소개 및 상세 페이지 링크만 제공한다.
- 공통 제품 메뉴는 전용 주소를 가리킨다. 제품 본문과 이미지 정본은 기존 생성 원본을 재사용하며 새 추적 이벤트나 외부 수집을 추가하지 않는다.

### 탐색 및 읽기 구성 개선
- 메뉴 순서는 회사소개, 제품소개, 풀고 있는 문제, 리서치, 채용, 크리에이터, IR, 회사 공고다. 한영과 생성된 제품 전용 페이지에 동일하게 적용한다.
- 홈의 제품 요약은 슬로건과 동일한 상단 중앙 정렬을 사용하며 한 화면 높이를 확보한다.
- 리서치는 기존 논문·결론·앱 사용 설명을 보존하고 구현 상태 열과 기호 범례를 제거한다. 하단에 실제 설치 안내와 웹 앱 링크를 제공한다.
- 크리에이터는 768px 이상에서 왼쪽 메뉴와 선택 본문을, 그 미만에서 전체 본문을 순서대로 제공한다. 화면 폭 변경 시 같은 문서를 유지하고 새 주기 조회나 추적 이벤트를 추가하지 않는다.

### 홈·제품 카드 전환
홈의 슬로건과 제품 요약, 제품 전용 페이지의 앱·스튜디오 소개는 회사소개와 같은 카드 겹침 전환을 사용한다. 긴 카드의 고정 위치는 카드·헤더 크기 변경 및 창 크기 변경 이벤트에서만 계산해 카드 아래쪽까지 읽을 수 있게 한다. 스크롤 가로채기·타이머·주기 조회는 사용하지 않으며 푸터 앞 추가 빈 화면은 만들지 않는다.

마지막 본문 카드도 고정 구간을 갖도록 카드 부모 끝에 한 화면의 스크롤 여유를 확보한다. 이 구간은 고정된 카드 뒤에 가려지며 빈 화면이나 별도 푸터 카드로 표시하지 않는다. 그 구간을 지난 뒤 기존 푸터로 넘어간다.

각 카드의 본문을 모두 읽은 뒤 다음 카드가 진입하기 전에도 한 화면의 고정 구간을 확보한다. 마지막 카드는 부모 끝의 여유 구간을 사용하고, 앞선 카드는 다음 카드와의 흐름 간격을 사용한다. 카드 크기 계산에는 이 간격을 포함하지 않는다.

### 설치 및 웹 이용 진입점
홈 제품 요약, 제품 첫 카드, 리서치 하단에 앱 설치·웹 둘러보기 액션을 공통 제공한다. 768px 이상에서는 기존 QR을 함께 표시한다. QR 원본과 최적화 배포 이미지를 실제 해독해 https://netmelonai.com/install 연결을 확인한다. 설치 페이지는 스마트폰에서 해당 스토어로 이동하고 데스크톱에서는 QR·스토어 선택·웹 이용을 제공한다. 추가 추적 이벤트나 반복 조회는 없다.

### 제품 카드 공통 구성
앱·스튜디오 카드는 product-entry-actions의 같은 렌더링 구조와 product-card-content 레이아웃을 사용한다. 제목·설명·버튼, 스크린샷, 설치 QR을 분리한다. 넓은 화면의 스크린샷 높이는 QR·설명 높이로 줄이지 않고 카드 가용 높이로 계산하며 두 카드에 동일하게 적용한다. 태블릿은 같은 구조를 두 열로, 모바일은 QR 없이 단일 열로 배치한다. 설치와 웹/스튜디오 버튼은 같은 product-entry-buttons 컴포넌트 및 정본 토큰을 사용한다.

사용자 후속 지정에 따라 데스크톱 QR은 액션 버튼 바로 아래에 둔다. 제품 두 카드는 왼쪽 설명·버튼·QR, 오른쪽 스크린샷의 두 열을 공유한다. QR은 스크린샷의 세로 높이 계산에서 계속 분리한다.

### 제품 제목 및 액션 문구
제품 제목은 headlineLarge(데스크톱 32px), headlineSmall(모바일 24px) 정본 서체를 사용하고 카드 상단은 24px, 설명 간격은 16px로 통일한다. 사용자가 선택한 웹 진입 문구는 웹에서 경험하기다. 크리에이터 활용 안내는 같은 액션 버튼 그룹에 포함하고 QR의 설치 권유 문장은 제거한다. QR 자체의 접근성 이름은 유지한다.

### 설치 선택 창 및 복귀
사용자 후속 결정에 따라 제품소개 전체에는 첫 앱 카드의 앱 설치 버튼 하나만 둔다. 추가 선택은 native dialog에 모으고 기존 dark-scrim 토큰으로 배경을 어둡게 한다. 돌아가기 버튼·Esc·배경 클릭으로 닫고 기존 스크롤·포커스를 복원한다. 직접 설치 주소로 들어온 경우 같은 사이트의 이전 화면 또는 제품소개로 복귀한다. 기능은 클릭·닫기 이벤트로만 동작하며 새 주기 조회나 추적은 없다.

### 제품별 진입점과 모바일 중복 제거
앱 카드는 앱 설치 선택 창, 스튜디오 카드는 별도 설치가 아닌 스튜디오 사용하기 진입을 제공한다. 두 버튼은 같은 공통 액션 스타일을 사용한다. 모바일 767px 이하 제품소개에서만 헤더 다운로드 메뉴를 숨기며 다른 회사 페이지와 태블릿의 진입점은 유지한다.

### 홈의 중복 액션 정리
홈 제품 카드에는 앱 설치와 내팝퀴즈 알아보기의 두 액션을 제공하고 웹 링크와 QR은 설치 선택 창에 모은다. 카드의 설치 버튼이 보이는 동안에만 헤더 다운로드를 숨긴다. 슬로건 영역에서는 기존 헤더 진입점을 유지하며 실제 스크롤·크기 변경·교차 표시 이벤트로 갱신하며 주기 조회는 사용하지 않는다.

### 전체 페이지의 공통 구성과 이번 통합 분리

모든 한영 화면은 빌드 단계의 company-layout 구성과 단일 card-stack 소비자를 사용한다.
홈·제품에만 있던 별도 카드·액션 스타일을 공통 CSS로 옮기며 기존 회사소개용 빈 spacer는
공통 마지막 카드 구간으로 대체한다. 긴 문서와 폼은 고정 높이로 자르지 않는다.
세부 규칙·페이지 유형·검증 방법은 `COMPANY_LAYOUT_CONSISTENCY.md`를 따른다.
현재 진행 중인 플랫폼 통합과 분리해 등록 브랜치에서 구현·검증·일반 push한다.
이 변경의 재통합과 공용 staging 게시 및 그 이후의 실제 확인은 후속 통합 단계로 남긴다.

2026-12-14 후속 확인: 선행 통합 완료 통보 뒤 회사 변경을 PR #51로 통합하고
`f1cb294fa455a9dbf034c92b7ad4f1c9bc88b090`를 기존 staging Hosting에 게시했다.
실제 staging 51개 화면 × 6개 크기, 사용자 흐름 40개, 한영 메뉴 탐색 16개와 색 대비를
확인했다. 자세한 실행·로그·실측 근거는 `COMPANY_LAYOUT_CONSISTENCY.md`의 후속 절을 따른다.
기존 공개 접수 비활성 설정을 보존했으므로 실제 접수 저장·관리자 read-back은 미검증이다.
운영 main·운영 사이트·IAM·새 리소스·반복 워커 활성화는 변경하지 않았다.

## 2027-01-01 · 내팝퀴즈 정식 출시 보도자료

회사 공고의 국·영문 편집본은 `data/company-announcements.{ko,en}.json`에 둔다.
`naepopquiz-launch`는 출시 소식으로, 채용 공고·연구 참여자 모집·지원 접수와 분리한다.
한국어와 영어는 같은 공고 ID와 게시일, 서로 대응하는 상세 경로를 사용한다.
공고 게시일은 스테이징 편집일이며 앱 마켓별 출시일을 뜻하지 않는다.
상세 경로 `/announcements/<slug>`와 `/en/announcements/<slug>`에서는 해당 언어의 공고 메뉴를 활성화한다.
한국어 링크를 `?lang=ko`로 열었을 때 목록, 상세, 목록 복귀와 제품소개가 브라우저 언어로 바뀌지 않아야 한다.
메일 주소, 외부 링크와 이미 지정된 언어는 그대로 둔다.

- 2025년의 영단어 퀴즈 출제 도구 설명은 회사 사이트 `9673c99f5ffc6c5164519c2e56576b94ee02e0da`의
  `index.html`과 연혁을 기준으로 삼았다. 개편 내용은 App `docs/APP_TRAINING_JOURNEYS.md`,
  Server `docs/NPQ_FOUNDATIONAL_MARKETING_PRINCIPLES.md`와 제품소개에서 확인했다.
- 기존 CMS의 `administrative_notice` 유형을 유지한다. 회사 홈페이지의 `editorialFormat: press-release`는
  표시 방식만 지정한다. 본문에서 빈 줄로 문단을 나누고 `## `로 시작하는 한 줄을 소제목으로 쓴다.
  기존 제품·문서 안내와 주소는 보존한다. CMS를 다시 가져오기 전에 로컬 편집본과 대조한다.
- UGC와 Billing은 직전 대조와 동일한 Server `54de7799`, App `00cbb3ea`, Web `a102e3a2`다.
  UGC 회사 브랜치 `85498a3c`에는 직전 안내 개편이 포함돼 있다. 수익화 신청·정산 조건이나
  법률문서·번역 안내는 이번 공고에서 다루지 않는다. 약관, CMS와 운영 사이트를 변경하지 않는다.
