# 동작과 정적 대체

기존 승인된 카드 겹침을 유지한다. 버튼·목록·펼치기·목차의 상태 전환은 공통 160ms ease-out으로 색과 경계만 바꾼다. 새로운 입장 애니메이션·3D·스크롤 가로채기·상시 timer는 추가하지 않는다.

| 조건 | 동작 |
| --- | --- |
| 기본 | 실제 resize/이미지 load/font ready/문서 복귀/hidden 변경에서 카드 높이 측정, 긴 카드 끝까지 읽은 뒤 다음 카드와 footer |
| 동작 감소 | 모든 카드 relative, hold 제거, 부드러운 스크롤·shimmer 없음 |
| 키보드 Tab | 해당 문서에서 정적 흐름을 유지해 이전 카드 focus가 가려지지 않음; 포인터를 누르는 순간 레이아웃을 바꿔 클릭 대상이 이동하지 않음 |
| JS 없음/로딩 실패 | 기본 relative 카드, footer 정상; 효과 적용 전 콘텐츠를 숨기지 않음 |
| JS 없음의 메뉴·접수 | 기존 메뉴를 native 링크로 모두 제공하고 동작할 수 없는 메뉴/테마 버튼·API 양식을 숨김. 기존 footer 이메일 문의는 유지하며 개인 입력이 기본 GET query로 전송되지 않게 함 |
| CSS sticky 미지원 | relative 대체, 동일 DOM·링크 |
| 채용 loading | 실제 대기 동안 1.6s transform shimmer; success/error 후 제거; reduced motion은 정적 placeholder |

효과를 위해 원본 크기·읽기 폭·사용자 입력을 변경하지 않는다. scroll/resize 소비는 화면 갱신용이며 서버·DB 조회를 실행하지 않는다. no progress 자기 재예약·주기 검사 없음.

## 2026-12-21 승인 — 에이전트 캐릭터 인계

제품 첫 카드의 바깥 전신은 S26 영상의 1.4–1.72초에 플로팅 위치로 줄어들며
이동한다. 1.84초까지 바깥 전신이 사라지며 실제 영상의 캐릭터가 2.12초까지
에이전트의 첫 전신 위치로 이어받는다. 두 그림을 끝까지 겹쳐 표시하지 않는다. 좌표는
동영상의 실제 표시 영역과 원본1080×2340 좌표를 결합한다. 카드·기기 크기를
효과 때문에 변경하지 않는다. 첫 프레임 포스터로 재생 전과 첫 장면을 연결한다.

`agent-mascot-handoff.mjs`가 영상 currentTime과 decoded-frame callback을 소비한다.
독립 timer/폴링은 없다. pause/hidden/reduced motion에서 callback을 해제하고,
seek/loop/resize 이벤트에서 현재 영상 시점에 맞춘다. 동작 감소에서는 바깥
장식만 숨겨 정적 포스터와 본문을 유지한다. 대화 시작 뒤에는 바깥 전신이 남지 않는다.

성능은 viewport matrix와 이미지 비율·overflow·layout shift 관찰로 검사한다. 실험실 측정은 실제 사용자 p75 Core Web Vitals 또는 보조기술 실기기 인증과 다르며 이를 완료로 주장하지 않는다.
