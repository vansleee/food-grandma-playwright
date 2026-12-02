# 第 15 章練習實跑紀錄

日期：2026 年 12 月 03 日（台灣時間）。使用 macOS、Node.js v26.9.0、npm 11.19.1、Playwright 1.63.0、Python 3.13.9、Claude Code 2.1.311。瀏覽器全程使用 headless。

API 與網站只使用本次獨立的本機 SQLite 資料庫，API 為 8081，餐廳管理站為 5180，網站入口為 8082。各輪依序執行，沒有修改產品或第 15、16 章原有測試。

## 本次結果

| 範圍 | 結果 |
| --- | --- |
| 正文 CH15-T01～CH15-T03 | 三支都通過 |
| 練習 1：CH15-T04 備餐完成後重新整理 | 通過；原訂單仍是待取餐，按鈕未重新出現 |
| 練習 2：CH15-T05 錯誤密碼登入 | Generator 產生後，獨立執行為 1 passed |
| 練習 3：CH15-T06 刻意錯誤的最後驗收 | 1 failed；收到 close 事件，額外環境已不在開啟清單 |
| 在獨立工作副本暫時移除 context.close() | 1 failed；未收到 close 事件，清理檢查時環境仍開啟 |
| 工作副本恢復 context.close()，移除刻意錯誤的預期 | 1 passed；環境已關閉 |

兩次失敗都是練習或對照安排，沒有改變網站的驗收標準，也沒有使用 test.fail()、skip 或自動重試將它們列成通過。清理練習另用獨立設定檔收集 `driver-context-cleanup.failure.ts`，平常的第一部分測試設定不會收集這份刻意失敗的檔案。

第一題的重新整理測試與三支正文測試一起執行為 4 passed（25.3 秒）。第二題獨立執行為 1 passed（6.4 秒）。第三題刻意失敗的執行約 7.3 秒，恢復版本約 6.9 秒。時間僅代表這次環境。

## 讀者執行指令

先依書稿第 15 章準備本機服務、測試套件與 Chromium。以下從範例專案根目錄依序執行。

### 練習 1

```bash
npm --prefix tests/e2e/chapters exec -- playwright test --config=tests/e2e/chapters/playwright.first-part.config.ts ch15/manual/examples/1-2/mark-ready-after-reload.spec.ts --workers=1 --retries=0 --trace=on
```

### 練習 2

```bash
npm --prefix tests/e2e/chapters exec -- playwright test --config=tests/e2e/chapters/playwright.agent-loop.config.ts ch15/manual/examples/1-1/wrong-password-sign-in.spec.ts --workers=1 --retries=0 --trace=on
```

提示詞在 `tests/e2e/chapters/ch15/manual/examples/1-1/wrong-password-prompt.txt`。Generator 在獨立工作副本的新 Claude Code 對話中，先透過 headless Playwright 工具實際操作，再使用 generator_write_test 寫入測試。它沒有執行整份產出；產生後另以 Playwright Test 驗證。測試原始碼與提示詞均直接保留本次最終產出。

網路紀錄顯示錯誤密碼的登入請求回傳 HTTP 400，畫面出現 `Invalid username or password`。這是本題預期的拒絕登入，不能將它記成網站缺陷。Generator 最終回覆提到「可能是 401」，它沒有核對；本紀錄採用 trace 中實際的 400。

### 練習 3

```bash
npm --prefix tests/e2e/chapters exec -- playwright test --config=tests/e2e/chapters/ch15/manual/examples/1-3/playwright.config.ts --workers=1 --retries=0 --trace=on
```

這條指令預期回報 1 failed，exit code 為 1。請確認失敗位於最後刻意錯誤的狀態檢查，同時核對日誌與報告附件 `driver-context-cleanup.json`：

```json
{
  "contextCloseEventReceived": true,
  "contextStillOpen": false
}
```

移除關閉步驟的對照與恢復版本，只在獨立工作副本執行，沒有改動正文的 Fixture。瀏覽器關閉與後端資料清理分開；本章資料由下一支測試的 demo Fixture 重建。

## 證據與範圍

各輪都使用單一 worker、零自動重試，並錄製 trace。完整 JSON 報告、trace、console、API 請求狀態與影格截圖保留在本次本機證據資料夾，沒有將本機帳號或絕對路徑寫進範例程式碼，也沒有把大型執行產物納入 Git。

公開範例僅新增這三題需要的測試、提示詞、種子測試與專用設定檔；原本的設定頁練習和正文手寫版保留不動。Windows PowerShell 尚未實測。
