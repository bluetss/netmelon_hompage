# 홈페이지 출시 준비 점검 — 2026-12-23

## 범위와 판정

기존 회사 홈페이지 작업의 출시 점검이다. 새 UI나 기능은 추가하지 않았다.
회사 staging 화면의 한정된 회귀는 통과했으나 **운영 출시 완료는 아니다**.
App/Web/Server는 아래 소스 및 게시 receipt 일치만 확인했으며, 이 기록으로
인증·결제·음성·교실 등의 전체 E2E 완료를 주장하지 않는다. 생산 환경은 변경하지 않았다.

## 소스 및 게시 결속

| 대상 | 확인한 SHA | 근거 |
| --- | --- | --- |
| 회사 | `1927a816ee948fc91fb4d51307eb702a0dbf05c7` | company-dev `/release-manifest.json`, sourceDirty=false, 로컬/원격 일치 |
| App | `5a52e612fd7e6c01c988a9e86d6d2e75650bd73b` | app-dev `/shared-app-host-receipt.json` appSha, 로컬/원격 일치 |
| 제품 Web | `ab951ad8d8d5896a7d52fa4065af76b7ce7de173` | 같은 receipt의 hostBuilderCommit/existingWebCommit, 로컬/원격 일치 |
| Server | `7b9058e2075675b5b53cf326381caaf0cae0ee85` | app-dev 법률 serving manifest의 serverSourceSha, 로컬/원격 일치. 이것만으로 현재 readyz/전체 API 동작을 검증한 것은 아님 |

회사 빌드는 staging/npq-company-dev, 앱/Studio 링크는 app-dev origin이다.
제품 Web의 preview-build-manifest에 남은 fixture 표시는 legacy SEO shell의 메타데이터다.
`tools/build_site.py::build_staging_ui`와 shared-app host receipt를 함께 대조했으며,
이를 실제 Flutter 홈피드가 fixture라는 증거로 사용하지 않는다.

## 이번에 실행한 검증

| 검사 | 결과 및 한계 |
| --- | --- |
| npm run check | PASS: 16+13+1 tests, site-release-check 및 syntax 검사 |
| npm run build:firebase:staging | PASS: 현재 회사 source로 dist 생성, 배포하지 않음 |
| npm run check:firebase:staging | PASS: 산출물 계약 및 26 tests |
| secret path gate / git diff --check | PASS |
| 실제 회사 staging 주요 9페이지 × 390/1280px | 18 PASS: 본문·제목 표시, 404 아님, 가로 overflow 없음. 시각 캡처/모든 카드 전환 검증으로 확대하지 않음 |
| 실제 제품 Studio/Premium 카드 ko/en × 390/930/1440px | 6 PASS: 제거한 안내 링크 없음, 구독 버튼 1개, 접근성 label 있는 가벼운 SVG 체크 11개, 스택 중앙/데스크톱 본문 정렬. 최대 오차 0.008px |
| 실제 설치 창 390/930/1440px | 3 PASS: 열림·닫기, App Store/Google Play/웹 링크, viewport 안 배치. 930px는 desktop UA 중앙 모달이며 실제 태블릿 UA 판정 검증은 아님 |

Windows Chrome browser `f97423d5-8d35-42b1-b7d1-8bf0a91072d8`, 소유 target
`7F7D247AB213016E014091521E7715D4`를 공식 관리 경로로 사용했다.
프로필/다른 창/인증/기기 데이터는 변경하지 않았다.
초기 설치 창 probe는 등장 transition 중 geometry를 읽어 실패했다.
동일 시나리오에서 `getAnimations().finished` 경계 뒤 확인해 통과했다.
제품에 sleep·폴링·오류 숨김을 추가하지 않았다.

로컬 영수증(재부팅/정리 시 사라질 수 있음):
- `/tmp/hp-launch-company-check-20261223.log`
- `/tmp/hp-launch-company-build-20261223.log`
- `/tmp/hp-launch-company-artifact-20261223.log`
- `/tmp/hp-launch-live-20261223.json`
- `/tmp/hp-launch-install-20261223.json`
- `/tmp/hp-premium-card-live.json`

## 운영 출시 전에 남은 조건

| 항목 | 확인한 사실 | 완료 기준 / 경계 |
| --- | --- | --- |
| 운영 산출물 및 게시 경로 | 현재 builder는 COMPANY_SITE_ENV=staging만 허용. raw root와 현대화된 dist를 동등하게 취급할 수 없음 | 기존 운영 대상·빌드·정확한 origin·rollback을 확정한 산출물 검사 후 exact 운영 게시 승인. 이번 점검에서 운영 경로를 임의 생성하지 않음 |
| IR 접수 | 게시 manifest publicIntakeConfigured=false. scripts/ir-intake.js는 shared API base가 없으면 submit 시 unavailable 처리. stagingProposalFallback은 문제 제안 경로에만 주입 | 기존 승인된 전용 intake origin을 빌드 설정에 결속하고 정상 접수→관리자 조회를 승인된 fixture로 검증. 이번에는 개인정보 제출/외부 발송을 실행하지 않음 |
| 회사 개인정보 안내 | privacy.json은 한국어 검토용 초안/시행일 미정. en/company-privacy.html은 one year from submission을 명시. README에 운영 전 보관·파기 증빙 조건 존재 | 실제 접수·보관·파기 정책과 KO/EN 게시본을 일치시키고 법률 승인/운영 증빙 확인. 번역·시행일·파기 이력을 코드로 위조하지 않음 |
| 실제 배포 후 전체 사용자 흐름 | 이번 기록은 회사 공개 화면의 위 한정 검사와 소스 결속 | 앱 랜딩·Studio 포함 출시 범위 확정 후 기존 유효 E2E 증거와 대조해 누락만 검증. source/readyz/로그인 성공을 기능 PASS로 대체하지 않음 |
| 스토어 및 운영 도메인 | 설치 창의 링크 목적지는 확인, 실제 스토어 공개 상태·DNS/TLS·실설치는 이번 범위에서 검증하지 않음 | 확정된 운영 대상의 읽기 전용 확인과 공개 전환 승인. 스토어 구매/권한 변경/새 리소스는 별도 경계 |

Scheduler/큐/Job/반복 워커, Cloud Build, 신규 cloud resource, 운영 게시와
법률/CMS 게시를 실행하지 않았다. 새 Android 빌드도 시작하지 않았다.
회사 문서 변경만 등록 브랜치에 commit/일반 push하고, 이 문서 commit을
이미 게시된 source SHA로 혼동하지 않는다.
