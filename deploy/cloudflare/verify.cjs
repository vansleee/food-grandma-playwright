const assert = require('node:assert/strict');
const { chromium, expect } = require('../../tests/e2e/chapters/node_modules/@playwright/test');

async function verify(baseURL) {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ baseURL });
    const page = await context.newPage();
    const response = await context.request.get('/api/customer/restaurants/');
    assert.equal(response.status(), 200);
    const { restaurants } = await response.json();
    assert.ok(restaurants.length > 0);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: '今天想吃什麼？' })).toBeVisible();
    await expect(page.getByTestId('restaurant-list').getByRole('listitem')).toHaveCount(restaurants.length);
    console.log('首頁與餐廳 API 通過，共 %d 間餐廳。', restaurants.length);

    const docs = await context.request.get('/docs');
    assert.equal(docs.status(), 200);
    assert.match(await docs.text(), /Swagger UI/);
    const readyPath = '/api/driver/orders/';
    assert.equal((await context.request.get(readyPath)).status(), 401);
    for (const token of ['e2e-customer-token', 'e2e-driver-token']) {
      assert.equal((await context.request.get(readyPath, {
        headers: { Authorization: `Bearer ${token}` },
      })).status(), 401);
    }
    await page.goto('/driver/orders', { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: '前往體驗登入' }).click();
    const readyResponse = page.waitForResponse(r => new URL(r.url()).pathname === readyPath);
    await page.getByTestId('continue-as-driver').click();
    const ready = await readyResponse;
    assert.equal(ready.status(), 200);
    const payload = await ready.json();
    for (const order of payload.orders) {
      assert.deepEqual(Object.keys(order).sort(), ['id', 'restaurant']);
      assert.deepEqual(Object.keys(order.restaurant).sort(), ['address', 'name']);
    }
    await expect(page.getByTestId('ready-order-card')).toHaveCount(payload.orders.length);
    await expect(page.getByRole('columnheader', { name: '送達地址' })).toHaveCount(0);
    console.log('公開文件、外送員身分檢查、接單欄位通過。待接訂單 %d 筆。', payload.orders.length);

    await page.goto('/management/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('demo-credentials')).toBeVisible();
    const credentials = page.getByTestId('demo-credentials').locator('code');
    await page.getByLabel('帳號', { exact: true }).fill(await credentials.nth(0).innerText());
    await page.getByLabel('密碼', { exact: true }).fill(await credentials.nth(1).innerText());
    const ordersResponse = page.waitForResponse(r => new URL(r.url()).pathname === '/api/restaurant/orders/');
    await page.getByRole('button', { name: '登入', exact: true }).click();
    const orders = await ordersResponse;
    assert.equal(orders.status(), 200);
    assert.ok(Array.isArray((await orders.json()).orders));
    await expect(page).toHaveURL(/\/management\/orders$/);
    await expect(page.getByRole('heading', { name: '訂單管理' })).toBeVisible();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: '訂單管理' })).toBeVisible();
    console.log('示範帳號登入、後台訂單 API 與重新整理訂單頁面均通過。');
  } finally {
    await browser.close();
  }
}

verify(new URL(process.argv[2]).origin).catch(error => { console.error(error.message); process.exitCode = 1; });
