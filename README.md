# 阿嬤，這次讓 AI 測試就好！

這是《阿嬤，這次讓 AI 測試就好！》的範例專案。書中用 Food Grandma 訂餐網站示範手動測試、Playwright 自動化測試，以及如何請 AI 規劃、撰寫與修復測試。

[跑第一支測試](#下載後跑第一支測試) · [章節環境設定](#章節環境設定) · [啟動 Food Grandma](#啟動-food-grandma) · [執行餐點測試](#執行-ai-產生的餐點測試) · [逐章範例對照表](#逐章範例對照表) · [預期失敗的練習](#預期失敗的練習)

## 下載後跑第一支測試

先準備 Git 和 Node.js。從終端機執行以下指令，macOS 和 Windows PowerShell 都適用。

```bash
git clone https://github.com/grandma-test-lab/food-grandma-playwright.git
cd food-grandma-playwright/tests/e2e/chapters/ch03
npm ci
npx playwright install chromium
npx playwright test
```

第 03 章的[範例測試](tests/e2e/chapters/ch03/tests/example.spec.ts)會開啟 Playwright 官網，預期顯示 `1 passed`。這一步需要網路連線。要查看報告，在同一個目錄執行 `npx playwright show-report`。

Food Grandma 的後端、餐廳管理網站及顧客與外送員網站都隨專案下載。要跑 Food Grandma 的章節範例，請依[第一次執行的環境設定](#章節環境設定)安裝 Python 套件、網站套件與測試套件。需要先手動啟動網站的練習，請看[本機網站啟動方式](#啟動-food-grandma)。

## 按書中進度找範例

[全書 36 章的範例對照表](#逐章範例對照表)列出各章的程式碼、執行方式，以及哪些練習會刻意重現失敗。

| 書中章節 | 從哪裡開始 |
| --- | --- |
| 第 01～15 章 | [逐章範例](#逐章範例對照表)。第 12、13 章比較手寫與 Generator 的 API 測試，第 14、15 章比較同一組 UI 測試。 |
| 第 16～29 章 | [章節執行器](#按章執行)。書中的指令沿用範例編號 15～28。 |
| 第 30～36 章 | 先從[產品規格](specs/)整理驗收情境，再使用 [Agent 範例](tests/e2e/ai-agent/food-grandma-fastapi/)規劃、產生與修復測試。 |

例如，要執行第 16 章的 Page Object Model 範例，請從專案根目錄執行：

```text
npm --prefix tests/e2e/chapters run chapter -- 15
```

## 章節環境設定

以下指令從範例專案根目錄執行。若剛跑完第 03 章，先在 `tests/e2e/chapters/ch03/` 輸入 `cd ../../../..` 回到根目錄。先建立後端 Python 環境。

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

### 按章執行

從根目錄執行：

```text
npm --prefix tests/e2e/chapters run chapter -- 04
npm --prefix tests/e2e/chapters run chapter -- 05
```

如果已在 tests/e2e/chapters/，就使用 `npm run chapter -- 04`。不要在 ch04/、ch05/ 等子目錄再次加上從根目錄計算的 --prefix。

第 03 章是獨立 npm 專案；第 08～15 章使用直接 Playwright 指令及書中的本機服務，請依[逐章對照表](#逐章範例對照表)及正文操作。

執行器會建立獨立的測試資料庫，並使用 18081、18082、18880 三個連接埠啟動服務。測試結束後會關閉這次啟動的服務。若連接埠已被使用，請先查看終端機顯示的連接埠編號。

### 執行結果

每次執行的結果與本機測試資料庫位於終端機顯示的 `tests/e2e/chapters/test-results/<執行編號>/`。直接執行 Playwright 時另寫入 `tests/e2e/chapters/test-results/direct/`，不清除執行器的資料夾。這些本機產物不納入版本控制。需要放到其他位置時設定 `CHAPTER_RUN_ROOT`。

`npm --prefix tests/e2e/chapters run chapter -- all` 執行第二部分。第 28 章的固定等待反例會造成非零結束狀態；應查看逐項結果，不能把全部失敗都當成預期。

型別檢查：

```text
npm --prefix tests/e2e/chapters run typecheck
```

書中指定的通過／失敗 trace 與診斷事件留在 [ch27/](tests/e2e/chapters/ch27/)；平行執行的既有時間摘要留在 [ch26/](tests/e2e/chapters/ch26/)。實際重跑的秒數不一定與書中相同。Windows 指令已提供對應語法，本次實跑平台為 macOS。

## 啟動 Food Grandma

手寫測試專案（`manual/`）和第三部分的 Agent 練習都需要先啟動網站。第 16～29 章使用[章節執行器](#按章執行)，執行器會自行準備服務與測試資料庫。

請先安裝並啟動 Docker。若剛在第 03 章的資料夾跑完第一支測試，先用 `cd ../../../..` 回到專案根目錄。以下指令在範例專案根目錄執行，macOS 與 Windows PowerShell 相同：

```text
docker compose -f food-grandma-fastapi/docker-compose.yml up -d --build
docker compose -f food-grandma-web/docker-compose.yml up -d --build
```

先啟動後端，讓它建立共用的 `food-grandma-network`，再啟動網站。後端會準備示範資料，管理網站由顧客網站轉接，使用下列網址：

| 服務 | 網址 |
| --- | --- |
| Food Grandma 網站 | http://localhost:8082 |
| 餐廳管理網站 | http://localhost:8082/management/ |
| API | http://localhost:8081 |
| API 文件 | http://localhost:8081/docs |

本機開發時，管理網站的內部服務使用 5180。瀏覽器與本頁的測試指令使用 8082，由網站轉送管理頁面與 API 請求。請使用練習資料庫；既有測試可能會重設示範資料。

### 執行人工撰寫的測試

從範例專案根目錄執行，macOS 與 Windows PowerShell 相同：

```text
cd tests/e2e/manual/food-grandma-fastapi
npm install
npx playwright install chromium
npx playwright test tests/meals.spec.ts --project=chromium --workers=1
```

依書中練習替換測試檔名。若要執行這個專案的全部測試，使用 `npm test`；開啟報告使用 `npx playwright show-report`。

### 執行 AI 產生的餐點測試

餐點價格修改的 [計畫與程式碼](tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/04-meal-management/) 保存在 generated 目錄。先從範例專案根目錄進入它的測試專案並安裝套件：

```text
cd tests/e2e/ai-agent/food-grandma-fastapi
npm install
npx playwright install chromium
```

接著在同一個終端機指定網站及 API 網址，執行餐點測試。`playwright.generated.config.ts` 在目前資料夾，不能從範例專案根目錄直接使用同一個相對路徑。

macOS（zsh／bash）：

```bash
WEB_BASE_URL=http://localhost:8082 API_BASE_URL=http://localhost:8081 \
npx playwright test tests/generated/04-meal-management/e2e/edit-meal-price.spec.ts \
  --config=playwright.generated.config.ts --project=e2e --workers=1 --retries=0
```

Windows（PowerShell）：

```powershell
$env:WEB_BASE_URL='http://localhost:8082'
$env:API_BASE_URL='http://localhost:8081'
npx playwright test tests/generated/04-meal-management/e2e/edit-meal-price.spec.ts --config=playwright.generated.config.ts --project=e2e --workers=1 --retries=0
```

這份設定未指定 `WEB_BASE_URL` 時會使用 5180，請保留上面的網址設定。Healer 的修復案例與 [測試維護挑戰](tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/06-test-maintenance/README.md) 依書中指定檔案或啟動器執行，不直接將整個 generated 目錄當成全部應通過的測試。

### 停止網站

從範例專案根目錄執行：

```text
docker compose -f food-grandma-web/docker-compose.yml down
docker compose -f food-grandma-fastapi/docker-compose.yml down
```

以上指令保留資料庫使用的 Docker volume。第二部分的獨立服務由章節執行器自行停止，不使用這兩個指令管理。

## 逐章範例對照表

本表依目前 36 章書稿逐章核對。章節資料夾、測試案例編號與執行器參數沿用書中已列出的值，**不以資料夾名稱推測書中章號**。例如第 14、15 章使用 ch15、ch16；第 16 章的 POM 位於 ch17/pom；第 18 章的 Page Factory 則位於 ch17/。

[章節環境設定](#章節環境設定) · [按章執行](#按章執行)

表 1　目前書稿的逐章入口

| 書中章號 | 主題 | 保留的範例位置 | 執行或閱讀重點 |
| --- | --- | --- | --- |
| 01 | 手寫菜單，還需要手動測試嗎？ | [specs/README.md](specs/README.md) | 觀念章，沒有獨立測試 |
| 02 | 講過的話，用 Claude Code 的 Skill 記下來 | [.claude/](.claude/) | 依書中步驟在自己的練習目錄建立 Skill 與 Agent |
| 03 | 先別急著測功能，用 Playwright 跑起第一支測試 | [tests/e2e/chapters/ch03/](tests/e2e/chapters/ch03/) | 獨立 npm 專案；執行 Playwright 與 BDD 範例 |
| 04 | 讓阿嬤一眼就看懂的測試，怎麼用 AAA 和 Gherkin 寫？ | [tests/e2e/chapters/ch04/](tests/e2e/chapters/ch04/) | `npm --prefix tests/e2e/chapters run chapter -- 04` |
| 05 | 懶人整理法，讓測試程式碼模組化 | [tests/e2e/chapters/ch05/](tests/e2e/chapters/ch05/) | `npm --prefix tests/e2e/chapters run chapter -- 05` |
| 06 | 阿嬤我看不懂程式碼，也能知道這支測試做了什麼嗎？ | [tests/e2e/chapters/ch06/](tests/e2e/chapters/ch06/) | `npm --prefix tests/e2e/chapters run chapter -- 06` |
| 07 | 怎麼用傳統的測試金字塔，讓 AI 從需求寫出測試程式碼？ | [tests/e2e/chapters/ch07/](tests/e2e/chapters/ch07/) | `npm --prefix tests/e2e/chapters run chapter -- 07` |
| 08 | 有了測試計畫，讓 AI 寫出第一版測試程式碼 | [tests/e2e/chapters/ch08/practice/](tests/e2e/chapters/ch08/practice/) | `npm --prefix tests/e2e/chapters run chapter -- 08` |
| 09 | 測試計畫不用自己寫，交給 Playwright Planner Agent | [tests/e2e/chapters/ch09/agent-loop/](tests/e2e/chapters/ch09/agent-loop/) | seed.spec.ts、verify-plan.spec.ts、plan-rerun.md |
| 10 | 阿嬤看過測試計畫了，換 Generator 寫出能跑的測試 | [tests/e2e/chapters/ch10/agent-loop/](tests/e2e/chapters/ch10/agent-loop/) | restaurant-mark-ready.rerun.spec.ts；保留書中的預期失敗 |
| 11 | 東西都壞掉了，讓 Healer Agent 來修測試 | [tests/e2e/chapters/ch11/agent-loop/](tests/e2e/chapters/ch11/agent-loop/) | restaurant-mark-ready.rerun.spec.ts；修復後版本 |
| 12 | Playwright Agent 寫的 API 測試真的比較好嗎？手寫測試篇 | [tests/e2e/chapters/ch12/practice/](tests/e2e/chapters/ch12/practice/) | api-manual.spec.ts；三個主測試與兩題練習 |
| 13 | Playwright Agent 寫的 API 測試真的比較好嗎？AI 產生測試篇 | [tests/e2e/chapters/ch13/generator/](tests/e2e/chapters/ch13/generator/) | 原始三支 API 測試及 revised/ 三支調整版 |
| 14 | 不可能連 UI 測試都是 AI 寫得比較好吧？撰寫測試篇 | [tests/e2e/chapters/ch15/manual/](tests/e2e/chapters/ch15/manual/) | ui-manual.spec.ts 與 examples/；手寫三支 UI 測試及練習 |
| 15 | 不可能連 UI 測試都是 AI 寫得比較好吧？AI 產生測試篇 | [tests/e2e/chapters/ch16/generated/](tests/e2e/chapters/ch16/generated/) | original/、revised/ 與 examples/；共用 test-cases.md、seed.spec.ts |
| 16 | 登入步驟寫一次就好：Page Object Model（POM） | [tests/e2e/chapters/ch17/pom/](tests/e2e/chapters/ch17/pom/) | `npm --prefix tests/e2e/chapters run chapter -- 15` |
| 17 | 用 Playwright 找對訂單，等畫面準備好 | [tests/e2e/chapters/ch18/locators/](tests/e2e/chapters/ch18/locators/) | `npm --prefix tests/e2e/chapters run chapter -- 16` |
| 18 | 什麼時候要用 Page Factory？ | [tests/e2e/chapters/ch17/meal-price.spec.ts](tests/e2e/chapters/ch17/meal-price.spec.ts) | `npm --prefix tests/e2e/chapters run chapter -- 17` |
| 19 | 用 Component Object Model 封裝訂單列 | [tests/e2e/chapters/ch18/meal-price.spec.ts](tests/e2e/chapters/ch18/meal-price.spec.ts) | `npm --prefix tests/e2e/chapters run chapter -- 18` |
| 20 | 訂餐流程怎麼寫？流暢介面與 Workflow Facade | [tests/e2e/chapters/ch19/](tests/e2e/chapters/ch19/) | `npm --prefix tests/e2e/chapters run chapter -- 19` |
| 21 | 顧客、餐廳與外送員怎麼一起測？認識 Screenplay Pattern | [tests/e2e/chapters/ch20/](tests/e2e/chapters/ch20/) | `npm --prefix tests/e2e/chapters run chapter -- 20` |
| 22 | 用 Fixture 準備測試資料和登入環境，測完再清理 | [tests/e2e/chapters/ch21/](tests/e2e/chapters/ch21/) | `npm --prefix tests/e2e/chapters run chapter -- 21` |
| 23 | 用 CSV 清單測試新增餐點：Data-Driven Testing | [tests/e2e/chapters/ch22/](tests/e2e/chapters/ch22/) | `npm --prefix tests/e2e/chapters run chapter -- 22` |
| 24 | 用 Test Data Builder 組訂餐資料，用 Object Mother 命名常用情境 | [tests/e2e/chapters/ch23/](tests/e2e/chapters/ch23/) | `npm --prefix tests/e2e/chapters run chapter -- 23` |
| 25 | 用 Strategy 處理認證，用 Adapter 轉換餐點資料 | [tests/e2e/chapters/ch24/role-auth/](tests/e2e/chapters/ch24/role-auth/) | `npm --prefix tests/e2e/chapters run chapter -- 24`。ROLE-T01 v1／v2、Bearer 認證練習；另保留 ch24/meal-price.spec.ts |
| 26 | 用 Repository 整理餐點的新增與查詢 | [tests/e2e/chapters/ch25/repository/](tests/e2e/chapters/ch25/repository/) | `npm --prefix tests/e2e/chapters run chapter -- 25`。實作另指定 `ch25/repository/playwright.config.ts`，比較有無 Repository 的寫法；ch25/meal-price.spec.ts 另含 Fake 檢查 |
| 27 | 兩支改價測試怎麼一起跑？ | [tests/e2e/chapters/ch26/](tests/e2e/chapters/ch26/) | `npm --prefix tests/e2e/chapters run chapter -- 26`。worker-mode/ 平行前後、共享資料反例；ai-generated/ 新增測試 |
| 28 | 同一支測試時過時不過？找出 Flaky Test 的原因 | [tests/e2e/chapters/ch27/](tests/e2e/chapters/ch27/) | `npm --prefix tests/e2e/chapters run chapter -- 27`。meal-load.spec.ts、traces/、claude-diagnosis/；每版四次 |
| 29 | 回顧測試設計模式，審查 AI 寫出的測試 | [tests/e2e/chapters/ch28/review/](tests/e2e/chapters/ch28/review/) | `npm --prefix tests/e2e/chapters run chapter -- 28`。meal-load.before.spec.ts 與 meal-load.after.spec.ts；各四次 |
| 30 | SDD 實戰：從 Food Grandma 的業務規則到驗收情境 | [specs-draft/01-restaurant-auth/](specs-draft/01-restaurant-auth/) | 搭配 specs/、specs-generated/ 及 .github/prompts/generate-spec.md |
| 31 | OpenAPI 與契約：驗證 Food Grandma API 的格式與行為 | [tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/03-order-mark-ready/](tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/03-order-mark-ready/) | mark-ready.spec.ts、mark-ready-non-cooking-v3.spec.ts 及正文比較版本 |
| 32 | 從規格到瀏覽器測試：使用 Claude Code 與 Playwright Agents | [tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/04-meal-management/](tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/04-meal-management/) | plan-meal-t02.md、e2e/edit-meal-price.spec.ts、support/ |
| 33 | Regression 迴圈：讓 Healer 修測試而不掩蓋缺陷 | [tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/04-meal-management/](tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/04-meal-management/) | 修復後 e2e/ 與可重新練習的 examples/*.before.ts |
| 34 | Food Grandma 測試維護挑戰：準備好再交給 AI | [tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/06-test-maintenance/](tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/06-test-maintenance/) | README.md、examples/ 及 scripts/maintenance-challenge.mjs |
| 35 | 和 Healer 一起調查：四個完整演練 | [tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/06-test-maintenance/](tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/06-test-maintenance/) | case-02、04、05、07；修復版本與失敗版本分開 |
| 36 | 換你維護測試：延伸練習與全書收尾 | [tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/06-test-maintenance/](tests/e2e/ai-agent/food-grandma-fastapi/tests/generated/06-test-maintenance/) | 其餘六題與 network-practice.spec.ts |

### 預期失敗的練習

- 第 10 章保留 Generator 的原始失敗，下一章使用修復版本。不要把兩章同時執行的結果當成全書回歸測試。
- 第 14 章的 driver-context-cleanup.failure.ts 刻意讓驗收失敗，用來確認 Fixture 仍有清理資源。
- 第 17 章 first-row 版會操作錯誤訂單；order-id 版驗證修正後的定位方式。
- 第 27 章 shared 版共用同一筆餐點，預期一支通過、一支失敗。before 與 after 使用獨立餐點，兩支都應通過。
- 第 28 章 none 固定等待版跑四次，預期延遲 900 毫秒的兩次失敗，沒有額外延遲的兩次通過；v1、v2 的條件等待各四次應通過。
- 第 33～36 章 examples/ 放修復前版本；e2e/ 放可執行的修復版本。照書中步驟複製反例後，測試會如實失敗。
- 原始 v1、v2 的 ROLE-T02 另有規格與實作差異；書中使用的 ROLE-T01 與 MEAL-T02 不應因此跳過。

### 範例收錄範圍

第 13 章延伸閱讀仍引用 tests/e2e/manual/food-grandma-fastapi/，因此這份既有實戰專案也保留；正文的 API 對照仍以 ch12/practice/ 為準。

保留書中提到的測試、提示詞、測試案例、計畫、規格、共用程式，以及執行所需的設定與套件清單。第 28 章明確使用的通過／失敗 trace ZIP 與解開後的事件檔保留；第 27 章的 worker 執行時間摘要也保留。

## 專案目錄

| 位置 | 內容 |
| --- | --- |
| [tests/e2e/](tests/e2e/) | 各章測試、原始 v1／v2、AI Agent 練習及共用程式 |
| [specs/](specs/) | Food Grandma 的功能規格與驗收測試案例 |
| [food-grandma-fastapi/](food-grandma-fastapi/) | FastAPI 後端 |
| [food-grandma-management/](food-grandma-management/) | 餐廳管理網站 |
| [food-grandma-web/](food-grandma-web/) | 顧客與外送員網站 |

要回報勘誤或執行問題，請在 GitHub Issues 附上書中章號、執行指令、作業系統與相關錯誤訊息。
