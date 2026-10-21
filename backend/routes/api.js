const express = require('express');
const router = express.Router();

const authCtrl = require('../controllers/auth.controller');
const postCtrl = require('../controllers/post.controller');
const categoryCtrl = require('../controllers/category.controller');
const userCtrl = require('../controllers/user.controller');
const walletCtrl = require('../controllers/wallet.controller');
const ecoCtrl = require('../controllers/eco.controller');
const reportCtrl = require('../controllers/report.controller');
const conversationCtrl = require('../controllers/conversation.controller');
const favoriteCtrl = require('../controllers/favorite.controller');

// ==========================================
// 1. HEALTH CHECK ENDPOINT
// ==========================================
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ReMarket REST API',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: require('mongoose').connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// ==========================================
// 2. AUTHENTICATION ROUTES
// ==========================================
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);
router.post('/auth/logout', authCtrl.logout);
router.get('/auth/me', authCtrl.getMe);

// ==========================================
// 3. PRODUCTS & POSTS ROUTES
// ==========================================
router.get('/posts', postCtrl.getAllPosts);
router.get('/posts/:id', postCtrl.getPostById);
router.post('/posts', postCtrl.createPost);
router.put('/posts/:id', postCtrl.updatePost);
router.patch('/posts/:id/status', postCtrl.updatePostStatus);
router.delete('/posts/:id', postCtrl.deletePost);

// Compatibility aliases for /products
router.get('/products', postCtrl.getAllPosts);
router.get('/products/:id', postCtrl.getPostById);

// ==========================================
// 4. CATEGORIES ROUTES
// ==========================================
router.get('/categories', categoryCtrl.getAllCategories);
router.post('/categories', categoryCtrl.createCategory);
router.put('/categories/:id', categoryCtrl.updateCategory);
router.patch('/categories/:id/status', categoryCtrl.toggleCategoryStatus);
router.patch('/categories/:id/toggle', categoryCtrl.toggleCategoryStatus);

// ==========================================
// 5. USER PROFILE & ADMIN USERS ROUTES
// ==========================================
router.get('/users', userCtrl.getAllUsers);
router.get('/users/:id', userCtrl.getUserById);
router.put('/users/:id', userCtrl.updateUser);
router.put('/users/:id/password', userCtrl.changePassword);
router.patch('/users/:id/lock', userCtrl.toggleLock);
router.patch('/users/:id/toggle-lock', userCtrl.toggleLock);

// ==========================================
// 6. WALLET & TRANSACTIONS ROUTES
// ==========================================
router.get('/wallet/balance', walletCtrl.getBalance);
router.post('/wallet/deposit', walletCtrl.deposit);
router.post('/wallet/withdraw', walletCtrl.withdraw);
router.get('/wallet/transactions', walletCtrl.getTransactions);
router.get('/transactions', walletCtrl.getTransactions);
router.patch('/transactions/:id/approve', walletCtrl.approveWithdrawal);
router.patch('/transactions/:id/reject', walletCtrl.rejectWithdrawal);
router.patch('/wallet/withdraw/:id/approve', walletCtrl.approveWithdrawal);
router.patch('/wallet/withdraw/:id/reject', walletCtrl.rejectWithdrawal);

// ==========================================
// 7. ECO REWARDS & GIFTS ROUTES
// ==========================================
router.get('/eco/gifts', ecoCtrl.getGifts);
router.post('/eco/gifts', ecoCtrl.createGift);
router.put('/eco/gifts/:id', ecoCtrl.updateGift);
router.post('/eco/exchange', ecoCtrl.exchangeGift);
router.get('/eco/exchanges', ecoCtrl.getExchanges);

// ==========================================
// 8. COMMUNITY VIOLATION REPORTS ROUTES
// ==========================================
router.get('/reports', reportCtrl.getReports);
router.post('/reports', reportCtrl.createReport);
router.patch('/reports/:id/dismiss', reportCtrl.dismissReport);
router.patch('/reports/:id/hide', reportCtrl.hideReportedPost);
router.patch('/reports/:id/hide-post', reportCtrl.hideReportedPost);
router.patch('/reports/:id/lock', reportCtrl.lockReportedPost);
router.patch('/reports/:id/lock-post', reportCtrl.lockReportedPost);

// ==========================================
// 9. CONVERSATIONS & CHAT ROUTES
// ==========================================
router.get('/conversations', conversationCtrl.getConversations);
router.post('/conversations', conversationCtrl.getOrCreateConversation);
router.post('/conversations/:id/messages', conversationCtrl.sendMessage);

// ==========================================
// 10. FAVORITES / BOOKMARKS ROUTES
// ==========================================
router.get('/favorites', favoriteCtrl.getFavorites);
router.post('/favorites/toggle', favoriteCtrl.toggleFavorite);

module.exports = router;
