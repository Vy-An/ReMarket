const express = require('express');
const router = express.Router();

const authCtrl = require('../controllers/auth.controller');
const postCtrl = require('../controllers/post.controller');
const categoryCtrl = require('../controllers/category.controller');
const userCtrl = require('../controllers/user.controller');
const reportCtrl = require('../controllers/report.controller');
const conversationCtrl = require('../controllers/conversation.controller');
const favoriteCtrl = require('../controllers/favorite.controller');
const exchangeCtrl = require('../controllers/exchange.controller');
const meetupCtrl = require('../controllers/meetup.controller');
const reviewCtrl = require('../controllers/review.controller');
const { verifyToken, verifyAdminToken } = require('../middleware/auth.middleware');
const { validatePostCreate, validatePostUpdate } = require('../middleware/validate.middleware');

// Optional auth helper: nếu có Bearer token hợp lệ thì gắn req.user, không thì bỏ qua
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader && !req.headers['x-access-token']) return next();
  const jwt = require('../utils/jwt');
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.substring(7).trim()
    : req.headers['x-access-token'];
  const decoded = jwt.verify(token);
  if (decoded) req.user = decoded;
  next();
}

// ==========================================
// 1. HEALTH CHECK ENDPOINT
// ==========================================
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ReMarket REST API (P2P Reuse & Meetup)',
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
// 3. LISTINGS / POSTS ROUTES
// ==========================================
router.get('/posts', optionalAuth, postCtrl.getAllPosts);
router.get('/posts/:id', optionalAuth, postCtrl.getPostById);
router.post('/posts', verifyToken, validatePostCreate, postCtrl.createPost);
router.put('/posts/:id', verifyToken, validatePostUpdate, postCtrl.updatePost);
router.patch('/posts/:id/status', verifyToken, postCtrl.updatePostStatus);
router.delete('/posts/:id', verifyToken, postCtrl.deletePost);

// Compatibility aliases for /products
router.get('/products', optionalAuth, postCtrl.getAllPosts);
router.get('/products/:id', optionalAuth, postCtrl.getPostById);

// ==========================================
// 4. CATEGORIES ROUTES
// ==========================================
router.get('/categories', categoryCtrl.getAllCategories);
router.post('/categories', verifyAdminToken, categoryCtrl.createCategory);
router.put('/categories/:id', verifyAdminToken, categoryCtrl.updateCategory);
router.patch('/categories/:id/status', verifyAdminToken, categoryCtrl.toggleCategoryStatus);
router.patch('/categories/:id/toggle', verifyAdminToken, categoryCtrl.toggleCategoryStatus);

// ==========================================
// 5. USER PROFILE & ADMIN USERS ROUTES
// ==========================================
router.get('/users', verifyAdminToken, userCtrl.getAllUsers);
router.get('/users/:id', optionalAuth, userCtrl.getUserById);
router.put('/users/:id', verifyToken, userCtrl.updateUser);
router.put('/users/:id/password', verifyToken, userCtrl.changePassword);
router.patch('/users/:id/lock', verifyAdminToken, userCtrl.toggleLock);
router.patch('/users/:id/toggle-lock', verifyAdminToken, userCtrl.toggleLock);

// ==========================================
// 6. COMMUNITY VIOLATION REPORTS ROUTES
// ==========================================
router.get('/reports', verifyAdminToken, reportCtrl.getReports);
router.post('/reports', verifyToken, reportCtrl.createReport);
router.patch('/reports/:id/dismiss', verifyAdminToken, reportCtrl.dismissReport);
router.patch('/reports/:id/hide', verifyAdminToken, reportCtrl.hideReportedPost);
router.patch('/reports/:id/hide-post', verifyAdminToken, reportCtrl.hideReportedPost);
router.patch('/reports/:id/lock', verifyAdminToken, reportCtrl.lockReportedPost);
router.patch('/reports/:id/lock-post', verifyAdminToken, reportCtrl.lockReportedPost);

// ==========================================
// 7. CONVERSATIONS & CHAT ROUTES
// ==========================================
router.get('/conversations', verifyToken, conversationCtrl.getConversations);
router.post('/conversations', verifyToken, conversationCtrl.getOrCreateConversation);
router.post('/conversations/:id/messages', verifyToken, conversationCtrl.sendMessage);

// ==========================================
// 8. FAVORITES / BOOKMARKS ROUTES
// ==========================================
router.get('/favorites', verifyToken, favoriteCtrl.getFavorites);
router.post('/favorites/toggle', verifyToken, favoriteCtrl.toggleFavorite);

// ==========================================
// 9. EXCHANGE REQUESTS & TWO-WAY HANDOVER
// ==========================================
router.get('/exchanges', verifyToken, exchangeCtrl.listExchanges);
router.get('/exchanges/:id', verifyToken, exchangeCtrl.getExchangeDetail);
router.post('/exchanges', verifyToken, exchangeCtrl.createExchange);
router.patch('/exchanges/:id/accept', verifyToken, exchangeCtrl.acceptExchange);
router.patch('/exchanges/:id/reject', verifyToken, exchangeCtrl.rejectExchange);
router.patch('/exchanges/:id/cancel', verifyToken, exchangeCtrl.cancelExchange);
router.patch('/exchanges/:id/confirm-handover', verifyToken, exchangeCtrl.confirmHandover);

// ==========================================
// 10. IN-PERSON MEETUPS SCHEDULER
// ==========================================
router.post('/exchanges/:id/meetups', verifyToken, meetupCtrl.proposeMeetup);
router.patch('/meetups/:id/confirm', verifyToken, meetupCtrl.confirmMeetup);
router.patch('/meetups/:id/cancel', verifyToken, meetupCtrl.cancelMeetup);
router.patch('/meetups/:id/report-no-show', verifyToken, meetupCtrl.reportNoShow);

// ==========================================
// 11. TRUST REVIEWS
// ==========================================
router.get('/users/:id/reviews', reviewCtrl.getUserReviews);
router.post('/exchanges/:id/reviews', verifyToken, reviewCtrl.createReview);

// Ghi chú: Các route ví tiền (/wallet, /transactions) và đổi quà (/eco) đã được
// ngừng mount theo định hướng nền tảng trung gian trao đổi & gặp trực tiếp.
// Dữ liệu và controller cũ vẫn được giữ nguyên để đảm bảo an toàn dữ liệu.

module.exports = router;
