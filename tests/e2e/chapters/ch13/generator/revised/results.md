# 第13章：參考手寫風格重新產生API測試

日期：2026-12-03（台灣時間）。Claude Code 2.1.311、Playwright 1.63.0。新Claude Code對話只使用本章計畫、種子測試、共用Fixture及第12章手寫程式，瀏覽器全程headless。

原始產出仍位於上層generator/，本目錄是這次的新產出。原始三支與第12章手寫檔沒有修改。

## 產生過程

1. 使用prompt.txt啟動新的playwright-test-generator對話。
2. Generator讀取指定檔案，使用generator_setup_page開啟API文件，再從同源頁面實際發出請求確認三個測試案例。
3. 使用generator_read_log與generator_write_test產生三個檔案。Generator未執行完整測試檔，完成後由終端機另外執行。
4. 初次產出將清單檢查換成至少一筆名稱是字串。這仍保證非空，但不能保證第一筆名稱有值。因此在同一對話送出followup.txt，保留原始清單檢查與新的名稱型別檢查。
5. 將最後版本原樣複製到兩個範例專案，再依序執行相同三個測試案例。沒有手動修改生成的測試。

## 實際結果

| 範例專案 | 手寫版（三個主測試） | 原始Generator版 | 調整版 |
| --- | --- | --- | --- |
| food-grandma-playwright | 3 passed（16.6秒） | 3 passed（16.5秒） | 3 passed（16.6秒） |
| grandma-playwright-ai-agent-testing-patterns | 3 passed（16.5秒） | 3 passed（16.7秒） | 3 passed（16.6秒） |

各輪一個worker、零重試，沒有skip。這次時間不作為生成品質或速度排名。共18個測試執行均通過。

## 讀者執行

先依第12章啟動本機API（8081），使用可重設的專用資料庫。從範例專案根目錄進入tests/e2e/chapters，再依序執行：

```bash
npx playwright test -c playwright.first-part.config.ts ch12/practice/api-manual.spec.ts --grep 'customer can list restaurants|latest order requires a customer token|customer cannot create a second active order' --workers=1 --retries=0 --trace=on
npx playwright test -c playwright.agent-loop.config.ts ch13/generator/latest-order-without-token.spec.ts ch13/generator/list-restaurants.spec.ts ch13/generator/reject-second-order.spec.ts --workers=1 --retries=0 --trace=on
npx playwright test -c playwright.agent-loop.config.ts ch13/generator/revised --workers=1 --retries=0 --trace=on
```

手寫檔另外兩支練習不納入本次三版比較；種子測試也沒有計入原始版或調整版的三支測試。自訂API網址或reset金鑰時，請確保測試與後端設定相同；第12章手寫範例使用固定localhost:8081。

## 風格比較

- 測試名稱與AAA接近第12章。主要request與expect仍留在各支測試，沒有藏進新helper。
- 原始版本來就共用demo Fixture；調整版繼續使用同一份Fixture，並非重新設計資料準備。
- 新版在三個檔案各增加一段相同beforeEach，並檢查seeded_order_id大於零；這仍是值得審查的重複。
- 清單檢查保留原本的非空、第一筆名稱有值，再加上至少一筆名稱是字串。兩版沒有完全相同的欄位比對嚴格度：缺少token用部分比對，再次訂餐用完整比對。
- 再次訂餐使用原訂單的地址與份數；手寫版使用測試地址與一份。三版測的業務情境相同，且都沒有在拒絕後再次查詢訂單筆數，因此不宣稱已驗證沒有新增訂單。

完整JSON結果、trace及新對話紀錄保留在本次本機證據資料夾，沒有將本機絕對路徑、示範資料庫或大型執行產物加入範例專案。
