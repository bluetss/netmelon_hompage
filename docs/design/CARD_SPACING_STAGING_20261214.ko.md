# 회사 카드 내부 여백 — staging 검증

기능 소스 `75ae8e035f239c1f4473e07e899da82b50b5857e`, 실제 게시 SHA `76ea6b35bc4459d769f6c857b77696b6b7887af6`. 대상 https://company-dev.netmelonai.com/, 기존 npq-staging / npq-company-dev Hosting. 통합 실행 `ca24e116-3480-4c43-b63c-6693d3d25976`, TASK `NPQ-HOMEPAGE-COMPANY-CARD-INSETS-20261214`. Preview 브랜치 통합·공식 전파 및 owner-operation Hosting 빌드/게시 완료. 운영 main 변경 없음.

| 한국어 제목 위치(카드 상단 기준) | 이전 PC / 모바일 | 실제 게시 후 PC / 모바일 |
| --- | --- | --- |
| 회사소개 미션·비전·가치·연혁 | 61 / 61px | 53 / 53px |
| 문제 도입부 | 321 / 285px | 53 / 53px |
| 문제 목록 | 78 / 78px | 53 / 53px |
| IR 요청 안내 | 86 / 86px | 53 / 53px |
| 크리에이터 | 25 / 49px | 25 / 25px |
| 회사 공고 | 159 / 97px | 53 / 53px |

첫 콘텐츠는 모든 측정 카드에서 25px(상단 padding 24px + border 1px)에서 시작한다. 라벨이 있으면 라벨→제목 8px로 제목이 53px, 라벨이 없으면 제목이 25px다. 제목→설명은 16px. 문제 목록/공고의 좌우 중복 여백은 PC 약 173→153px, 모바일 30→16px로 정리했다. PC 수치는 1440px viewport의 세로 스크롤바 제외 본문폭 기준이다.

일반 설명은 최대 65ch. 메인 중앙 정렬, 제품 이미지 열, 크리에이터 PC 목차, 연혁 내부 구성, 리서치 도입부와 첫 분류 묶음은 유지했다. 문구·목적지·폼 계약·디자인 토큰 정본을 변경하지 않았다. IR 항목 CSS 우선순위가 새 inset 규칙을 덮는 것을 최초 측정에서 발견해 수정했고, 숨겨진 빈 채용 라벨은 좌표 측정 대상에서 제외했다.

배포 전 소스/산출물 필수 검사와 18개 회귀, 디자인 토큰 정본·secret·diff 검사 통과. 관리 Windows Chrome에서 한영 9개 페이지 × PC/모바일 36조건, 104개 카드 상태의 실제 좌표 검사 통과. 반응형 108조건·기존 액션 40건·디자인/접근성 49건 통과.

게시 후 로컬 응답 대체 없이 동일 36조건/104개 카드 상태와 실제 디자인/접근성 41건 통과. 실제 release-manifest가 위 게시 SHA와 sourceDirty=false로 일치한다. 디자인 전시장은 로컬 전용이어서 게시 검사에서 8조건 제외했다. 채용은 기존 공개 JSON fallback의 UI를 검증하며 SDK 접근을 차단했으므로 원격 CMS 데이터 내용이나 로그인·접수·메일의 실제 처리를 검증했다고 주장하지 않는다. 계정/DB/provider 실행·새 리소스·주기 작업·Cloud Build 제출 없음. Hosting 실제 금액은 측정하지 않았다.

`npm run verify:spacing`은 관리 Chrome에서 재실행한다. 게시 검증은 `COMPANY_VERIFY_LIVE=1`, 등록 company-dev origin과 exact `COMPANY_VERIFY_EXPECTED_SHA`를 요구한다. 이 문서 커밋은 게시된 제품 SHA와 구분한다.

실제 측정/캡처 증거 hash(원본은 세션 /tmp에 보존):
- `company-spacing-live-results.json`: `54c3c321c56425b184a9bb0300b84d9c2fd09d49a28fa183b3846fc5f0f7eff7`
- `company-spacing-live-problems-1440.png`: `6f16d0ad4061634c0be9769f4257e7da2d3245f5defabb6e9ba399abe1734ab7`
- `company-spacing-live-announcement-390.png`: `383c78103ac7ea597180fbd4a90ee32d4af04df2146853f0e0c419bb41a4964e`
- `company-spacing-live-ir-390.png`: `8d0d0a18a4e2dbb739cc3c26b6327e93d7d5ce399a1b572c34968a98d8b70041`
- `company-spacing-live-creators-390.png`: `353f578c95bde7b1be63e64c833523dd831a522c18247b496755718ac2f7b69b`
