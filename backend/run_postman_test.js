process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/ReMarket_test';

const http = require('http');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const app = require('./app');

async function executePostmanCollection() {
  console.log('=== VERIFYING POSTMAN COLLECTION AGAINST REMARKET_TEST ===');
  console.log(`Database: ${process.env.MONGODB_URI}`);

  const port = 3098;
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(port, '127.0.0.1', resolve));
  const testBaseUrl = `http://127.0.0.1:${port}/api`;
  console.log(`Test API Server running on ${testBaseUrl}\n`);

  // Đợi seed hoàn tất trên database test
  const User = require('./models/User');
  let retries = 0;
  while (mongoose.connection.readyState !== 1 || !(await User.findOne({ email: 'user@remarket.vn' }))) {
    await new Promise(r => setTimeout(r, 200));
    retries++;
    if (retries > 50) break;
  }

  const colPath = path.join(__dirname, '..', 'docs', 'postman', 'ReMarket.postman_collection.json');
  const envPath = path.join(__dirname, '..', 'docs', 'postman', 'ReMarket.postman_environment.json');

  const collection = JSON.parse(fs.readFileSync(colPath, 'utf8'));

  // Function resolve biến ngẫu nhiên trong Body nếu có (ví dụ {{$timestamp}})
  function resolveBody(str) {
    if (typeof str !== 'string') return str;
    let res = str.replace(/\{\{\$timestamp\}\}/g, () => Date.now().toString());
    res = res.replace(/\{\{\$randomInt\}\}/g, () => Math.floor(Math.random() * 1000).toString());
    res = res.replace(/\{\{\$isoTimestamp\}\}/g, () => new Date().toISOString());
    return res;
  }

  let totalRequests = 0;
  let passedTests = 0;
  let failedTests = 0;
  let currentAuthToken = '';

  for (const folder of collection.item) {
    console.log(`\n📁 FOLDER: ${folder.name}`);

    for (const item of folder.item) {
      totalRequests++;
      const req = item.request;
      const method = req.method;

      // URL trong collection là URL trực tiếp, ví dụ: http://localhost:3000/api/categories/cat-1
      // Kiểm tra tính hợp lệ: URL KHÔNG được chứa bất kỳ biến {{...}} nào
      if (req.url.raw.includes('{{') || req.url.raw.includes('}}')) {
        console.log(`  ❌ [URL INVALID] ${method} ${item.name} chứa biến trong URL: ${req.url.raw}`);
        failedTests++;
        continue;
      }

      // Ánh xạ sang máy chủ test port 3098
      let url = req.url.raw.replace('http://localhost:3000/api', testBaseUrl);

      const headers = { 'User-Agent': 'PostmanRuntime/7.39.0' };
      if (currentAuthToken) {
        headers['Authorization'] = `Bearer ${currentAuthToken}`;
      }

      if (req.header && req.header.length > 0) {
        req.header.forEach(h => {
          headers[h.key] = h.value;
        });
      }

      let body = undefined;
      if (req.body && req.body.mode === 'raw' && req.body.raw) {
        body = resolveBody(req.body.raw);
      }

      try {
        const fetchOptions = {
          method,
          headers
        };
        if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
          fetchOptions.body = body;
        }

        const res = await fetch(url, fetchOptions);

        let resData = null;
        const text = await res.text();
        try {
          resData = JSON.parse(text);
        } catch (e) {
          resData = text;
        }

        // Cập nhật JWT token xác thực phiên
        if (resData && typeof resData === 'object') {
          if (resData.token || resData.access_token) {
            currentAuthToken = resData.token || resData.access_token;
          } else if (resData.data && (resData.data.token || resData.data.access_token)) {
            currentAuthToken = resData.data.token || resData.data.access_token;
          }
        }
        if (url.includes('/auth/logout')) {
          currentAuthToken = '';
        }

        // Xác định status mong đợi từ test script
        let expectStatus = 200;
        const testCode = item.event && item.event[0] && item.event[0].script ? item.event[0].script.exec.join('\n') : '';
        const matchStatus = testCode.match(/pm\.response\.to\.have\.status\((\d+)\)/);
        if (matchStatus) {
          expectStatus = parseInt(matchStatus[1], 10);
        } else if (item.name.includes('401')) {
          expectStatus = 401;
        } else if (item.name.includes('404')) {
          expectStatus = 404;
        } else if (item.name.includes('400')) {
          expectStatus = 400;
        } else if (item.name.includes('201')) {
          expectStatus = 201;
        }

        const isStatusOk = res.status === expectStatus || 
          (expectStatus === 200 && res.status === 201) || 
          (expectStatus === 201 && res.status === 200) ||
          (testCode.includes('include(pm.response.code)') && [200, 201].includes(res.status)) ||
          (testCode.includes('oneOf') && (res.status === 200 || res.status === 201));

        if (isStatusOk) {
          console.log(`  ✅ [${res.status}] ${method} ${item.name}`);
          passedTests++;
        } else {
          console.log(`  ❌ [${res.status} != ${expectStatus}] ${method} ${item.name} -> ${JSON.stringify(resData)}`);
          failedTests++;
        }
      } catch (err) {
        console.log(`  ❌ [ERROR] ${method} ${item.name} -> ${err.message}`);
        failedTests++;
      }
    }
  }

  console.log('\n================ POSTMAN COLLECTION TEST REPORT ================');
  console.log(`Total Requests Tested: ${totalRequests}`);
  console.log(`Passed Requests:       ${passedTests}`);
  console.log(`Failed Requests:       ${failedTests}`);
  console.log(`Success Rate:          ${Math.round((passedTests / totalRequests) * 100)}%`);
  console.log('=================================================================\n');

  server.close();
  await mongoose.connection.close();
  process.exit(failedTests > 0 ? 1 : 0);
}

executePostmanCollection().catch(err => {
  console.error('Fatal collection test error:', err);
  process.exit(1);
});
