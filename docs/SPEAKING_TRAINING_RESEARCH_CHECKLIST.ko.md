# 말하기 훈련 연구와 내팝퀴즈 구현 체크리스트

## 2027-01-01 논문 제목과 표시 언어

[Dunlosky 등(2013)](https://doi.org/10.1177/1529100612453266)의 제목에서 `Students'`의 아포스트로피를 일반 문자로 저장한다.
`scripts/research-view.mjs`의 `paperTitle`은 이전 게시본에서 아포스트로피에 해당하는 문자 참조만 한 번 변환한다.
`contentRowBody`가 HTML을 출력할 때 이스케이프한다. 번역 키는 화면에 표시되는 영문 제목이다.

스테이징 관리자에서 한국어와 영어 원고가 각각 아래 2차 게시본과 같은지 확인했다.
제목 한 곳만 수정한 후 공개 API에서 다음 3차 게시본을 다시 받아 대조했다.
언어별 60편의 순서와 DOI, 연구 결과, 앱 적용 설명은 유지했다. 편집 이력 조회의 기존 HTTP 503은 별개다.

- `research_ko_000000000003_6892b471a8aaebc085c772d8d2a3888c8a53452a8136fc0147fb6f8cee834fe5`
- `research_en_000000000003_734fb9946e41972e88ec1a3bd1af799ac9f10208febf11655abdf08bb14bb1c9`

UGC·Billing 대조 기준은 Server `f02531e1`, App `236704a6`, 제품 Web `eca5a30c`, 회사 `d4cbaca1`이다.
수취인 검증·지급 절차 및 크리에이터 안내 검색 변경과 논문 제목은 별개다.
이 변경은 크리에이터 신청 조건, 정산, 약관 및 관련 번역과 연결 주소에 영향을 주지 않는다.

## 2026-12-23 반복 말하기 연구 추가

한영 리서치 원고의 `쉐도잉·듣기·말하기`에 de Jong·Perfetti (2011),
[Fluency Training in the ESL Classroom](https://doi.org/10.1111/j.1467-9922.2010.00620.x)를 추가했다.
현행 원고는 60편이며, 아래 59편의 최초 점검·번호·집계는 과거 근거로 보존한다.

- 연구: 중상급 ESL 학생 24명, 같은 주제를 4→3→2분으로 직접 말하기.
  반복 조건의 사후 유창성 개선과, 지연 검사를 받은 집단의 4주 유지·다른 주제 전이를 보고한다.
  쉐도잉이나 자기효능감의 직접 검증으로 해석하지 않는다.
- 부분 대응: App `application/lib/features/shadowing/widgets/training_repeat_sheet.dart`의
  문장·세트·리스트 반복 선택과
  `application/lib/features/shadowing/application/training_shadowing_application_boundary.dart`의
  반복 소비 경로. 기존 쉐도잉으로 같은 표현을 여러 번 연습할 수 있다.
  이 기능 확인은 논문의 4/3/2 절차 구현 또는 앱의 효과 검증을 의미하지 않는다.
- 원고: Server `functions/content_spec/company_research_seed.{ko,en}.json`과
  회사 홈페이지 `data/company-research.{ko,en}.json`, 생성된 한영 `research.html`.
  수정된 홈페이지 원고에서는 과거 게시의 hash/version/status/date를 제거했다.
  새 게시 영수증을 만들거나 기존 게시 내용을 새 원고의 증거로 재사용하지 않는다.
- 게시 경계: 페이지는 공개 CMS 응답으로 갱신된다. 소스 push/Hosting 배포만으로
  이미 게시된 CMS 원고는 갱신되지 않는다. 실제 노출에는 정상 CMS 편집·게시와 재조회가 필요하다.
  기존 초기화 도구는 편집된 게시물을 덮지 않는 도구이며 이번 갱신에 실행하지 않는다.
- telemetry: 기존 논문 목록과 앱 적용 표의 읽기 항목만 추가한다. 새 CTA·수집·이벤트는 없다.
- 검증: `npm run check`, `npm run check:layout`(26건), secret·diff 검사 통과.
  Server 기존 `.venv`의 `functions/tests/test_company_research.py` 9건 통과.
  관리 Windows Chrome의 로컬 산출물/합성 CMS 응답으로 한영 60편, 글꼴 토큰,
  모바일 넘침 없음, resize 추가 조회 없음, 실패 시 내용 보존·명시 재시도 복구 12개 판정 통과.
  캡처 호출은 시간 초과되어 캡처 없는 동일 DOM 판정으로 분리 확인했다.
  이는 실제 CMS 게시 또는 운영 화면의 노출 검증이 아니다.
  `check:design-tokens`는 기존 `scripts/theme.js`와 App 정본 불일치로 실패했으며
  이번 변경에서 해당 공통 테마를 수정하지 않았다.

### CMS 게시 후속 확인

사용자의 CMS 게시 지시 후 등록 admin 역할의 `STAGING_ACCOUNT_VERIFIED`를 확인하고,
정상 제품 `authJson`과 `/web-cms/company/research/source` PUT → `/publish` POST를 사용했다.
기존 초안과 공개본의 일치를 먼저 비교하고 승인된 논문 1건만 언어별로 추가했다.
다른 미게시 수정·운영 데이터·권한·배포는 변경하지 않았다.

| 언어 | 실제 공개 version | 논문 수 | 확인 |
| --- | --- | ---: | --- |
| ko | `research_ko_000000000002_80c80aae19aa18bffc16cde59c370e897dfa2970a339a2ebb3af4936a79e7298` | 60 | 실제 staging 페이지의 논문 제목·앱 적용 표 및 공개 API hash 일치 |
| en | `research_en_000000000002_1dd48570f8fbf0d8018a37ede917bf255a922660c9e8b44ab52c208b3ec209e5` | 60 | 실제 staging 페이지의 논문 제목·앱 적용 표 및 공개 API hash 일치 |

`company-dev.netmelonai.com/research`와 `/en/research`에서 확인했다.
공개 스냅샷의 실제 게시 metadata를 로컬 원고에 되가져왔으며 앞 절의 게시 대기는 해소됐다.
로컬 합성 응답이 아닌 실제 사이트/CMS 응답이며 Hosting 재배포는 필요하지 않았다.
한국어 최초 게시 직후 read-back은 이전 캐시로 불일치했으나 원고 revision/public version을
쓰기 없이 대조해 성공을 확인했다. 한국어를 재게시하지 않고 미실행 영어만 이어갔다.
별도 기존 문제: 관리자 게시 이력 `/versions`는 HTTP 503이며 편집 UI의 Promise.all을
실패시킨다. 원고 `/source`는 200이다. 이력 장애를 빈 이력으로 위조하지 않았고
정상 API 게시·공개 read-back과 구분했다. 브라우저와 인증 상태는 보존했다.
증거: `/tmp/npq-design-research-cms-publication.json`,
`/tmp/npq-design-research-cms-reconcile.json`, `/tmp/npq-design-research-actual-public.json`.

### 별도 확인한 쉐도잉 직접 연구

| 출처 | 직접 관찰된 결과 | 해석 범위 |
| --- | --- | --- |
| [Foote·McDonough (2017)](https://doi.org/10.1075/jslp.3.1.02foo) | 16명이 8주간 모바일로 짧은 대화를 쉐도잉했다. 22명의 영어 청자가 평가한 즉흥 발화의 이해 용이성과 유창성이 개선됐고 외국어 억양 정도는 유의한 변화가 없었다. | 대조군 부재·자발적 참여·수업 및 일상 영어 노출이 있어 쉐도잉만의 인과 효과로 단정하지 않는다. |
| [Shao·Saito·Tierney (2023)](https://doi.org/10.1002/tesq.3120) | 중국 EFL 47명 중 훈련 37명·대조 10명, 2주간 30분씩 12회. 훈련 집단에서 읽기와 즉흥 발화의 이해 용이성 및 억양 평가가 개선됐고 대조군의 변화는 유의하지 않았다. | 무작위 대규모 실험으로 표현하지 않는다. 집단 크기 불균형·읽기 사전 점수 차이·지연 검사 부재를 고려한다. |
| [Hamada (2016)](https://doi.org/10.1177/1362168815597504) | 일본 EFL 43명·9회 수업. 소리 식별 관련 받아쓰기 성과는 두 수준 집단에서 개선됐고 듣기 이해 점수 개선은 낮은 수준 집단에서 나타났다. | 수준별 집단을 무훈련 대조군으로 취급하지 않는다. 말하기 유창성의 직접 근거도 아니다. |
| [2025 체계적 문헌고찰](https://doi.org/10.1080/29984475.2025.2546827) | 44편을 종합해 이해 용이성·이해 명료도·억양 및 일부 운율·유창성에서 긍정적 근거를 정리한다. | 단일 통합 효과량의 메타분석이 아니다. 통제 발화 편중·측정 차이·지연 평가 부족 및 개별 자음·모음 개선의 불확실성을 함께 제시한다. |

이 표는 별도 조사 결과이며 이번 CMS 게시에 해당 논문들을 자동 추가하지 않았다.
앱의 쉐도잉·반복 기능과 연결할 수 있지만 앱 자체의 효과를 입증한 결과는 아니다.


회사 홈페이지의 [한국어 리서치 목록](../research.html) 59편을 같은 주제와 순서로 대조했습니다. 아래 논문별 판정은 최초 코드 점검 기준입니다. 그 이후 다섯 과제의 구현과 기기 검증은 [작업 목표와 완료 기준](#연구-연계-훈련의-작업-목표와-완료-기준)에 기록합니다. 앱 기능 검증과 학습 효과 평가는 각각의 근거를 사용합니다.

- App 기준 SHA `6d90478bbdba0ca29db88a4994fa91f279692099`
- Server 기준 SHA `685ae29795a239ee76b4cb2692629ca1e7ae685c`
- 페이지 기준 SHA `864dd53`

| 판정 | 의미 | 편수 |
| --- | --- | ---: |
| 구현 | 주제에 직접 대응하는 사용자 기능이 코드에 있음 | 10 |
| 부분 | 관련 기능이 있으나 논문의 핵심 절차나 평가는 일부만 대응 | 28 |
| 미확인 | 직접 대응하는 사용자 기능이 점검 범위에서 확인되지 않음 | 5 |
| 배경 | 연구 주제가 생리·신경 또는 발달의 배경이며 앱이 이를 직접 측정하지 않음 | 16 |

체크 표시(☑)는 직접 대응 기능의 코드 확인을 나타냅니다.

## 쉐도잉·듣기·말하기

| 체크 | 논문 | 구현 상태와 차이 | 코드 근거 |
| --- | --- | --- | --- |
| ☐ 부분 | 1. [Effects of Oral Corrective Feedback on Grammatical Accuracy in L2 Speaking](https://doi.org/10.1177/13621688261499464) | 발화 피드백과 정답 설명 경로가 있다. 발화의 문법 오류를 교정하는 전용 흐름은 확인되지 않았다. | [Q](#근거-q), [C](#근거-c) |
| ☑ 구현 | 2. [Task Repetition and L2 Oral Performance](https://doi.org/10.1016/j.system.2025.103868) | 훈련에서 같은 문장·구간을 다시 재생하고 반복 발화할 수 있다. 새 과제 전이 측정은 별도다. | [S](#근거-s), [P](#근거-p) |
| ☑ 구현 | 3. [A Systematic Review of Research on the Use of Shadowing for Second Language Pronunciation Teaching](https://doi.org/10.1080/29984475.2025.2546827) | 음원을 듣고 같은 문장을 따라 말하는 쉐도잉과 의미 덩어리별 쉐도잉 경로가 있다. 강세·리듬·억양별 학습 전후 효과는 검증 범위 밖이다. | [S](#근거-s), [H](#근거-h) |
| ☐ 부분 | 4. [Developing a New Shadowing Procedure for Listening Vocabulary: Selective Shadowing](https://eric.ed.gov/?id=EJ1499392) | 의미 덩어리 단위 쉐도잉이 있다. 듣는 도중 특정 어휘만 골라 따라 말하는 논문 절차는 확인되지 않았다. | [H](#근거-h) |

## 어휘·문법·표현 습득

| 체크 | 논문 | 구현 상태와 차이 | 코드 근거 |
| --- | --- | --- | --- |
| ☐ 부분 | 5. [Processing Instruction in English as a Foreign Language Context](https://doi.org/10.1007/s43545-026-01787-w) | 문장 훈련과 콘텐츠 퀴즈에서 문맥과 정답 설명을 볼 수 있다. 문법 단서에 초점을 둔 별도의 입력 처리 훈련은 확인되지 않았다. | [S](#근거-s), [Q](#근거-q) |
| ☐ 부분 | 6. [Effects of Spacing on the Acquisition of Explicit and Implicit Vocabulary Knowledge](https://doi.org/10.14746/ssllt.49487) | 학습 신호에 따른 복습 시점이 있다. 명시적 어휘 회상과 암묵적 의미 처리를 구분해 측정하지는 않는다. | [M](#근거-m), [R](#근거-r) |
| ☐ 부분 | 7. [Optimizing the Effectiveness of Captioned Viewing for Incidental Second Language Vocabulary Learning](https://doi.org/10.1002/tesq.70081) | 원문과 번역을 음성과 함께 제시할 수 있다. 영상 자막의 표시 조건과 반복 횟수를 조절하는 실험 방식은 확인되지 않았다. | [P](#근거-p), [B](#근거-b) |
| ☑ 구현 | 8. [The Effects of Audiovisual Input on Second Language Learning](https://doi.org/10.1017/S0272263126101612) | 문장 텍스트와 음성을 같은 학습 단위에서 재생한다. 이 점검은 영상 전체에 대한 학습 효과 평가를 포함하지 않는다. | [P](#근거-p), [B](#근거-b) |
| ☐ 미확인 | 9. [Revisiting the Effects of Phonological Short-Term Memory on Second Language Vocabulary Acquisition](https://doi.org/10.1075/itl.25009.kur) | 외국어 음성을 반복해 들을 수 있지만, 음운 단기기억 용량을 평가하거나 그 점수에 따라 어휘 훈련을 조정하는 경로는 확인되지 않았다. | [P](#근거-p) |
| ☐ 부분 | 10. [Incidental Vocabulary Acquisition Through Captioned Viewing](https://eric.ed.gov/?id=EJ1489062) | 음성과 텍스트를 함께 사용하지만 자막을 보며 의도하지 않은 어휘 습득을 확인하는 별도 모드는 확인되지 않았다. | [P](#근거-p), [B](#근거-b) |
| ☐ 부분 | 11. [Cumulative Testing for L2 Vocabulary Learning](https://doi.org/10.1002/tesq.3391) | 재검토할 항목을 퀴즈로 다시 풀 수 있다. 신규 어휘에 과거 어휘를 누적 혼합하는 시험 규칙은 확인되지 않았다. | [Q](#근거-q), [R](#근거-r) |
| ☑ 구현 | 12. [The Effects of Spaced Practice on Second Language Learning](https://doi.org/10.1111/lang.12479) | 학습 신호를 저장하고 다음 복습 시점이 된 항목을 다시 열 수 있다. 해당 메타분석과 동일한 스케줄은 아니다. | [M](#근거-m), [R](#근거-r) |

## 뇌신경과학과 기억

| 체크 | 논문 | 구현 상태와 차이 | 코드 근거 |
| --- | --- | --- | --- |
| ☐ 부분 | 13. [The what, how and where of statistical learning](https://doi.org/10.1038/s41583-026-01100-x) | 의미 덩어리 단위 반복 발화가 있다. 다음 요소를 예측하게 하고 예측 정확도를 측정하는 흐름은 확인되지 않았다. | [H](#근거-h) |
| ☐ 배경 | 14. [The Intersection of Synaptic Plasticity and Engram](https://doi.org/10.5607/en26001) | 시냅스 가소성은 연구 배경이다. 앱은 시도 결과를 기록하며 기억 회로의 변화를 측정하지 않는다. | [A](#근거-a) |
| ☐ 배경 | 15. [Sleep and Memory: Consolidation, Updating, and State-Dependent Control](https://doi.org/10.1007/s11910-026-01534-x) | 복습 알림과 일정이 있다. 수면 정보를 읽거나 수면에 맞춰 기억 공고화를 측정하는 경로는 확인되지 않았다. | [N](#근거-n), [M](#근거-m) |
| ☐ 배경 | 16. [Hippocampal–Cortical Circuits and Memory](https://doi.org/10.1177/10738584261469147) | 발화 시도와 복습 기록은 행동 데이터다. 해마와 피질의 상호작용을 수집하거나 분석하는 기능은 확인되지 않았다. | [A](#근거-a) |
| ☐ 배경 | 17. [Engram Synapses and Synapse Dynamics in Memory Processing](https://doi.org/10.1111/jnc.70404) | 정답·발화 결과는 저장된다. 시냅스 변화에 대한 생리학적 측정은 확인되지 않았다. | [A](#근거-a) |
| ☐ 배경 | 18. [Astroengrams: Rethinking the Cellular Substrate for Memory](https://doi.org/10.1038/s41583-025-01012-2) | 기억 예측은 이용 기록 기반이다. 별아교세포 활동이나 세포 수준의 기억 상태는 모델링하지 않는다. | [M](#근거-m) |
| ☐ 부분 | 19. [The Cognitive Neuroscience of Memory Representations](https://doi.org/10.1016/j.neubiorev.2025.106417) | 표현을 다시 말하거나 퀴즈로 인출하는 동작은 제공된다. 신경 수준의 기억 재구성은 평가하지 않는다. | [S](#근거-s), [Q](#근거-q) |
| ☐ 배경 | 20. [Long-Term Memory Engrams From Development to Adulthood](https://doi.org/10.1002/hipo.70032) | 장기 학습 기록과 복습 우선순위가 있다. 발달 단계별 신경회로나 장기기억의 성장 변화를 추정하지 않는다. | [M](#근거-m) |
| ☐ 배경 | 21. [Engram and Behavior: How Memory Is Stored in the Brain](https://doi.org/10.1016/j.nlm.2025.108047) | 발화 행동을 시도 기록으로 저장한다. 특정 기억 흔적을 활성화하거나 그 활성과 행동을 비교하지 않는다. | [A](#근거-a) |

## 기억과 학습 효율

| 체크 | 논문 | 구현 상태와 차이 | 코드 근거 |
| --- | --- | --- | --- |
| ☐ 부분 | 22. [A Meta-Analysis of the Effectiveness and Boundary Conditions of Retrieval Practice, Distributed Practice, and Interleaved Practice](https://doi.org/10.1007/s10648-026-10225-5) | 회상 퀴즈와 간격 복습을 확인했다. 독립 학습 유형을 설계에 따라 교차 배치하는 근거는 확인되지 않았다. | [Q](#근거-q), [M](#근거-m) |
| ☐ 미확인 | 23. [The Asymmetry of Working Memory Training Transfer](https://doi.org/10.3758/s13423-026-02994-5) | 일반 작업기억 과제나 훈련 효과가 다른 과제로 전이되는지를 측정하는 경로는 확인되지 않았다. | [Q](#근거-q), [A](#근거-a) |
| ☑ 구현 | 24. [Neural Correlates of Retrieval Practice with Feedback in Foreign Vocabulary Learning](https://doi.org/10.1016/j.bandl.2026.105765) | 콘텐츠 퀴즈로 정답을 떠올리고 피드백을 확인할 수 있다. 뇌 활성은 수집하지 않는다. | [Q](#근거-q) |
| ☐ 미확인 | 25. [Meta-analysis of Computerised Working Memory Training](https://doi.org/10.1038/s41746-026-02478-9) | 앱에서 다루는 것은 언어 훈련이다. 전용 작업기억 훈련이나 전후 신경영상 측정은 확인되지 않았다. | [Q](#근거-q), [A](#근거-a) |
| ☐ 미확인 | 26. [The Method of Loci in the Context of Psychological Research](https://doi.org/10.1111/bjop.12799) | 장소와 이동 경로에 기억할 항목을 배치하는 공간 연상 기능은 확인되지 않았다. | [Q](#근거-q) |
| ☑ 구현 | 27. [Testing (Quizzing) Boosts Classroom Learning](https://doi.org/10.1037/bul0000309) | 콘텐츠 단위로 퀴즈를 풀고 정답 및 결과를 확인하는 경로가 있다. | [Q](#근거-q) |
| ☑ 구현 | 28. [Retrieval Practice Consistently Benefits Student Learning](https://doi.org/10.1007/s10648-021-09595-9) | 훈련 콘텐츠와 별도로 복습 퀴즈를 열어 표현을 다시 인출한다. 교실 수업 적용 효과를 검증한 것은 아니다. | [Q](#근거-q), [R](#근거-r) |
| ☐ 부분 | 29. [A Meta-Analysis of Ten Learning Techniques](https://doi.org/10.3389/feduc.2021.581216) | 대표 전략 중 퀴즈와 간격 복습을 구현한다. 논문의 10개 학습법 전체를 제공하거나 비교하는 기능은 확인되지 않았다. | [Q](#근거-q), [M](#근거-m) |
| ☑ 구현 | 30. [Improving Students' Learning With Effective Learning Techniques](https://doi.org/10.1177/1529100612453266) | 연습 시험에 해당하는 콘텐츠 퀴즈와 다음 복습 시점 계산이 있다. | [Q](#근거-q), [M](#근거-m) |

## 수면·스트레스·운동과 기억

| 체크 | 논문 | 구현 상태와 차이 | 코드 근거 |
| --- | --- | --- | --- |
| ☐ 배경 | 31. [Baseline Cortisol Level Moderated the Effect of Stress on Associative Memory](https://doi.org/10.1016/j.nlm.2026.108219) | 학습 수행 기록은 이용하지만 코르티솔이나 급성 스트레스 측정은 확인되지 않았다. | [A](#근거-a) |
| ☐ 배경 | 32. [The Role of Sleep in Strengthening Face Learning and Memory Consolidation](https://pubmed.ncbi.nlm.nih.gov/42380545/) | 수면 전후 얼굴 기억을 측정하거나 그 결과로 훈련을 조정하지 않는다. | [N](#근거-n), [M](#근거-m) |
| ☐ 배경 | 33. [Effectiveness of Exercise for Improving Cognition, Memory and Executive Function](https://doi.org/10.1136/bjsports-2024-108589) | 운동과 별개로 언어 훈련을 제공한다. 운동량과 인지 수행을 연동하는 경로는 확인되지 않았다. | [A](#근거-a) |
| ☐ 배경 | 34. [The Effects of Acute Stress on Episodic Memory](https://doi.org/10.1037/bul0000100) | 학습 시도는 기록한다. 스트레스 발생 시점 또는 스트레스와 기억의 상관을 수집하는 경로는 확인되지 않았다. | [A](#근거-a) |

## 언어 습득과 뇌

| 체크 | 논문 | 구현 상태와 차이 | 코드 근거 |
| --- | --- | --- | --- |
| ☐ 배경 | 35. [A Language Network in the Individualized Functional Connectomes of 1199 Human Brains](https://doi.org/10.1038/s41467-026-75745-8) | 학습 기록으로 개인화할 수 있지만 개인별 뇌 기능 연결망은 입력으로 쓰지 않는다. | [M](#근거-m) |
| ☐ 배경 | 36. [Neuroplasticity in Adult Second Language Learning](https://doi.org/10.3389/fnhum.2026.1824559) | 성인이 제2언어 훈련을 이용할 수 있다. 학습에 따른 뇌 구조와 기능의 변화를 측정하지 않는다. | [S](#근거-s) |
| ☐ 미확인 | 37. [Bilingual Education and Cognitive Control](https://doi.org/10.1016/j.tine.2026.100297) | 복수 언어 관련 훈련을 제공하지만 이중언어 교육과 인지 제어를 연결해 측정하는 경로는 확인되지 않았다. | [P](#근거-p), [Q](#근거-q) |
| ☐ 배경 | 38. [Brain Structural Networks Underlying Language](https://doi.org/10.1152/physrev.00004.2025) | 음성·문장 훈련을 제공한다. 뇌 백질 연결이나 구조 변화는 수집하지 않는다. | [P](#근거-p) |
| ☐ 부분 | 39. [The Role of Memory and Instruction in the Acquisition of Vocabulary and Grammar](https://doi.org/10.1016/j.jml.2025.104660) | 어휘와 대화 문장으로 훈련하고 퀴즈를 풀 수 있다. 서술기억·절차기억을 따로 추정해 문법 지도를 바꾸는 경로는 확인되지 않았다. | [P](#근거-p), [Q](#근거-q) |
| ☐ 배경 | 40. [The Language Network as a Natural Kind Within the Broader Landscape of the Human Brain](https://doi.org/10.1038/s41583-024-00802-4) | 듣기·따라 말하기를 제공하지만 개인의 언어 네트워크를 물리적으로 식별하거나 분석하지 않는다. | [S](#근거-s) |
| ☑ 구현 | 41. [Language Is Primarily a Tool for Communication Rather Than Thought](https://doi.org/10.1038/s41586-024-07522-w) | 대화 대사를 듣고 말하는 리허설 콘텐츠가 있다. 연구의 언어 기능 가설을 측정하는 기능은 아니다. | [P](#근거-p), [S](#근거-s) |
| ☐ 부분 | 42. [Language in Brains, Minds, and Machines](https://doi.org/10.1146/annurev-neuro-120623-101142) | 학습 에이전트가 언어 모델을 활용하는 코드 경로가 있다. 모델과 사람의 언어 처리 결과를 비교하는 연구 기능은 확인되지 않았다. | [C](#근거-c), [L](#근거-l) |
| ☐ 배경 | 43. [A Critical Period for Second Language Acquisition](https://doi.org/10.1016/j.cognition.2018.04.007) | 연령에 따른 문법 습득 능력을 추정하거나 결정적 시기에 맞춰 훈련을 달리 제공하는 경로는 확인되지 않았다. | [M](#근거-m), [Q](#근거-q) |

## AI와 언어 학습

| 체크 | 논문 | 구현 상태와 차이 | 코드 근거 |
| --- | --- | --- | --- |
| ☐ 부분 | 44. [Human Tutoring, Generative AI Tutoring and Independent Internet Search](https://doi.org/10.1111/bjet.70100) | AI 에이전트의 안내 경로가 있다. 인간 튜터와 독립 검색을 함께 배정하는 비교 실험은 확인되지 않았다. | [C](#근거-c), [L](#근거-l) |
| ☐ 부분 | 45. [When Does GenAI Work for L2 Learning?](https://doi.org/10.1002/rev3.70252) | AI 도움과 훈련·복습을 제공한다. AI 사용 전후의 인과효과를 분리하는 대조 실험은 확인되지 않았다. | [C](#근거-c), [R](#근거-r) |
| ☐ 부분 | 46. [Effects of Speech-enabled LLM-based Chatbots on L2 Learning Outcomes](https://doi.org/10.1515/iral-2026-0172) | 학습 에이전트 대화와 쉐도잉 음성 입력 경로는 확인했다. 실시간 양방향 음성 LLM 챗봇은 이 코드에서 확인되지 않았다. | [C](#근거-c), [S](#근거-s) |
| ☐ 부분 | 47. [The Impact of Digital and Artificial Intelligence Technologies on the Improvement of Foreign Language Skills](https://doi.org/10.1002/jcal.70325) | 음성 듣기·따라 말하기와 텍스트·퀴즈를 제공한다. 네 언어 영역의 AI 효과를 각각 채점하는 흐름은 확인되지 않았다. | [P](#근거-p), [Q](#근거-q), [C](#근거-c) |
| ☐ 부분 | 48. [A Systematic Review of Emerging Technology Applications for Teaching English as a Foreign Language](https://doi.org/10.1016/j.edurev.2026.100795) | 모바일 훈련, 에이전트와 퀴즈가 있다. VR·AR 활용이나 기술별 비교 평가가 확인되지는 않았다. | [S](#근거-s), [Q](#근거-q), [C](#근거-c) |
| ☐ 부분 | 49. [A Meta-analysis of Generative AI Effects on Language Proficiency](https://doi.org/10.1007/s10791-026-10015-1) | AI 에이전트와 언어 학습 콘텐츠가 있다. 논문이 비교한 쓰기·말하기·어휘 성취도 전반의 측정은 확인되지 않았다. | [C](#근거-c), [Q](#근거-q), [R](#근거-r) |
| ☐ 부분 | 50. [Working Memory in Technology-enhanced Language Learning](https://doi.org/10.3389/fpsyg.2026.1758104) | 문장을 의미 단위로 잘라 훈련할 수 있다. 작업기억의 용량을 측정해 개인별 인지부하를 조정하지는 않는다. | [H](#근거-h) |
| ☐ 부분 | 51. [Unveiling the Effects of GenAI on Motivation of Learning English](https://doi.org/10.1016/j.edurev.2025.100744) | 학습 에이전트와 복습 알림이 있다. 동기와 자기효능감의 변화는 측정하지 않는다. | [C](#근거-c), [N](#근거-n) |
| ☐ 부분 | 52. [AI Tutoring Outperforms In-class Active Learning](https://doi.org/10.1038/s41598-025-97652-6) | 개인 학습 도움을 제공하는 에이전트가 있다. 물리 교육 및 교실 활동과 비교하는 실험은 앱 범위 밖이다. | [C](#근거-c), [L](#근거-l) |

## 기억 예측과 복습 일정

| 체크 | 논문 | 구현 상태와 차이 | 코드 근거 |
| --- | --- | --- | --- |
| ☑ 구현 | 53. [Adaptive Spaced-repetition Training, Working Memory, and Long-term Recall](https://doi.org/10.1016/j.lmot.2026.102310) | 실패·회상·안정성·난이도에 따라 다음 복습 시점을 계산하고 앱에 노출한다. 연구와 같은 실험 및 모델 보정은 확인되지 않았다. | [M](#근거-m), [R](#근거-r) |
| ☐ 부분 | 54. [Adaptive Large Language Model Scaffolding Supports Online Programming Education](https://doi.org/10.1007/s44217-026-02172-8) | 학습 에이전트가 학습 맥락을 사용한다. 프로그래밍 학습 지원과 학습 로그를 결합하는 논문의 적응 방식은 확인되지 않았다. | [C](#근거-c), [L](#근거-l) |
| ☐ 부분 | 55. [Adaptive Learning Path Generation Using Knowledge Tracing and Reinforcement Learning](https://doi.org/10.1177/10554181261461016) | 기존 시도 기록에 따라 복습 우선순위를 정한다. 강화학습을 사용해 학습 순서를 최적화하는 경로는 확인되지 않았다. | [M](#근거-m), [R](#근거-r) |
| ☐ 부분 | 56. [Adaptive Knowledge Tracing with Dynamic Memory and Reinforcement Learning](https://doi.org/10.3390/s26061878) | 시간과 학습 결과에 따라 기억 상태를 갱신하는 휴리스틱이 있다. 강화학습 기반으로 망각 모형을 훈련하지 않는다. | [M](#근거-m) |
| ☐ 부분 | 57. [Interpretable Knowledge Tracing via Fine-grained Multi-feature Attribution](https://doi.org/10.1016/j.physa.2025.131068) | 점수와 학습 기록이 복습 상태에 반영된다. 학습자에게 특성별 모델 기여도를 설명하는 UI는 확인되지 않았다. | [M](#근거-m), [R](#근거-r) |
| ☐ 부분 | 58. [Optimizing Spaced Repetition Schedule by Capturing the Dynamics of Memory](https://ieeexplore.ieee.org/abstract/document/10059206/) | 다음 복습 시점을 산출한다. 논문의 마르코프 기억 모형과 목적함수는 확인되지 않았다. | [M](#근거-m) |
| ☐ 부분 | 59. [Enhancing Human Learning via Spaced Repetition Optimization](https://doi.org/10.1073/pnas.1815156116) | 학습 이력 기반 복습 시점이 있다. 확률적 최적제어 기반 복습 일정 계산은 확인되지 않았다. | [M](#근거-m) |

## 코드 근거

- <a id="근거-s"></a> **S · App** `application/lib/screens/training_shadowing_screen.dart` · 쉐도잉 진입, 음성 입력, 훈련 화면 조립
- <a id="근거-p"></a> **P · App** `application/lib/features/shadowing/application/study_rehearsal_playback.dart` · 리허설 대사와 재생 단위
- <a id="근거-b"></a> **B · App** `application/lib/features/shadowing/domain/bilingual_listening_pair.dart` · 원문·번역 듣기 단위
- <a id="근거-h"></a> **H · App** `application/lib/features/shadowing/domain/server_meaning_chunk_shadow_plan.dart` · 의미 덩어리별 쉐도잉 계획
- <a id="근거-q"></a> **Q · App** `application/lib/screens/content_quiz_training_screen.dart` · 퀴즈, 답안 제출과 정답·결과 표시
- <a id="근거-a"></a> **A · Server** `functions/utils/learning_attempt_store.py` · 학습 시도와 신호 기록
- <a id="근거-m"></a> **M · Server** `functions/utils/learning_attempt_store.py` · reduce_learning_state의 heuristic_memory_v1 및 dueAt 계산
- <a id="근거-r"></a> **R · App** `application/lib/features/learning_coach/learning_agent_controller.dart` · 복습 대상 진입, 퀴즈 전환 및 진행 처리
- <a id="근거-n"></a> **N · App** `application/lib/screens/review_reminder_management_screen.dart` · 복습 알림 관리
- <a id="근거-c"></a> **C · App** `application/lib/features/learning_coach/learning_agent_api.dart` · 학습 에이전트 API 연결
- <a id="근거-l"></a> **L · Server** `functions/utils/learning_agent_provider.py` · 학습 에이전트의 언어 모델 연동

## 연구 연계 훈련의 작업 목표와 완료 기준

| 논문 번호와 작업 목표 | 재사용할 기능과 작업 범위 | 완료 기준 | 현재 상태 |
| --- | --- | --- | --- |
| 9 · 음운 단기기억 | 글자 없이 단어를 듣고 바로 말합니다. 복습할 때는 뜻만 듣고 같은 단어를 떠올립니다. 첫 회차의 훈련 기록에서도 복습을 엽니다. | 단어 재생 전 마이크 권한을 확인하고 재생이 끝나면 바로 녹음합니다. 복습 예정 시각이 지나면 같은 단어·콘텐츠 버전을 사용하고, 중간에 나갔다 돌아와도 접수된 답안부터 이어갑니다. 두 회차 결과를 각각 저장·조회합니다. | App·Server 회귀 검증 통과. 실제 Android 두 회차와 Flutter Web 연결 검증 대기 |
| 23 · 새 상황에서의 표현 사용 | 단어장 퀴즈와 회화 보조 자료를 연결합니다. 새 장면·역할·앞 대사를 제시하고 상황에 맞는 여러 답을 허용합니다. | 처음 보는 장면에서 말로 응답합니다. 예시와 다른 적절한 표현을 인정하고, 원문 회상과 상황 응답을 각각 평가하고 저장·재열기합니다. | 회화 생성 진입점·결과 분리 구현. 생성 대상 단어장의 실제 음성 답변과 결과 재열기 검증 대기 |
| 25 · 작업기억 순서 재현 | 말하기 퀴즈의 재생과 음성 응답을 사용합니다. 짧은 표현 묶음을 듣고 같은 순서로 말합니다. | 표현을 모두 맞히고 순서만 바꿔 말했을 때, 응답 직후 표현 수와 순서 결과를 따로 확인하고 다음으로 진행합니다. 회차 저장·재열기 후 두 결과를 다시 확인합니다. | Android에서 실제 녹음 경로를 통한 제출·저장·재열기, Flutter Web에서 앱 안내 확인. 두 표현을 모두 인식한 역순 답안은 검증 대기 |
| 26 · 공간 연상 복습 | 훈련 목록 항목에 장소를 붙이고, 단서만 먼저 보여준 뒤 연결된 훈련을 엽니다. | 두 장소 단서를 편집·저장한 뒤 다시 열어 순서와 연결된 훈련이 유지되는지 확인합니다. | Android 실제 앱과 관리형 Windows Chrome Flutter Web 검증 통과 |
| 37 · 이중언어 전환 | 영어·한국어 원문과 뜻을 사용해 문항마다 응답 언어를 바꿉니다. | 같은 뜻을 지정 언어와 다른 언어로 각각 말합니다. 언어 사용과 의미 전달 결과를 구분해 저장·재열기합니다. | 고정 음성 모델의 영어·한국어 인식과 Flutter Web 앱 안내 확인. 실제 Android 답안 저장·재열기 검증 대기 |

### 공통 연결과 검증

- 복습은 원래 학습 항목과 콘텐츠 버전에 연결합니다. 새 문항과 채점 기준은 새 회차에 적용하며 저장된 원문·문항·학습 기록을 보존합니다.
- 즉시 따라 말하기, 힌트 없는 회상, 새 상황에서의 사용은 각각 평가 목적이 다릅니다. 결과는 실제로 수행한 과제에 맞춰 기록합니다.
- 기존 말하기 퀴즈의 녹음 경로는 네이티브 앱에서 사용할 수 있습니다. Flutter Web 음성 입력 연결과 실제 지원 여부는 별도로 확인합니다.
- 구현 검증은 Android 실제 앱에서 시작 → 수행 → 결과 확인 → 저장 → 재열기와 재시도를 확인한 뒤 영향받는 Flutter Web 경로를 점검합니다. 재시도에서 동일 시도가 중복 기록되지 않는지도 확인합니다.
- 최초 REA 점검은 App `6d90478bbdba0ca29db88a4994fa91f279692099`의 말하기 퀴즈 화면과 Server `685ae29795a239ee76b4cb2692629ca1e7ae685c`의 학습 기록·복습 계산을 대상으로 했습니다. Dart 오류·경고 0건, 정보성 진단 12건이며 Python 구문 분석은 통과했습니다. 아래에 이후 구현과 실제 기기 검증 기록을 남깁니다.

### 공간 연상 복습 구현 검증

훈련 목록 항목에서 장소 단서를 편집하고 기존 목록 저장으로 보존합니다. 단서 복습을 열면
저장된 순서대로 장소만 보이며, 장소를 선택하면 연결된 기존 훈련에서 표현을 다시 확인할 수
있습니다. 단서를 추가해도 콘텐츠 원문과 콘텐츠 버전은 그대로 사용합니다.

- App `10d8e6c6bac185fe99b00f6d405caaa59bdf115e`. 장소 단서와 기존 재생 계약을 포함한 Flutter 테스트 13개 통과.
- Server `51f07f681586d0abf2404b63401a87bd3886af4c`. 훈련 목록 API 테스트 39개 통과. 저장 후 재조회에서 두 단서의 배치·버전·순서가 유지됐고 동일 요청 재시도에서 저장 개정 번호가 증가하지 않았습니다.
- Galaxy A57 `emulator-5574`의 Android 실행 `e5997d6a-26fd-42a4-ab10-b8990872bc67`. 등록 무료 역할로 두 장소 단서를 편집·저장하고 목록을 닫았다가 다시 열었습니다. 복습 화면에 두 장소만 표시됐으며 두 번째 장소를 선택하자 연결된 리허설이 열렸습니다.
- Flutter Web의 동일 App 커밋 빌드는 171.81초에 통과했습니다. 관리형 Windows Chrome에서 staging 무료 역할을 확인하고, 해당 로컬 산출물을 전용 검증 탭에서 실행했습니다. Android에서 저장한 두 장소가 같은 순서로 표시됐고 두 번째 장소가 연결된 리허설을 열었습니다. 공개 배포는 실행하지 않았습니다.

### 새 상황에서의 표현 사용 구현 검증

지원되는 단어장의 퀴즈 설정에 새 회화를 만들고 말로 답하는 진입점을 연결했습니다.
기존 보조 자료 생성과 사용량 확인을 사용하며, 저장에 성공한 자료로 별도 말하기 회차를 시작합니다.
자료 생성 후 재시도나 사용량 복구를 거쳐도 사용자가 선택한 말하기 방식으로 이어집니다.

완료 응답은 저장된 말하기 문항과 각 문항의 마지막 제출을 읽어 연습 표현 회상과
상황 응답의 평가 문항 수 및 성공 문항 수를 따로 보여줍니다. 평가되지 않은 답변은
실패로 합산하지 않습니다. 기존 회차는 그대로 두고 완료 결과를 계산합니다.

- App `57607e43ae8b6389e27a5d9c65cc1019b2c7af19`. 관련 Flutter 테스트 14개 통과.
- Server `a6756c7eaddf720c588a7f35118f756ad13cc9a5`. 채점·재시도·회화 보조 자료 관련 Python 테스트 66개 통과.
- 위 커밋에서 REA로 App `content_quiz_training_screen.dart`와 Server `quiz_learning_feedback.py`를 재확인했습니다. Dart 오류·경고 0건과 정보성 진단 12건, Python 구문 오류 0건입니다.
- 같은 Server 커밋의 staging Preview 요청 `4780386f-6867-48db-91d2-5921ad74d9a6`에서 빌드·리비전 준비를 통과했습니다. 공용 트래픽은 0%였습니다.
- Android Galaxy A57 실행 `7a2aff25-dd96-4e53-bd35-88f7e739962f`에서 기존 공개 단어장의 퀴즈 설정까지 열었습니다. 이 단어장에서는 새 회화 만들기 항목이 표시되지 않았습니다. 생성 대상 단어장에서 새 회화 생성 → 실제 음성 응답 → 분리된 결과 확인·재열기는 검증이 남았습니다.
- 동일 App 커밋의 Flutter Web 로컬 빌드는 통과했습니다. 웹의 말하기 연결과 결과 조회 실사용 검증은 남았습니다.

### 작업기억 순서 재현 구현 검증

지원되는 단어장과 리허설팩의 출제 방식 설정에 ‘듣고 순서대로 말하기’를 연결했습니다.
짧은 표현을 두 개씩 들려준 뒤 음성으로 답합니다. 두 표현을 모두 말하고 순서를 바꾸면
표현을 맞힌 수는 2개, 순서까지 맞힌 묶음은 0개로 표시됩니다. 결과는 기존 퀴즈 회차에
저장하며 재열기와 동일 답안 재전송에서 같은 결과를 유지합니다.

- App `e11fd6c12ad1203937d100c6b5109751cc5ff921`. 음성 안내 순서·응답 형식·결과 표시를 포함한 Flutter 테스트 82개 통과.
- Server `f24dfbe80a34869fa80e3f6c3feed2dd4e6759c5`. 정순·역순·표현 일부 응답과 저장·재열기·중복 방지를 포함한 Python 테스트 126개 통과.
- Server Preview `b277dab1-2de6-4ed7-8553-c87d29228cb2`에서 해당 SHA·리비전·공용 트래픽 0%를 확인했습니다.
- Galaxy A57 실행 `b88c45bb-7e78-402a-b9b3-62f875c124e4`에서 무료 역할로 미검토 원문 리허설팩을 열었습니다. 일반 문제 준비 화면에서 순서 재현 과제로 진입할 수 없었습니다.
- App `2e939efbc1a0f84082bf05f6362a4b60521322d5`에 문제 준비 화면에서 순서 재현을 직접 열 수 있도록 연결했습니다. 기존 원문을 읽어 순서 재현을 시작하며 출제 검토나 Usage 차감 경로를 호출하지 않습니다. 관련 Flutter 테스트 65개 통과.
- 수정 App의 Galaxy A57 실행 `4a224f59-b385-4d1b-974d-bd36de0865d5`에서 새 버튼으로 훈련을 시작하고 기기 녹음까지 확인했습니다. 에뮬레이터 마이크에 합성 음성을 입력한 두 번의 시도에서 화면은 '다시 듣기'로 돌아갔고 답안이 남지 않았습니다. 음성 인식부터 결과 저장·재열기까지의 검증은 남았습니다.
- Galaxy A57 실행 `a40cdb12-28b6-4910-9ae9-3d7f4c4d6c6f`에서 무료 플랜과 기존 순서 재현 회차 진입, 실제 Android 녹음을 확인했습니다. 합성 마이크 요청은 실패했고, 기기 연결이 끊긴 뒤 소스 변경 검사도 실패했습니다. 이후 Galaxy A57 재시작은 Windows WHPX 초기화 오류로 종료됐습니다. 이 실행에서 답안이나 점수 저장은 확인하지 못했습니다.
- 관리형 Windows Chrome에서 staging 무료 역할을 확인하고 App `2e939efbc1a0f84082bf05f6362a4b60521322d5`의 Flutter Web 로컬 산출물을 검사했습니다. 제작 목록의 같은 리허설팩에서 퀴즈 모드를 열고 ‘듣고 순서대로 말하기’를 선택하자 App Store와 Google Play가 표시됐습니다.
- App `d2cad333a5879808bd1fd413e287d6c9ee7fd5db`에서 문항별 결과도 맞힌 표현 수와 순서 일치로 나눠 표시합니다. 순서가 다르면 들려준 순서를 보여주고 사용자가 확인한 뒤 다음으로 넘어갑니다. 역순 답안의 응답 화면과 완료 요약을 확인한 테스트를 포함해 관련 Flutter 테스트 57개가 통과했습니다.
- 같은 App SHA와 Server Preview `c0425520-3f41-41b3-8c3d-5007c558abe1`로 Galaxy A57 실행 `e3fa816b-41f6-4c76-a8b8-d096361dcc35`에서 순서 재현을 수행했습니다. 합성 음성을 에뮬레이터 마이크로 공급해 Android의 실제 녹음·인식과 답안 제출을 거쳤습니다. 처음 소리가 감지된 시점은 녹음 종료 약 1.9초 전이었고 일부만 인식됐습니다. 문항 결과의 표현 0/2와 순서 불일치, 완료 요약 및 훈련 기록 재열기의 표현 0/2와 순서 0/1을 확인했습니다. 다음 회차 시작 전에 기기 연결이 끊겼으므로 두 표현을 모두 인식한 역순 답안 검증은 남았습니다.

### 음운 단기기억 구현 검증

즉시 발화에서는 단어장 음원을 들려주고, 지연 인출에서는 같은 단어의 뜻을 들려줍니다.
첫 회차를 마치면 기존 복습 간격에 따라 다음 복습 시각을 저장합니다. 지연 인출은
첫 회차의 단어·콘텐츠 버전을 사용하며, 다시 열면 이미 만든 회차를 복원합니다.

- Server `d8ff31db4c5ced9da6fdf7593a595ecd02568abf`. 합성 검증에서 복습 시각 전 요청과 다른 원문 요청을 거절했습니다. 시각이 지난 뒤에는 같은 단어의 뜻을 제시하고 두 회차의 결과를 따로 읽었습니다. 같은 첫 회차에서 지연 인출을 다시 요청했을 때 기존 회차가 반환됐습니다.
- App `22539263f8594b104b54d94578ca69fab484fddb`에 두 단계의 과제 시작, 복습 예정 시각, 훈련 기록의 결과 표시를 연결했습니다. Server `b4d9b704fe1b71003d8260c635e993ca9cc41172`는 회차를 마칠 때 결과를 저장해 두 단계의 기록을 각각 조회할 수 있게 했습니다. 순서 재현의 표현 수와 순서 점수도 훈련 기록에서 조회할 수 있습니다.
- 위 App 변경의 관련 Flutter 테스트 52개와 Server 테스트 86개가 통과했습니다. 등록 Android에서 두 과제의 실제 음성 응답과 복습 시각 전후의 저장·재열기를 확인한 뒤 Flutter Web의 앱 연결을 확인해야 합니다.
- 같은 Server SHA의 무트래픽 Preview `c883b16d-b718-4c7a-99ed-e0974458eff5`에서 리비전 준비와 API 스모크가 통과했습니다. Galaxy A07과 Galaxy Note20 Ultra는 Windows 가상화 초기화 오류로 부팅되지 않아 Android 앱 검증은 시작하지 못했습니다.
- 관리형 Windows Chrome에서 등록 무료 계정으로 기존 단어장의 퀴즈 모드를 열었습니다. 해당 단어장에서 재시도 안내가 표시됐으므로 두 단계 과제의 웹 연결 검증은 남았습니다.
- 훈련 기록에서 지연 인출을 다시 여는 경로를 App `9e72a4773e7d69aaab84f3439ca5e73fd9c3870f`와 Server `7aa08ef978b41f52b79849e0d222476a711d586c`에 추가했습니다. 사용자가 다른 훈련을 마친 뒤에도 첫 회차의 기록에서 복습 시각을 확인하고, 시각이 지나면 복습을 시작합니다. 정상적으로 나간 뒤 회차 유효기간 내에 돌아오면 접수된 답안부터 이어갑니다.
- 관련 Flutter 테스트 71개와 Server 테스트 81개가 통과했습니다. Server 테스트에서 예정 시각 전 시작 거절, 예정 시각 후 훈련 기록의 요청으로 시작, 동일 요청의 회차 및 결과 복원을 확인했습니다.
- App `aa15d7289bd94e951912e57107a26bb51af616e3`에 요청 응답이 끊긴 상황의 회귀 테스트를 추가했습니다. 최초 시작 요청과 조회에 같은 식별자를 사용하고, 추가 시작 요청 없이 이미 접수된 답안을 복원했습니다. 훈련 기록·회차 재개 관련 Flutter 테스트 19개가 통과했습니다.
- Server `7aa08ef978b41f52b79849e0d222476a711d586c`의 무트래픽 Preview `c0425520-3f41-41b3-8c3d-5007c558abe1`에서 빌드, 해당 리비전의 시작 상태, 공개 API 스모크를 확인했습니다. App `aa15d7289bd94e951912e57107a26bb51af616e3`의 Flutter Web 로컬 빌드는 294.34초에 통과했습니다. 훈련 기록에서 실제 음성 복습을 열어 두 회차의 결과를 읽는 검증은 남았습니다.
- 같은 Flutter Web 산출물을 관리형 Windows Chrome에서 실행해 등록 무료 역할을 확인했습니다. 해당 단어장의 일반 선택형 퀴즈 준비 요청이 공용 staging API에서 HTTP 400을 받았고 화면에는 재시도 안내가 표시됐습니다. 요청에 콘텐츠 버전과 연구 연계 퀴즈 정보가 들어 있지 않았습니다. 이 요청의 거절 원인 및 정확한 원문 버전을 가진 단어장에서 두 단계 과제를 열 수 있는지는 확인이 남았습니다.
- 등록 무료 역할로 응답에 다음 페이지가 없는 제작 목록을 읽었습니다. 목록의 단어장은 한 개였고, 위 단어장에는 제작 원문 버전 참조가 없었습니다. 이 자료로는 정확한 원문 버전이 필요한 두 단계 과제를 검증할 수 없었습니다.
- 관리형 Windows Chrome의 staging 공개 홈피드에서 읽은 콘텐츠 10건 중 단어장은 4건이었고, 제작 원문 버전 참조가 있는 단어장은 없었습니다. 두 단계 과제를 실제로 수행할 검증 자료는 확보하지 못했습니다.
- App `0018184500cac28f756c94359068fdc8252e91e1`에서 단어 재생 전에 마이크 권한을 확인하고 재생이 끝나면 바로 녹음합니다. 관련 Flutter 테스트 56개가 통과했습니다. 추가 테스트는 재생 전에 권한을 확인하는지, 단어가 화면에 표시되지 않는지, 재생이 끝날 때 생각하기 대기 없이 녹음을 시작하는지를 확인합니다. REA의 Dart 오류·경고는 0건입니다. Galaxy S26도 Windows WHPX 초기화 오류로 부팅되지 않아 실제 기기 검증은 남았습니다.

### 이중언어 전환 구현 검증

영어와 한국어로 번갈아 답하도록 안내합니다. 지정 언어와 다른 언어로 단서를 들려주며,
기기에서 인식한 언어와 저장된 뜻을 기준으로 언어 사용과 의미 전달을 각각 판단합니다.
저장된 표현과 다른 답의 뜻을 확인하기 어려우면 의미는 미평가로 표시합니다.

- Server `e4a552d42f1244626331b7fd88a2e445d78024f3`의 관련 테스트 115개가 통과했습니다. 뜻이 맞고 언어가 다른 경우, 언어가 맞고 뜻을 확인할 수 없는 경우, 같은 답 제출 재시도와 결과 저장을 확인했습니다.
- App `b114eeb8658414ebcf4d0f8c7748619c2dc6ea46`의 Flutter 테스트 100개가 통과했고 로컬 모델 준비가 필요한 기존 검증 2개는 건너뛰었습니다. 화면의 응답 언어 안내, 실제 녹음에서의 영어·한국어 인식, 결과 저장·재열기를 등록 Android에서 확인해야 합니다.
- 같은 App SHA의 정확한 음성 모델에 영어·한국어 합성 샘플을 입력했습니다. Linux 로컬 실행에서 언어 식별과 각 답변의 주요 단어 인식을 확인했습니다.
- Flutter Web의 동일 App 산출물을 관리형 Windows Chrome에서 등록 무료 계정으로 검증했습니다. 리허설팩의 퀴즈 모드에서 이중언어 전환 과제를 선택하면 App Store와 Google Play 안내가 표시됐습니다.
- Server `e4a552d42f1244626331b7fd88a2e445d78024f3`의 무트래픽 Preview `71b36bec-3aaa-47d3-a808-68f2f6fd2fc5`는 해당 리비전 확인과 API 스모크를 통과했습니다. Android에서 실제 말하기를 끝낸 뒤 기록에 두 결과가 유지되는지 확인해야 합니다.

### 서버 API 후속 검증

아래 결과는 로컬 HTTP 테스트로 확인했습니다. 원격 스테이징 계정, 실제 음성 입력, 실제
AI Usage 정산은 앞 절의 검증 기록을 기준으로 판단합니다. 앱 화면 변경은 화면별 합의 후 적용합니다.

| 과제 | API에서 확인한 동작 |
| --- | --- |
| 음운 단기기억 | 예정 시각 전, 다른 단어·버전, 일반 학습과 자동 테스트를 교차한 요청을 거절합니다. 일치하는 요청은 같은 복습 회차를 재사용하고, 즉시 발화와 지연 인출의 결과가 기록 API에 각각 남습니다. |
| 새 상황에서의 표현 사용 | 예시와 다른 적절한 말하기 응답을 인정합니다. 원문 회상과 새 상황 응답의 결과를 각각 저장·조회합니다. 동일 제출과 완료 요청을 반복해도 평가 호출과 Usage 정산은 한 번씩만 실행됩니다. |
| 작업기억 순서 재현 | 두 표현을 역순으로 답하면 표현 2개와 순서 불일치를 각각 반환하고, 완료 뒤 기록 API에서 같은 값을 읽습니다. |
| 공간 연상 복습 | 같은 콘텐츠의 서로 다른 두 항목에 붙인 장소 단서의 순서와 콘텐츠 버전을 저장·재조회합니다. 같은 저장 요청으로 버전이 한 번만 증가하고, 오래된 편집 요청이나 다른 계정의 조회로 저장된 목록이 바뀌거나 노출되지 않습니다. |
| 이중언어 전환 | 언어 사용과 뜻 전달 점수를 따로 저장·조회합니다. 과제에 필요한 문항이 부족하면 훈련을 시작할 수 없다는 응답을 반환하며 회차를 만들지 않습니다. |

- Server `1776a61fe7d339876cc22ebacca6911a724e0ccf`에서 퀴즈 생성·제출·기록 조회·AI 평가 재시도 관련 테스트 159개 통과.
- Server `2c410e9036340250576243142e9c4d454e8758e2`에서 장소 단서 HTTP 저장·조회 검증을 포함한 훈련 목록 테스트 39개 통과.
- Server `13f01776ae07a982179bec8be97af05a898f8916`에서 순서 재현과 이중언어 전환의 답안 조회와 완료 저장을 한 트랜잭션으로 처리합니다. 관련 회귀 186개가 통과했습니다. 로컬 Firestore Emulator 1.20.2의 합성 자료로 두 과제의 마지막 답안을 완료 처리 도중 접수했습니다. 최초 완료와 재요청, 훈련 기록 상세에서 같은 점수를 조회했고, 각 회차의 사용자·콘텐츠 완료 횟수가 한 번씩 증가했습니다.
- 같은 Server SHA와 로컬 Firestore Emulator에서 정확한 버전으로 발행한 합성 단어장을 사용했습니다. 즉시 발화를 완료한 뒤 기록 API가 돌려준 복습 요청은 예정 시각 전에 거절됐습니다. 테스트 시각을 예정 시각 이후로 옮기자 같은 단어·버전으로 별도 회차가 열렸고, 다시 요청하자 같은 복습 회차가 반환됐습니다. 두 결과를 각각 조회했고 학습자 완료 횟수는 총 2회였습니다.
- 같은 Server SHA와 로컬 Firestore Emulator에서 발행된 합성 단어장으로 새 회화를 만들고 말하기 회차를 열었습니다. 외부 평가와 Usage는 테스트 대역을 사용했습니다. 잔량이 부족한 첫 제출에서는 평가 호출과 답안 저장이 없었습니다. 잔량 복구 후 같은 답안을 재제출하자 예시와 다른 적절한 답변이 채점됐고, 반복 제출에도 평가·정산 요청과 답안 저장은 각 한 건이었습니다. 완료한 새 상황 응답 점수는 훈련 기록 API에서 다시 조회했습니다.
