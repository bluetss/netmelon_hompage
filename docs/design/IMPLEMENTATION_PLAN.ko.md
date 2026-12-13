# 회사 홈페이지 디자인 체계 구현 계획

기준 소스: `6c7f5cba02f0b0bcd5cd94071e19fbf7429afb90`.
근거: [조사 문서](../COMPANY_WEBSITE_DESIGN_AND_AI_MAINTENANCE_RESEARCH.ko.md) §2–9.
목표는 합의된 모습을 재현 가능하게 유지하는 것이다. 문구·사업 정책·접수 활성화는 변경하지 않는다.

| 순서 / 요구 | 구현 대상 | 완료 기준 |
| --- | --- | --- |
| D1 원칙·페이지 유형 | `docs/design/{principles,components,page-types}.md`, 결정 기록 | 같은 역할과 의도된 차이, 정본과 생성 책임을 명시 |
| D2 선언형 계약 | `contracts/company-pages{,.schema}.json`, `scripts/company-contracts.mjs` | 모든 게시 화면의 언어·유형·원본·구성·로딩·동작을 선언하고 누락/잘못된 유형을 빌드에서 거절 |
| D3 공통 구성 | `scripts/company-layout.mjs`, `styles/company-layout.css` | 계약에서 카드 구성을 선택하고 제목·목록·표·액션 역할을 한 번 부여; 기존 문구·폼·링크 보존 |
| D4 생성 책임 | 채용 template, 크리에이터 생성기, navigation 후처리 | 채용 동작을 외부 공통 파일로 분리하고 template/result 동일성 검사; 생성기 반복 실행으로 링크 소실 금지 |
| D5 상태 전시장 | `fixtures/company/`, 개발용 전시장 생성기 | 실제 컴포넌트의 긴 한영 문구·값 5개·논문·공고·로딩/빈 결과/실패·표·폼을 같은 CSS로 확인; 공개 배포 제외 |
| D6 점진 효과 | `scripts/card-stack.js`, `docs/design/motion.md` | 기존 카드 전환 유지, reduced motion에서는 정적 흐름, JS 없어도 본문/푸터 읽기 가능, 키보드 포커스가 카드에 가려지지 않음 |
| D7 자동 검사 | 계약/변형/원본 보존/토큰 대응/생성 재현성 테스트, 기존 CI 연결 | 빠른 검사와 빌드 계약 검사가 같은 정본을 사용하고 잘못된 입력의 실패를 검증 |
| D8 실제 화면·흐름 | 관리 Windows Chrome, `tests/visual/README.md` | 전체 화면 행렬, 대표 한영 화면, 상태 fixture, 동작 감소·JS 미실행·포커스·복귀 검사. 캡처는 검토 증거이며 스스로 승인된 golden이라고 하지 않음 |
| D9 AI 유지보수 | `AGENTS.md`, `docs/design/maintenance.md` | 요청→영향→계약→구현→검증→커밋·push 절차와 실패/시각 기준 변경 규칙 연결; 신규 반복 워커 없음 |

## 적용 순서와 범위

1. D1·D2를 작성하고 빌드 입력과 검증에 연결한다.
2. D3·D4에서 실제 공통 소스를 정리한다. App Dart 토큰은 생성 정본을 보존한다.
3. D5·D6의 상태와 정적 대체를 실제 코드에 연결한다.
4. D7 정적 검사를 통과한 뒤 D8 관리 Chrome에서 검증한다. 실패는 같은 요구의 원인을 수정한다.
5. D9에 결과와 미검증 범위를 기록하고 관련 파일만 커밋·일반 push한다.

조사의 Astro/Eleventy, Storybook/Chromatic, Figma 유료 기능, Motion/GSAP/Rive/Three.js는 비교 대안이다. 이번 구현은 현재 정적 빌드를 유지하고 새 의존성·서버·클라우드 자원을 추가하지 않는다. 기존 3＋2 핵심가치, 제목 32/24·항목 22, 본문 16, 48px 액션, 승인된 대비, 크리에이터의 넓은 화면 사이드바/모바일 연속 본문을 보존한다.

## 검증과 게시 판정

- 필수: `npm run check`, `npm run check:layout`, `bash tools/verify_no_secrets.sh`, `git diff --check`.
- 실제 Windows Chrome 검사는 현재 산출물과 원본 SHA/dirty 여부에 결속한다. 단위 검사는 실제 화면 검증을 대신하지 않는다.
- 외부 접수 실제 저장·메일 발송·관리자 read-back은 디자인 작업의 완료에 포함하지 않는다. 기존 비활성 접수를 임의로 켜지 않는다.
- 이 계획의 구현 검증과 공용 staging serving 검증은 구분한다. 통합·게시가 실행되면 exact SHA와 실행 영수증을 기록한다. 운영 main은 변경하지 않는다.
- 사용자 승인 없는 기준 이미지 자동 교체, assertion 약화, 가짜 로딩/진행률, 새 주기 조회는 금지한다.
