import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL || 'http://127.0.0.1:4010',
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
    trace: 'on-first-retry',
  },
  // 테스트 실행 전 Mock API 서버를 자동으로 띄우고 종료 시 정리합니다.
  webServer: {
    command: 'node mock-server/server.mjs',
    url: 'http://127.0.0.1:4010/health',
    reuseExistingServer: !process.env.CI,
    timeout: 30 * 1000,
  },
});
