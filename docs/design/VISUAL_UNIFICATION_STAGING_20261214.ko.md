# 시각 공통화 — staging 게시 검증

- 원래 기능 소스: `26ec3f4cbcd34080e188b2995518d6e1e6dcfc05`.
- 실제 통합·게시 SHA: `a41ee7dc04b671724c4fe5653695e9dad4e7210d`.
- 대상: https://company-dev.netmelonai.com / 기존 `npq-staging`, `npq-company-dev` Hosting.
- 통합 실행: `4518c991-988f-4a0b-9e62-08af7684234f`, TASK `NPQ-HOMEPAGE-COMPANY-VISUAL-UNIFICATION-20261214`, PR #56. 공식 Preview 브랜치 통합·eligible 세션 전파 완료.
- 기존 `tools/deploy_company_staging.py`를 `npq owner-operation run`으로 실행: 빌드·18개 검사·93개 파일 게시 완료. adapter source SHA와 실제 release-manifest가 위 SHA, sourceDirty=false로 일치한다.

## 게시본 검증

관리 Windows Chrome의 기존 세션 창/소유 탭으로 실제 company-dev를 검증했다. 로컬 asset 응답 대체를 사용하지 않았다.

| 항목 | 실제 결과 |
| --- | --- |
| 한영 메인/회사/제품/문제/리서치/IR/채용 × 6개 화면 조건 | 84건 통과 |
| 게시본 디자인·접근성·JS 미사용 대체 | 41건 통과; 로컬 전용 catalog 8조건 제외 |
| 채용 지연·실패 4개 폭 및 필터 빈 결과 | 9개 시나리오 통과 |
| 채용 로딩/완료 좌표 | 공고 18개를 구성하는 135개 요소 × 4개 폭 = 총 540개 box 비교 통과(1px 허용오차) |
| 한영 회사/채용/IR/리서치 읽기 항목 표현 | 16건 통과 |
| 기존 사용자 액션 40건 | 동일 기능 소스의 배포 전 검증을 재사용; 이번 실제 게시 검증과 구분 |

채용 상태 검증은 실제 게시 CSS/JS와 공개 JSON을 사용하고, JSON 응답만 지연/실패시켜 비교했다. Firestore SDK 접근은 검증 중 차단하여 기존 공개 JSON fallback 경로를 확인했다. 최신 원격 CMS 데이터의 내용·동등성 검증을 주장하지 않는다. 계정·접수·메일·DB를 변경하지 않았다. 캡처 hash와 실제 결과는 동명 JSON에 보존한다.

부가 단발 Python urllib 조회는 CDN 403을 받았다. 실제 검증에 사용하는 Node fetch 및 관리 Windows Chrome에서는 exact release와 화면 조회가 성공했다. 이 별도 조회를 게시 실패나 브라우저 성공으로 바꾸어 기록하지 않는다.

## 범위

운영 main/운영 도메인/Cloudflare 전역 설정/IAM/secret/새 리소스 변경 없음. 새 반복 조회·worker/provider·DB 호출 추가 없음. Cloud Build 제출 없음. 기존 Firebase Hosting 업로드/서빙의 실제 금액은 측정하지 않았으며 전체 클라우드 비용이 0이라고 주장하지 않는다. 배포 후 문서 기록 커밋은 serving SHA와 구분한다.
