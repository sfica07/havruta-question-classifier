# 하브루타 질문 분류기

질문을 OpenAI 모델로 분석해 사실·추론·적용·심화 유형 중 하나로 분류하는 웹앱입니다.

## 구조

- `index.html`: 질문 입력, 분류 결과, 브라우저별 질문 기록
- `api/classify.js`: 서버 하네스. 입력 검사, 분류 지침, 구조화된 출력, 결과 검증, 오류 처리, 간단한 요청 제한을 담당합니다.
- `OPENAI_API_KEY`: 배포 플랫폼의 서버 환경 변수로 설정합니다. 브라우저 코드나 GitHub 저장소에 넣지 마세요.

## 배포

앱은 Node.js 서버리스 API가 필요하므로 GitHub Pages 단독으로는 실행할 수 없습니다. GitHub 저장소를 Vercel 프로젝트에 연결하면 `main`에 푸시할 때 자동 배포할 수 있습니다.

Vercel 프로젝트를 만든 뒤 **Settings → Environment Variables**에서 `OPENAI_API_KEY`를 설정하고 Production 환경에 적용하세요. 그다음 새 배포를 실행합니다. 키는 Vercel 설정에만 보관하고 채팅이나 저장소에 올리지 마세요.

분류기는 OpenAI Responses API의 JSON Schema 구조화 출력을 사용합니다. 일반 기록은 사용자 브라우저에 저장됩니다. 모임 코드에 입장해 공유한 질문은 Supabase 데이터베이스에 저장됩니다.

## 모임 질문 공유 설정

모임 질문을 여러 사람이 함께 보려면 Supabase 저장소를 한 번 연결해야 합니다.

1. Supabase 프로젝트의 SQL Editor에서 `supabase/shared_questions.sql`을 실행합니다.
2. Vercel 프로젝트의 Environment Variables에 `SUPABASE_URL`과 `SUPABASE_SECRET_KEY`를 추가합니다. Supabase의 최신 Secret key를 사용하고 서버 환경 변수에만 보관하세요. 브라우저나 저장소에 넣지 마세요.
3. Vercel에서 새 배포를 실행한 뒤 메인 페이지(`/`)를 엽니다. 하네스 이전 화면(`/legacy/`)에도 같은 공유 기능이 있습니다.
4. Vercel 환경 변수에 `ROOM_ADMIN_KEY`를 길고 무작위인 비밀번호로 설정합니다. 관리자만 `/admin.html`에 접속해 이 비밀번호로 모임 코드를 발급합니다. 발급된 8자리 코드를 참여자와 공유하고, 참여자는 메인 화면에서 코드를 입력해 입장합니다.

일반 화면에는 모임 생성 기능이 없고, `ROOM_ADMIN_KEY`를 아는 사람만 관리자 페이지에서 코드를 발급할 수 있습니다. 모임 코드를 아는 사람은 해당 모임의 질문을 읽고 새 질문을 추가할 수 있습니다. 공유 기록은 최대 100개까지 표시되며, 개인 브라우저 기록은 기존처럼 각 기기에만 저장됩니다.
