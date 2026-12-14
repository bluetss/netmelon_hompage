# 회사 staging CDN 호환 보완

기준: `3b79339e04db83d2bd49332b333f8e9e9dd9329f`.
대상: 회사 staging만. 운영 main·Cloudflare zone 설정·자격 증명·공개 CMS·App 코드는 변경하지 않는다.

## 이메일

`composeCompanyPage`에서 실제 `mailto:` anchor에만 `<!--email_off-->` / `<!--/email_off-->` 경계를 부여한다. Cloudflare의 공식 opt-out이다. 주소·subject query·버튼 역할·본문을 보존하고 raw script에 들어 있는 HTML 문자열은 변경하지 않는다. 같은 위치에서 닫힘/열림 경계가 만나는 인접 링크도 올바른 순서로 생성한다. 생성물 이중 compose는 기존 계약대로 거절한다.

근거: [Cloudflare 공식 문서](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/).

## robots

staging 빌드만 다음 원문을 제공한다.

```text
User-agent: *
Disallow: /
Disallow: /*$
```

기존 일반 차단을 유지하고, 모든 경로의 끝까지 일치하는 규칙을 추가한다. CDN의 wildcard 그룹에 `Allow: /`가 앞붙어도 Google의 longest-match 정책에서 원문 차단이 더 구체적으로 일치한다. Cloudflare의 운영 도메인 크롤러/학습 정책을 전역 변경할 필요가 없다. 이는 robots 준수 크롤러의 정책이며 비협조적 봇의 기술적 접근 차단을 주장하지 않는다. 기존 `noindex, nofollow, noarchive` 헤더도 유지한다.

자체 matcher로 성공을 가정하지 않고 Google 공식 C++ `RobotsMatcher`를 수정 없이 로컬 빌드해 검증했다.

- google/robotstxt: `22b355ff855419e6a3ff8ff09c0ad7fdb17116f9`
- Abseil: `20240722.0`
- 모든 참조 소스·바이너리는 `/tmp/npq-company-robots-reference/` 안에만 있음. 전역 설치·product 종속성 추가 없음.
- 이전 충돌 96조건에서 Googlebot 허용을 실제 재현했다.
- 수정 원본 96조건·CDN 결합 96조건 모두 차단: 총 288조건 확인.
- 사용자 에이전트 6종 × 루트/한영/중첩 경로/인코딩/자산/검색 query 등 16 URL.
- 소스 hash 영수증: `/tmp/npq-company-robots-reference/source-receipt.json`.

실행: `COMPANY_ROBOTS_REFERENCE_ENGINE=/tmp/npq-company-robots-reference/build/company_robots_probe npm run verify:robots`.
게시 후 `COMPANY_ROBOTS_RESPONSE_FILE`로 실제 CDN 응답 파일을 추가하면 같은 공식 파서로 96조건을 더 검증한다.

근거: [Google robots 규칙](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec), [공식 parser](https://github.com/google/robotstxt).

## 검증·릴리스 범위

기존 `npm run check`, layout/대비/계약/문서 원문 검사와 공개 contact 테스트 3건을 통과했다. 이전 레이아웃·앱설치·폼 오류·복귀 근거는 UI/JS/CSS에 영향이 없어 재사용한다. 실제 CDN의 opt-out 처리와 robots 합성 응답은 staging 게시 뒤 별도로 확인해야 하며 로컬 통과로 대체하지 않는다.

변경은 정적 빌드 HTML 주석·robots와 로컬 검증뿐이다. 신규/확장된 조회·주기 작업·재시도·서버·provider 호출·Cloud Build·DB 변경이 없으며 기존 회사 staging Hosting만 사용한다. 새 리소스와 공용 API/운영 traffic 변경을 포함하지 않는다.

## 실제 staging 재검증 완료

- 소스 커밋: `39c23a666957ba7858275040cc8b9c10028e390d`.
- 통합·게시 SHA: `ec481563e6c1f32a0b7dfd7f05dde160fc5e99d0`, clean release 확인.
- 공식 통합 실행: `e628e856-834b-4997-823d-0f20c5103fbe`, 회사 Preview 브랜치 PR 통합·eligible 세션 전파 완료.
- 기존 `npq-company-dev` Hosting 배포 완료. 운영 main·Cloudflare zone 설정 변경 없음.
- 실제 CDN 통과 게시본을 관리 Windows Chrome에서 41조건 재검증: 모두 통과. 기존 실패 7개 JS 미사용 문의 경로도 모두 통과.
- 동일 회사 페이지 JS 사용/미사용을 대조해 두 모드 모두 footer `mailto:` 3개, CF 보호 링크 0개를 확인했다. 메일을 발송하지 않았다.
- 실제 canonical `/robots.txt` 응답으로 Google 공식 파서를 추가 실행: 이전 재현/수정 원본/CDN 결합/실제 게시 응답 총 384조건, 수정된 3응답 모두 차단.
- CDN의 관리 `Allow: /` 문구 자체는 남지만, 종료 앵커를 명시한 더 구체적인 차단 규칙이 적용됨을 실제 응답 파싱으로 확인했다. `noindex, nofollow, noarchive` 헤더도 유지된다.
- 이메일 opt-out 주석(직렬화된 경우 포함)과 같은 속성 순서만 분리하면 나머지 91개 runtime 파일은 기존 검증본과 동일하다. robots 이외의 새 UI·JS·CSS 동작 차이가 없어 기존 84화면·40흐름·16탐색 근거를 재사용한다.
- 이번 빌드의 레이아웃·대비·계약·문서 원문·공개 contact 테스트 18건 통과. 근거 파일: [실제 재검증 기록](CDN_REMEDY_LIVE_20261214.json).

이로써 앞선 게시 검증의 `COMPANY-CF-NOSCRIPT-EMAIL`과 `COMPANY-CF-ROBOTS-CONFLICT`를 해당 staging 게시 SHA에서 해결했다. 실제 접수 저장·SMTP·검색 색인 상태·App 실기기 검증을 새로 주장하지 않는다. Chrome과 기존 앱/기기 데이터는 보존했다.
