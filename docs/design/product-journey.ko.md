# 메인과 내팝퀴즈 제품소개

2026-12-17 검토. 메인의 두 카드 뒤에 제품 사용 장면을 연결하고, 제품소개에는 조작 방법과 앱·웹 차이를 싣는다. 한국어와 영어 모두 같은 순서를 쓴다.

## 공식 사이트에서 참고한 구성

| 출처 | 관찰 | 적용 |
| --- | --- | --- |
| [Discord](https://discord.com/) | 그룹 대화, 화면 공유, 함께 하는 활동을 장면별로 설명한다. | 한 장면에서 듣기, 따라 말하기, 다시 떠올리기를 연결한다. |
| [Reddit](https://redditinc.com/) | 게시, 댓글, 투표가 각각 어떤 역할을 하는지 설명한다. | 챌린지룸의 미션·퀴즈·대화와 크리에이터의 제작·공개·소통을 행동 단위로 나눈다. |
| [Snapchat](https://www.snapchat.com/) | 장소 탐색과 영상 시청처럼 사용자가 바로 해 볼 수 있는 경험을 앞에 둔다. | 포장 주문 퀴즈와 폴더블 훈련 영상 탐색를 페이지 안에서 직접 조작한다. |
| [Galaxy Z Fold8](https://www.samsung.com/us/smartphones/galaxy-z-fold8/) | 펼친 화면에서 동시에 볼 수 있는 내용을 강조한다. | 원문과 뜻을 확인하고 전체 대화에서 문장을 찾는 실제 훈련을 보여 준다. |

제품소개 첫 카드는 기기 선택 없이 영상을 나란히 표시한다. 모바일은 옆으로 넘기고, 보이지 않는 영상은 멈춘다. 동작 줄이기 설정에서는 정지 화면을 사용한다. 기종이나 계정 정보는 수집하지 않는다.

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

scripts/company-staging-design.mjs가 기존 카드 다섯 개를 한 번 구성하고 메인에서만 표시한다. 마지막 카드에서 푸터로 이동하면 설치 버튼이 헤더로 복귀한다. scripts/product-chapters.mjs는 제품소개 전용 카드 아홉 개를 관리한다. 같은 영상 URL과 언어 목록을 재사용한다. scripts/verify-product-journey.mjs는 관리 Chrome의 백그라운드 탭에서 두 경로를 순회하고 설치 버튼의 이동과 복귀, 영상 전환, 언어 안내, 영상 가로 이동, 퀴즈 재시도 및 크리에이터 연결을 확인한다.

## 스크롤 전환과 기기별 안내

메인 두 번째 카드의 쉐도잉 화면과 다음 영상의 프레임을 측정해 스크롤 위치에 따라 좌표와 너비를 보간한다. 전환 중에는 복제한 화면 한 개만 보이며 역방향으로도 동작한다. 동작 줄이기 설정에서는 바로 전환한다.

제품소개는 폴더블, 워치, 차량 오디오 순으로 시작한다. 테두리는 CSS로 그린다. 앱 30bc27de30e66692c5119c3fe849118dcfc38697의 일반 실행 화면을 녹화했다. 두 기기 모두 영어 점심 약속 대화의 쉐도잉 모드에서 문장을 이동했다. 접은 상태는 전체 화면, 펼친 상태는 기본 화면을 직접 선택했다. 앱이 화면 모드를 자동 전환하는 것은 아니다.

| 촬영 환경 | 접은 상태 | 펼친 상태 |
| --- | --- | --- |
| NPQ-iPhone-Duo 시뮬레이터 | duo · 1398×2034 | duo-open · 2853×2007 |
| Galaxy_Z_Fold8_NPQ 에뮬레이터 | fold-cover · 1248×1972 | fold · 2448×1848 |

해상도는 촬영 당시 화면 기준이다. 웹에서는 무음 MP4와 훈련 화면 WebP를 쓴다. 두 커버 영상은 각각 실제 시뮬레이터와 에뮬레이터 홈에서 내팝퀴즈 아이콘을 눌러 열려 있던 훈련으로 복귀하는 장면으로 시작한다. Duo에는 스테이징 표시와 테스트용 아이콘이 있으므로 운영 게시 전에 촬영 환경을 검토한다. 다시 접을 때는 도입부를 건너뛴다. 모든 화면에서 한 기기씩 중앙에 표시한다. 좌우 스와이프, 마우스 드래그, 방향키 또는 기기명 버튼으로 직접 전환하며 세로 이동은 페이지 스크롤에 맡긴다. 접힌 상태는 남은 세로 공간을 활용하고 펼칠 때만 양쪽 패널의 폭에 맞춰 축소한다. Duo 커버의 모서리는 [Apple 디자인 자료](https://developer.apple.com/design/resources/)를 참고한 CSS 표현이다. 영상 종료나 버튼 입력 시 오른쪽 패널을 기준으로 왼쪽 커버가 중앙 힌지를 따라 열린다. 위아래 여백을 남기고 회전각에 따라 힌지 깊이를 조절해 커버가 잘리지 않게 한다. 전환 중에만 내부 영상의 왼쪽 절반을 캔버스에 그리고, 완전히 펴지면 원본 영상 한 장으로 표시한다. 동작 줄이기 설정에서는 정지 화면을 수동으로 전환한다. 실제 하드웨어의 음성 출력과 인식 성능은 검증 대상이 아니다. Duo 홈피드 상단의 50px 넘침은 별도 수정이 필요하다.

- 앱 docs/WATCH_PLAYBACK_CONTROLS.md와 application/ios/NPQWatch를 근거로 Apple Watch의 동반 앱과 Wear OS의 시스템 미디어 제어를 구분한다. 워치 자체에서 음성을 재생한다고 안내하지 않는다. Apple Watch Series 12 시뮬레이터에서 iPhone 18 Pro의 듣기 훈련을 연결하고 simctl로 416×496 화면을 녹화했다. 휴대폰에서 재생을 제어했고, 워치에 문장과 일시정지·재생 상태가 반영되는 두 구간을 편집했다. Wear OS 5 에뮬레이터의 시스템 미디어 제어 화면을 432×432로 녹화했다. 워치에서 일시정지와 재생을 눌렀을 때 연결된 Fold8의 내팝퀴즈 MediaSession이 PLAYING → PAUSED → PLAYING으로 전환됐다. 촬영에 사용한 Pixel Watch 앱 알림 접근은 종료 직후 해제했다. Galaxy Watch 실기기에서 촬영한 영상은 아니다.
- application/lib/utils/shadowing_media_session_service.dart의 휴대폰 재생과 일반 블루투스 오디오 연결을 설명한다. 차량 전용 앱이나 잠금 상태 재생 권한을 보장하지 않는다.
- Android Automotive OS 35 에뮬레이터와 Fold8 에뮬레이터를 블루투스로 연결했다. 휴대폰의 A2DP 출력 대상과 차량 AVRCP 연결을 확인했다. 차량 Bluetooth Audio 화면에서 일시정지와 재생을 눌러 휴대폰 내팝퀴즈의 PLAYING → PAUSED → PLAYING 전환을 확인했다. 실제 녹화본에서 위아래 여백만 제거하고 1080×600 무음 영상으로 제공한다. 실차 스피커의 음질이나 Android Auto 화면 투사는 이번 검증 범위에 포함하지 않는다.
