import { test, expect } from '@playwright/test';

interface OrderItem {
  id: string;
  amount: number;
  status: 'PAID' | 'INCOMPLETE' | 'REFUNDED';
}

test.describe('③ 리전(서버) 분리 및 미지급 결제건 정합성 검증', () => {
  test('서로 다른 리전의 구매 이력이 분리되고 미지급(INCOMPLETE) 결제건이 없다', async ({ request }) => {
    const normalRes = await request.get('/api/orders?region=normal&userId=test-01');
    const interRes = await request.get('/api/orders?region=inter&userId=test-01');

    expect(normalRes.status()).toBe(200);
    expect(interRes.status()).toBe(200);

    const normalOrders = await normalRes.json();
    const interOrders = await interRes.json();

    expect(normalOrders.purchaseCount).not.toBe(interOrders.purchaseCount);

    const incomplete = (normalOrders.items as OrderItem[]).filter(
      (item) => item.status === 'INCOMPLETE'
    );
    expect(incomplete).toHaveLength(0);
  });

  test('존재하지 않는 리전 조회 시 404 에러를 반환한다', async ({ request }) => {
    const res = await request.get('/api/orders?region=unknown&userId=test-01');
    expect(res.status()).toBe(404);
  });
});
