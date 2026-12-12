const assert = require('node:assert/strict');
const { chromium, expect } = require('../../tests/e2e/chapters/node_modules/@playwright/test');

async function enterAsCustomer(page) {
  await page.goto('/account', { waitUntil: 'domcontentloaded' });
  await page.getByTestId('continue-as-customer').click();
  await expect(page).toHaveURL(/\/customer\/restaurants$/);
}

async function submitMeal(page) {
  await page.goto('/customer/restaurants', { waitUntil: 'domcontentloaded' });
  await page.getByTestId('restaurant-card').filter({ hasText: 'Pizza Palace' }).getByRole('link').click();
  await page.getByTestId('meal-card').filter({ hasText: 'Margherita' }).getByTestId('add-to-cart').click();
  await page.getByTestId('view-cart').click();
  await page.getByTestId('go-to-checkout').click();
  await page.getByTestId('place-order').click();
}

async function firstOrder(page) {
  await page.goto('/customer/delivery', { waitUntil: 'domcontentloaded' });
  await expect(page.getByTestId('no-order')).toBeVisible();
  await submitMeal(page);
  await expect(page).toHaveURL(/\/customer\/delivery$/);
  const card = page.getByTestId('delivery-card');
  await expect(card).toContainText('Pizza Palace');
  await expect(page.getByTestId('order-status')).toHaveText('Cooking');
  const match = /訂單 #(\d+)/.exec(await card.innerText());
  assert.ok(match);
  return match[1];
}

async function verify(baseURL) {
  const browser = await chromium.launch();
  try {
    const expired = await browser.newPage({ baseURL });
    await expired.goto('/account', { waitUntil: 'domcontentloaded' });
    await expired.evaluate(() => localStorage.setItem('food_alpaca_customer_token', 'expired-demo-session'));
    await expired.goto('/customer/delivery', { waitUntil: 'domcontentloaded' });
    const loginAlert = expired.getByTestId('delivery-error');
    await expect(loginAlert).toContainText('顧客登入已失效');
    const relogin = loginAlert.getByRole('link', { name: '重新登入' });
    await relogin.click();
    await expect(expired).toHaveURL(/\/account$/);
    await expired.close();

    const first = await browser.newPage({ baseURL });
    await first.goto('/account', { waitUntil: 'domcontentloaded' });
    await first.evaluate(() => localStorage.setItem('food_alpaca_customer_token', 'e2e-customer-token'));
    await enterAsCustomer(first);
    const orderA = await firstOrder(first);
    await enterAsCustomer(first);
    await submitMeal(first);
    await expect(first.getByTestId('checkout-error')).toContainText('Your last order must be completed.');
    await first.goto('/customer/delivery', { waitUntil: 'domcontentloaded' });
    await expect(first.getByTestId('delivery-card')).toContainText('訂單 #' + orderA);
    console.log('原有示範登入轉為獨立顧客，第一筆訂單 #%s 成立。再次登入後送出第二筆被拒，仍顯示原訂單。', orderA);

    const second = await browser.newPage({ baseURL });
    await enterAsCustomer(second);
    const orderB = await firstOrder(second);
    assert.notEqual(orderA, orderB);
    console.log('另一個瀏覽器的顧客也成功訂餐，訂單 #%s。', orderB);
  } finally {
    await browser.close();
  }
}

verify(new URL(process.argv[2]).origin).catch(error => { console.error(error.message); process.exitCode = 1; });
