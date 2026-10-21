process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/ReMarket_test';

const http = require('http');
const app = require('./app');
const mongoose = require('mongoose');

async function runTests() {
  console.log('--- Starting Automated ReMarket API End-to-End Test Suite ---');
  console.log(`Target Test Database: ${process.env.MONGODB_URI}`);
  
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(3099, '127.0.0.1', resolve));
  const baseUrl = 'http://127.0.0.1:3099/api';
  console.log(`Test server running on ${baseUrl}\n`);

  // Chờ Mongoose kết nối và hoàn tất nạp dữ liệu seed
  const User = require('./models/User');
  let retries = 0;
  while (mongoose.connection.readyState !== 1 || !(await User.findOne({ email: 'user@remarket.vn' }))) {
    await new Promise(r => setTimeout(r, 200));
    retries++;
    if (retries > 50) break; // 10 giây tối đa
  }
  console.log('MongoDB Test Database connection & seeding ready.\n');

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
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (data.status !== 'ok') throw new Error(`Expected status ok, got ${data.status}`);
  });

  // 2. Auth login (Demo User)
  await test('POST /auth/login (User)', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@remarket.vn', password: 'user123' })
    });
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !data.data) throw new Error(`Login failed: ${data.message}`);
  });

  // 3. Auth login (Admin)
  await test('POST /auth/login (Admin)', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@remarket.vn', password: 'admin123' })
    });
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || data.data.role !== 'admin') throw new Error(`Admin login failed: ${data.message}`);
  });

  // 4. Register new user
  const uniqueEmail = `test_${Date.now()}@remarket.vn`;
  await test('POST /auth/register', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Người Dùng Test',
        email: uniqueEmail,
        phone: '0909998888',
        password: 'password123'
      })
    });
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error(`Register failed: ${data.message}`);
  });

  // 5. GET /categories
  await test('GET /categories', async () => {
    const res = await fetch(`${baseUrl}/categories`);
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data) || data.data.length === 0) throw new Error('Categories list empty');
  });

  // 6. GET /posts
  await test('GET /posts', async () => {
    const res = await fetch(`${baseUrl}/posts`);
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data)) throw new Error('Posts list empty');
  });

  // 7. POST /posts (Create post)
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
        seller_name: 'Nguyễn Văn A'
      })
    });
    if (res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !data.data || !data.data.id) throw new Error('Failed to create post');
    createdPostId = data.data.id;
  });

  // 8. GET /posts/:id
  await test(`GET /posts/${createdPostId}`, async () => {
    const res = await fetch(`${baseUrl}/posts/${createdPostId}`);
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || data.data.title !== 'Bàn phím cơ DareU EK87 New 99%') throw new Error('Post not found or wrong title');
  });

  // 9. PATCH /posts/:id/status
  await test(`PATCH /posts/${createdPostId}/status (Approve)`, async () => {
    const res = await fetch(`${baseUrl}/posts/${createdPostId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'active' })
    });
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || data.data.status !== 'active') throw new Error('Status not updated');
  });

  // 10. DELETE /posts/:id
  await test(`DELETE /posts/${createdPostId}`, async () => {
    const res = await fetch(`${baseUrl}/posts/${createdPostId}`, {
      method: 'DELETE'
    });
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error('Failed to delete/hide post');
  });

  // 11. GET /users
  await test('GET /users', async () => {
    const res = await fetch(`${baseUrl}/users`);
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data) || data.data.length === 0) throw new Error('Users empty');
  });

  // 12. PUT /users/:id (Profile update)
  await test('PUT /users/usr-101 (Profile Update)', async () => {
    const res = await fetch(`${baseUrl}/users/usr-101`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Nguyễn Văn A',
        phone: '0912 345 678',
        address: 'Quận 1, TP. Hồ Chí Minh'
      })
    });
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error('Failed to update profile');
  });

  // 13. PUT /users/:id/password (Change Password)
  await test('PUT /users/usr-101/password', async () => {
    const res = await fetch(`${baseUrl}/users/usr-101/password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        current_password: 'user123',
        new_password: 'user123'
      })
    });
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error('Failed to change password');
  });

  // 14. PATCH /users/:id/toggle-lock
  await test('PATCH /users/usr-102/toggle-lock', async () => {
    const res = await fetch(`${baseUrl}/users/usr-102/toggle-lock`, {
      method: 'PATCH'
    });
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error('Failed to toggle lock');
    // Toggle back to unlocked
    await fetch(`${baseUrl}/users/usr-102/toggle-lock`, { method: 'PATCH' });
  });

  // 15. GET /wallet/balance
  await test('GET /wallet/balance?user_id=usr-101', async () => {
    const res = await fetch(`${baseUrl}/wallet/balance?user_id=usr-101`);
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || data.balance === undefined) throw new Error('Failed to get balance');
  });

  // 16. POST /wallet/deposit
  await test('POST /wallet/deposit', async () => {
    const res = await fetch(`${baseUrl}/wallet/deposit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: 'usr-101',
        amount: 50000,
        method: 'Chuyển khoản VietQR 24/7'
      })
    });
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !data.transaction) throw new Error('Deposit failed');
  });

  // 17. POST /wallet/withdraw
  let withdrawTxId = '';
  await test('POST /wallet/withdraw', async () => {
    const res = await fetch(`${baseUrl}/wallet/withdraw`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: 'usr-101',
        amount: 50000,
        bank_info: 'MBBank - 0912345678 - NGUYEN VAN A'
      })
    });
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !data.transaction) throw new Error('Withdrawal request failed');
    withdrawTxId = data.transaction.id;
  });

  // 18. PATCH /wallet/withdraw/:id/approve
  if (withdrawTxId) {
    await test(`PATCH /wallet/withdraw/${withdrawTxId}/approve`, async () => {
      const res = await fetch(`${baseUrl}/wallet/withdraw/${withdrawTxId}/approve`, {
        method: 'PATCH'
      });
      if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.success) throw new Error('Approve withdrawal failed');
    });
  }

  // 19. GET /transactions
  await test('GET /transactions', async () => {
    const res = await fetch(`${baseUrl}/transactions`);
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data)) throw new Error('Transactions empty');
  });

  // 20. GET /eco/gifts
  let firstGiftId = '';
  await test('GET /eco/gifts', async () => {
    const res = await fetch(`${baseUrl}/eco/gifts`);
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data) || data.data.length === 0) throw new Error('Eco gifts empty');
    firstGiftId = data.data[0].id;
  });

  // 21. POST /eco/exchange
  if (firstGiftId) {
    await test(`POST /eco/exchange (${firstGiftId})`, async () => {
      const res = await fetch(`${baseUrl}/eco/exchange`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: 'usr-101',
          gift_id: firstGiftId
        })
      });
      if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.success) throw new Error('Eco exchange failed: ' + data.message);
    });
  }

  // 22. GET /eco/exchanges
  await test('GET /eco/exchanges', async () => {
    const res = await fetch(`${baseUrl}/eco/exchanges`);
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data)) throw new Error('Eco exchanges empty');
  });

  // 23. POST /reports
  let createdReportId = '';
  await test('POST /reports', async () => {
    const res = await fetch(`${baseUrl}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_id: 'post-101',
        target_title: 'iPhone 12 Pro Max',
        target_seller: 'Nguyễn Văn A',
        reported_by: 'Thành viên Test',
        violation_type: 'rules',
        reason: 'Nghi vấn thông tin sai lệch thực tế',
        severity: 'medium'
      })
    });
    if (res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !data.data) throw new Error('Create report failed');
    createdReportId = data.data.id;
  });

  // 24. GET /reports
  await test('GET /reports', async () => {
    const res = await fetch(`${baseUrl}/reports`);
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data)) throw new Error('Reports empty');
  });

  // 25. PATCH /reports/:id/dismiss
  if (createdReportId) {
    await test(`PATCH /reports/${createdReportId}/dismiss`, async () => {
      const res = await fetch(`${baseUrl}/reports/${createdReportId}/dismiss`, {
        method: 'PATCH'
      });
      if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.success) throw new Error('Failed to dismiss report');
    });
  }

  // 26. GET & POST /conversations
  let testConvId = '';
  await test('POST /conversations & POST /conversations/:id/messages', async () => {
    const res = await fetch(`${baseUrl}/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user1_id: 'usr-101',
        user1_name: 'Nguyễn Văn A',
        user2_id: 'usr-102',
        user2_name: 'Trần Minh Đức',
        post_id: 'post-101',
        post_title: 'iPhone 12 Pro Max'
      })
    });
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !data.data) throw new Error('Failed to get/create conversation');
    testConvId = data.data.id;

    // Send a message
    const msgRes = await fetch(`${baseUrl}/conversations/${testConvId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender_id: 'usr-101',
        sender_name: 'Nguyễn Văn A',
        text: 'Chào bạn, sản phẩm còn không?'
      })
    });
    if (msgRes.status !== 200) throw new Error(`Status ${msgRes.status}`);
    const msgData = await msgRes.json();
    if (!msgData.success) throw new Error('Failed to send message');
  });

  // 27. GET /conversations
  await test('GET /conversations?user_id=usr-101', async () => {
    const res = await fetch(`${baseUrl}/conversations?user_id=usr-101`);
    if (res.status !== 200 && res.status !== 201) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error('Conversations failed');
  });

  // 28. POST & GET /favorites
  await test('POST /favorites/toggle & GET /favorites', async () => {
    const toggleRes = await fetch(`${baseUrl}/favorites/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: 'usr-101',
        post_id: 'post-101'
      })
    });
    if (toggleRes.status !== 200) throw new Error(`Status ${toggleRes.status}`);
    const toggleData = await toggleRes.json();
    if (!toggleData.success) throw new Error('Toggle favorite failed');

    const favRes = await fetch(`${baseUrl}/favorites?user_id=usr-101`);
    if (favRes.status !== 200) throw new Error(`Status ${favRes.status}`);
    const favData = await favRes.json();
    if (!favData.success) throw new Error('Favorites failed');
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
