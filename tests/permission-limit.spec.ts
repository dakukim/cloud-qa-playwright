import { test, expect } from '@playwright/test';

interface ExecuteCase {
  role: string;
  requestCount: number;
  expectedStatus: number;
  desc: string;
}

const cases: ExecuteCase[] = [
  { role: 'member', requestCount: 1, expectedStatus: 403, desc: '권한 없는 사용자 차단' },
  { role: 'admin', requestCount: 5, expectedStatus: 200, desc: '일일 한도(5회) 내 허용' },
  { role: 'admin', requestCount: 6, expectedStatus: 400, desc: '일일 한도 초과 차단' },
  { role: 'admin', requestCount: 0, expectedStatus: 400, desc: '0회 요청 예외 차단' },
];

test.describe('② 권한(RBAC) 및 일일 실행 한도 검증', () => {
  for (const tc of cases) {
    test(`${tc.desc} (${tc.role}, ${tc.requestCount}회)`, async ({ request }) => {
      const res = await request.post('/api/project/execute', {
        data: { role: tc.role, count: tc.requestCount },
      });
      expect(res.status()).toBe(tc.expectedStatus);
    });
  }
});
