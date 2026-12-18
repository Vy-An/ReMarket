/**
 * =============================================================================
 * FILE: backend/utils/response.js
 * MÔ TẢ: Chuẩn hóa JSON response, escape regex và lọc dữ liệu nhạy cảm
 * =============================================================================
 */

function sendSuccess(res, data = null, message = 'Thành công', statusCode = 200, extra = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...extra
  });
}

function sendError(res, message = 'Đã xảy ra lỗi.', statusCode = 500, extra = {}) {
  return res.status(statusCode).json({
    success: false,
    message,
    ...extra
  });
}

function isObjectId(value) {
  return typeof value === 'string' && /^[0-9a-fA-F]{24}$/.test(value);
}

function buildIdQuery(id) {
  if (!id || typeof id !== 'string') return { id: '__invalid__' };
  const conditions = [{ id }];
  if (isObjectId(id)) conditions.push({ _id: id });
  return { $or: conditions };
}

function escapeRegex(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id || (user._id ? user._id.toString() : ''),
    full_name: user.full_name || user.username || 'Thành viên ReMarket',
    avatar_url: user.avatar_url || 'images/avatar1.jpg',
    area: user.area || 'Chưa cập nhật khu vực',
    bio: user.bio || '',
    trust_score: typeof user.trust_score === 'number' ? user.trust_score : 5.0,
    completed_exchanges: user.completed_exchanges || 0,
    no_show_count: user.no_show_count || 0,
    eco_points: user.eco_points || 0,
    badge: user.badge || 'Eco Starter',
    is_verified: Boolean(user.is_verified),
    is_locked: Boolean(user.is_locked),
    created_at: user.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : ''
  };
}

function toPrivateUser(user) {
  if (!user) return null;
  return {
    ...toPublicUser(user),
    email: user.email,
    phone: user.phone || '',
    address: user.address || '',
    role: user.role || 'user'
  };
}

function deriveConditionGrade(rawCondition, rawGrade) {
  const validGrades = ['like_new', 'very_good', 'good'];
  if (rawGrade && validGrades.includes(rawGrade)) return rawGrade;
  const text = String(rawCondition || '').toLowerCase();
  if (text.includes('99') || text.includes('như mới') || text.includes('95')) return 'like_new';
  if (text.includes('90') || text.includes('85') || text.includes('rất mới')) return 'very_good';
  return 'good';
}

const LEGACY_IMAGE_ALIASES = {
  'images/table.jpg': 'images/plant.jpg',
  'images/bicycle.jpg': 'images/shoes.jpg',
  'images/books.jpg': 'images/book.jpg',
  'images/bottle.jpg': 'images/blender.jpg',
  'images/headphone.jpg': 'images/headphones.jpg',
  'images/badminton.jpg': 'images/toy.jpg'
};

function normalizeImagePath(raw, fallback = 'images/iphone.jpg') {
  if (!raw || typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/^\/+/, '');
  return LEGACY_IMAGE_ALIASES[cleaned] || raw.trim();
}

function toPublicPost(post) {
  if (!post) return null;
  const obj = typeof post.toObject === 'function' ? post.toObject() : post;
  const primaryImage = normalizeImagePath(obj.image, 'images/iphone.jpg');
  const normalizedImages = Array.isArray(obj.images) && obj.images.length
    ? obj.images.map((u) => normalizeImagePath(u, primaryImage))
    : [primaryImage];

  return {
    id: obj.id || (obj._id ? obj._id.toString() : ''),
    seller_id: obj.seller_id || '',
    seller_name: obj.seller_name || 'Thành viên ReMarket',
    seller_avatar: normalizeImagePath(obj.seller_avatar, 'images/avatar1.jpg'),
    title: obj.title || '',
    slug: obj.slug || '',
    category: obj.category || 'do-dien-tu',
    category_name: obj.category_name || 'Đồ điện tử',
    trade_type: obj.trade_type || 'sell',
    price: Number(obj.price) || 0,
    reference_price: Number(obj.reference_price || obj.price) || 0,
    original_price: Number(obj.original_price) || 0,
    trade_wish: obj.trade_wish || '',
    condition: obj.condition || 'Còn dùng tốt',
    condition_grade: deriveConditionGrade(obj.condition, obj.condition_grade),
    condition_note: obj.condition_note || '',
    area: obj.area || obj.location || 'Toàn quốc',
    location: obj.location || obj.area || 'Toàn quốc',
    meetup_spots: Array.isArray(obj.meetup_spots) ? obj.meetup_spots : [],
    quantity: Number(obj.quantity) || 1,
    description: obj.description || '',
    image: primaryImage,
    images: normalizedImages,
    status: obj.status || 'active',
    views: Number(obj.views) || 0,
    likes: Number(obj.likes) || 0,
    exchanges_count: Number(obj.exchanges_count) || 0,
    co2_saved: Number(obj.co2_saved) || 5,
    created_at: obj.created_at || (obj.createdAt ? new Date(obj.createdAt).toLocaleDateString('vi-VN') : ''),
    reject_reason: obj.reject_reason || ''
    // Chủ ý KHÔNG trả về seller_phone, seller_address, is_vip, package_id trên API công khai
  };
}

module.exports = {
  sendSuccess,
  sendError,
  isObjectId,
  buildIdQuery,
  escapeRegex,
  toPublicUser,
  toPrivateUser,
  deriveConditionGrade,
  toPublicPost
};
