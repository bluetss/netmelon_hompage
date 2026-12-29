# Homepage policy

## Scope

This file applies repo-wide to the Netmelon public homepage.

- Creator Supply 문제와 `Conversation Content Producer(PD)` closed preview의 exact CTA mapping은 `data/careers.ko.json`, `data/company-open-problems.ko.json`, 생성된 문제·채용 페이지, `scripts/problem-intake.js`, `scripts/check-site-release.mjs`, `AGENTS.md` 수정을 허용한다. 사용자가 명시적으로 요청한 `npq-staging`의 `company` Hosting 배포와 `app-dev.naepopquiz.com` 미리보기 확인은 허용하되 공개 CMS 상태, production 배포와 외부 지원 접수는 변경하지 않는다.

## Core Rules

- `npq_homepage`는 매 작업을 시작하기 전에 [크리에이터 안내 사전 확인 절차](docs/CREATOR_GUIDE_PREFLIGHT.ko.md)를 따른다.
  `npq_ugc`의 법률문서·약관·번역·실제 홈페이지 게시 상태와 `npq_billing`의 수익화 정책·구현 변경을 먼저 대조한다.
  신청 대상, 정산, 링크와 번역에 미치는 영향을 기록하고 게시 전에는 그 사이 달라진 근거를 확인한다.
- Keep the site static unless a runtime change is explicitly requested.
- Never commit credentials, cookies, access tokens, private keys, or raw user data.
- Preserve Korean and English public-source parity.
- Use a short task branch and pull request; do not deploy from a development branch.
- Do not add a worker, job, scheduler, queue, or external workload.

## Collaboration Files

Changes to `.github/*`, `.gitleaks.toml`, `.gitleaksignore`,
`.pre-commit-config.yaml`, `.gitignore`, `tools/verify_no_secrets.sh`, and
`AGENTS.md` are allowed for development governance.

## Company design maintenance map

- Start with [design principles](docs/design/principles.md), [components](docs/design/components.md), [page types](docs/design/page-types.md), [motion](docs/design/motion.md) and [maintenance](docs/design/maintenance.md).
- Page contracts: `contracts/company-pages.json` and its schema. Build and verification consume the same contract. Add a declared route/source before publishing a new screen.
- App Dart is the token source; generated CSS is not a second editable registry. Keep Korean/English content and existing form/link identities.
- Use `npm run catalog:company` after the staging build for local state examples; do not publish the development catalog or automatically approve visual baselines.
- Full implementation scope and acceptance: `docs/design/IMPLEMENTATION_PLAN.ko.md`. Do not reinterpret surveyed libraries as required dependencies.

## Required checks

Run `bash tools/verify_no_secrets.sh`, `npm run check`, and
`git diff --check`.
- Implement and validate requested changes directly in the active registered session.
- Approval is limited to production publication/traffic, IAM, secrets, destructive actions, and another session's branch.
