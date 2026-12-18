/**
 * FILE: models/User.js
 * MÔ TẢ: Mongoose Schema & Model Quản lý Người dùng & Tài khoản Thành viên
 */

const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      index: true
    },
    username: {
      type: String,
      trim: true,
      sparse: true
    },
    email: {
      type: String,
      required: [true, 'Vui lòng cung cấp địa chỉ email.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Địa chỉ email không hợp lệ.'
      ]
    },
    password_hash: {
      type: String,
      required: [true, 'Vui lòng cung cấp mật khẩu.']
    },
    full_name: {
      type: String,
      required: [true, 'Họ và tên không được để trống.'],
      trim: true,
      maxlength: [100, 'Họ và tên không được vượt quá 100 ký tự.']
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    address: {
      type: String,
      trim: true,
      default: 'Chưa cập nhật'
    },
    area: {
      type: String,
      trim: true,
      default: ''
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [300, 'Giới thiệu không được vượt quá 300 ký tự.'],
      default: ''
    },
    avatar_url: {
      type: String,
      default: 'images/avatar1.jpg'
    },
    wallet_balance: {
      type: Number,
      default: 0,
      min: [0, 'Số dư ví không thể là số âm.']
    },
    trust_score: {
      type: Number,
      default: 5.0,
      min: 0,
      max: 5
    },
    completed_exchanges: {
      type: Number,
      default: 0,
      min: 0
    },
    no_show_count: {
      type: Number,
      default: 0,
      min: 0
    },
    role: {
      type: String,
      enum: {
        values: ['user', 'admin'],
        message: 'Vai trò người dùng phải là "user" hoặc "admin".'
      },
      default: 'user'
    },
    eco_points: {
      type: Number,
      default: 0,
      min: [0, 'Điểm Eco không thể là số âm.']
    },
    badge: {
      type: String,
      default: 'Eco Starter'
    },
    is_verified: {
      type: Boolean,
      default: false
    },
    is_locked: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true, // Tự động tạo createdAt và updatedAt
    versionKey: false // Loại bỏ trường __v không cần thiết
  }
);

// Tạo Index tối ưu hóa truy vấn tìm kiếm
UserSchema.index({ role: 1, is_locked: 1 });

// Tạo Model từ Schema
const User = mongoose.model('User', UserSchema);

module.exports = User;
