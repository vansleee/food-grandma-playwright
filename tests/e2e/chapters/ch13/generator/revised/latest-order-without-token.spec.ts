// spec: ch13/generator/plan.md
// seed: ch13/generator/seed.spec.ts
import { apiURL, expect, test } from '../demo-fixture';

test.describe('Food Grandma API 對照', () => {
  test.beforeEach(async ({ demo }) => {
    // 共用資料準備：demo fixture 已重設並建立 seed data
    expect(demo.seeded_order_id).toBeGreaterThan(0);
  });

  test('latest order requires a customer token', async ({ request }) => {
    // Arrange
    const expectedError = 'access_token is required';

    // 2. GET /api/customer/orders/latest 不附 access_token 應回 HTTP 401
    // Act
    const response = await request.get(`${apiURL}/api/customer/orders/latest`);
    const body = await response.json();

    // Assert
    expect(response.status()).toBe(401);
    expect(body).toMatchObject({
      status: 'failed',
      error: expectedError,
    });
  });
});
