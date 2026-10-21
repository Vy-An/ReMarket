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
  const baseUrl = `http://127.0.0.1:${port}/api`;
  console.log(`Test API Server running on ${baseUrl}\n`);

  // Wait for seed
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
  const environment = JSON.parse(fs.readFileSync(envPath, 'utf8'));

  // Build variable map
  const envMap = {};
  environment.values.forEach(v => {
    envMap[v.key] = v.value;
  });
  envMap['baseUrl'] = baseUrl;

  function resolveVars(str) {
    if (typeof str !== 'string') return str;
    let res = str.replace(/\{\{\$timestamp\}\}/g, () => Date.now().toString());
    res = res.replace(/\{\{\$randomInt\}\}/g, () => Math.floor(Math.random() * 1000).toString());
    res = res.replace(/\{\{\$isoTimestamp\}\}/g, () => new Date().toISOString());
    return res.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (match, key) => {
      return envMap[key] !== undefined ? envMap[key] : match;
    });
  }

  let totalRequests = 0;
  let passedTests = 0;
  let failedTests = 0;
  let cookieJar = '';

  for (const folder of collection.item) {
    console.log(`\n📁 FOLDER: ${folder.name}`);

    for (const item of folder.item) {
      totalRequests++;
      const req = item.request;
      const method = req.method;
      let url = resolveVars(req.url.raw);

      const headers = { 'User-Agent': 'PostmanRuntime/7.39.0' };
      if (cookieJar) {
        headers['Cookie'] = cookieJar;
      }

      if (req.header && req.header.length > 0) {
        req.header.forEach(h => {
          headers[h.key] = resolveVars(h.value);
        });
      }

      let body = undefined;
      if (req.body && req.body.mode === 'raw' && req.body.raw) {
        body = resolveVars(req.body.raw);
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

        // Update cookie jar if set-cookie header present
        const setCookie = res.headers.get('set-cookie');
        if (setCookie) {
          cookieJar = setCookie;
        }

        let resData = null;
        const text = await res.text();
        try {
          resData = JSON.parse(text);
        } catch (e) {
          resData = text;
        }

        // Determine expected status from Postman test script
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
          (testCode.includes('oneOf') && (res.status === 200 || res.status === 201));

        if (isStatusOk) {
          console.log(`  ✅ [${res.status}] ${method} ${item.name}`);
          passedTests++;

          // Extract variables if available
          if (resData && typeof resData === 'object' && resData.data) {
            if (item.name.includes('Đăng nhập') && resData.data.id) {
              if (item.name.includes('Admin')) {
                envMap['adminId'] = resData.data.id;
              } else {
                envMap['userId'] = resData.data.id;
              }
            }
          }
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
