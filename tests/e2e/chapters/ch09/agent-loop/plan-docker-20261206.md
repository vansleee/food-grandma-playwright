# 餐廳後台：備餐中訂單標記為備餐完成

## Application Overview

Food Grandma 餐廳管理後台（http://localhost:8082/management/orders）。本計畫只涵蓋一個情境：餐廳管理者將 seed 指定的「備餐中」訂單標記為備餐完成，該訂單狀態變為「待取餐」，且不再顯示備餐完成按鈕。探索結果：seed 重置資料後 seeded_order_id 為 1（顯示為 #0001，Cathy Customer），列表共 4 筆（#0024 已送達、#0023 配送中、#0022 待取餐、#0001 備餐中）。列表列元素使用 data-testid="order-row" 與 data-order-id，狀態使用 data-testid="order-status"，按鈕使用 data-testid="order-ready-button"。

## Test Scenarios

### 1. 訂單管理：備餐完成

**Seed:** `ch09/agent-loop/seed.spec.ts`

#### 1.1. 備餐中訂單標記備餐完成後顯示待取餐且無備餐完成按鈕

**File:** `ch09/agent-loop/tests/mark-order-ready.spec.ts`

**Steps:**
  1. 執行 seed（order-fixture）：呼叫 /api/test/reset 與 /api/test/seed 重置資料，取得 seeded_order_id 與餐廳登入帳密，登入後停在 /management/orders。以 data-order-id 等於 seeded_order_id 的 order-row 作為目標訂單（探索時為 1，畫面 #0001）。
    - expect: 網址為 /management/orders，標題為「訂單管理」
    - expect: 列表顯示 4 筆訂單
    - expect: 目標訂單的 order-status 文字為「備餐中」
  2. 記錄篩選按鈕計數（全部 4、備餐中 1、待取餐 1、配送中 1、已送達 1），並確認目標訂單列的操作欄有「備餐完成 →」按鈕（order-ready-button）。
    - expect: 目標訂單列恰有一個「備餐完成 →」按鈕
    - expect: 其他訂單（#0024、#0023、#0022）操作欄顯示「—」，無按鈕
  3. 在目標訂單列內點擊「備餐完成 →」按鈕（只在該列範圍內定位，不可用全頁第一個按鈕）。
    - expect: 操作成功，頁面停留在 /management/orders，無錯誤訊息
  4. 檢查同一筆目標訂單（同一個 data-order-id）的狀態與操作欄。
    - expect: order-status 文字為「待取餐」（title 為 Ready）
    - expect: 該列不再有「備餐完成 →」按鈕，操作欄顯示「—」
    - expect: 訂單編號、餐點（Margherita × 2 · $20）、顧客（Cathy Customer、3 Demo St, Taipei）、金額 $20、外送員「尚未指派」皆未改變
  5. 檢查其他訂單與列表整體是否受影響。
    - expect: #0024 仍為「已送達」、#0023 仍為「配送中」、#0022 仍為「待取餐」，皆無按鈕
    - expect: 列表仍為 4 筆
    - expect: 整個列表已無任何「備餐完成 →」按鈕
  6. （選擇性驗證持久化）點擊「↻ 重新整理」或重新載入頁面，再查看目標訂單。
    - expect: 目標訂單仍為「待取餐」且無備餐完成按鈕
    - expect: 篩選計數為 備餐中 0、待取餐 2
