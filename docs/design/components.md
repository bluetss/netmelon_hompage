# 공통 컴포넌트 계약

역할 매핑 정본은 `scripts/company-contracts.mjs`의 `componentRole/componentRules`, 스타일 정본은 `styles/company-layout.css`다. 태그는 문서 위계, `data-company-component`는 시각 역할을 표현한다. 사용자 화면에 계약 이름을 노출하지 않는다.

| 역할 | 용도 | 토큰·변형 |
| --- | --- | --- |
| section-title | 동급 페이지·절 제목 | headline-large, 좁은 폭 headline-small |
| item-title | 값·논문·공고·폼 내부 제목 | title-large, h2/h3와 무관 |
| intro | 페이지 도입부 묶음 | 기존 정렬·배치 유지 |
| eyebrow | 짧은 분류·도입 라벨 | label-large, on-primary-container |
| lead | 제목 아래 도입 설명 | body-large, muted, 최대 65ch |
| body | 설명·목록 본문 | body-large |
| meta | 연도·짧은 분류 | body-small |
| action-group | 액션 묶음 | flex wrap, 48px 최소 버튼, 기존 primary/secondary |
| content-item | 정보·논문·공고 항목 | 투명 배경, 상단 구분선, 박스 그림자 없음 |
| item-list | 긴 읽기 묶음 | 1열, 가치는 별도 비교 grid |
| data-table | 비교 정보 | body-medium, 헤더 body-small, 16px cell padding |

24px 카드 시작, 8/16/24/32/48px 공간 체계와 기존 1120px 읽기 폭을 유지한다. header/footer/menu/dialog는 페이지 카드와 다른 역할이다. 설치 dialog는 native dialog와 기존 스크롤·뒤로가기 복귀를 유지한다.

채용의 동적 항목은 `scripts/careers-ko.js` 한 곳에서 생성한다. 기존 job classes는 동적 소비 호환 경계이며 빌드 시 존재하는 항목은 semantic attribute도 받는다. 미묘하게 다른 두 번째 카드 컴포넌트를 추가하지 않는다.

## 상태

| 상태 | 채용 | 빌드 시 제공되는 콘텐츠 |
| --- | --- | --- |
| loading | 실제 job-list 안에서 동일 createJobRow 렌더러로 빌드 공개 스냅샷을 마스킹; aria-busy true, inert/aria-hidden, 필터는 동일 위치에 inert 상태로 표시하고 개수 영역 공간 유지; 실제 최신 개수로 해석하지 않음 | 없음 |
| success | 실제 목록·개수 표시, skeleton 제거 | 즉시 본문 |
| empty | 실제 데이터 로드 후 필터 결과 0건 | 원본의 실제 빈 상태 |
| error | 오류 안내, skeleton·미확인 개수 숨김; 0건으로 위장하지 않음 | 빌드 실패를 배포하지 않음 |
| cancelled | 페이지를 떠나면 해당 문서 수명 종료; 재진입은 새 단발 로드 | 취소할 네트워크 동작 없음 |

`npm run check:layout && npm run catalog:company` 이후 `/__design/ko`, `/__design/en`에서 실제 CSS와 상태 예시를 확인한다. 전시장은 로컬 검증 산출물이고 Hosting 빌드에 포함되지 않는다. fixture는 실제 채용 데이터·성공 결과가 아니다.

## 2026-12-14 시각 공통화

레이아웃과 카드 전환, 문구, 목적지와 입력 계약은 유지한다. 제목의 균형 줄바꿈, 설명의 읽기 폭, label/lead 역할 및 버튼·목록 hover/focus/pressed를 공통 소스로 관리한다. 역할은 HTML 생성 계약에 포함한다. App 생성 CSS를 편집하지 않고 company 의미 별칭을 소비한다.

채용 대기는 별도 목록이나 막대 전용 DOM이 아니다. 빌드 시 이미 공개되는 careers.ko.json을 seed로 넣고 실제 createJobRow와 동일한 공개/미리보기 순서를 사용한다. 글자를 transparent 처리해 실제 제목·설명·태그의 줄바꿈과 공간을 유지한다. 최신 CMS 내용이 스냅샷과 달라진 경우 콘텐츠 길이·개수 변경 자체는 가능하며 이를 동일 크기로 보장하지 않는다. 응답 후 정상 데이터만 성공으로 표시하고 실패·빈 결과를 구분한다. 영문 채용은 기존 빌드 시 제공 구조를 유지해 불필요한 대기 상태를 만들지 않는다.

검증: 지연/실패 응답, reduced motion, 실제 필터 빈 결과, 390/768/913/1440px에서 동일 데이터의 전체 row 및 title/mission/tag/meta/arrow 좌표를 1px 허용오차로 비교한다. 최신 원격 CMS 동등성이나 live 배포 검증과 구분한다.

## 슬로건·배경 사용자 결정

2026-12-14 후속 지시: 슬로건 두 줄은 같은 본문색으로 표시한다. hero-emphasis는 색을 상속하며 번역·문구는 보존한다. 새로 추가한 원형 선·민트 그라데이션은 제거하고 공통 카드의 단색 surface-bright 배경을 사용한다. 과거 검증 영수증의 배경 설명은 당시 이력이다.

## 카드 내부 여백·정렬

2026-12-14 사용자 승인: 바깥 카드의 24px 상단·공통 gutter만 사용하고 문제 목록/회사 공고의 중첩 inset을 제거한다. 문제 도입부는 상단 정렬한다. 라벨→제목 8px, 제목→설명 및 다음 콘텐츠 16px를 공통 적용한다. 일반 소개 설명은 최대 65ch이며 제품 이미지 옆 설명·IR 열·목록 본문은 기존 구조와 가용 폭을 따른다. IR 첫 안내/폼의 추가 상단 padding/border와 모바일 크리에이터 첫 섹션의 추가 24px를 제거한다. 메인 중앙 정렬, 제품 이미지 열, 크리에이터 목차·문서 구조, 리서치 도입부와 첫 연구 분류의 묶음은 유지한다. 문장 길이에 따른 자연스러운 높이 차이는 고정 높이로 숨기지 않는다.

2026-12-14 회사 메시지 사용자 확정: ‘나의 생각을 말로, / 나의 말로 세상과 연결.’. 설명은 ‘네트멜론은 사람들이 자신의 생각을 자유롭게 표현하고, 더 넓은 세상과 연결될 수 있도록 돕는 기술 기업입니다.’. 한영 Company Source의 대표 문구·메인 설명을 함께 유지한다. 글자 크기·색상·배치와 MISSION/VISION/CORE VALUE 본문은 이 문구 변경으로 재설계하지 않는다.

## 페이지 도입 제목의 일관성

2026-12-14 사용자 피드백 반영: 상단 메뉴에 이미 표시되는 페이지 분류를 도입 제목 위에 영어로 반복하지 않는다. 홈·회사·제품·문제·리서치·채용·크리에이터·IR·공고는 실제 주제 제목과 필요한 설명으로 시작한다. OPEN PROBLEMS / INVESTOR RELATIONS / NETMELON CAREERS / 상세 공고 Notice를 제거한다. 문제 목록의 What we are solving도 바로 뒤 절 제목과 중복되어 제거한다. Mission·Vision·Core Values처럼 본문 의미를 구분하는 절 제목, 날짜·상태 등 실제 메타정보와 기존 제목/설명·카드 배치는 보존한다. 한국어·영어 렌더러 및 채용 런타임이 같은 규칙을 따른다.

제품 상세 페이지는 기존 대표 제목의 문구·시각 역할을 유지한 채 h2→h1로 생성한다. 각 독립 경로의 페이지 제목이 실제로 존재하도록 의미 구조도 일치시킨다.

메뉴명 대형 제목을 모든 페이지에 강제하지 않는다. 메인·회사·제품은 기존 메시지·제품명을 대표 제목으로 사용한다. 리서치·채용·공고는 간결한 제목 뒤 실제 목록을 같은 카드에서 제공한다. 기존 카드 전환과 디자인 토큰을 보존하며 제목의 HTML 위계와 시각 크기를 분리한다. 기기별로 새 제목이나 반복 설명을 추가하지 않는다.

### 정보 페이지의 읽기 순서

- 홈 두 번째 카드의 설치 버튼은 단일 열에서는 화면 가운데, 두 열에서는 제목과 본문의 왼쪽 시작선에 둔다. 헤더에서 이동하는 링크의 도착점도 같은 영역을 사용한다.
- 문제·논문·채용·공고 목록은 제목과 설명을 한 묶음으로 유지한다. 921px부터 날짜와 상태는 우측 열에 정렬한다. 좁은 화면에서는 논문·공고의 날짜를 제목 위에 둔다.
- 크리에이터의 항목명과 설명, IR의 안내와 양식도 같은 폭에서 두 열로 전환한다. 채용과 IR의 안내 항목은 가는 구분선과 짧은 강조선으로 묶는다.
- 본문 폭은 공통 토큰을 따른다. [USWDS 본문 가이드](https://designsystem.digital.gov/components/typography/)와 [NN/g의 소제목 탐색 연구](https://www.nngroup.com/articles/layer-cake-pattern-scanning/)를 참고했다.

### 회사소개와 연혁

회사소개 첫 카드, Mission, Vision, Core Values는 제목과 본문만 표시한다. 별도 이미지나 조형을 위한 공간을 두지 않는다. History는 연도별 항목과 세로선, 점을 유지하며 동작 줄이기 설정에서는 선 전체를 표시한다.
