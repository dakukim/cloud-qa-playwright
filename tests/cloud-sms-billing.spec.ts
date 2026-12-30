import { test, expect } from '@playwright/test';

const API_KEY = process.env.CLOUD_API_KEY || 'test-api-key';

test.describe('④ 클라우드 SMS 발송 및 과금 사용량 검증', () => {
    test('인증 차단(401) → 정상 발송(200) → 사용량 +1 반영', async ({ request }) => {
        // 1) API 키 없이 요청하면 401로 차단돼야 함
        const unauthRes = await request.post('/api/sms/send', {
            data: { to: '010-0000-0000', message: '테스트 알림' },
        });
        expect(unauthRes.status()).toBe(401);

        // 2) 발송 전 사용량 기록
        const beforeRes = await request.get('/api/sms/usage', {
            headers: { 'X-API-Key': API_KEY },
        });
        expect(beforeRes.status()).toBe(200);
        const before = await beforeRes.json();

        // 3) 정상 API 키로 SMS 1건 발송
        const sendRes = await request.post('/api/sms/send', {
            headers: { 'X-API-Key': API_KEY },
            data: { to: '010-0000-0000', message: '테스트 알림' },
        });
        expect(sendRes.status()).toBe(200);
        const sent = await sendRes.json();
        expect(sent.requestId).toBeTruthy();

        // 4) 발송 후 사용량이 정확히 +1 증가했는지 확인 (과금 누락 방지)
        const afterRes = await request.get('/api/sms/usage', {
            headers: { 'X-API-Key': API_KEY },
        });
        expect(afterRes.status()).toBe(200);
        const after = await afterRes.json();
        expect(after.sentCount).toBe(before.sentCount + 1);
    });
});
