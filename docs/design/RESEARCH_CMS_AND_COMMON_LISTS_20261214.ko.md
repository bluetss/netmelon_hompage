# 리서치 CMS와 회사 공개 목록 통일

## 구현
- 리서치 문구·8개 분류·59편 논문·59개 앱 기능 설명을 한영 구조화 데이터로 옮겼다. 기존 논문·요약·앱 기능 설명은 보존한다.
- 관리자 대시보드 웹 CMS에서 관련 연구로 진입해 한영 편집, 분류·논문 추가/삭제/순서, 초안 저장, 게시, 이전 게시본 불러오기를 수행한다.
- 기존 Server 관리자 권한을 사용한다. 초안과 게시본을 분리하며 동시 수정은 revision CAS로 보존한다. 동일 게시 재요청은 중복 게시하지 않는다. 복원은 초안만 변경한다.
- 회사 사이트는 정적 SSR 스냅샷을 제공하고, 실제 보이는 연구 페이지 진입 시 게시본을 단 한 번 조회한다. 변경본은 빌드와 같은 renderer로 표시하고 카드 전환 관찰자를 다시 연결한다. 타이머·주기 조회·전체 스캔은 추가하지 않는다. 실패 시 기존 내용을 유지하고 명시 재시도를 제공한다.
- 문제·채용·공고·리서치는 company-content-row 공통 구조: 제목 22px, 설명 16px, 메타정보 12px, 행 위 구분선, 수직 24px, 내부 16/8px. 실제 App 디자인 토큰을 소비한다. 별도 둥근 박스나 새 장식은 없다.
- 기존 카드 전환, 문제 펼치기·제안 입력, 공고 상세 링크, 채용 상세·필터와 동일 DOM 스켈레톤, 논문 출처와 앱 기능 표는 유지한다.

## 운영 연결
서버 API·저장 계약: sibling Server docs/COMPANY_RESEARCH_CMS.md.
회사 Hosting의 exact /web-cms/public/company-research 경로만 기존 staging API 서비스로 연결한다. admin API는 회사 호스트에 공개하지 않는다.
공용 Server에 새 API가 반영되고 KO/EN 최초 게시가 완료되기 전에 회사 소비자를 배포하지 않는다. Server 공용 통합/배포는 사용자 담당이며 no-traffic Preview 검증은 공용 트래픽을 변경하지 않는다.
일반 게시 이후에는 공개 페이지 진입 시 새 게시본이 반영된다. 다음 정적 릴리스에는 명시적 npm run fetch:company-research(COMPANY_RESEARCH_API_BASE, COMPANY_RESEARCH_LOCALE)를 실행해 게시본 provenance를 포함한 SSR 스냅샷을 갱신한다. 자동 작업이나 주기 실행은 없다.

## 검증 구분
- npm run check, check:layout 통과. 모듈 의존성 내용 변경에 따른 entry hash 갱신, XSS 방어, 8/59/59 보존, 카드 10개 보존 회귀 포함.
- Windows Chrome 로컬 산출물 검증: 한영 네 목록 x 6개 viewport 조건 중 36개 통과 후 공고 12개 재검증 통과. 공고 실패는 새 content-item 제목 역할을 기존 검사기가 section-title로 가정한 문제였으며 역할 기반 검사로 수정했다.
- 합성 게시본 Chrome 회귀 12개 통과: KO/EN 변경본 표시, 59편/10카드 유지, 실제 글자 22/16/12px, resize 추가 읽기 0, 모바일 넘침 없음, 실패 시 기존 내용 유지, 1회 명시 재시도 복구. fixture이며 실제 CMS 저장/권한/Firestore 검증으로 주장하지 않는다.
- 최종 실제 API·관리자·게시 검증은 별도 기록한다. 출시 여부와 미검증을 구분한다.

## 텔레메트리
기존 방문·링크 경로를 보존한다. 새 제3자 tracker, 원시 이벤트, 학습 시도, 추적 DB, 로그 복제는 추가하지 않는다. CMS immutable 버전은 게시 정본이며 분석 이벤트가 아니다. 관리자 자유 입력은 analytics에 보내지 않는다.

## 실제 staging 기록
2026-12-14: 관리 owner-operation으로 한영 최초 게시 및 Firestore readback 완료. 각 8개 분류/59편, KO hash 0a74cfd2894c3bc8cede3b82e32366afe221b1b642dda6537b4d51054b3a0ec0, EN hash 7fd214b3662bc7a210aa08a487996c1fbad681d603466512632f6fd1c5b4decd. no-traffic Preview request 092137ec-42f7-429f-b1cb-c1bb438a50e9, runtime Server 2b3852e74475113d7ff355ac45f7d728a15023b0, revision pv-da7bdb5d5694b98b. 실제 공개 KO/EN API 200 및 seed 내용 동등성, Cache-Control public max-age=30 s-maxage=30, 비로그인 관리자 API 401 확인. 관리 adapter의 실제 저장은 live 관리자 UI 인증 PASS와 구분한다.
Cloud Build 85ea4ede-7d31-410c-984b-314ccb698368 SUCCESS, 실측 11.628730133333333분, 관측 무료 잔여 1782.6367508분. 일부 프로젝트 inventory 403으로 총량 불완전/추정이며 금액은 미확인. 공용 트래픽 해시 전후 동일.
Preview 제출 뒤 도구·테스트 전용 커밋을 추가하여 자동 영수증의 현재 HEAD 트리 비교가 실패했다. 실제 배포된 원본 SHA/트리는 일치했으며 기존 실제 readyz/public smoke 통과 증거와 동일 build duration/image/revision으로 공식 preview complete를 실행했다. 새 빌드 재제출이나 영수증 내용 조작은 하지 않았다. premerge 자동 영수증 등록 완료와 별개인 coordinator 완료 기록이다.
관리 Chrome admin 시도는 GOOGLE_INTERACTION_REQUIRED, validationRan=false. 동일 opener의 Google /v3/signin/identifier에서 실제 보이는 계정 선택 UI와 adapter의 identifier 폼 조건이 맞지 않았다. 비밀번호 입력/MFA가 보인다고 단정하지 않았고, 공식 role/studio-flow 및 일반 다른 계정 사용 동작 뒤에도 역할 검증이 완료되지 않았다. 계정·토큰·쿠키를 출력하지 않았으며 live 관리자 편집·게시·복원 흐름은 미검증이다.

실제 Preview 공개 API를 새 회사 산출물에 연결한 Windows Chrome 검증에서도 한영 게시 version/hash가 모두 일치했고 각각 59편/10카드가 표시됐다. 이는 local artifact + live Preview API이며 공용 Hosting 배포 증거는 아니다. 채용 스켈레톤은 390/768/913/1440px에서 각 18행 135요소의 지연 로딩 전후 위치·치수 차이 0, 실패 처리 4조건도 통과했다. 백그라운드 이미지 캡처 timeout은 별도로 남기고 캡처 없이 같은 실제 DOM 치수 assertion을 그대로 검증했다.
Preview 종료 계획은 exact-head premerge 영수증 인덱스가 없어 관리 guard에서 막혔다. 같은 빌드를 재제출하거나 임의로 runtime/tag를 삭제하지 않았다. coordinator 성공 기록과 원본 stdout의 배포 증거는 보존된다.

최종 한영 기능 흐름 40조건 중 38조건 통과(문제 펼치기·제안 입력 보존, 채용 상세/모바일/복귀, install/언어/폼/재배치 등). 두 background CDP mouseWheel 조건은 scrollY=0으로 실패했고 PASS로 바꾸지 않았다. 캡처로 compositor frame을 요청하는 경로도 timeout이 있어 사용자 실제 마우스 스크롤 완료 증거로 사용하지 않는다. 이 변경은 홈 화면 스크롤 코드를 수정하지 않았다. 공개 목록의 치수 48조건/공개 게시 갱신 12조건/실제 Preview 게시 API와 대조한 2언어는 별도 통과 증거다.
