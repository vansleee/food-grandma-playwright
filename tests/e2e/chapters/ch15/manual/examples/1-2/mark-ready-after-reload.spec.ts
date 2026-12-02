import { test } from '../../fixtures';
import { expect } from '../../fixtures/demo';

test('CH15-T04 備餐完成後重新整理，原訂單仍是待取餐', async ({
  signedInOrders: orders, demo,
}) => {
  // Arrange：取得本次訂單編號，確認原狀態是「備餐中」。
  const orderId = demo.seeded_order_id;
  await expect(orders.statusOf(orderId)).toHaveText('備餐中');

  // Act：將指定訂單標記為備餐完成。
  await orders.markReady(orderId);

  // Assert：先等更新結果出現，再重新整理，核對同一筆訂單的狀態與按鈕。
  await expect(orders.statusOf(orderId)).toHaveText('待取餐');
  await expect(orders.readyButton(orderId)).toHaveCount(0);
  await orders.reload();
  await expect(orders.statusOf(orderId)).toHaveText('待取餐');
  await expect(orders.readyButton(orderId)).toHaveCount(0);
});
