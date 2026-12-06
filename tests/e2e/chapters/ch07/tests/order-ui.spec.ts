// tests/e2e/chapters/ch07/tests/order-ui.spec.ts
import { API_BASE_URL } from '../../support/env';
import { expect, test, World } from '../../support/test';

const CUSTOMER_TOKEN_KEY = 'food_alpaca_customer_token';
const CART_KEY = 'food_alpaca_cart';

test('CH07-T02 顧客沒有未完成訂單時，從網頁結帳並在訂單進度看到訂單', async ({ api, caseId, restaurant, page, request }) => {
  // Arrange
  const world = new World(api, caseId);
  const run = Date.now().toString(36);
  const meal = await world.meal(restaurant, { name: `招牌便當 ${run}`, price: 100 });
  const address = `${caseId} 配送地址 ${run}`;
  const customerToken = await world.token('customerA');

  const latest = await request.get(`${API_BASE_URL}/api/customer/orders/latest`, {
    params: { access_token: customerToken },
  });
  expect(latest.ok()).toBeTruthy();
  const lastOrder = (await latest.json()).last_order;
  expect(lastOrder === null || lastOrder.status === 'Delivered', 'customer should have no outstanding order').toBeTruthy();

  await page.goto('/customer/restaurants');
  await page.evaluate(
    ([tokenKey, token, cartKey]) => {
      localStorage.setItem(tokenKey, token);
      localStorage.removeItem(cartKey);
    },
    [CUSTOMER_TOKEN_KEY, customerToken, CART_KEY],
  );

  // Act
  await page.goto(`/customer/restaurants/${restaurant.id}/meals`);
  await page.getByTestId('meal-card').filter({ hasText: meal.name }).getByTestId('add-to-cart').click();
  await expect(page.getByRole('status').filter({ hasText: `已加入 ${meal.name}` })).toBeVisible();
  await page.getByTestId('view-cart').click();
  await page.getByTestId('go-to-checkout').click();
  await page.getByTestId('checkout-address').fill(address);
  await page.getByTestId('place-order').click();
  await page.waitForURL(/\/customer\/delivery$/);

  // Assert
  const received = (await api.listOrders(restaurant.token)).filter((o) => o.address === address);
  expect(received, `restaurant should receive exactly one order for "${address}"`).toHaveLength(1);

  await expect(page.getByRole('heading', { name: '訂單進度', level: 1 })).toBeVisible();
  const card = page.getByTestId('delivery-card');
  await expect(card.locator('.card-title')).toHaveText(`訂單 #${received[0].id}`);
  await expect(card.getByText(`配送地址： ${address}`, { exact: true })).toBeVisible();
  await expect(card.getByText('餐點合計： $100.00', { exact: true })).toBeVisible();
});
