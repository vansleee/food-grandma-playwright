// spec: ch13/generator/plan.md
// seed: ch13/generator/seed.spec.ts
import { apiURL, expect, test } from '../demo-fixture';

test.describe('Food Grandma API 對照', () => {
  test.beforeEach(async ({ demo }) => {
    // 共用資料準備：demo fixture 已重設並建立 seed data
    expect(demo.seeded_order_id).toBeGreaterThan(0);
  });

  test('customer can list restaurants', async ({ request }) => {
    // Arrange: seed data 已由 demo fixture 建立

    // 1. GET /api/customer/restaurants/ 應回 HTTP 200，restaurants 至少有一筆帶名稱的餐廳
    // Act
    const response = await request.get(`${apiURL}/api/customer/restaurants/`);
    const body = await response.json();

    // Assert
    expect(response.status()).toBe(200);
    expect(body.restaurants.length).toBeGreaterThan(0);
    expect(body.restaurants[0].name).toBeTruthy();
    expect(body.restaurants).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: expect.any(String) }),
      ]),
    );
  });
});
