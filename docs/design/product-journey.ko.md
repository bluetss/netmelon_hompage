# 메인과 내팝퀴즈 제품소개

2026-12-17 검토. 메인의 두 카드 뒤에 제품 사용 장면을 연결하고, 제품소개에는 조작 방법과 앱·웹 차이를 싣는다. 한국어와 영어 모두 같은 순서를 쓴다.

## 공식 사이트에서 참고한 구성

| 출처 | 관찰 | 적용 |
| --- | --- | --- |
| [Discord](https://discord.com/) | 그룹 대화, 화면 공유, 함께 하는 활동을 장면별로 설명한다. | 한 장면에서 듣기, 따라 말하기, 다시 떠올리기를 연결한다. |
| [Reddit](https://redditinc.com/) | 게시, 댓글, 투표가 각각 어떤 역할을 하는지 설명한다. | 챌린지룸의 미션·퀴즈·대화와 크리에이터의 제작·공개·소통을 행동 단위로 나눈다. |
| [Snapchat](https://www.snapchat.com/) | 장소 탐색과 영상 시청처럼 사용자가 바로 해 볼 수 있는 경험을 앞에 둔다. | 포장 주문 퀴즈와 폴더블 화면 비교를 페이지 안에서 직접 조작한다. |
| [Apple iPhone Duo](https://www.apple.com/iphone-duo/specs/) · [Samsung Galaxy Z Fold8](https://news.samsung.com/global/samsung-galaxy-z-fold8-ultra-fold8-and-flip8foldables-perfected-for-every-way-of-living) | 접힘·펼침 외형 치수를 각각 제공한다. | Duo는 84.1 또는 164.6 대 117.8, Fold8은 81.9 또는 161.4 대 123.9 비율로 프레임을 그린다. |

폰 영상은 기존 한국어 앱 녹화본이다. 옆의 대화와 기기 프레임은 설명용 구성이다. 두 기기에서 각각 촬영했다거나 전용 최적화 인증을 받았다고 표시하지 않는다. [화면 분할 신호](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/horizontal-viewport-segments)는 지원 브라우저에서만 사용한다. 창 폭과 분할 상태로 초기 펼침을 결정하며 Android는 Galaxy 예시를 먼저 보여 준다. 방문자가 직접 선택한 자세는 유지한다. 정확한 기기 이름을 요청하거나 기기 정보를 전송하지 않는다.

## 소스 근거

앱 30bc27de30e66692c5119c3fe849118dcfc38697에서 npq rea analyze --repo app 실행 후 application/lib 아래의 구현을 대조했다. 분석 대상은 2,690개 파일이다. Dart 분석에서 test/features/shadowing/widgets/training_settings_content_test.dart 255·256행에 기존 중복 인자 오류 2개가 있었다. 이번 변경은 회사 홈페이지에 한정되며 앱 실기기 검증은 포함하지 않는다.

| 주제 | 경로 및 소개 범위 |
| --- | --- |
| 화면 적응 | utils/adaptive_fold_layout.dart, utils/foldable_surface.dart의 접힘선과 영역 계산. docs/DEVICE_RUNTIME_BASELINE.md의 Duo 검증 한계 보존 |
| 재생 | features/shadowing/widgets/training_playback_controls.dart 및 training_settings_content.dart의 반복·속도, widgets/shadowing_mini_player_dock.dart의 재생·정지 |
| 시스템 플레이어 | utils/shadowing_media_session_service.dart의 Android 미디어 컨트롤과 iOS Now Playing. 다음 항목은 가능할 때만 제공하며 웹은 제외 |
| 소셜 | screens/bookmarked_content_screen.dart, screens/training_playlist_screen.dart 및 웹 진입점, features/creator_channel/creator_post_editor_screen.dart의 공개 동작 |
| 챌린지 | screens/community/challenge_room_detail_screen.dart의 미션 및 퀴즈 과제, challenge_room_conversation_screen.dart의 대화 |
| 퀴즈 | utils/quiz_training_mode.dart의 requiresAppOnPlatform 및 screens/content_quiz_training_screen.dart의 선택·서술형. 웹 예시는 로컬 선택형 한 문제만 제공 |
| 오프라인 | widgets/platform_offline_download_action.dart 및 features/offline_content/offline_content_download_action.dart의 계정·프리미엄·저장 가능 콘텐츠 확인 |
| 훈련 에이전트 | features/learning_coach/learning_agent_controller.dart의 계획과 features/studio/controllers/learning_coach_controller.dart |
| 스튜디오 | 통합 웹 7900fc3c49fff4b8254562ceb38d94c678f52805의 studio/src/features/studio/commonRehearsalCreation.ts, CommonRehearsalEditDialog.tsx |

## 유지보수

scripts/company-staging-design.mjs가 기존 카드 다섯 개를 한 번 구성하고 메인에서만 표시한다. 마지막 카드에서 푸터로 이동하면 설치 버튼이 헤더로 복귀한다. scripts/product-chapters.mjs는 제품소개 전용 카드 일곱 개를 관리한다. 같은 영상 URL과 언어 목록을 재사용한다. scripts/verify-product-journey.mjs는 관리 Chrome의 백그라운드 탭에서 두 경로를 순회하고 설치 버튼의 이동과 복귀, 영상 전환, 언어 안내, 접기·펼치기, 퀴즈 재시도 및 크리에이터 연결을 확인한다.
