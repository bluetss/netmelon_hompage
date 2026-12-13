# AI 유지보수 실행 절차

진입: 사용자 요청 또는 확정된 변경. 이 문서는 자동 실행 권한이나 새 주기 워커가 아니다.

1. 적용 AGENTS·플랫폼 정책, 현재 branch/SHA와 staged/unstaged/untracked를 확인한다.
2. 원칙 → 페이지 계약 → 컴포넌트 → 생성기·런타임의 직접 소비 경로를 대조한다. 이미 유효한 검증은 영향이 없을 때 재사용한다.
3. 같은 역할은 공통 소스를 수정하고 한영 원본·링크·query·form·저장 경계를 보존한다. 새 브랜드 의미는 비교안으로 먼저 확정한다.
4. `npm run check`, `npm run check:layout`, secret 검사·diff 검사. App 정본 접근 가능 시 `npm run check:design-tokens`도 실행한다. CI에는 sibling App이 없으므로 토큰 provenance는 생성 주석·계약으로 확인하고 로컬 동등성 검사와 구분한다.
5. 관리 Windows Chrome에서 영향받는 화면·loading/empty/error·동작 감소·확대·복귀를 검증한다. `tests/visual/README.md`에 따라 캡처와 사용자 승인된 기준을 구분한다.
6. 실패를 고치고 같은 시나리오를 재검증한다. assertion 약화·이미지 자동 교체·실패를 0건/성공으로 바꾸기 금지.
7. 관련 코드·테스트·필수 문서만 commit·일반 push하고 원격 exact SHA를 확인한다. 필요하고 승인된 통합/게시만 managed 경로로 수행하고 serving SHA를 따로 확인한다.
8. 결과 문서에 소스·명령·실측·미검증·실행 ID를 기록한다. 로딩/배포 실행은 동일 ID로 종결까지 추적한다.

상시 서버·신규 cron·DB polling·전체 데이터 scan·무제한 retry·로그 복제는 추가하지 않는다. 요청별 범위 제한 검사와 실제 변경 이벤트만 사용한다. Credentials·개인정보·토큰은 프롬프트/캡처/로그/Git에 넣지 않는다.
