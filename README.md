# 하브루타 질문 분류기

질문을 OpenAI 모델로 분석해 사실·추론·적용·심화 유형 중 하나로 분류하는 웹앱입니다.

## 구조

- `index.html`: 질문 입력, 분류 결과, 브라우저별 질문 기록
- `api/classify.js`: 서버 하네스. 입력 검사, 분류 지침, 구조화된 출력, 결과 검증, 오류 처리, 간단한 요청 제한을 담당합니다.
- `OPENAI_API_KEY`: 배포 플랫폼의 서버 환경 변수로 설정합니다. 브라우저 코드나 GitHub 저장소에 넣지 마세요.

## 배포

앱은 Node.js 서버리스 API가 필요하므로 GitHub Pages 단독으로는 실행할 수 없습니다. GitHub 저장소를 Vercel 프로젝트에 연결하면 `main`에 푸시할 때 자동 배포할 수 있습니다.

Vercel 프로젝트를 만든 뒤 **Settings → Environment Variables**에서 `OPENAI_API_KEY`를 설정하고 Production 환경에 적용하세요. 그다음 새 배포를 실행합니다. 키는 Vercel 설정에만 보관하고 채팅이나 저장소에 올리지 마세요.

분류기는 OpenAI Responses API의 JSON Schema 구조화 출력을 사용합니다. 질문 내용은 사용자 브라우저의 기록에만 저장하며 서버에 질문 기록을 보관하지 않습니다.
