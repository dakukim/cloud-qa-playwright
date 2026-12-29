import { test, expect } from '@playwright/test';

test.describe('① UTC 기준 월 초기화 경계값 및 타임존 표기 검증', () => {
  test('초기화 1분 전(19:59 UTC)은 사용량이 유지되고, 20:00 UTC에 0으로 초기화된다', async ({ request }) => {
    const beforeReset = await request.get('/api/billing/usage?at=2026-04-30T19:59:00Z');
    const afterReset = await request.get('/api/billing/usage?at=2026-04-30T20:00:00Z');

    expect(beforeReset.status()).toBe(200);
    expect(afterReset.status()).toBe(200);

    const before = await beforeReset.json();
    const after = await afterReset.json();

    expect(before.monthlyUsedCount).toBeGreaterThan(0);
    expect(after.monthlyUsedCount).toBe(0);
    // 타임존 문구 중복 노출("UTC UTC") 방지
    expect(after.displayTime).not.toMatch(/UTC\s*UTC/);
  });

  test('잘못된 날짜 파라미터 요청 시 400 에러를 반환한다', async ({ request }) => {
    const invalid = await request.get('/api/billing/usage?at=not-a-date');
    expect(invalid.status()).toBe(400);
  });
});
