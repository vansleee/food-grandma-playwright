# 逐章範例與執行方式

[36 章逐章入口](../../../README.md#逐章範例對照表)列出目前書稿對應的資料夾。第一部分從 ch03 開始；第二部分沿用執行器參數 15～28，對應目前書中第 16～29 章。請依表格與正文執行，不把參數當作目前書中章號。

## 開始執行

以下命令以範例專案根目錄為起點。先建立後端 Python 環境。

macOS：

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r food-grandma-fastapi/requirements.txt
```

Windows PowerShell：

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r food-grandma-fastapi/requirements.txt
```

再安裝兩個網站、章節與原始比較版的套件。

```text
npm ci --prefix food-grandma-management
npm ci --prefix food-grandma-web
npm ci --prefix tests/e2e/chapters
npm ci --prefix tests/e2e/v1
npm ci --prefix tests/e2e/v2
npm --prefix tests/e2e/chapters exec -- playwright install chromium
```

執行器自動尋找根目錄或後端的 .venv。使用其他環境時，可設定 FOOD_GRANDMA_PYTHON 為已安裝後端套件的 Python 執行檔。

## 按章執行

從根目錄執行：

```text
npm --prefix tests/e2e/chapters run chapter -- 04
npm --prefix tests/e2e/chapters run chapter -- 05
```

如果已在 tests/e2e/chapters/，就使用 `npm run chapter -- 04`。不要在 ch04/、ch05/ 等子目錄再次加上從根目錄計算的 --prefix。

第 03 章是獨立 npm 專案；第 08～15 章使用直接 Playwright 指令及書中的本機服務，請依[逐章對照表](../../../README.md#逐章範例對照表)及正文操作。

表 1　第二部分的書中章號與執行器參數

| 書中章號 | 主題 | 執行器參數 |
| --- | --- | --- |
| 16 | POM | 15 |
| 17 | 定位元素與畫面就緒 | 16 |
| 18 | Page Factory | 17 |
| 19 | Component Object Model | 18 |
| 20 | Fluent Interface 與 Workflow Facade | 19 |
| 21 | Screenplay | 20 |
| 22 | Fixture | 21 |
| 23 | Data-Driven Testing | 22 |
| 24 | Test Data Builder 與 Object Mother | 23 |
| 25 | Strategy 與 Adapter | 24；ROLE-T01 使用書中的 v1／v2 指令 |
| 26 | Repository 與 Fake | 25；實作另指定 ch25/repository/playwright.config.ts |
| 27 | 平行執行 | 26；預設比較書中的 before／after |
| 28 | Flaky Test | 27；每版四次，none 包含兩次預期失敗 |
| 29 | 審查與重構 | 28；預設執行 ch28/review 的 before／after |

例如，執行書中第 20 章：

```text
npm --prefix tests/e2e/chapters run chapter -- 19
```

執行器使用新的資料庫與 18081、18082、18880 連接埠，完成後停止本次服務。若連接埠已被使用，會停止並回報；不會終止別人的服務。

## 執行結果

每次執行的結果與本機測試資料庫位於終端機顯示的 test-results/<執行編號>/。直接執行 Playwright 時另寫入 test-results/direct/，不清除執行器的資料夾。這些本機產物不納入版本控制。需要放到其他位置時設定 CHAPTER_RUN_ROOT。

`npm --prefix tests/e2e/chapters run chapter -- all` 執行第二部分。第 28 章的固定等待反例會造成非零結束狀態；應查看逐項結果，不能把全部失敗都當成預期。

型別檢查：

```text
npm --prefix tests/e2e/chapters run typecheck
```

書中指定的通過／失敗 trace 與診斷事件留在 ch27/；平行執行的既有時間摘要留在 ch26/。實際重跑的秒數不一定與書中相同。Windows 指令已提供對應語法，本次實跑平台為 macOS。
