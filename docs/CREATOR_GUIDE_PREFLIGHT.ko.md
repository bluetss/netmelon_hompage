# 크리에이터 안내 작업 전 확인 절차

`npq_homepage`는 홈페이지 작업을 시작할 때마다 `npq_ugc`의 법률문서·약관·번역·홈페이지 게시 변경과
`npq_billing`의 수익화 정책·구현 변경을 먼저 확인한다. 크리에이터 안내에 미치는 영향을 작업 기록에 남긴다.
`/creators`, `/en/creators` 외에도 관련 문구, 표, FAQ, 버튼, 링크, 번역, 공통 생성기와 게시 작업에 적용한다.

## 1. 변경 범위를 먼저 정한다

1. 현재 등록 정보에서 두 세션의 관련 저장소와 브랜치를 확인한다. 등록된 원격의 최신 커밋 전체 SHA와
   직전 대조 기준을 비교한다. Server·App·제품 Web의 `session/npq-ugc`, `session/npq-billing` 및
   UGC의 회사 홈페이지 브랜치가 출발점이다. 병합으로 브랜치 끝이 같아도 직전 확인 이후의 관련 변경을 읽는다.
2. 기존 작업 회신, 게시 영수증과 변경 파일을 함께 본다. CMS 게시·시행일 변경은 Git 변경이 없어도 확인한다.
   확인 기록이 없으면 아래 정본과 실제 제공 상태부터 대조한다.
   새 제안·수정에 앞서 바뀐 조건과 영향을 받는 안내 위치를 짝짓는다. 영향이 없으면 그 근거만 기록한다.
3. 최신 작업안, 통합 대상으로 확정한 SHA, 실제 게시 버전을 구분한다. 게시 직전에 그 사이 들어온 변경과
   게시 대상의 차이를 확인한다. 확정된 배치 입력을 최신 브랜치로 임의 교체하지 않는다.
   이 확인은 작업 시점에 한정한다. 주기 조회, 상시 감시, 일괄 DB 조회를 만들지 않는다.

## 2. UGC의 법률문서와 공개 화면을 대조한다

- 크리에이터 수익화 약관과 영향을 받는 이용약관, 유료서비스 약관, 개인정보처리방침, 커뮤니티 운영정책,
  저작권 정책, 계정·데이터 삭제 안내를 확인한다. 권리, 게시·홍보 제한, 신고·제재, 동의·재동의, 철회와
  채널 이전에 관한 설명이 현행 문서와 맞는지 본다.
- Server `docs/legal-drafts/README.md`와 해당 변경에서 초안·승인·게시·시행을 구분한다.
  게시 증거에서 문서 종류, 언어, `versionId`, `sourceHash`, `effectiveAt`과 동의 방식을 확인한다.
  `web_cms_legal_public`의 현재 문서와 `web_cms_legal_versions`의 해당 버전이 일치하는지 기존 근거로 대조한다.
- 번역마다 `translationRef`의 `translatedFromVersionId`와 `translatedFromSourceHash`를 해당 한국어 게시본과 비교한다.
  `sourceKind=published`는 원문 상태다. 번역 자체가 `draft_only`, `publishBlocked`, `stale`이거나
  시행 전이면 그 번역을 현행 약관으로 안내하지 않는다. Server `functions/utils/legal_document_service.py`의
  `validate_public_current_projection`과 `functions/utils/legal_document_models.py`가 확인 경로다.
- 제품 Web `docs/LEGAL_ENTRY_UNIFICATION.md`와 `tools/runtime_legal_serving.py`의 `configure`를 따라
  회사 사이트에서 연결한 언어별 주소, 최종 문서 종류, 실제 본문 언어와 버전을 확인한다.
  영문 주소에서 한국어 원문을 보여 주거나 최신 번역 조회가 409인 경우를 구분한다. HTTP 200만으로
  번역 게시를 판정하지 않는다. 미공개 약관 주소를 연결하거나 일반 UI 배포 중 법률문서를 재게시하지 않는다.

## 3. Billing의 신청·수익·지급 조건을 대조한다

Server `docs/CREATOR_MONETIZATION_SELF_SERVICE_POLICY_AND_PLAN.ko.md`,
`docs/CREATOR_MONETIZATION_AND_PAYOUT_POLICY.md`, `docs/CREATOR_MONETIZATION_IMPLEMENTATION.md`의
변경을 확인하고 다음 순서로 실제 처리와 비교한다. 표의 코드 경로는 Server `functions/utils/` 기준이다.

| 확인할 질문 | 확인 근거 |
| --- | --- |
| 누가 어느 채널로 신청할 수 있는가? | `creator_monetization_service.py`의 `_owner`, `apply`와 `channel_identity.py`의 `require_manager`. 채널 개설·공개, 신청자 권한, 수익을 받을 명의를 구분한다. |
| 어느 국가에서 어떤 자격으로 접수되는가? | `_accepting_program`, `_listed_application_countries`, `_terms`, `_program`과 `creator_payout_onboarding.py`. 개인의 거주국, 사업자·법인의 등록국, 세무상 거주국, 국가별 약관 버전·시행일, 서류 접수 상태를 대조한다. |
| 언제부터 어떤 훈련이 배분에 포함되는가? | `creator_revenue_eligibility.py`의 `start_interval`, `creator_revenue_usage.py`의 `paid_observation`·`assess_attempt`, `creator_revenue_promotions.py`의 `promotion_evidence`. 승인과 효력 발생, 유료 기간, 유효 쉐도잉, 프로모션 제외, 중단·이전·탈퇴 조건을 확인한다. |
| 누가 언제 얼마를 받는가? | `creator_revenue_policy.py`, `creator_revenue_payout_review.py`, `creator_revenue_payouts.py`. 수취인 확인, 확정 잔액·이월, 지급 기준의 통화와 공제 순서, 지급 보류와 이의제기 절차를 확인한다. |

App `application/lib/features/creator_monetization/creator_enrollment_panel.dart`와 제품 Web
`studio/src/features/creator-revenue/CreatorMonetizationPanel.tsx`에서 실제 진입 경로, 선택지와 순서도 확인한다.
언어 목록, 국가 코드, 약관 초안만으로 신청 가능 국가를 추정하지 않는다. 신청 접수·승인·수익 발생·지급을 각각 설명한다.

## 4. 반영과 검증

- 정책·게시본·구현이 충돌하면 해당 문구와 불일치를 기록한다. 권리·의무는 시행 중인 약관으로,
  접수 가능 여부는 실제 프로그램과 신청 경로로 확인한다. 확인되지 않은 대상, 수치, 시행일, 링크를 확정해 싣지 않는다.
  내부 배분 산식과 준비금 내역은 공개하지 않는다. 확인 가능한 수정은 계속한다.
  실제 동의, 신청 접수, 송금, CMS 변경은 이 절차에 포함하지 않는다.
- 회사 홈페이지 `scripts/generate-creators.mjs`에서 본문·표·FAQ·버튼을 함께 갱신한다. 한국어 제품 문구에는
  ‘훈련’을 쓴다. [표시 언어 지침](SITE_LANGUAGES.md)에 따라 `creators.html`, `en/creators.html`,
  `data/site-locales/`의 조건·숫자·언어별 링크를 대조한다. 회사 안내 번역과 법률문서 번역은 별도로 관리한다.
- 변경한 안내는 `npm run check`의 `scripts/test-company-contracts.mjs`, `scripts/test-site-locales.mjs`와
  해당 화면·링크로 검증한다. 실제 게시 확인 시 기존 공식 경로와 세션 소유 Windows Chrome을 사용한다.
  회사 사이트의 `integration/company-homepage-preview`와 실제 게시 버전을 구분하고 확인하지 못한 범위를 남긴다.

### 기존 작업 기록에 남길 항목

- 확인 일시와 대상 환경, 두 세션의 저장소별 비교 SHA, 관련 변경 또는 영향 없음의 근거
- UGC 문서별 원문·번역 버전과 시행 여부, 실제 주소와 표시 언어, 게시 근거
- Billing의 바뀐 조건과 코드·화면 근거, 영향받는 안내 위치와 반영 결과
- 소스 검사와 실제 게시 확인 결과, 미확인 사항과 이유

같은 버전의 유효한 근거를 재사용한다. 기록에는 개인 식별 정보, 인증 정보, 제출 서류를 넣지 않는다.
