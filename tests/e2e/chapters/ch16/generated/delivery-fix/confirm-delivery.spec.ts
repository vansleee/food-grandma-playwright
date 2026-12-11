import { expect, test } from '../fixtures/demo';

test.describe('CH15-T03 外送員確認送達後，餐廳看到同一筆訂單已送達', () => {
  test('CH15-T03 外送員確認送達後，餐廳看到同一筆訂單已送達', async ({ page, browser, demo, deliveryOrderId }, testInfo) => {
    // 前置：管理者已登入訂單管理頁面；外送員只有一筆進行中配送（deliveryOrderId）。
    // 管理者與外送員各自使用獨立的瀏覽器登入環境。
    const orderNo = `#${String(deliveryOrderId).padStart(4, '0')}`;
    await page.goto('/management/sign-in');
    await page.getByTestId('sign-in-username').fill(demo.restaurant_login.username);
    await page.getByTestId('sign-in-password').fill(demo.restaurant_login.password);
    await page.getByTestId('sign-in-submit').click();
    await expect(page).toHaveURL(/\/management\/orders$/);

    const driverContext = await browser.newContext({ baseURL: testInfo.project.use.baseURL });
    const driverPage = await driverContext.newPage();

    // 1. 餐廳管理者依訂單編號確認該筆訂單顯示「配送中」。
    const row = page.getByRole('row').filter({ has: page.getByText(orderNo, { exact: true }) });
    await expect(row).toContainText('配送中');

    // 2. 外送員從「體驗登入」進入工作台，再開啟進行中配送，確認指定編號的訂單出現在清單中。
    await driverPage.goto('/account');
    await driverPage.getByTestId('continue-as-driver').click();
    await driverPage.waitForURL('**/driver/orders');
    await driverPage.getByTestId('nav-driver-delivery').click();
    await expect(driverPage.getByRole('heading', { name: `訂單 #${deliveryOrderId}`, level: 2 })).toBeVisible();

    // 3. 外送員按下該筆訂單的「確認已送達」。
    await driverPage.getByTestId('complete-delivery').click();

    // 預期結果：外送員畫面顯示「目前沒有進行中的配送」。
    await expect(driverPage.getByText('目前沒有進行中的配送')).toBeVisible();

    // 4. 餐廳管理者重新整理訂單清單，查看同一筆訂單。
    await page.getByRole('button', { name: /重新整理/ }).click();

    // 預期結果：餐廳後台原訂單編號的狀態為「已送達」。
    await expect(row).toContainText('已送達');

    await driverContext.close();
  });
});
