// spec: ch09/agent-loop/plan.md
// seed: ch09/agent-loop/seed.spec.ts

import { expect, test } from '../../ch09/agent-loop/order-fixture';

test.describe('訂單管理：備餐完成', () => {
  test('備餐中訂單標記備餐完成後顯示待取餐且無備餐完成按鈕', async ({ page, orderId }) => {
    // Arrange: 依 orderId 找到目標訂單，確認狀態為「備餐中」
    const order = page.getByTestId('order-row').and(page.locator(`[data-order-id="${orderId}"]`));
    const status = order.getByTestId('order-status');
    const readyButton = order.getByTestId('order-ready-button');
    await expect(status).toHaveText('備餐中');
    await expect(readyButton).toBeVisible();

    // Act: 在同一列按下「備餐完成」
    await readyButton.click();

    // Assert: 只核對這張訂單，狀態為「待取餐」且按鈕消失
    await expect(status).toHaveText('待取餐');
    await expect(readyButton).toHaveCount(0);
  });
});
