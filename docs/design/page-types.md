# 페이지 유형과 생성 책임

정본: `contracts/company-pages.json` / `company-pages.schema.json`.
빌드는 53개 사용자 화면의 계약 누락·잘못된 값·고아 계약을 거절한다. Google/Naver 검증 파일은 제품 화면이 아니다. 한국어만 존재하는 과거 법률/연락 문서를 영문 번역으로 위조하지 않는다.

| 유형 | 패턴 | 책임 |
| --- | --- | --- |
| home / product / company | section-stack | 승인된 소개·제품 화면·가치 비교 |
| editorial-list | section-stack | 소개와 첫 연구를 같은 카드, 논문 목록과 앱 기능 표 |
| careers | section-stack | KO 단발 데이터 상태, EN 정적 콘텐츠와 상세 전환 |
| creator-guide | document-card | 넓은 폭 왼쪽 목차/오른쪽 본문, 모바일 연속 문서 |
| problem-list / form | section-stack | 문제/IR·제안 폼의 기존 링크·입력 보존 |
| legal / install / not-found | document-card | 문서 전체를 읽는 한 카드 |
| document | document-card | 공고·공식 문서 링크 등 전체 문서를 한 카드에서 읽음 |

원본과 생성 책임:

- 데이터/CMS snapshot과 승인된 한국어·영어 본문은 콘텐츠 정본이다. 공통 구성기는 본문을 다시 쓰지 않는다.
- `inject-company-source.mjs`: template와 snapshot 결합. 채용 동작은 `careers-ko.js` 단일 파일.
- `generate-creators.mjs`: 기존 공통 `overview`로 최종 크리에이터 본문·목차·내비게이션까지 출력한다. 후처리를 기다려 잘못된 헤더를 내보내지 않는다.
  - 안내를 기획하거나 수정하기 전에 [UGC·Billing 사전 확인 절차](../CREATOR_GUIDE_PREFLIGHT.ko.md)를 따른다. 아래 내용과 당시 링크 확인 결과는 변경 전 비교에 사용한다.
  - 한영 안내는 검색·공유로 수강생을 만나는 과정부터 설명한다. 교재·강좌의 외부 판매와 승인 채널의 프리미엄 수익 배분을 구분하고 유료 회원의 유효 쉐도잉 시간과 무료 프로모션 제외 조건을 명시한다. 판매량이나 수익을 보장하지 않는다.
  - 도입부 뒤에 목차 순서대로 섹션을 생성하며 기존 `#business-model`과 `#ownership` 등 공개 링크를 유지한다. 768px 미만에서는 각 섹션이 순서대로 한 카드가 된다. 관리 Chrome에서 `verify-company-card-stops.mjs --creators`로 한영을 함께 검사한다.
  - 스튜디오 진입 경로는 한국어 `/studio`, 영어 `/en/studio`를 사용한다. 스테이징 빌드에서는 두 경로 모두 `app-dev.naepopquiz.com`으로 연결한다.
  - `/creators`와 `/en/creators` 한 문서 안에서 참여 조건(`#eligibility`), 수익화 신청(`#application`), 정산·지급(`#payouts`), 문의·이의제기(`#support`)로 이동한다. 배분 요건은 기존 `#business-model`에 둔다. 모바일은 전체 주제를 펼칠 수 있고 관련 도움말에서 목차로 돌아올 수 있다. 직접 링크, 뒤로 가기, 언어 전환, 키보드 초점에서 제목과 목차가 가려지지 않아야 한다.
  - 기준 문서는 Billing의 Server `docs/CREATOR_MONETIZATION_SELF_SERVICE_POLICY_AND_PLAN.ko.md` 1·2절과 `docs/CREATOR_MONETIZATION_AND_PAYOUT_POLICY.md`의 지급 기준 및 정보 공개 원칙이다. 구현과 안내의 대조 범위는 [사이트 언어 안내](../SITE_LANGUAGES.md)에 기록한다. 무료 게시, 정책상 신청 대상, 국가별 접수 개시, 승인·계약 이후의 배분, 실제 지급을 구분한다. 신청 국가는 개인의 거주 국가 또는 사업자·법인의 등록 국가를 기준으로 한다. 채널 소유자는 앱의 채널 관리 또는 웹 스튜디오의 내 채널에서 현재 접수 국가와 조건을 확인한다. 수취인별 지급 기준은 이월액 포함 세금·수수료 공제 전 확정 잔액으로 설명한다. 공개 안내에는 내부 배분 산식과 준비금 내역을 싣지 않는다. 약관 초안이나 검토 중인 국가·지급일을 확정된 서비스로 안내하지 않는다.
  - 고객지원은 앱 홈페이지 `/support`, 권리 관련 안내는 `/copyright`와 `/community-guidelines`에 연결한다. 영어 경로에는 `/en`을 붙이고 공개 문서의 실제 제공 언어를 안내한다. 2026-12-29 스테이징에서 세 경로의 한·영 화면을 확인했다. 두 정책의 영문 경로에서는 한국어 원문을 제공했다. 수익화 약관 경로는 두 언어 모두 404여서 링크하지 않았다. 협업 메일은 별도 유지한다.
  - [YouTube 참여 안내](https://support.google.com/youtube/answer/72851?hl=ko)의 조건·단계 구분, [교육용 플레이어 안내](https://support.google.com/youtube/answer/15503014?hl=ko)의 이용과 수익 구분, [지급 절차](https://support.google.com/youtube/answer/14728151?hl=ko)와 [송금 FAQ](https://support.google.com/youtube/answer/6025222?hl=ko)의 상황별 질문 형식을 참고했다. 참여·지급 기준은 내팝퀴즈 정책만 따른다.
- `update-company-navigation.mjs`: 기존 다른 생성물의 공통 연결을 조정하며 공고 안의 공식 문서 링크를 제거하지 않는다. 반복 실행은 멱등이어야 한다.
- `company-layout.mjs`: 보존형 HTML 트리로 페이지 계약·역할·카드·액션을 조합한다. script/style 본문과 폼 binding은 수정하지 않는다.
- 법률 JSON은 빌드 산출물에서 같은 역할을 부여한다. 원본 파일·법률 본문·locale·링크·항목 ID는 보존하며 runtime innerHTML 교체 뒤에도 제목 체계가 유지된다. 데이터 삭제 안내는 초기 HTML에도 제공한다.
- `optimize-site-assets.mjs`: 이전 페이지 CSS를 site-base layer, 공통 컴포넌트 CSS를 unlayered로 조립한다. unlayered normal이 layered normal보다 우선한다. 새 !important 예외는 hidden/접근성 외 무분별하게 추가하지 않는다.
- `build-firebase-dist.mjs`: staging 전용 origins·noindex·hashed assets·release manifest. 공용 접수 API 활성화와 production 전환은 별도 작업이다.
