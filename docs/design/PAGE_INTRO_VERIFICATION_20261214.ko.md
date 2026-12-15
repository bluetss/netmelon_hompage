# 페이지 도입부 정리 검증

사용자 승인: 페이지마다 메뉴명을 큰 제목으로 반복하지 않고 실제 메시지·제품명·목록으로 시작한다. 기존 카드 전환과 디자인 토큰은 보존한다.

기준 소스: `433fc8b228be6b150cb017a7e1e6eb0c338bb2ce` 이후 본 변경. 한국어·영어 문제/IR/채용/공고의 중복 라벨을 생성기·템플릿·채용 런타임에서 제거했다. 제품은 기존 제품명과 시각 역할을 유지하고 독립 경로의 대표 제목을 h1로 생성한다. 회사 메시지·연구 내용·폼·목적지는 변경하지 않았다.

## 결과

- `npm run build`, `npm run build:english`, `npm run check`, `npm run check:layout`: 통과.
- `npm run check:design-tokens`, `bash tools/verify_no_secrets.sh`, `git diff --check`: 통과.
- 관리 Windows Chrome에서 로컬 staging 산출물을 확인했다. 메인·회사·제품·문제·리서치·채용·IR·공고 × 한국어/영어 × 390/768/1440px = 48조건에서 대표 제목 존재, 중복 영문 라벨 없음, 가로 넘침 없음, 카드 구성 존재를 확인했다. 검사 결과 `/tmp/company-heading-results.json`.
- 별도 연속 resize 전체 검사는 초기 404/공고 상세에서 카드 멈춤 위치 불일치를 기록했고 불필요하게 넓은 검사를 취소했다. 성공으로 처리하지 않았다. 이번 48조건은 각 크기에서 새로 탐색하고 서체 준비 후 DOM을 측정한 결과이며, 연속 resize·카드 멈춤·스크린샷 시각 검증의 통과를 의미하지 않는다.
- 이번 변경은 회사 홈페이지 전용이다. App·서버·로그인 동작 검증을 대체하거나 새로 수행하지 않았다.

배포 전 로컬 산출물 검사이며 공용 staging 반영 및 실제 배포 화면 검증은 포함하지 않는다. 스크린샷 시각 판정도 포함하지 않는다. 별도 배포 요청 시 회사 홈페이지 `integration/company-homepage-preview` 경로로 통합·게시하고 serving SHA를 확인한다. 운영 main은 변경하지 않는다.

## 2026-12-15 통합 배포 후 확인

사용자 배포 완료 통보 후 동일 관리 Windows Chrome 창에서 실제 `https://company-dev.netmelonai.com/`를 확인했다. release manifest의 sourceCommit은 `76e18f87cfe8b46cd3619c9e2a3ec7544ee0e65e`, sourceDirty는 false이며 수정 커밋 `315afae9f67a89c22ab10dc7ab08621a038bc80d`의 포함을 Git ancestry로 확인했다.

한영 8개 경로 × 390/768/1440px 총 48조건에서 대표 제목, 중복 영문 라벨 제거, 가로 넘침 없음, 카드 구성 존재를 실제 배포 DOM으로 재확인했다. 실패 0건. 로컬 응답 대체나 Firebase 네트워크 차단 없이 수행했다. 결과는 `/tmp/company-heading-live-results.json`, 동일 실행 71880 exit 0, 관리 browserId `343aa1a1-0fa6-4982-a5bf-3e71f5d4781c`를 유지했다. 스크린샷 시각 판정·연속 resize 카드 멈춤 위치·접수 저장 검증은 이 결과에 포함하지 않는다. 이전 로컬 검증 한계는 그대로 보존한다.
