// spec: CH15-T05 餐廳管理者使用錯誤密碼登入
// seed: ch15/manual/examples/1-1/wrong-password-seed.spec.ts

import { expect, test } from '../../fixtures/demo';
import { SignInPage } from '../../pages/sign-in-page';

test.describe('CH15-T05 餐廳管理者使用錯誤密碼登入', () => {
  test('CH15-T05 餐廳管理者使用錯誤密碼登入', async ({ page, demo }) => {
    // Arrange：開啟登入頁面，準備有效的餐廳帳號與錯誤的密碼。
    const signIn = new SignInPage(page);
    const { username } = demo.restaurant_login;
    const wrongPassword = 'wrong-password-123';
    await signIn.goto();

    // Act：用有效帳號與錯誤密碼送出登入。
    await signIn.signIn(username, wrongPassword);

    // Assert：顯示錯誤訊息，仍在登入頁面，欄位仍可輸入，登入按鈕仍可點擊。
    await expect(page.getByTestId('sign-in-error')).toBeVisible();
    await expect(page.getByTestId('sign-in-error')).toHaveText('Invalid username or password');
    await expect(page).toHaveURL(/\/management\/sign-in$/);
    await expect(page.getByLabel('帳號', { exact: true })).toBeEditable();
    await expect(page.getByLabel('密碼')).toBeEditable();
    await expect(page.getByTestId('sign-in-submit')).toBeEnabled();
  });
});
