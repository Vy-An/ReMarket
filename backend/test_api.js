const http = require('http');
const app = require('./app');
const mongoose = require('mongoose');

async function runTests() {
  console.log('--- Starting Automated ReMarket API End-to-End Test Suite ---');
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(3099, '127.0.0.1', resolve));
  const baseUrl = 'http://127.0.0.1:3099/api';
  console.log(`Test server running on ${baseUrl}`);

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(` PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(` FAIL: ${name} ->`, err.message);
      failed++;
    }
  }

  // 1. Health check
  await test('GET /health', async () => {
    const res = await fetch(`${baseUrl}/health`);
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (data.status !== 'ok') throw new Error(`Expected status ok, got ${data.status}`);
  });

  // 2. Auth login (Demo User)
  let userCookie = '';
  await test('POST /auth/login (User)', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@remarket.vn', password: 'user123' })
    });
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !data.data) throw new Error(`Login failed: ${data.message}`);
    userCookie = res.headers.get('set-cookie') || '';
  });

  // 3. Auth login (Admin)
  await test('POST /auth/login (Admin)', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@remarket.vn', password: 'admin123' })
    });
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || data.data.role !== 'admin') throw new Error(`Admin login failed: ${data.message}`);
  });

  // 4. GET /categories
  await test('GET /categories', async () => {
    const res = await fetch(`${baseUrl}/categories`);
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data) || data.data.length === 0) throw new Error('Categories list empty');
  });

  // 5. GET /posts
  await test('GET /posts', async () => {
    const res = await fetch(`${baseUrl}/posts`);
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data)) throw new Error('Posts list empty');
  });

  // 6. POST /posts (Create post)
  let createdPostId = '';
  await test('POST /posts (Create ad)', async () => {
    const res = await fetch(`${baseUrl}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Bàn phím cơ DareU EK87 New 99%',
        category: 'do-dien-tu',
        price: 350000,
        description: 'Bàn phím cơ gõ êm, switch red, còn hộp và hóa đơn.',
        location: 'Hà Nội',
        seller_id: 'usr-101',
        seller_name: 'Nguyễn Văn An'
      })
    });
    if (res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !data.data || !data.data.id) throw new Error('Failed to create post');
    createdPostId = data.data.id;
  });

  // 7. GET /posts/:id
  await test(`GET /posts/${createdPostId}`, async () => {
    const res = await fetch(`${baseUrl}/posts/${createdPostId}`);
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || data.data.title !== 'Bàn phím cơ DareU EK87 New 99%') throw new Error('Post not found or wrong title');
  });

  // 8. PATCH /posts/:id/status
  await test(`PATCH /posts/${createdPostId}/status (Approve)`, async () => {
    const res = await fetch(`${baseUrl}/posts/${createdPostId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'active' })
    });
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || data.data.status !== 'active') throw new Error('Status not updated');
  });

  // 9. DELETE /posts/:id
  await test(`DELETE /posts/${createdPostId}`, async () => {
    const res = await fetch(`${baseUrl}/posts/${createdPostId}`, {
      method: 'DELETE'
    });
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error('Failed to delete/hide post');
  });

  // 10. GET /users
  await test('GET /users', async () => {
    const res = await fetch(`${baseUrl}/users`);
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data) || data.data.length === 0) throw new Error('Users empty');
  });

  // 11. PATCH /users/:id/toggle-lock
  await test('PATCH /users/usr-102/toggle-lock', async () => {
    const res = await fetch(`${baseUrl}/users/usr-102/toggle-lock`, {
      method: 'PATCH'
    });
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error('Failed to toggle lock');
    // Toggle back to unlocked
    await fetch(`${baseUrl}/users/usr-102/toggle-lock`, { method: 'PATCH' });
  });

  // 12. GET /transactions
  await test('GET /transactions', async () => {
    const res = await fetch(`${baseUrl}/transactions`);
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data)) throw new Error('Transactions empty');
  });

  // 13. GET /reports
  let firstReportId = '';
  await test('GET /reports', async () => {
    const res = await fetch(`${baseUrl}/reports`);
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data)) throw new Error('Reports empty');
    if (data.data.length > 0) firstReportId = data.data[0].id;
  });

  // 14. PATCH /reports/:id/dismiss
  if (firstReportId) {
    await test(`PATCH /reports/${firstReportId}/dismiss`, async () => {
      const res = await fetch(`${baseUrl}/reports/${firstReportId}/dismiss`, {
        method: 'PATCH'
      });
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.success) throw new Error('Failed to dismiss report');
    });
  }

  // 15. GET /eco/gifts and /eco/exchanges
  await test('GET /eco/gifts & /eco/exchanges', async () => {
    const [res1, res2] = await Promise.all([
      fetch(`${baseUrl}/eco/gifts`),
      fetch(`${baseUrl}/eco/exchanges`)
    ]);
    if (res1.status !== 200 || res2.status !== 200) throw new Error('Eco endpoints failed');
  });

  // 16. GET /conversations
  await test('GET /conversations', async () => {
    const res = await fetch(`${baseUrl}/conversations?user_id=usr-101`);
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error('Conversations failed');
  });

  // 17. GET /favorites
  await test('GET /favorites', async () => {
    const res = await fetch(`${baseUrl}/favorites?user_id=usr-101`);
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error('Favorites failed');
  });

  console.log(`\n================ TEST SUMMARY ================`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total:  ${passed + failed}`);
  console.log(`==============================================\n`);

  server.close();
  await mongoose.connection.close();
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
