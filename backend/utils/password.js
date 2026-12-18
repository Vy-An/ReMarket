/**
 * =============================================================================
 * FILE: backend/utils/password.js
 * MÔ TẢ: Hash & kiểm tra mật khẩu bằng Node crypto scrypt (không cần gói ngoài).
 *        Tương thích ngược với tài khoản cũ lưu dạng plaintext trong DB mà
 *        KHÔNG tự động ghi đè cơ sở dữ liệu.
 * =============================================================================
 */

const crypto = require('crypto');

const PREFIX = 'scrypt$';
const KEYLEN = 64;

function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plainPassword), salt, KEYLEN).toString('hex');
  return `${PREFIX}${salt}$${derived}`;
}

function verifyPassword(plainPassword, storedHash) {
  if (typeof plainPassword !== 'string' || typeof storedHash !== 'string') {
    return false;
  }

  if (storedHash.startsWith(PREFIX)) {
    const parts = storedHash.split('$');
    if (parts.length !== 3) return false;
    const [, salt, originalHex] = parts;
    const derived = crypto.scryptSync(plainPassword, salt, KEYLEN);
    const original = Buffer.from(originalHex, 'hex');
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  }

  // Tương thích ngược với bản ghi cũ (so sánh an toàn thời gian)
  const a = Buffer.from(plainPassword, 'utf8');
  const b = Buffer.from(storedHash, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

module.exports = {
  hashPassword,
  verifyPassword
};
