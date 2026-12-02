import type { BrowserContext } from '@playwright/test';
import { test as base } from '../../fixtures';
import { expect } from '../../fixtures/demo';
import { DriverDeliveryPage } from '../../pages/driver-pages';
import { DriverDeliveryWorkflow } from '../../workflows/driver-delivery-workflow';

type CleanupObservation = {
  context?: BrowserContext;
  closed: boolean;
};

const test = base.extend<{ cleanupObservation: CleanupObservation }>({
  cleanupObservation: [async ({ browser }, use, info) => {
    const observation: CleanupObservation = { closed: false };
    await use(observation);
    const report = {
      contextCloseEventReceived: observation.closed,
      contextStillOpen: observation.context
        ? browser.contexts().includes(observation.context)
        : null,
    };
    console.log('外送員瀏覽器環境清理結果：' + JSON.stringify(report));
    await info.attach('driver-context-cleanup.json', {
      body: Buffer.from(JSON.stringify(report, null, 2)),
      contentType: 'application/json',
    });
    expect(report.contextCloseEventReceived, '額外瀏覽器環境已關閉').toBe(true);
    expect(report.contextStillOpen, '已不在瀏覽器的開啟環境中').toBe(false);
  }, { auto: true }],
});

test('CH15-T06 驗收刻意失敗後，仍關閉外送員瀏覽器環境', async ({
  signedInOrders: orders, driverPage, deliveryOrderId, cleanupObservation,
}) => {
  // Arrange：兩個角色確認同一筆配送，並觀察外送員環境的關閉事件。
  const driverContext = driverPage.context();
  cleanupObservation.context = driverContext;
  driverContext.once('close', () => { cleanupObservation.closed = true; });
  await expect(orders.statusOf(deliveryOrderId)).toHaveText('配送中');
  const driver = new DriverDeliveryWorkflow(driverPage);
  const deliveries = new DriverDeliveryPage(driverPage);
  await driver.openActiveDeliveries();
  await expect(deliveries.order(deliveryOrderId)).toBeVisible();

  // Act：外送員確認指定訂單已送達。
  await deliveries.confirmDelivered(deliveryOrderId);

  // Assert：先核對正確結果，再刻意使用錯誤預期，觀察失敗後是否仍會關閉環境。
  await expect(deliveries.emptyMessage()).toBeVisible();
  await orders.reload();
  await expect(orders.statusOf(deliveryOrderId)).toHaveText('已送達');
  await expect(orders.statusOf(deliveryOrderId)).toHaveText('配送中', { timeout: 300 });
});
