// spec: ch13/generator/plan.md
// seed: ch13/generator/seed.spec.ts
import { apiURL, expect, test } from '../demo-fixture';

test.describe('Food Grandma API 對照', () => {
  test.beforeEach(async ({ demo }) => {
    // 共用資料準備：demo fixture 已重設並建立 seed data
    expect(demo.seeded_order_id).toBeGreaterThan(0);
  });

  test('customer cannot create a second active order', async ({ request }) => {
    // Arrange
    const customerToken = 'e2e-customer-token';

    // 3. 先以 e2e-customer-token 查詢最新訂單，確認它仍是 Cooking
    const latest = await request.get(`${apiURL}/api/customer/orders/latest`, {
      params: { access_token: customerToken },
    });
    expect(latest.status()).toBe(200);
    const { last_order: order } = await latest.json();
    expect(order.status).toBe('Cooking');

    // 從既有訂單取得餐廳和餐點
    const detail = order.order_details[0];
    const orderDetails = JSON.stringify([
      { meal_id: detail.meal.id, quantity: detail.quantity },
    ]);

    // Act：POST /api/customer/orders/，用表單傳 access_token、restaurant_id、address 和 order_details
    const response = await request.post(`${apiURL}/api/customer/orders/`, {
      form: {
        access_token: customerToken,
        restaurant_id: String(order.restaurant.id),
        address: order.address,
        order_details: orderDetails,
      },
    });
    const body = await response.json();

    // Assert：HTTP 200，status 為 failed，error 為 Your last order must be completed.
    expect(response.status()).toBe(200);
    expect(body).toEqual({
      status: 'failed',
      error: 'Your last order must be completed.',
    });
  });
});
