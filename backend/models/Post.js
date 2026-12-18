const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    seller_id: { type: String, index: true },
    seller_name: { type: String, default: 'Thành viên ReMarket' },
    seller_phone: { type: String, default: '' },
    seller_avatar: { type: String, default: 'images/avatar1.jpg' },
    seller_address: { type: String, default: '' },
    title: { type: String, required: true, trim: true },
    slug: { type: String, default: '' },
    category: { type: String, default: 'do-dien-tu', index: true },
    category_name: { type: String, default: 'Đồ điện tử' },
    trade_type: { type: String, enum: ['sell', 'trade', 'give'], default: 'give', index: true },
    price: { type: Number, default: 0 },
    reference_price: { type: Number, default: 0 },
    original_price: { type: Number, default: 0 },
    trade_wish: { type: String, default: '' },
    condition: { type: String, default: 'Còn dùng tốt' },
    condition_grade: {
      type: String,
      enum: ['like_new', 'very_good', 'good'],
      default: 'good',
      index: true
    },
    condition_note: { type: String, default: '' },
    area: { type: String, default: '', index: true },
    location: { type: String, default: 'Toàn quốc' },
    meetup_spots: { type: [String], default: [] },
    quantity: { type: Number, default: 1, min: 1 },
    description: { type: String, default: '' },
    image: { type: String, default: 'images/iphone.jpg' },
    images: { type: [String], default: [] },
    package_id: { type: String, default: 'pkg-standard' },
    package_name: { type: String, default: 'Tiêu chuẩn' },
    duration: { type: Number, default: 30 },
    startDate: { type: String, default: '' },
    expiredDate: { type: String, default: '' },
    days_left: { type: Number, default: 30 },
    is_vip: { type: Boolean, default: false },
    vip_badge: { type: String, default: '' },
    status: {
      type: String,
      enum: ['active', 'pending', 'rejected', 'hidden', 'sold', 'reserved', 'exchanged'],
      default: 'active',
      index: true
    },
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    comments_count: { type: Number, default: 0 },
    exchanges_count: { type: Number, default: 0 },
    co2_saved: { type: Number, default: 5 },
    created_at: { type: String, default: '' },
    reject_reason: { type: String, default: '' }
  },
  { timestamps: true, versionKey: false }
);

PostSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Post', PostSchema);
