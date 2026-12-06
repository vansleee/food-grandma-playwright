const assert = require('node:assert/strict');
const { request } = require('../../tests/e2e/chapters/node_modules/@playwright/test');

async function verify(baseURL) {
  const http = await request.newContext({ baseURL });
  try {
    const cases = [
      ['註冊', 'POST', '/api/restaurant/sign_up/', 3],
      ['一般寫入', 'PUT', '/api/restaurant/me/', 20],
      ['登入', 'POST', '/api/social/token/', 8],
    ];
    for (const [name, method, path, limit] of cases) {
      let blocked = false;
      // 空白資料不會建立帳號或修改餐廳。各節點的計數可能稍晚生效。
      for (let attempt = 1; attempt <= limit + 3; attempt++) {
        const response = await http.fetch(path, { method, data: {}, timeout: 12000 });
        const status = response.status();
        if (status === 429) {
          assert.equal(response.headers()['retry-after'], '60');
          console.log('%s：第 %d 次請求收到 429。', name, attempt);
          blocked = true;
          break;
        }
        assert.ok(status === 401 || status === 422, name + ' 收到非預期狀態碼 ' + status);
      }
      assert.ok(blocked, name + ' 超過限制後應回傳 429');
    }
    assert.equal((await http.get('/docs')).status(), 200);
    console.log('達到寫入限制後 /docs 仍可開啟。');
  } finally {
    await http.dispose();
  }
}

verify(new URL(process.argv[2]).origin).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
