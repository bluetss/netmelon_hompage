# 회사 홈페이지의 언어·기술 정보 갱신 기준

2026-12-15 기준으로 REA에서 앱의 스튜디오·쉐도잉·언어 설정과 서버 라우트를 분석하고 아래 파일을 대조했다. 소스에 포함된 기술을 설명하며 운영 배포 여부나 모델별 이용 권한을 보장하지 않는다.

- App 2409395a91b16cf7a613fa82faa1629dbe1e1c72의 application/lib/l10n/language_settings_panel.dart에서 훈련 언어 선택과 뜻·해설 선택이 분리된다. lib/l10n/generated/localization_policy.g.dart의 explanationLanguages가 뜻·해설 선택 기준이다. 중국어 두 표기를 나누어 76가지, 언어 75개다. 댓글의 translationLanguages와 화면 번역 목록은 이 수치의 근거가 아니다. 모든 언어 쌍에 번역이 있다는 뜻도 아니다.
- Server 0210978243495cc1a2c3dd055c72fb1797184811의 functions/content_spec/study_target_catalogue_v1.json, 앱의 lib/features/studio/models/study_language_catalogue.g.dart와 웹의 studio/src/features/studio/studyLanguageCatalogue.generated.ts를 대조한다. 영어(미국·영국), 한국어, 일본어, 태국어다.
- scripts/company-languages.mjs의 regions는 언어별 사용 지역 예시다. flag-icons 7.8.0의 4x3 SVG를 사용하며 MIT 고지는 images/language-flags/LICENSE.txt에 보존한다. 언어가 추가될 때 지역과 파일을 함께 확인한다.
- 채용 기술 목록은 scripts/company-technologies.mjs에서 두 언어로 제공한다. 앱 pubspec.yaml, native/npq_kokoro, lib/features/shadowing/domain/training_voice.dart, lib/features/studio/services/android_smolvlm_scene_description_provider.dart, 웹 studio/package.json, 서버 functions/requirements.txt와 utils/word_db.py, utils/training_shared_wire_cache.py를 기준으로 확인한다. 관리자에 게시한 기술 분야를 우선하고 없는 분야만 보완한다.
- 관리 Chrome에서 scripts/verify-company-languages.mjs로 제품 마지막 카드, 번역 언어 목록 열기와 닫기, SVG 디코딩, 채용 기술과 크리에이터 안내를 검증한다. --live는 회사 스테이징 전용이다.
