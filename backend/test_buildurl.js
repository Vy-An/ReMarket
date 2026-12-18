// Test ApiClient.buildUrl with various inputs
const vm = require('vm');
const fs = require('fs');

const code = fs.readFileSync('backend/public/js/services/api.js', 'utf8');

function runTest(envConfig, endpoint, params) {
  const sandbox = {
    window: {
      APP_CONFIG: envConfig
    },
    URLSearchParams: require('url').URLSearchParams
  };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return sandbox.window.ApiClient.buildUrl(endpoint, params);
}

const testCases = [
  // 1. Default config (undefined APP_CONFIG)
  { cfg: undefined, ep: '/posts', exp: 'http://localhost:3000/api/posts' },
  { cfg: undefined, ep: 'posts', exp: 'http://localhost:3000/api/posts' },
  { cfg: undefined, ep: '/api/posts', exp: 'http://localhost:3000/api/posts' },
  { cfg: undefined, ep: 'api/posts', exp: 'http://localhost:3000/api/posts' },

  // 2. APP_CONFIG with trailing slash: 'http://localhost:3000/api/'
  { cfg: { API_BASE_URL: 'http://localhost:3000/api/' }, ep: '/posts', exp: 'http://localhost:3000/api/posts' },
  { cfg: { API_BASE_URL: 'http://localhost:3000/api/' }, ep: '/api/posts', exp: 'http://localhost:3000/api/posts' },

  // 3. APP_CONFIG without /api: 'http://localhost:3000'
  { cfg: { API_BASE_URL: 'http://localhost:3000' }, ep: '/posts', exp: 'http://localhost:3000/api/posts' },
  { cfg: { API_BASE_URL: 'http://localhost:3000' }, ep: '/api/posts', exp: 'http://localhost:3000/api/posts' },

  // 4. APP_CONFIG as relative '/api'
  { cfg: { API_BASE_URL: '/api' }, ep: '/posts', exp: '/api/posts' },
  { cfg: { API_BASE_URL: '/api' }, ep: '/api/posts', exp: '/api/posts' },
  { cfg: { API_BASE_URL: '/api/' }, ep: 'posts', exp: '/api/posts' },

  // 5. Full URL passed as endpoint
  { cfg: undefined, ep: 'http://localhost:3000/api/api/posts', exp: 'http://localhost:3000/api/posts' },
  { cfg: undefined, ep: 'http://localhost:3000/api/posts', exp: 'http://localhost:3000/api/posts' },

  // 6. Query params
  { cfg: undefined, ep: '/wallet/balance', params: { user_id: 'usr-101' }, exp: 'http://localhost:3000/api/wallet/balance?user_id=usr-101' },
  { cfg: undefined, ep: '/wallet/balance?user_id=usr-101', exp: 'http://localhost:3000/api/wallet/balance?user_id=usr-101' }
];

console.log('--- Testing ApiClient.buildUrl Unit Cases ---');
let allPassed = true;
testCases.forEach((tc, idx) => {
  const result = runTest(tc.cfg, tc.ep, tc.params);
  const pass = result === tc.exp;
  if (!pass) allPassed = false;
  console.log(`[${pass ? 'PASS' : 'FAIL'}] Case ${idx + 1}: ${tc.ep} -> ${result} (expected: ${tc.exp})`);
});

if (allPassed) {
  console.log('✅ ALL ApiClient.buildUrl UNIT TESTS PASSED!');
} else {
  console.error('❌ SOME TESTS FAILED!');
  process.exit(1);
}
