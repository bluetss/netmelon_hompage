# 회사 홈페이지 실제 staging 검증 — 2026-12-14

## 대상과 실제 배포
- 회사: https://company-dev.netmelonai.com — Chrome에서 release-manifest HTTP 200, sourceCommit 45a99bcb1ea825b14ca53edaa75f0b112cea15eb, sourceDirty false.
- 공용 Server readyz: 9c31c8caee5f24bf58e30fa2b8de1f07f907eee5 / naepopquiz-flask-server-dev-02302-yow / staging ready. Server CMS 입력 aa60a8e2d67033b991b9c12444c686b0d26b6f08가 실제 serving SHA의 조상임을 Git으로 확인.
- 전파된 Web 소스: 4c687097ac9ee2e7d3e5c2199c3885d9e584d18f. 실제 관리자 UI 전체 동작 PASS나 이 SHA의 serving 일치로 대신 주장하지 않는다.
- 설치·빌드·재배포·유료 provider 실행 없음. 기존 관리 Windows Chrome의 전용 프로필·동일 창·백그라운드 CDP 사용. 응답 fixture, Linux browser, native desktop 입력, 강제 창 활성화 없음.

## 실제 확인 결과
| 항목 | 결과 | 근거 |
| --- | --- | --- |
| 한영 메인 문구와 설명 | PASS | KO: 나의 생각을 말로, / 나의 말로 세상과 연결. 및 합의된 회사 설명. EN도 대응 문구 일치. 두 줄 동일 색상, 이전 슬로건 없음 |
| 한영 리서치 API 연결 | PASS | 회사 도메인 rewrite에서 KO/EN HTTP 200. 각 8분류/59편. 공용 Server API도 동일 게시 hash |
| 게시본과 실제 화면 결속 | PASS | DOM researchVersion/hash와 실제 브라우저 Network 응답의 sourceVersionId/sourceHash가 KO/EN 각각 일치. 각 59편, 요약 누락 0, 비HTTPS 출처 0, 앱 기능 표 59행, 오류 표시 없음 |
| 공통 목록 글자 체계 | PASS | 실제 research title/body/meta 22/16/12px. 주요 목록의 동일 역할·여백 검사 유지 |
| 반응형 주요 페이지 | PASS, 초기 관측 경합 별도 | 홈/회사/연구/채용/문제/공고 한영 12경로 × 6 viewport =72조건. 첫 360px 측정 5건의 sticky top 차이는 글꼴 로드 완료를 기다린 동일 1920→360 크기 변경 재검증에서 모두 차이 0. 기존 assertion을 완화하거나 제품 코드를 바꾸지 않음 |
| 마우스 휠 | PASS | KO/EN 실제 CDP mouseWheel 각각 scrollY 0→650. 과거 합성 artifact의 두 실패와 구분한 실제 serving 검증 |
| 모바일 내부 경계 | PASS, DOM 기하 | 실제 모바일 최초 로드 innerWidth/visualViewport=390, scale=1. 카드 폭390/padding16, 제목 x16/width358, 논문 행 x16/width358. 가로 넘침 없음 |
| 실제 픽셀 캡처 | 제한 | desktop capture timeout. resize 직후 생성된 일부 mobile 이미지는 이전 넓은 surface가 잘린 모습과 DOM 기하가 달라 시각 PASS 증거에서 제외. 모바일 fresh capture도 timeout. 사용자 실제 창 복원/시각 확인을 강제하거나 다른 브라우저로 대체하지 않음 |
| 관리자 권한·화면·저장·게시·복원 | 미완료 | 실제 Google 기기 확인 필요. identity_verified 또는 UI 결과 PASS로 바꾸지 않음 |

현재 실제 게시 버전:
- KO research_ko_000000000001_0a74cfd2894c3bc8cede3b82e32366afe221b1b642dda6537b4d51054b3a0ec0
- EN research_en_000000000001_7fd214b3662bc7a210aa08a487996c1fbad681d603466512632f6fd1c5b4decd

## 관리자 로그인 — 플랫폼 보고용 사실
대상: Windows Chrome, staging admin 역할, /admin/company-research.
재현: app-dev 관리자 진입 → 공식 admin-dev 로그인 origin → 기존 OAuth 팝업의 일반 계정/identifier/비밀번호 폼. 기존 공식 vault adapter 사용. 일반 UI의 다른 계정 사용은 CDP 실제 클릭으로 진행했고, 폼 값을 채팅·로그·인자·환경에 출력하거나 직접 읽어 재입력하지 않음.
최종 표시: Google /v3/signin/challenge/dp, 'Galaxy Note20 Ultra 5G 기기 확인'. MFA/본인확인 텍스트가 실제 표시됨. 비밀번호 거부/계정 차단/CAPTCHA는 관측하지 않음.
결과: 관리자 실제 identity와 화면 검사 validationRan은 아직 완료되지 않음. 같은 opener/팝업과 계정 상태를 보존하며 보안 확인을 우회하지 않는다. 정상 계정 확인 후 기존 관리자 검증을 재개한다.
계정·UID·이메일·비밀번호·쿠키·토큰은 이 보고서에 포함하지 않는다.

## 비용·상태
실제 staging 요청만 제한적으로 수행. 서버 공개 API/페이지 읽기이며 provider 비용·Cloud Build 신규 실행 없음. 단가·실제 청구액은 이번 검증에서 미측정. 주기 조회·Scheduler/Queue/Job·반복 워커의 설정을 변경하거나 활성화하지 않음.
검증 원자료는 /tmp/company-layout-browser-results.json, /tmp/company-live-card-settling.json, /tmp/company-live-content-results.json 및 관리 명령 결과. 원자료는 cache/실행 증거로 Git에 복제하지 않고 이 source-bound 요약만 커밋한다.
