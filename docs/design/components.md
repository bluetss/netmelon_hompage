# 공통 컴포넌트 계약

역할 매핑 정본은 `scripts/company-contracts.mjs`의 `componentRole/componentRules`, 스타일 정본은 `styles/company-layout.css`다. 태그는 문서 위계, `data-company-component`는 시각 역할을 표현한다. 사용자 화면에 계약 이름을 노출하지 않는다.

| 역할 | 용도 | 토큰·변형 |
| --- | --- | --- |
| section-title | 동급 페이지·절 제목 | headline-large, 좁은 폭 headline-small |
| item-title | 값·논문·공고·폼 내부 제목 | title-large, h2/h3와 무관 |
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
| loading | 목록 영역만 장식용 skeleton 3개, aria-busy true; 실제 개수로 해석하지 않음 | 없음 |
| success | 실제 목록·개수 표시, skeleton 제거 | 즉시 본문 |
| empty | 실제 데이터 로드 후 필터 결과 0건 | 원본의 실제 빈 상태 |
| error | 오류 안내, skeleton·미확인 개수 숨김; 0건으로 위장하지 않음 | 빌드 실패를 배포하지 않음 |
| cancelled | 페이지를 떠나면 해당 문서 수명 종료; 재진입은 새 단발 로드 | 취소할 네트워크 동작 없음 |

`npm run check:layout && npm run catalog:company` 이후 `/__design/ko`, `/__design/en`에서 실제 CSS와 상태 예시를 확인한다. 전시장은 로컬 검증 산출물이고 Hosting 빌드에 포함되지 않는다. fixture는 실제 채용 데이터·성공 결과가 아니다.
