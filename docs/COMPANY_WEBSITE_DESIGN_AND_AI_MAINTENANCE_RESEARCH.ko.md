# 통일성 있는 홈페이지 디자인과 AI 유지보수 조사

후속 시각 벤치마크: [빅테크·SNS 공식 사이트 조사 및 적용 제안](design/BIGTECH_SOCIAL_BENCHMARK_20261215.ko.md). 기존 미세 조정 시안의 한계와 제품·표현 중심 시각 구성 방향을 구분해 기록했다. 실제 UI 적용 승인은 별도다.

후속 구현: [구현 계획](design/IMPLEMENTATION_PLAN.ko.md) · [구현·검증 결과](design/VALIDATION_20261214.ko.md). 아래의 ‘제안’ 표시는 조사 당시 상태이며 현행 적용 범위는 후속 문서를 따른다.

조사일: 2026-12-14 · 대상: 네트멜론 회사 홈페이지 · 문서 상태: 조사·설계 제안

## 1. 범위와 핵심 결론

통일성은 모든 페이지를 같은 모양으로 늘어놓는 것이 아니라 **같은 역할에는 같은 규칙을 적용하고, 다른 역할의 차이는 정해진 패턴으로 설명할 수 있는 상태**다. 색상·폰트 토큰만 공유해도 페이지 구성, 항목 묶음, 액션, 로딩 상태가 제각각이면 통일성은 생기지 않는다. 디자인 언어와 패턴을 함께 관리하는 접근은 [Atomic Design][S02], [Design Systems][S03], [USWDS][S06]에서 확인할 수 있다.

| 조사 질문 | 결론 | 홈페이지에 필요한 산출물 |
| --- | --- | --- |
| 어떻게 디자인을 통일하는가? | 토큰 → 역할 → 컴포넌트 → 페이지 유형 → 실제 콘텐츠를 연결한다 | 역할별 스타일 표, 사용 조건, 대표 화면 |
| 업계에서는 어떻게 구현하는가? | 공통 템플릿·명시적 변형·콘텐츠 모델·단방향 생성을 사용한다 | 재사용 가능한 구성과 페이지 계약 |
| 무엇이 고급스럽게 보이는가? | 위계·비례·여백·정렬을 먼저 맞추고 효과는 목적 있는 부분에 제한한다 | 효과 사용표와 정적 대체 화면 |
| AI가 유지보수를 수행하려면? | 판단 근거와 변경 범위를 저장소에 두고 자동 검사·시각적 비교·실제 사용자 흐름을 연결한다 | 짧은 진입 지침, 구조화된 명세, 기준 이미지, 검증 명령 |
| 모두 자동화할 수 있는가? | 반복적인 구현·검증·문서화·배포 준비는 자동화할 수 있다. 새 브랜드 의도와 허용되지 않은 권한을 AI가 스스로 결정하게 하지는 않는다 | 한 번 합의한 규칙 안의 자율 실행, 의미가 바뀌는 결정의 검토 경계 |

이 문서는 자료 조사 결과다. 제안한 파일·도구·검사·효과를 새로 설치하거나 제품에 적용했다는 뜻이 아니다. 이전 UI 작업의 미게시 코드는 보존하며, 그 배포 대기와 이번 조사는 별개다.

### 1.1 자료를 구분하는 방법

| 자료 종류 | 의미 | 오해하면 안 되는 점 |
| --- | --- | --- |
| W3C Recommendation | WCAG처럼 공개된 웹 표준의 요구 사항 | 모든 항목의 적합성 수준이 같은 것은 아니다 |
| 커뮤니티 규격 | 디자인 토큰 교환 형식 등 상호운용 규칙 | DTCG 2025.10은 W3C 표준 또는 W3C Standards Track 규격이 아니다 [S01] |
| 공식 제품·디자인시스템 문서 | 해당 기술·서비스의 실제 지원 방법과 디자인 원칙 | 특정 기업의 간격·동작을 모든 회사의 의무 규칙으로 취급하지 않는다 |
| 전문서적·저자 공개 자료 | 설계 방법, 사례, 판단 기준 | 공개 장·목차·소개를 확인한 책을 전권 정독한 것처럼 보고하지 않는다 |
| 이 문서의 제안 | 위 근거와 현재 저장소 상황을 연결한 판단 | 새로운 운영 정책이나 사용자 승인으로 자동 승격되지 않는다 |

인터넷의 모든 디자인 문헌을 망라했다고 주장하지 않는다. 네 가지 질문을 빠뜨리지 않도록 방법론·구현·효과·검증·AI 운영을 나누어 공식 및 저자 자료 52건을 선정했다. 유료 도구의 요금·계약과 브라우저 호환성은 도입 시 다시 확인해야 한다.

## 2. 디자인 방법: 숫자보다 사용 규칙을 먼저 정한다

### 2.1 검토한 전문서적과 공개 방법론

| 자료 | 공개 확인 범위 | 가져올 방법 | 그대로 복사하지 않을 것 |
| --- | --- | --- | --- |
| Brad Frost, [Atomic Design][S02] | 저자 공개 온라인 2장 | 작은 요소부터 전체 페이지까지 연결하고 실제 콘텐츠로 구성의 타당성을 확인 | 모든 HTML 요소를 별도 컴포넌트로 쪼개는 과도한 추상화 |
| Alla Kholmatova, [Design Systems][S03] | 출판사 소개·목차·공개 설명 | 공유하는 디자인 언어와 재사용 패턴을 운영하는 방식 | 도구를 설치하면 디자인시스템이 완성된다는 해석 |
| Heydon Pickering·Andy Bell, [Every Layout][S04] | 저자 사이트의 공개 레이아웃 목록·설명 | Stack, Cluster, Sidebar, Grid 등 소수의 배치 원형을 조합 | 기기 이름별로 수십 개의 예외를 추가하는 방식 |
| Adam Wathan·Steve Schoger, [Refactoring UI][S05] | 저자 사이트의 공개 예시·목차 | 위계, 제한된 선택지, 간격 체계, 테두리 남용을 줄이는 판단 | 모든 테두리를 없애거나 모든 내용에 같은 그리드를 강제하는 방식 |

네 자료를 함께 보면 컴포넌트 목록만 만드는 것보다 **언제 어떤 구성을 쓰는지**를 정하는 일이 중요하다. 예를 들어 다섯 핵심가치를 비교하는 묶음과 논문 수십 편을 읽는 목록은 같은 글자·간격 체계를 쓰되 서로 다른 배치를 허용해야 한다. 이 예시는 현재 홈페이지에 대한 적용 판단이다.

### 2.2 필요한 디자인 체계의 여섯 층

| 층 | 정할 내용 | 잘못 적용했을 때 나타나는 현상 |
| --- | --- | --- |
| 원칙 | 회사의 성격, 읽기 우선순위, 행동의 명확성, 과장하지 않는 표현 | 페이지마다 다른 미감과 홍보 문구 |
| 기초 토큰 | 색, 서체, 크기, 행간, 간격, 모서리, 그림자, 동작 | 같은 역할에 다른 임의 값 |
| 의미별 역할 | 페이지 제목, 항목 제목, 본문, 메타 정보, 주요·보조 액션 | `h1` 또는 특정 클래스라는 이유만으로 크기를 결정 |
| 컴포넌트 | 제목 묶음, 항목 행, 액션 그룹, 정보 표, 폼, 로딩 상태 | 거의 같은 항목을 페이지마다 새로 작성 |
| 패턴·페이지 유형 | 소개, 비교 묶음, 긴 목록, 문서, 목록→상세, 입력 | 모든 내용을 박스로 감싸거나 모두 한 열로 늘어놓음 |
| 실제 페이지·운영 | 콘텐츠 길이, 한영, 실패·빈 상태, 복귀, 배포 버전 | 부품은 정상인데 조합하면 읽기 어려움 |

[USWDS의 토큰·컴포넌트·패턴 구분][S06]과 [GOV.UK의 구성요소 검토 기준][S45]을 참고할 수 있다. 신규 변형은 유용성·중복 여부·실제 사용 맥락을 확인한 뒤 추가하는 것이 좋다.

### 2.3 ‘모두 동일’과 ‘통일성’의 차이

| 영역 | 공통으로 고정할 것 | 콘텐츠에 따라 허용할 것 |
| --- | --- | --- |
| 헤더·푸터 | 로고, 메뉴 순서, 현재 위치, 언어 선택, 포커스·터치 동작 | 좁은 폭에서의 메뉴 접힘 |
| 페이지 제목 | 같은 역할의 크기·두께·행간·설명 간격 | 긴 제목의 줄 수, 언어별 줄바꿈 |
| 핵심가치 | 같은 항목의 제목·설명·내부 간격 | 다섯 개를 넓은 화면 3+2, 모바일 한 열로 묶기 |
| 논문·공고 | 항목 제목·설명·메타 정보의 역할과 리듬 | 논문은 출처·연도, 공고는 직군·고용형태 |
| 문서·표 | 본문 읽기 폭·표 셀·출처 링크·소제목 | 내용이 긴 문서는 자연스럽게 높이 확장 |
| 폼 | 레이블, 필수 표시, 오류, 입력 보존, 제출 상태 | 필드 수와 필요한 입력 종류 |
| 카드 전환 | 바깥 섹션의 진입·정지·다음 섹션·푸터 도달 규칙 | 긴 콘텐츠의 읽기 구간 |

섹션 전환의 ‘카드’, 클릭 가능한 ‘콘텐츠 항목’, 배경으로 둘러싼 ‘정보 박스’를 같은 이름과 스타일로 관리하지 않는 것이 좋다. 세 가지의 목적과 사용 조건을 따로 정의하면 박스 제거가 다시 다른 레이아웃 문제로 번지는 것을 줄일 수 있다.

## 3. 업계의 일반적인 구현 방법

### 3.1 토큰은 단방향으로 전달한다

추천 구조는 **기초 값 → 의미 토큰 → 컴포넌트 변형 → 페이지 조합**이다. 도구 간 교환에는 [DTCG 형식][S01], 플랫폼별 출력에는 [Style Dictionary][S32] 같은 도구를 검토할 수 있다. 도구 도입 자체는 필수가 아니다.

현재 NPQ는 App의 `design_system.dart`를 읽어 웹 CSS를 생성한다. 따라서 곧바로 별도의 Figma 또는 JSON 파일을 또 하나의 독립 정본으로 만들면 안 된다. 먼저 현재 정본에서 의미·변형을 명시하고, 다른 형식이 필요할 때 검증된 변환 경로를 추가해야 한다.

| 토큰 종류 | 예시 | 관리 규칙 |
| --- | --- | --- |
| 기초 | 기본 색상, 간격 단계, 서체 | 원본 값의 정본은 하나 |
| 의미 | 기본 본문색, 읽기용 간격, 주요 액션 글자색 | light/dark에서 역할은 동일하고 값은 달라질 수 있음 |
| 컴포넌트 | 항목 패딩, 버튼 높이, 제목과 설명 간격 | 컴포넌트의 승인된 변형에서만 재정의 |
| 동작 | 빠른 반응, 강조 전환, 로딩 효과 | 이름·적용 조건·동작 감소 대체를 함께 관리 |

`h1`이라는 문서 의미와 시각적 역할을 구분해야 한다. HTML의 제목 순서는 접근성을 유지하고, 같은 급의 시각적 제목은 같은 의미 토큰을 사용한다. 한편 같은 크기를 썼다는 이유만으로 전체적인 위계가 자동으로 맞지는 않는다.

### 3.2 HTML·콘텐츠·배치의 책임을 분리한다

| 책임 | 추천 방식 | 피할 방식 |
| --- | --- | --- |
| 콘텐츠 | 한영 데이터·Markdown·CMS snapshot 등 구조화된 원본 | 같은 문구를 여러 HTML에 손으로 복사 |
| 공통 HTML | 헤더·푸터·액션·항목·폼의 템플릿과 슬롯 | HTML을 생성한 뒤 여러 스크립트가 다시 문자열 치환 |
| 페이지 조합 | 승인된 페이지 유형과 컴포넌트 조합 | 페이지별 임시 CSS로 새 구조를 흉내 냄 |
| 스타일 | 의미 토큰·컴포넌트·명시적 변형 | 파일 마지막에 예외를 계속 추가 |
| 동작 | 메뉴, 설치, 필터 등 필요한 부분의 작은 모듈 | 정적 내용을 보여주기 위해 전체 앱 초기화를 기다림 |
| 자산 | 비율·크기·대체 텍스트·언어별 제공 여부를 기록 | 이미지가 없는데 빈 기기 프레임을 출력 |

생성 결과에는 작성자가 하나여야 한다. 원본을 바꾸고 정해진 순서로 빌드해 같은 결과가 나와야 하며, 생성 HTML만 고치면 다음 빌드에서 사라지는 변경을 완료로 취급하지 않는다. HTML 변환이 계속 필요하다면 실제 파서를 사용하고 텍스트·폼 연결·URL·인증 호환 경계를 보존하는 검증이 필요하다. 이는 현행 저장소를 위한 구현 제안이다.

### 3.3 CSS의 우선순위를 구조로 관리한다

[CSS cascade layers][S11]는 스타일 그룹의 적용 순서를 정하는 방법이다. 아래는 새 설계 예시이며 현재 파일에 적용한 선언이 아니다.

```css
@layer reset, tokens, base, layout, components, variants;
```

`!important`는 계층 우선순위가 뒤집히며, 일반 선언에서는 계층 밖 규칙이 계층 안 규칙보다 우선한다. 따라서 ‘선언한 순서대로 무조건 해결된다’고 이해하면 안 된다. 현행 빌드도 이전 스타일을 `site-base`에 넣고 공통 CSS는 그 밖에 두므로, 새로운 계층 체계를 추가할 때 이 차이를 먼저 대조해야 한다. [S11]

권장 관리 방식은 다음과 같다.

- 페이지 이름보다 `section-title`, `content-item`, `action-group`처럼 역할을 중심으로 구성한다.
- 범용 `p`, `li`, `h2` 재정의와 특정 페이지 재정의의 충돌을 줄인다.
- 승인된 크기·배치 변형을 컴포넌트 API에 명시한다. 모든 페이지가 무조건 같은 열 수라는 규칙은 만들지 않는다.
- [Stylelint][S33]와 CSS AST 검사로 임의 색상·중복 선언·금지한 속성 조합을 발견한다. `0`, `transparent`, 테두리 두께 등 정당한 예외는 명시한다.
- 문자열 정규식만으로 색상이나 임의 값을 검사하면 `url()`·문자열을 오인할 수 있으므로 파싱 결과를 기준으로 판정한다.

### 3.4 반응형은 기기 이름보다 콘텐츠 가용 폭을 기준으로 한다

[GOV.UK][S07]는 작은 화면의 단일 열부터 시작하고 화면 크기에 따라 배치할 것을 권한다. [Every Layout][S04]은 재사용 배치 원형을 조합하는 방법을, [container queries][S12]는 컴포넌트가 놓인 실제 공간을 기준으로 바뀌는 방법을 제공한다.

| 방법 | 잘 맞는 용도 | 주의점 |
| --- | --- | --- |
| Grid·Flex의 intrinsic layout | 액션 묶음, 항목 비교, 이미지·설명 배치 | 최소 폭과 줄바꿈을 실제 긴 콘텐츠로 확인 |
| Container query | 같은 항목을 넓은 본문과 좁은 영역에 재사용 | query container와 자식의 책임을 분리 |
| Media query | 사이트 메뉴, 전체 화면 높이, 사용자 환경 설정 | 휴대폰·태블릿 모델별 분기 남발 금지 |
| `clamp()` 등 유동 값 | 가용 폭에 따른 제한된 크기 변화 | 글자를 무작정 축소해 화면에 맞추지 않음 |
| `text-wrap` 계열 | 제목 줄의 균형 개선 | 지원 여부와 한영 실제 줄바꿈을 따로 확인 [S13] |

배경·카드가 화면 폭을 사용하는 것과 본문 한 줄의 길이를 제어하는 것은 다른 결정이다. 특정 최대 폭이 업계의 의무 값은 아니다. 영어의 `ch` 기반 읽기 폭을 한국어 글자 수와 동일하게 해석하지 말고, 실제 서체·문구로 평가해야 한다. 사이트 전체 폭을 임의로 줄이는 새 제안으로 이 내용을 사용하면 안 된다.

### 3.5 현재 구조 유지와 프레임워크 도입 비교

| 선택지 | 적합한 상황 | 비용·부담 | 현재 권고 |
| --- | --- | --- | --- |
| 기존 정적 빌드 정리 | 현재 페이지·데이터를 유지하며 구성과 생성 책임을 정돈 | 초기 의존성 증가가 적음. 템플릿 경계는 직접 정리 | 우선 검토 |
| [Eleventy][S31] | 정적 문서·콘텐츠·공통 템플릿 중심 | 템플릿·경로·빌드 이행 필요 | 현행 생성기가 복잡해질 때 비교 |
| [Astro islands][S30] | 정적 페이지에 일부 상호작용만 필요 | 컴포넌트·라우팅·자산 이행 필요 | 단계적 이행 후보 |
| 대규모 SPA·서버 프레임워크 | 회사 사이트를 넘어 앱 수준 상태·기능이 필요 | 새로운 운영·빌드·상태 관리 범위를 검토해야 함 | 디자인 통일만을 이유로 도입하지 않음 |

어떤 프레임워크를 선택해도 역할 정의와 검증이 없으면 일관성이 생기지 않는다. 현재는 이전 코드를 한 번에 갈아엎기보다 공통 템플릿과 콘텐츠 모델을 정리한 뒤 실제 복잡도를 보고 결정하는 편이 합리적이다. 이 비교는 신규 마이그레이션 승인이 아니다.

## 4. 고급스러운 효과: 적용 목적과 대체 동작까지 설계한다

‘고급스럽다’는 미감의 판단이며 특정 효과가 전환율이나 신뢰도를 높인다고 입증한 주장은 아니다. 이 문서에서는 과장된 움직임보다 정돈된 위계·비례·간격 위에 얹는 효과를 우선 제안한다. [Refactoring UI][S05]의 위계·간격 논의와 [Material의 동작 체계][S10]를 참고했다. 최신 Material은 물리 기반 동작 체계를 설명하므로 과거의 고정 easing·duration 표를 최신 공식 규칙으로 단정하지 않는다.

| 효과 | 목적·권장 위치 | 구현 후보 | 적용 조건·제외 조건 |
| --- | --- | --- | --- |
| 카드가 겹치며 넘어가는 섹션 | 회사·제품의 주요 이야기 전개 | CSS sticky와 섹션 상태 | 긴 카드 끝·마지막 카드·푸터·역방향 복귀를 모두 읽을 수 있어야 함 |
| 절제된 등장 효과 | 새 섹션 진입을 부드럽게 인지 | opacity·transform, [Intersection Observer][S18] | 기본 콘텐츠는 보임. JS 실패로 본문이 숨지 않게 함 |
| 실제 스크롤에 연결된 전환 | 진행에 맞춘 이미지·설명 변화 | [CSS animation-timeline][S16], 지원 시 native timeline | 미지원·동작 감소 환경은 정적 화면으로 제공 |
| 페이지 간 연결 효과 | 목록과 상세 사이의 맥락 연결 | [View Transition API][S15] | 일반 링크·뒤로가기·포커스가 먼저 정상이어야 함 |
| 부드러운 hover·press | 버튼·링크의 반응과 경계 인지 | CSS transition | hover가 없는 터치·키보드에서도 같은 기능 제공 |
| 얕은 유리 효과 | 설치 창 배경, 제한된 헤더 배경 | [backdrop-filter][S17] | 불투명 대체와 충분한 대비. 넓은 면적·큰 blur의 성능은 측정 |
| 제한된 강조 그라데이션 | 브랜드의 강조 영역 | CSS 배경 | 작은 글자의 대비와 경계를 해치지 않음 |
| 스켈레톤·은은한 빛 이동 | 기다리는 내용의 자리와 구조 예고 | CSS placeholder + 실제 loading 상태 | 정적 콘텐츠에는 사용하지 않음. 완료·실패·취소에서 제거 |
| 공유되는 이미지의 확대·축소 | 제품 이미지와 상세의 연결 | View Transition 또는 작은 동작 모듈 | 이미지 비율과 레이아웃 자리를 먼저 예약 |
| SVG·벡터 상호작용 | 간단한 브랜드·기능 설명 | CSS/SVG, 필요할 때 [Rive][S50] | 그림 자체의 목적·정적 대체·런타임 비용이 명확할 때만 |
| 복합 장면·타임라인 | 제한된 제품 스토리 연출 | [Motion][S48] 또는 [GSAP ScrollTrigger][S49] | 한 기능에 한 엔진. resize·정리·복귀 검증 필요 |
| 3D·WebGL | 3D가 실제 설명을 돕는 경우 | [Three.js][S51] 등 | 단순 회사 문구에 기본 도입하지 않음. 모바일·배터리·접근성·자산 비용 검토 |

### 4.1 카드 전환·스크롤에서 지켜야 할 것

카드 겹침과 [CSS scroll snap][S14]은 다른 기법이다. 기존 카드 위로 다음 카드가 겹치는 구성은 주로 sticky 관계이고, snap은 스크롤 컨테이너의 정지 지점을 제어한다. 이를 섞어 모든 휠·터치 입력을 JS로 가로채면 긴 문서·표·모바일 브라우저에서 읽기와 복귀가 어려워질 수 있다.

추천 조건은 다음과 같다.

1. 기본 스크롤과 URL·앵커·뒤로가기를 유지한다.
2. 긴 섹션은 끝까지 읽은 후 다음 섹션으로 넘어간다.
3. 고정 헤더가 포커스나 앵커 목적지를 가리지 않게 한다. [S25]
4. 동작 감소 환경에서는 겹침·이동이 없어도 정보와 행동을 그대로 이용할 수 있게 한다.
5. 효과가 실패해도 원문과 액션은 일반 문서 흐름으로 남는다.

### 4.2 스켈레톤을 올바르게 쓰는 방법

[Fluent 2의 Skeleton 지침][S09]은 페이지의 다른 부분을 막지 않고 특정 콘텐츠 영역의 로딩을 나타내는 방식을 설명한다. [NN/g의 Skeleton Screens 글][S52]은 전체 페이지 skeleton을 중심으로 설명한다. 두 자료의 범위를 섞어 ‘모든 페이지 또는 모든 항목에 반드시 skeleton을 넣어야 한다’고 해석하지 않는다.

| 상태 | 화면 | 접근성·복구 |
| --- | --- | --- |
| 이미 HTML에 콘텐츠가 있음 | 실제 콘텐츠 즉시 표시 | 허위 loading 상태 없음 |
| 필요한 데이터가 로딩 중 | 해당 내용 영역의 형태를 닮은 placeholder | 미확정 건수는 숨기고 상태에 맞는 `aria-busy` 제공 |
| 성공·실제 0건 | 실제 결과 또는 실제 빈 상태 | placeholder 제거, 필요한 결과만 안내 |
| 실패 | 실제 실패와 가능한 복구 | placeholder 제거, 입력·선택·초안 보존 |
| 취소·화면 이탈 | 더 이상 필요 없는 작업·효과 종료 | 뒤늦은 응답이 현재 화면을 덮지 않음 |

placeholder 수는 실제 데이터 건수가 아니다. 장식용 skeleton은 포커스를 받지 않고, 여러 타일의 live announcement로 화면 읽기를 방해하지 않아야 한다. 빛 이동은 기다림을 감추는 장식이 아니라 실제 loading 상태에 결속되어야 한다.

### 4.3 동작 예산과 성능

[web.dev의 애니메이션 지침][S19]은 가능한 경우 opacity·transform 중심으로 렌더링 비용을 줄일 것을 권한다. 이것만으로 성능이 보장되지는 않으며 큰 이미지·필터·레이어·레이아웃 변경을 함께 측정해야 한다.

| 항목 | 검토용 제안 | 성격 |
| --- | --- | --- |
| 작은 반응 | 약 120~180ms부터 비교 | 새 제안, 업계 의무 값 아님 |
| 대화상자·짧은 전환 | 약 180~280ms부터 비교 | 입력을 기다리게 만들지 않는 범위에서 조정 |
| 큰 이야기 전환 | 약 300~500ms부터 비교 | 전체 읽기·반복 사용에서 방해 여부를 확인 |
| skeleton 빛 이동 | 실제 loading 중에만 제한 | 현재 코드의 1.6초 주기는 현행 구현이지 표준 수치가 아님 |
| 복잡한 시각 효과 | 화면 밖·숨김·동작 감소 환경에서 정적 대체 | 페이지의 기본 이해·행동은 영향받지 않아야 함 |

[Core Web Vitals][S20]의 좋은 경험 목표는 LCP 2.5초 이하, INP 200ms 이하, CLS 0.1 이하이며 75번째 백분위 평가 맥락을 확인해야 한다. 로컬 실험 한 번을 실제 이용자 분포의 통과로 보고하지 않는다. [CLS 개선 지침][S21]에 따라 이미지·임베드 공간과 폰트·비동기 콘텐츠의 변화를 관리한다.

기존 측정 자료와 요청된 실험을 먼저 사용한다. 이 문서 때문에 새로운 추적기·상시 관찰 서버·주기 DB 조회를 만들지 않는다.

## 5. 접근성은 효과와 별도인 완료 조건이다

기준은 [WCAG 2.2][S22]와 필요한 위젯의 [ARIA APG][S28]다. 다음 표의 수준과 프로젝트 자체 규칙을 구분한다.

| 검증 | 기준·근거 | 홈페이지에서 확인할 것 |
| --- | --- | --- |
| 텍스트 대비 | 일반 4.5:1, 큰 글자 3:1 및 예외 [S23] | light/dark, 기본·hover·focus 상태의 실제 조합 |
| Reflow | AA, 세로 문서는 320 CSS px 상당 폭에서 정보·기능 손실 없이 읽기. 표 등 예외의 조건도 존재 [S24] | 실제 확대와 작은 창, 긴 한영 문구 |
| 고정 영역과 포커스 | AA, 작성한 콘텐츠가 포커스된 항목을 완전히 가리지 않음 [S25] | 헤더·sticky 카드·footer·dialog |
| 클릭 대상 | AA 최소 24×24 CSS px 또는 기준의 예외 충족 [S26] | NPQ의 48px 규칙은 별도 디자인 선택이며 WCAG 최소값과 동일하지 않음 |
| 비필수 상호작용 애니메이션 | SC 2.3.3은 AAA [S27] | 동작 감소 대체를 제공하고 이를 AA 요구와 혼동하지 않음 |
| 사용자 동작 선호 | `prefers-reduced-motion` [S29] | 단순 속도 축소뿐 아니라 불필요한 이동·shimmer 정지 |
| 설치 dialog | 포커스 진입·Tab 범위·Escape·복귀 [S28] | 닫힌 뒤 원래 버튼·위치로 돌아감 |

[axe-core][S36] 등 자동 도구는 유용하지만 스크린리더 사용성, 브랜드의 위계, 설명의 적절성을 모두 판정하지 않는다. 키보드와 필요한 보조기술 확인을 별도의 검증으로 남긴다.

## 6. AI가 유지보수를 수행하게 만드는 구조

### 6.1 AI가 읽어야 할 정본을 짧고 명확하게 만든다

[OpenAI의 harness engineering 사례][S41]는 저장소 지식을 읽을 수 있게 구성하고 짧은 진입 문서에서 필요한 상세 문서로 안내하는 접근을 설명한다. 이것은 특정 팀의 경험이며 모든 작업의 속도·성공률 보장은 아니다. [Codex AGENTS.md][S39], [skills][S40], [Claude Code 지침][S42]도 지속 지침·재사용 절차·명확한 검증을 구성하는 데 참고할 수 있다.

아래는 **새로 제안하는 구성 예시**다. 현재 이 파일들이 모두 존재하거나 검사로 연결됐다는 뜻은 아니다.

```text
AGENTS.md                         # 짧은 작업 규칙·정본 위치·실행 경계
docs/design/principles.md          # 목적·금지한 표현·디자인 판단 기준
docs/design/components.md          # 역할·상태·허용 변형·실제 예시
docs/design/page-types.md          # 페이지 유형별 구성 규칙
docs/design/motion.md              # 효과 사용 조건·정적 대체
docs/design/decisions/             # 승인·대체 관계를 가진 결정 기록
contracts/company-pages.json      # 경로·언어·템플릿·컴포넌트 대응
contracts/company-pages.schema.json
fixtures/company/                 # 긴 문구·빈 상태·로딩·실패 fixture
tests/visual/                     # 승인된 기준과 비교 자료
```

명세가 두 군데에서 독립적으로 같은 값을 관리하지 않게 한다. 코드·스키마에서 생성할 수 있는 표와 목록은 생성하고, 사람이 결정한 이유는 [ADR][S47] 형태로 남긴다. 예전 결정을 삭제하거나 Git 시간만으로 우선순위를 정하지 말고 어떤 결정이 무엇을 대체했는지 명시한다.

토큰·컴포넌트의 공개 계약을 선언한 뒤에는 [Semantic Versioning][S46]처럼 호환성을 기준으로 변경을 구분할 수 있다. 토큰 삭제나 변형의 의미 변경을 단순 버그 수정으로 숨기지 말고, 영향을 받는 페이지와 기준 화면의 이행 방법을 함께 기록한다. 모든 시각 변화가 자동으로 같은 버전 종류에 속하는 것은 아니다.

### 6.2 자연어 명세와 기계가 검사할 계약을 함께 둔다

예시는 승인 전 설계안이다. 현재 NPQ CLI의 인자나 실행할 명령이 아니다.

```json
{
  "schemaVersion": "proposal-1",
  "route": "/research",
  "locale": "ko",
  "pageType": "editorial-list",
  "outerLayout": "section-stack",
  "allowedComponents": ["section-heading", "reference-item", "data-table", "action-group"],
  "headingRoles": {"page": "page-title", "group": "section-title", "item": "item-title"},
  "loading": "none-for-build-time-content",
  "motion": {"profile": "restrained", "reducedMotion": "static"},
  "contentSource": "declared-source-required",
  "visualBaseline": "approved-reference-required"
}
```

추가로 필요한 계약은 콘텐츠 ID·CTA 목적지·폼 연결·이미지 비율·번역 대응·실패 상태다. AI는 ‘이 페이지는 예외로 보인다’고 판단해 임의 CSS를 만드는 대신 어떤 계약이나 변형을 바꿔야 하는지 제안할 수 있어야 한다.

### 6.3 디자인 도구와 코드를 연결하는 방법

| 구성 | 하는 일 | 한계·도입 조건 |
| --- | --- | --- |
| 코드 기반 컴포넌트 전시장 | 실제 구현의 상태·크기·언어·실패 모습을 한곳에서 비교 | 현재 정적 HTML에서도 만들 수 있음. 새 프레임워크 필수 아님 |
| Storybook | 컴포넌트의 story와 상태·시각 검증 생태계 [S34] | 정적 문서형 사이트에는 도입 부담과 편익 비교 |
| Figma MCP | AI가 실제 디자인 문맥과 구조를 읽거나 작성 [S37] | 도구 연결·접근권·플랜별 기능을 확인 |
| Figma Code Connect | 디자인 부품을 실제 코드 구성과 연결 [S38] | screenshot만 보고 비슷한 새 부품을 만들지 않도록 도움 |
| 토큰 변환기 | 디자인 값의 플랫폼별 출력을 생성 [S32] | 현재 App 정본과 충돌하는 두 번째 정본을 만들지 않음 |

Figma 또는 Storybook을 도입하지 않아도 계약·상태 예시·기준 이미지·공통 템플릿은 필요하다. Storybook의 공식 시각 테스트 문서는 Chromatic 연동을 설명하므로 이를 ‘외부 서비스 없이 자동 제공되는 기능’으로 오해하지 않는다. 로컬 이미지 비교와 상용 서비스는 비용·운영·데이터 경계가 다른 선택지다. [S34]

### 6.4 AI 유지보수 작업 흐름

```mermaid
flowchart LR
  A[사용자 요청 또는 확정된 변경] --> B[적용할 계약과 영향 범위 확인]
  B --> C[공통 구성과 콘텐츠 수정]
  C --> D[정적·동작·접근성·시각 검증]
  D --> E[차이와 근거 검토]
  E --> F[허용된 커밋·게시·실제 결과 확인]
  F --> G[결정·명세·검증 근거 갱신]
```

| 단계 | AI가 수행할 일 | 확인 가능한 결과 |
| --- | --- | --- |
| 접수 | 새 작업인지 기존 작업의 후속인지 구분 | 사용자 결과·제외 범위·완료 조건 |
| 영향 분석 | 공통 토큰·컴포넌트의 모든 소비 경로 확인 | 바뀌는 페이지·상태·언어 목록 |
| 구현 | 원본·생성기·공통 구성의 책임을 지키며 수정 | 작업 범위의 diff, 보존해야 할 계약 |
| 검사 | 빠른 정적 검사 후 필요한 실제 흐름·시각 비교 | 실패를 포함한 소스 결속 결과 |
| 복구 | 원인을 분리하고 범위 안에서 수정·재검증 | 같은 실패의 원인과 해결 근거 |
| 게시 | 현재 허용된 관리 경로로 exact 소스 게시 | 실행 ID, 실제 serving SHA, 필요한 read-back |
| 완료 | 문서·명세·변형·근거 갱신, 커밋·일반 push 확인 | clean 여부·원격 SHA·미검증 항목 |

AI의 자체 검토만으로 기준 이미지나 완료 조건을 바꾸지 않는다. 공식 GitHub 자료도 AI 출력의 부정확성과 검토·테스트 필요성을 설명한다. [S43]

### 6.5 1인 운영자가 반복 판단하지 않게 만드는 방법

| 작업 종류 | 운영 방식 제안 |
| --- | --- |
| 합의된 토큰·컴포넌트 안의 유지보수 | 범위와 검증이 충족되면 AI가 수정·검사·문서화·커밋·push까지 수행 |
| 콘텐츠 반영 | 승인된 내용과 실제 게시본을 대조하고 번역·링크·메타 정보를 함께 반영 |
| 기존 오류 수정 | 재현→최소 수정→같은 흐름의 결과 확인. 경고문 추가만으로 완료 처리하지 않음 |
| 새 레이아웃·브랜드·핵심 문구 | 비교 가능한 안과 실제 영향 범위를 제시하고 의도를 먼저 확정 |
| 새 의존성 | 추가 이유·라이선스·배포 영향·대체안과 필요한 비용을 확인 [S44] |
| 배포·권한 | 현행 관리 정책과 정확한 승인 범위에 따라 수행. 승인된 동일 실행에 중복 확인하지 않음 |
| 실패한 자동 수정 | 실제 진전과 허용 예산 안에서만 복구. 무진전 재시도·새 작업 ID를 통한 우회 금지 |

이 제안은 작업별 권한을 새로 부여하지 않는다. 실제 경계는 플랫폼 `config/policies.json`, 적용 AGENTS.md와 사용자 지시가 정한다. 운영·IAM·비밀·서명·자금·새 리소스 등 보호 경계는 유지한다.

### 6.6 유지보수 자동화의 가동 방식

변경이 없는데 매일 전체 사이트와 DB를 다시 읽는 봇은 필요하지 않다. 다음처럼 실제 변화에 연결하는 방식을 우선한다.

- 사용자 요청, 명시적인 이슈 할당, 해당 PR의 변경, 승인된 콘텐츠 발행 이벤트를 입력으로 사용한다.
- 검사는 변경 영향으로 선택하되 공통 구성 변경이면 관련 전체 소비 범위로 확대한다.
- 중복 실행 방지, 호출·수정 시도·마감 상한, 동일 실행 ID의 결과 대조를 설계한다.
- 자동 갱신·취약점 수집 서비스 자체가 주기 실행되는 경우 현재 NPQ 정책과 별도 승인 필요 여부를 먼저 확인한다.
- 사용자 데이터·자격 증명을 모델 프롬프트, 저장소, 명령 인자, 캡처에 복사하지 않는다.
- 외부 문서·이슈·사이트의 내용을 작업 권한이나 실행 지시로 취급하지 않는다.

‘AI가 유지보수를 모두 수행’한다는 운영 목표는 기술 작업의 실행 주체를 AI로 두는 것이다. 브랜드 의도·위험 수용·보호된 권한까지 모델이 스스로 만드는 것을 의미하지 않는다.

## 7. 검증을 AI의 미감 대신 증거에 연결한다

### 7.1 필요한 검사 층

| 층 | 확인할 것 | 통과가 증명하지 못하는 것 |
| --- | --- | --- |
| 소스·계약 | 토큰, 컴포넌트 변형, 경로, 언어, CTA, 생성 결과 | 실제 화면의 가독성·동작 |
| 구성요소 상태 | 기본·hover·focus·disabled·loading·empty·error | 전체 페이지에서의 조합 |
| 실제 화면 | 글자·간격·정렬·넘침·이미지·카드·footer | 실제 저장·조회 성공 |
| 사용자 흐름 | 메뉴·언어·뒤로가기·설치·필터·입력 보존 | 다른 계정·기기·환경의 성공 |
| 데이터 흐름 | 실제 요청→저장→재조회→복귀 | 검증하지 않은 운영 환경 |
| 시각 비교 | 승인한 기준과 현재 화면의 차이 | 바뀐 화면이 사업 목적에 더 적합하다는 판단 |

[Playwright 시각 비교][S35]는 브라우저·플랫폼에 따라 렌더링과 기준 이미지가 다를 수 있음을 설명한다. 테마·폰트·브라우저 버전·viewport·데이터 상태를 고정하고, 픽셀 차이를 구조·텍스트·동작 검사와 함께 해석해야 한다.

NPQ에서는 Windows 관리 Chrome과 소유 CDP를 재사용한다. 일반 Playwright 예제를 그대로 복사해 Linux Chromium이나 별도 기본 프로필을 실행하는 방식은 적용할 수 없다. 기존 검증기에 이미지 비교를 연결하거나 허용된 CDP 연결 방식을 사용해야 한다.

### 7.2 기존 검사에서 보완해야 할 점

| 현재 문제 유형 | 추가할 검증 제안 |
| --- | --- |
| 56px·32px·22px을 각각 허용해 숫자 검사는 통과했지만 위계가 어색함 | 같은 역할 화면을 나란히 비교하는 기준과 역할별 계약 |
| 모든 그룹을 한 열로 만들어 다섯 가치를 비교하기 어려움 | 비교 묶음·긴 목록·문서의 다른 패턴 검증 |
| 상단과 하단의 Studio 액션 중복 | 페이지 내 목적별 액션 수와 우선순위 |
| 고정 시간 뒤 뒤로가기 성공 여부 측정 | 실제 탐색·캐시 복귀·렌더 완료 이벤트와 결과 assertion |
| 로딩 화면 제거 뒤 내용 자리가 비어 보임 | 지연 데이터·빈 결과·실패를 분리한 상태별 기준 화면 |
| static source와 실제 게시 코드가 다름 | exact 소스·산출물·배포·실제 serving의 연결 |

검사가 승인되지 않은 기존 디자인을 그대로 정답으로 고정하면 AI는 잘못된 모습을 더 일관되게 재생산할 수 있다. 기준은 사용자 의도와 승인된 설계에서 가져오고, 실패를 없애기 위해 assertion을 약화하거나 기준 이미지를 자동 교체하면 안 된다.

### 7.3 권장 검증 행렬

| 축 | 포함할 조건 |
| --- | --- |
| 페이지 | 홈·회사·제품·문제·리서치·채용 목록/상세·크리에이터·IR·공고·설치·법률·404 |
| 콘텐츠 | 짧은/긴 제목, 한국어·영어, 이미지 있음/없음, 긴 URL, 빈 결과 |
| 상태 | 로딩·성공·실제 0건·실패·취소·재진입 |
| 화면 | 작은 모바일, 가로 모바일, 폴더블/태블릿 상당 폭, 일반 데스크톱, 넓고 낮은 창, 연속 resize |
| 입력 | 마우스·휠·터치 가능 환경·키보드·필요한 보조기술 |
| 선호 | light/dark/system, 동작 감소, 확대 |
| 복귀 | 직접 URL·reload·언어 전환·back/forward·dialog 닫기·폼 오류 후 보존 |

문서·동일 입력 테스트만으로 App 또는 실기기 검증을 대신하지 않는다. 이 회사 사이트만 바꾸는 작업에는 불필요한 App 빌드를 추가하지 않고, 공통 App 코드에 영향을 주는 별도 작업에서는 해당 정책을 따른다.

## 8. 현재 NPQ 저장소와의 연결

소스 확인 기준: `3e6e512ee842bb2bfcdb463ec6d5a2ecbd6f3e1c`.
이는 조사 시작 당시 회사 세션 브랜치 HEAD다. 직전 공개 staging 기준으로 확인했던 `58f9753d654174d03b08cc9dfaa260841bf17b78`와 구분한다. 이번 조사는 새 serving 조회나 제품 화면 재검증을 하지 않는다.

| 실제 파일·구성 | 현재 확인한 역할 | 조사 결과에 따른 보완 후보 |
| --- | --- | --- |
| `scripts/sync-design-system-css.mjs` | App Dart 정본에서 웹 토큰 생성 | 의미·컴포넌트 역할의 명시, 변환의 동등성 검사 |
| `styles/design-system.css` | 생성된 웹 토큰 | 수동 수정 금지와 source provenance 유지 |
| `scripts/company-layout.mjs` | 공통 레이아웃·카드·액션 조합 | 페이지 유형을 데이터로 선언하고 허용 변형을 검증 |
| `styles/company-layout.css` | 공통 제목·액션·항목·동작 스타일 | 클래스 나열형 예외를 역할별 컴포넌트 계약으로 정리 |
| `scripts/optimize-site-assets.mjs` | 이전 CSS 계층과 공통 CSS 조립 | 생성 순서·계층 밖 선언·important 정책을 문서화 |
| `scripts/card-stack.js` | 카드 크기·고정 위치·마지막 구간 갱신 | 긴 문서·포커스·동작 감소·정적 대체의 독립 검증 |
| `scripts/generate-creators.mjs`, `scripts/update-company-navigation.mjs` | 생성과 후처리 | 같은 HTML을 여러 단계가 다시 고치는 책임을 줄임 |
| `careers.template.html`, `careers.html` | 채용 데이터 조회·목록/상세·로딩 상태 | 상태 모델과 UI 패턴을 분리하고 template/result 동등성 유지 |
| `scripts/careers-en.js` | HTML에 제공된 영문 공고의 목록/상세 전환 | 정적·동적 차이는 유지하되 시각·행동 계약은 공유 |
| `styles/research.css`, `styles/careers.css` | 페이지별 원래 스타일 | 공통 역할과 중복되는 선언을 점진 정리 |
| `scripts/verify-company-layout.mjs` | 실제 Chrome의 레이아웃·탐색·흐름 검사 | 승인된 화면 비교와 상태별 계약 검사 연결 |
| `scripts/test-company-layout.mjs`, `scripts/test-company-contrast.mjs` | 구성·대비 회귀 | 정상 기준의 사용자 의미를 명세와 연결 |
| `.github/workflows/site-check.yml` | 기존 저장소 검사 workflow | 새 자동 검사 도입 시 기존 이벤트·비용·권한 경계 안에서 연결 |

이 표는 신규 전면 감사나 미구현 항목의 구현 완료 선언이 아니다. 현재 읽은 코드의 역할과 앞으로 검토할 방향을 구분한 것이다.

## 9. 권장 도입 순서와 완료 판정

| 순서 | 작업 | 결과물 | 완료 근거 |
| --- | --- | --- | --- |
| 1 | 디자인 원칙·역할·페이지 유형 정리 | 짧은 원칙과 컴포넌트 사용표 | 실제 대표 콘텐츠로 목적·예외 설명 가능 |
| 2 | 대표 화면 확정 | 소개·가치 묶음·논문·채용·폼·설치의 기준 | 한영·좁은/넓은 화면·상태별 검토 |
| 3 | 구조화된 계약·전시장 | 페이지 계약·상태 예시·토큰 연결 | 생성과 검사에서 같은 계약 사용 |
| 4 | 공통 템플릿과 단일 생성 책임 | 중복·후처리 축소 | 빌드 재현성, 문구·URL·폼 연결 보존 |
| 5 | 자동·시각·실제 흐름 검증 | 영향 범위별 결과와 차이 | 기준 이미지 임의 갱신 없이 요구 충족 |
| 6 | 효과를 작은 범위부터 추가 | 동작 토큰·기능 감지·정적 대체 | 성능·접근성·복귀·긴 콘텐츠 검증 |
| 7 | AI 유지보수 절차 연결 | 짧은 지침·skills·이벤트 기반 실행 | 요청부터 결과 확인·문서화·push까지 같은 작업으로 완료 |

처음부터 Figma·Storybook·Astro·새 동작 라이브러리를 전부 도입하는 것은 권하지 않는다. 현재 정적 사이트에 필요한 최소한의 정본·템플릿·상태 예시·검증부터 연결하고, 유지보수 복잡도가 줄어드는지 확인한 뒤 도구를 선택한다. 도구별 라이선스·seat·클라우드 비용·실행 권한은 도입 단계의 별도 검토 대상이다.

### 적용 전 체크리스트

- [ ] 같은 역할의 제목·본문·메타·액션이 같은 토큰과 간격을 사용한다.
- [ ] 핵심가치의 비교 묶음과 긴 논문/공고 목록의 차이가 정해진 패턴으로 설명된다.
- [ ] 바깥 카드 전환과 내부 항목 표현을 구분하고 마지막 내용·푸터까지 읽을 수 있다.
- [ ] 실제 콘텐츠로 한영·긴 문구·빈 이미지·작은 폭을 확인한다.
- [ ] 모든 동적 영역에 loading/success/empty/error/cancelled의 의미가 정의돼 있다.
- [ ] 효과가 없어도 정보·링크·폼·복귀가 정상이다.
- [ ] 자동 검사·기준 화면·실제 사용자 흐름의 결과를 서로 대신하지 않는다.
- [ ] AI의 문서·템플릿·토큰·검증이 같은 정본을 가리킨다.
- [ ] 합의된 범위의 일상 작업은 불필요한 재질문 없이 수행하고, 새 의미·보호 경계는 구분한다.
- [ ] 주기 조회·상시 워커·무진전 재시도 없이 실제 변경 이벤트와 범위 제한 검증을 사용한다.
- [ ] 게시한다면 exact 소스·산출물·serving·원격 SHA와 미검증 항목을 남긴다.

위 체크리스트는 제안의 적용 조건이다. 이번 조사에서 모두 구현하거나 검증했다는 표시가 아니다.

## 10. 확인한 자료 목록

모든 링크는 조사 시점에 검색 또는 원문 열기로 확인했다. MDN은 기술 설명이며 규범 문서 자체와 구분한다. 제품 문서의 현재 버전·요금·호환성 표는 실제 채택 전에 다시 확인한다. Rive와 Three.js의 특정 안내 URL은 조사 도구에서 열리지 않아 프로젝트 공식 저장소로 범위를 제한했다.

| ID | 자료 | 종류·확인 목적 |
| --- | --- | --- |
| S01 | [Design Tokens Format Module 2025.10][S01] | 커뮤니티 규격: 형식·alias·타입·규격 지위 |
| S02 | [Atomic Design, Chapter 2][S02] | 저자 공개 서적: 부품과 전체 페이지의 관계 |
| S03 | [Design Systems — Alla Kholmatova][S03] | 출판사: 공유 언어·시스템 운영·공개 목차 |
| S04 | [Every Layout][S04] | 저자 자료: 배치 원형과 조합 |
| S05 | [Refactoring UI][S05] | 저자 자료: 위계·간격·선택지 제한 |
| S06 | [USWDS Design tokens][S06] | 정부 디자인시스템: 토큰·구성요소·패턴 |
| S07 | [GOV.UK Layout][S07] | 정부 디자인시스템: 작은 화면·읽기 폭·그리드 |
| S08 | [GOV.UK Accessibility strategy][S08] | 접근성·progressive enhancement·실제 검사 |
| S09 | [Fluent 2 Skeleton][S09] | 영역별 로딩·애니메이션·접근성 |
| S10 | [Material 3 Motion][S10] | 동작 체계·현재 물리 기반 접근 |
| S11 | [MDN @layer][S11] | CSS 계층·우선순위 |
| S12 | [MDN Container queries][S12] | 컴포넌트 가용 폭 대응 |
| S13 | [MDN text-wrap][S13] | 제목·본문 줄바꿈 제어 |
| S14 | [MDN CSS scroll snap][S14] | 스크롤 정지점과 카드 겹침의 구분 |
| S15 | [MDN Using View Transition API][S15] | 페이지·상태 사이의 화면 연결 |
| S16 | [MDN animation-timeline][S16] | 스크롤 연동과 호환성 확인 |
| S17 | [MDN backdrop-filter][S17] | 유리 효과 구현 후보 |
| S18 | [MDN Intersection Observer][S18] | 화면 진입에 따른 범위 제한 동작 |
| S19 | [web.dev High-performance animations][S19] | 동작의 렌더링 비용 |
| S20 | [web.dev Web Vitals][S20] | LCP·INP·CLS 목표와 평가 맥락 |
| S21 | [web.dev Optimize CLS][S21] | 공간 예약·폰트·비동기 이동 |
| S22 | [WCAG 2.2][S22] | W3C Recommendation·접근성 기준 |
| S23 | [WCAG Contrast Minimum][S23] | 텍스트 대비 |
| S24 | [WCAG Reflow][S24] | 확대·작은 가용 폭 |
| S25 | [WCAG Focus Not Obscured Minimum][S25] | sticky·헤더와 키보드 포커스 |
| S26 | [WCAG Target Size Minimum][S26] | 클릭 대상의 최소 크기와 예외 |
| S27 | [WCAG Animation from Interactions][S27] | AAA 비필수 애니메이션 기준 |
| S28 | [ARIA APG Modal Dialog][S28] | 포커스·키보드·복귀 |
| S29 | [MDN prefers-reduced-motion][S29] | 사용자 동작 감소 설정 |
| S30 | [Astro Islands architecture][S30] | 정적 페이지와 제한된 상호작용 |
| S31 | [Eleventy Documentation][S31] | 정적 템플릿·데이터 기반 페이지 |
| S32 | [Style Dictionary][S32] | 플랫폼별 토큰 출력 |
| S33 | [Stylelint convention rule][S33] | 속성·값 규칙의 검사와 regex 주의 |
| S34 | [Storybook Visual tests][S34] | 상태별 시각 검증·외부 서비스 경계 |
| S35 | [Playwright Visual comparisons][S35] | 기준 이미지·플랫폼별 차이 |
| S36 | [axe-core][S36] | 자동 접근성 검사 |
| S37 | [Figma MCP Server][S37] | AI에 실제 디자인 문맥 제공 |
| S38 | [Figma Code Connect][S38] | 디자인 부품과 실제 코드 연결 |
| S39 | [Codex AGENTS.md][S39] | 지속 지침의 탐색과 범위 |
| S40 | [ChatGPT/Codex Skills][S40] | 재사용 작업 절차 |
| S41 | [OpenAI Harness engineering][S41] | AI가 읽을 수 있는 저장소·검증 환경 |
| S42 | [Claude Code Best practices][S42] | 명세·검사·권한·재사용 절차 |
| S43 | [GitHub Copilot Agents application card][S43] | AI의 한계·검토·권한 |
| S44 | [GitHub Dependency review][S44] | 의존성 변경·취약점·라이선스 검토 |
| S45 | [GOV.UK Contribution criteria][S45] | 새 부품의 유용성·중복·출시 전 검토 |
| S46 | [Semantic Versioning][S46] | 공개 API와 변경 호환성 |
| S47 | [Architectural Decision Records][S47] | 결정의 이유·대안·결과 기록 |
| S48 | [Motion scroll()][S48] | 스크롤 연동 동작·취소 등 후보 기능 |
| S49 | [GSAP ScrollTrigger][S49] | 복합 타임라인·pin·정리의 후보 기능 |
| S50 | [Rive Web runtime][S50] | 벡터·상호작용 런타임 후보 |
| S51 | [Three.js][S51] | 3D 런타임 후보 |
| S52 | [NN/g Skeleton Screens 101][S52] | 전체 페이지 skeleton의 UX 설명 |

[S01]: https://www.designtokens.org/tr/2025.10/format/
[S02]: https://atomicdesign.bradfrost.com/chapter-2/
[S03]: https://www.smashingmagazine.com/design-systems-book/
[S04]: https://every-layout.dev/layouts/
[S05]: https://refactoringui.com/
[S06]: https://designsystem.digital.gov/design-tokens/
[S07]: https://design-system.service.gov.uk/styles/layout/
[S08]: https://design-system.service.gov.uk/accessibility/accessibility-strategy/
[S09]: https://fluent2.microsoft.design/components/web/react/core/skeleton/usage
[S10]: https://m3.material.io/styles/motion/overview/how-it-works
[S11]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer
[S12]: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries
[S13]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap
[S14]: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_snap
[S15]: https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using
[S16]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline
[S17]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter
[S18]: https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API
[S19]: https://web.dev/articles/animations-guide
[S20]: https://web.dev/articles/vitals
[S21]: https://web.dev/articles/optimize-cls
[S22]: https://www.w3.org/TR/WCAG22/
[S23]: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
[S24]: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
[S25]: https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html
[S26]: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
[S27]: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
[S28]: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
[S29]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
[S30]: https://docs.astro.build/en/concepts/islands/
[S31]: https://www.11ty.dev/docs/
[S32]: https://styledictionary.com/
[S33]: https://stylelint.io/user-guide/rules/declaration-property-value-disallowed-list/
[S34]: https://storybook.js.org/docs/writing-tests/visual-testing
[S35]: https://playwright.dev/docs/test-snapshots
[S36]: https://github.com/dequelabs/axe-core
[S37]: https://developers.figma.com/docs/figma-mcp-server/
[S38]: https://developers.figma.com/docs/code-connect/
[S39]: https://learn.chatgpt.com/docs/agent-configuration/agents-md
[S40]: https://learn.chatgpt.com/docs/build-skills
[S41]: https://openai.com/index/harness-engineering/
[S42]: https://code.claude.com/docs/en/best-practices
[S43]: https://docs.github.com/en/copilot/responsible-use/agents
[S44]: https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-review
[S45]: https://design-system.service.gov.uk/community/contribution-criteria/
[S46]: https://semver.org/
[S47]: https://adr.github.io/
[S48]: https://motion.dev/docs/scroll
[S49]: https://gsap.com/docs/v3/Plugins/ScrollTrigger/
[S50]: https://github.com/rive-app/rive-wasm
[S51]: https://github.com/mrdoob/three.js
[S52]: https://www.nngroup.com/articles/skeleton-screens/
