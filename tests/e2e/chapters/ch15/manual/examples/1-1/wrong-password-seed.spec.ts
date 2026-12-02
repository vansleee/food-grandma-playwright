import { test } from '../../fixtures/demo';
test('開啟錯誤密碼測試的登入頁面', async ({ page, demo }) => {
  await page.goto('/management/sign-in');
});
