import http from 'node:http';

const PORT = Number(process.env.PORT || 4010);

const ordersByRegion = {
  normal: {
    region: 'normal',
    userId: 'test-01',
    purchaseCount: 2,
    items: [
      { id: 'ORD-1001', amount: 11000, status: 'PAID' },
      { id: 'ORD-1002', amount: 33000, status: 'PAID' },
    ],
  },
  inter: {
    region: 'inter',
    userId: 'test-01',
    purchaseCount: 0,
    items: [],
  },
};

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

let smsSentCount = 0;
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    return sendJson(res, 200, { status: 'ok' });
  }

  // ① 빌링 사용량 초기화(UTC 기준: 매월 말일 20:00 UTC 리셋 시나리오)
  if (req.method === 'GET' && url.pathname === '/api/billing/usage') {
    const at = url.searchParams.get('at') || '';
    const parsed = new Date(at);
    if (Number.isNaN(parsed.getTime())) {
      return sendJson(res, 400, { error: 'INVALID_TIMESTAMP' });
    }
    const resetPoint = new Date('2026-04-30T20:00:00Z');
    const isAfterReset = parsed.getTime() >= resetPoint.getTime();
    return sendJson(res, 200, {
      at: parsed.toISOString(),
      monthlyUsedCount: isAfterReset ? 0 : 120,
      monthlyLimit: 1000,
      displayTime: `${parsed.toISOString().replace('T', ' ').slice(0, 19)} UTC`,
    });
  }

  // ② 권한(RBAC) 및 일일 한도(5회) 검증
  if (req.method === 'POST' && url.pathname === '/api/project/execute') {
    let body = {};
    try {
      body = await readBody(req);
    } catch {
      return sendJson(res, 400, { error: 'INVALID_JSON' });
    }
    const { role, count } = body;
    if (role !== 'admin') {
      return sendJson(res, 403, { error: 'FORBIDDEN_ROLE', message: '권한이 없는 사용자입니다.' });
    }
    if (typeof count !== 'number' || count < 1 || count > 5) {
      return sendJson(res, 400, { error: 'DAILY_LIMIT_EXCEEDED', message: '일일 한도(5회)를 초과했습니다.' });
    }
    return sendJson(res, 200, { status: 'EXECUTED', role, remainingCount: 5 - count });
  }

  // ③ 리전(서버)별 주문 이력 분리 및 미지급(INCOMPLETE) 결제건 확인
  if (req.method === 'GET' && url.pathname === '/api/orders') {
    const region = url.searchParams.get('region') || '';
    const userId = url.searchParams.get('userId') || '';
    if (!region || !ordersByRegion[region]) {
      return sendJson(res, 404, { error: 'REGION_NOT_FOUND' });
    }
    const record = ordersByRegion[region];
    if (userId && userId !== record.userId) {
      return sendJson(res, 200, { region, userId, purchaseCount: 0, items: [] });
    }
    return sendJson(res, 200, record);
  }

  // ④ SMS 사용량 조회 (API 키 필수)
  if (req.method === 'GET' && url.pathname === '/api/sms/usage') {
    if (req.headers['x-api-key'] !== 'test-api-key') {
      return sendJson(res, 401, { error: 'UNAUTHORIZED' });
    }
    return sendJson(res, 200, { sentCount: smsSentCount });
  }

  // ⑤ SMS 발송 (API 키 필수, 성공 시 사용량 +1)
  if (req.method === 'POST' && url.pathname === '/api/sms/send') {
    if (req.headers['x-api-key'] !== 'test-api-key') {
      return sendJson(res, 401, { error: 'UNAUTHORIZED' });
    }
    let body = {};
    try {
      body = await readBody(req);
    } catch {
      return sendJson(res, 400, { error: 'INVALID_JSON' });
    }
    if (!body.to || !body.message) {
      return sendJson(res, 400, { error: 'MISSING_FIELDS' });
    }
    smsSentCount += 1;
    return sendJson(res, 200, {
      requestId: `SMS-${Date.now()}-${smsSentCount}`,
      status: 'SENT',
    });
  }

  return sendJson(res, 404, { error: 'NOT_FOUND' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Mock API server running at http://127.0.0.1:${PORT}`);
});
