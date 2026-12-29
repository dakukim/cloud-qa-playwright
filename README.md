# Cloud Billing & Console QA Automation (Playwright + TypeScript)

게임·퍼블리싱 QA 실무에서 수행했던 **시간 경계값(UTC/KST), 권한/한도 정책, 결제·데이터 분리 검증** 경험을 클라우드 서비스 QA 환경에 맞게 **Playwright + TypeScript API 자동화 + GitHub Actions CI** 구조로 전환한 개인 프로젝트입니다.

## 폴더 구조

```text
nhn-cloud-qa-playwright/
├── .github/workflows/playwright.yml   # GitHub Actions 자동 실행 및 리포트 업로드
├── mock-server/server.mjs             # 테스트용 경량 Mock API 서버 (외부 의존성 없음)
├── tests/
│   ├── billing-timezone.spec.ts       # ① UTC 월 초기화 경계값 & 타임존 표기
│   ├── permission-limit.spec.ts       # ② 권한(RBAC) & 일일 한도 초과 차단
│   └── billing-integrity.spec.ts      # ③ 리전 분리 & 미지급 결제건 정합성
├── playwright.config.ts               # Mock 서버 자동 실행 및 리포트 설정
├── tsconfig.json                      # TypeScript 설정
└── package.json
```

## 로컬에서 실행하기

1. Node.js 18 이상이 설치되어 있는지 확인합니다.
2. 의존성을 설치합니다.
   ```bash
   npm install
   ```
3. 테스트를 실행합니다 (`mock-server`가 자동으로 실행됩니다).
   ```bash
   npx playwright test
   ```
4. HTML 리포트를 확인합니다.
   ```bash
   npm run report
   ```

## GitHub Actions로 CI 실행하기

1. GitHub에 새 저장소를 만들고 이 폴더의 파일들을 모두 올립니다 (`git push` 또는 웹 UI 업로드).
2. 저장소 상단의 **Actions** 탭에서 `Playwright QA Automation` 워크플로우가 자동 실행되는지 확인합니다.
3. 실행 완료 후 **Artifacts → `playwright-report`**에서 결과 리포트를 다운로드할 수 있습니다.

## 실서비스(테스트 환경)에 붙일 때

`playwright.config.ts`에서 `webServer` 블록을 주석 처리하고, 실행 시 실제 스테이징 서버 주소를 넣으면 됩니다.

```bash
BASE_URL=https://your-staging-api.example.com npx playwright test
```
