const http = require('http');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/ReMarket_test';

const app = require('./app');

async function testAllFrontendEndpoints() {
  const port = 3097;
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(port, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${port}/api`;
  console.log(`Server listening on ${baseUrl}`);

  // Test endpoints called by frontend
  const endpoints = [
    { method: 'GET', path: '/health' },
    { method: 'GET', path: '/auth/me' },
    { method: 'POST', path: '/auth/login', body: { email: 'user@remarket.vn', password: 'user123' } },
    { method: 'GET', path: '/categories' },
    { method: 'GET', path: '/posts' },
    { method: 'GET', path: '/posts?status=all' },
    { method: 'GET', path: '/users' },
    { method: 'GET', path: '/transactions' },
    { method: 'GET', path: '/reports' },
    { method: 'GET', path: '/eco/gifts' },
    { method: 'GET', path: '/eco/exchanges' },
    { method: 'GET', path: '/wallet/balance?user_id=usr-101' },
    { method: 'GET', path: '/wallet/transactions?user_id=usr-101' },
    { method: 'GET', path: '/favorites?user_id=usr-101' },
    { method: 'GET', path: '/conversations?user_id=usr-101' },
    // Also test duplicate /api/api
    { method: 'GET', path: '/api/posts' },
    { method: 'GET', path: '/api/health' }
  ];

  console.log('--- Testing endpoints against Express ---');
  for (const ep of endpoints) {
    const url = `${baseUrl}${ep.path}`;
    const opts = { method: ep.method, headers: { 'Content-Type': 'application/json' } };
    if (ep.body) opts.body = JSON.stringify(ep.body);
    const res = await fetch(url, opts);
    console.log(`[${res.status}] ${ep.method} ${ep.path} -> ${url}`);
  }

  server.close();
  await mongoose.connection.close();
}

testAllFrontendEndpoints().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
