// tests/e2e/chapters/ch07/tests/order-api.spec.ts
import { API_BASE_URL } from '../../support/env';
import { expect, test, World } from '../../support/test';

test('CH07-T01 顧客已有未完成訂單時，換地址再訂一次會被拒絕', async ({ api, caseId, restaurant, request }) => {
  // Arrange
  const world = new World(api, caseId);
  const run = Date.now().toString(36);
  const meal = await world.meal(restaurant, { name: `招牌便當 ${run}`, price: 100 });
  const original = await world.order(restaurant, 'customerA', `${caseId} 原配送地址 ${run}`, meal.id);
  const customerToken = await world.token('customerA');

  // Act
  const res = await request.post(`${API_BASE_URL}/api/customer/orders/`, {
    form: {
      access_token: customerToken,
      restaurant_id: String(restaurant.id),
      address: `${caseId} 新配送地址 ${run}`,
      order_details: JSON.stringify([{ meal_id: meal.id, quantity: 1 }]),
    },
  });

  // Assert
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({ status: 'failed', error: 'Your last order must be completed.' });
  const orders = await api.listOrders(restaurant.token);
  expect(orders, 'restaurant should still have only the original order').toHaveLength(1);
  expect(orders[0]).toMatchObject({ id: original.id, address: original.address });
});
