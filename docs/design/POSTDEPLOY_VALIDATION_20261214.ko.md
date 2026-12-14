# 통합 배포 후 회사 홈페이지 실제 검증

후속 조치 완료: 아래는 `07645f8d…` 게시 당시의 원인·실패 기록이다. 두 CDN 문제는 수정 게시 `ec481563e6c1f32a0b7dfd7f05dde160fc5e99d0`에서 [실제 재검증을 통과했다](CDN_REMEDY_20261214.ko.md#실제-staging-재검증-완료). 과거 실패 결과는 그대로 보존한다.

대상: https://company-dev.netmelonai.com

게시 소스: `07645f8df6c5b2af22b5e5f992b6d2f97710188d` (clean).
구현 커밋 `adfad9868f967f59f7d36ab3085c086a99fdbe48`과 Git tree 차이 없음.
근거: [기계 판독 결과](POSTDEPLOY_VALIDATION_20261214.json).

## 판정

일반 이용의 화면·설치·스크롤·입력 보존·복귀·내비게이션은 통과했다. CDN을 통과한 실제 게시본에는 아래 두 보완 사항이 남아 있어 전 조건 통과로 판정하지 않는다. 제품 UI·Cloudflare 설정·공용 배포는 이 검토에서 변경하지 않았다.

| 항목 | 실제 결과 |
| --- | --- |
| 한영 주요 14페이지 × 6화면 | 84조건 통과: 홈·회사·제품·연구·채용·크리에이터·IR |
| 설치·스크롤·폼 오류·채용 상세 복귀 | 40건 통과; 실제 휠 한영 각각 scrollY 650 |
| 8메뉴 × 한영 | 16건 통과: click/reload/언어 전환/browser back |
| 동작 감소·키보드·JS 미실행 | 41건 중 34건 통과, 7건 실패: 아래 이메일 문의 한 원인 |
| 게시 파일 | 92파일 2,566,154bytes 조회. 40파일은 바이트 일치, 51 HTML은 확인된 CF 이메일 변환·그 속성 인용부호 차이만 존재. 나머지 robots는 아래 정책 차이 |
| 개발 전시장 | `/__design/ko` HTTP 404 확인; 게시되지 않음 |
| 검색 색인 헤더 | 51개 사용자 HTML 모두 `X-Robots-Tag: noindex, nofollow, noarchive` 유지 |

브라우저 검증은 기존 세션 소유 Windows Chrome과 동일 탭에서 수행했다. 로컬 응답 fixture·Fetch interception을 사용하지 않았다. 검증기는 실제 release manifest를 exact SHA와 대조하고, live 모드와 artifact 모드의 혼용·dirty/mismatched source를 거절하도록 보완했다. 실패 이후에도 독립 조건을 계속 검사하며 실패 exit code는 유지한다.

## 1. JavaScript 미사용 시 이메일 문의 실패 — 확인

- 실제 회사 페이지를 JS 미사용으로 열면 메뉴 링크 9개는 보이고 동작 불가 양식은 숨겨지지만, footer의 native `mailto:` 링크는 **0개**, Cloudflare 보호 주소는 **3개**다.
- 동일 게시 페이지를 JS 사용으로 다시 열면 decoder가 동작해 `mailto:` 3개가 복구된다.
- 7개 검증 경로(회사·연구·제품·크리에이터·IR·한영 삭제 안내)의 실패는 메뉴/본문 손상이 아니라 footer 이메일 복원 의존성이다. 합성 로컬 빌드에서 통과했던 native 이메일 fallback이 CDN 변환으로 깨졌다.
- Cloudflare는 HTML의 이메일을 보호 링크로 바꾸고 decoder script를 삽입한다고 설명한다. 또한 주소 범위의 `email_off` 주석, 호스트/경로의 configuration rule, `Cache-Control: no-transform`을 문서화한다. [공식 근거](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/)
- 최소 수정 방향은 필요한 공개 문의 anchor 범위만 보호 변환에서 제외하는 것이다. 저장소 수정이라면 `scripts/company-layout.mjs`의 공통 mailto 구성에서 공식 주석 경계를 사용하고 평문/제목 query 보존·중복 주석 방지·실제 CDN 응답을 재검증한다. 대안은 staging 호스트에 한정한 기존 구성 규칙이다. zone 전체 설정을 임의로 끄지 않는다.

## 2. staging robots 크롤링 규칙 충돌 — 확인

실제 `robots.txt`는 Cloudflare Managed content의 `User-agent: * / Allow: /` 뒤에 원본의 `User-agent: * / Disallow: /`를 함께 반환한다. 원본 바이트 보존을 그대로 주장할 수 없다.

Cloudflare는 기존 robots 앞에 관리 규칙을 붙인다고 설명한다. Google은 동일 user-agent 그룹을 합치고 동일 구체성의 허용/차단 충돌에서 더 허용적인 규칙을 적용한다. 따라서 현재 응답은 staging의 전체 크롤링 차단 의도와 맞지 않는다. [Cloudflare](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/), [Google 규칙](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec)

`noindex` HTTP 헤더는 유지되므로 색인 차단 헤더가 사라졌다고 보고하지 않는다. 실제 검색 색인 여부는 조사하지 않았다. 보완 목표는 이 staging 호스트에서 의도한 robots 차단을 유지하는 것이며, 실제 zone/rule 등록과 호스트별 제어 가능 여부는 이번 읽기 검토에서 확인하지 않았다. 운영 도메인의 크롤링 정책을 일괄 변경하면 안 된다.

## 범위·보존

- HTML 바이트 차이는 raw 실패 결과를 보존한 채 CF가 바꾼 이메일 href/span/plain-text anchor/그 인용부호 및 정확한 decoder script만 역변환해 분류했다. 알 수 없는 본문·스타일 차이는 없었다. 이 분류를 이메일 기능 PASS로 사용하지 않는다.
- IR/제안의 실제 저장·SMTP·관리자 read-back은 제외했고 `publicIntakeConfigured=false`를 보존했다. App/기기 검증을 주장하지 않는다.
- 새 Scheduler·worker·DB scan·로그 export·Cloud Build·클라우드 설정 변경 없음. 검증은 범위가 고정된 단발 실행이다. Chrome 창·로그인 상태는 유지했다.
- 검증 도구 회귀·기존 `npm run check`·비밀 경로·diff 검사를 통과했다. 게시판·법률·마케팅 본문은 수정하지 않았다.
