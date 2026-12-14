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
