// Public product stack. Recruitment-specific additions stay in the CMS.
const areas=[
 ['Mobile App','앱에서 문장을 듣고 따라 말하고, 화면을 꺼도 훈련을 이어갈 수 있게 합니다.','Build mobile shadowing and background playback.', 'Flutter, Dart, Swift, Kotlin, just_audio, audio_service'],
 ['Web Studio','웹에서 훈련하고, 스튜디오에서 원고를 대화와 퀴즈로 만듭니다.','Bring practice to the browser and turn scripts into dialogues and quizzes in Studio.', 'Flutter Web, React, TypeScript, Vite'],
 ['Speech','말소리의 시작과 끝을 감지하고, 음성을 인식하거나 문장을 읽어 주는 기능을 개발합니다.','Detect speech, recognize spoken phrases and synthesize audio for practice.', 'Rust, Kokoro, Supertonic, ONNX Runtime, sherpa-onnx, WebAssembly'],
 ['AI & Content','훈련 에이전트의 계획과 스튜디오의 대화 생성에 언어 모델을 연결하고, 영상에서 장면을 설명하는 단서를 추출합니다.','Connect language models to training plans and dialogue generation, and extract scene descriptions from video.', 'OpenAI API, LLM, SmolVLM, Pydantic'],
 ['Backend','콘텐츠 공개, 훈련 기록 저장, 재훈련 추천을 API로 제공합니다.','Build APIs for publishing, training history and repeat practice recommendations.', 'Python, Flask, REST API'],
 ['Data','표현과 뜻을 관리하고 훈련 기록을 저장하며 자주 쓰는 데이터를 캐시합니다.','Manage words and meanings, store training records and cache frequently used data.', 'PostgreSQL, Firestore, Redis'],
 ['Cloud & Storage','웹과 API를 배포하고 콘텐츠에 쓰이는 파일을 보관합니다.','Deploy web and API services and store media assets.', 'Cloud Run, Firebase Hosting, Firebase Storage, Docker'],
 ['Identity & Operations','로그인과 앱 인증을 연결하고 오류를 추적하며 알림을 전달합니다.','Handle sign-in, app verification, crash reports and notifications.', 'Firebase Authentication, App Check, Crashlytics, Firebase Cloud Messaging']
];
export const technologies=lang=>areas.map(([category,ko,en,items],i)=>({
 category,description:lang==='ko'?ko:en,items:items.split(', '),order:i+1
}));
