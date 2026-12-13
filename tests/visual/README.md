# 회사 홈페이지 시각 검증

기준은 사용자 결정과 `docs/design/decisions/0001-company-composition.md`다. 현재 화면을 촬영했다는 이유로 승인된 golden으로 간주하지 않는다. 자동 이미지 승인·교체 명령은 제공하지 않는다.

환경: 세션 소유 Windows Chrome CDP, 동일 browser/version·viewport·DPR·font·theme·data 상태. 사용자/외부 창은 건드리지 않는다. 인증·접수 정보가 있는 캡처는 저장소에 넣지 않는다.

대표: KO/EN 회사 가치, 제품, 연구 목록/표, 채용 목록/상세/대기/실패, 크리에이터 넓은/좁은 화면, IR 입력·설치 dialog. 화면 360×800/740×390/768×1024/1024×768/1440×900/1920×540 및 resize 경계. 필요 시 320px reflow·200/400% 확대를 추가한다.

`scripts/verify-company-layout.mjs`의 전체 geometry/flows/navigation와 `scripts/verify-company-design.mjs`의 계약·정적 대체·상태 전시장 검사를 함께 사용한다. 캡처는 해당 실행의 source SHA/dirty·viewport·조건·파일 hash와 기록한다. 사용자 검토가 필요하면 실제 파일을 보여주며 모델 자체 판단으로 기준 이미지를 확정하지 않는다.

시각 검사·DOM 검사·실제 입력 흐름·사용자 승인·실제 사용자 성능 통계는 서로 다른 증거다. 라이브 접수 저장/메일 발송이나 App 실기기 검증을 이 검사로 대체하지 않는다.

## 배포 전 산출물 fixture

`COMPANY_VERIFY_ARTIFACT=1 COMPANY_VERIFY_ORIGIN=https://company-dev.netmelonai.com`은 관리된 공개 회사 탭의 GET/HEAD 응답만 로컬 `dist/`로 바꿔 검사한다. 인증 경로·POST·외부 origin은 허용하지 않는다. 최대 2500요청, 종료 시 Fetch interception 해제. 실제 Hosting 배포·serving 검증으로 보고하지 않는다. `COMPANY_VERIFY_CAPTURE=0` 결과는 DOM/입력 검사이며 캡처 검증을 의미하지 않는다.
