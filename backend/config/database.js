/**
 * FILE: config/database.js
 * MÔ TẢ: Cấu hình kết nối an toàn, chuyên nghiệp đến MongoDB qua Mongoose v8+
 */

const mongoose = require('mongoose');

/**
 * Hàm khởi tạo kết nối MongoDB bất đồng bộ
 */
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ReMarket';
    
    // Tùy chọn cấu hình kết nối Mongoose tối ưu
    const options = {
      autoIndex: true, // Tự động tạo index (hữu ích trong development)
      serverSelectionTimeoutMS: 5000, // Thời gian chờ tìm kiếm server (5 giây)
      socketTimeoutMS: 45000, // Đóng socket sau 45s không có hoạt động
      family: 4 // Ưu tiên sử dụng IPv4
    };

    console.log('🔄 [MongoDB] Đang tiến hành kết nối đến cơ sở dữ liệu...');
    const conn = await mongoose.connect(mongoUri, options);

    console.log(`✅ [MongoDB Connected] Kết nối thành công! Host: ${conn.connection.host} | DB: ${conn.connection.name}`);
    
    // Tự động kiểm tra và khởi tạo dữ liệu mẫu nếu DB trống
    const seedDatabase = require('./seed');
    await seedDatabase();

  } catch (error) {
    console.error(`❌ [MongoDB Error] Kết nối thất bại: ${error.message}`);
    console.error('💡 Hướng dẫn: Vui lòng kiểm tra dịch vụ MongoDB đã được bật (Local) hoặc kiểm tra whitelist IP / chuỗi kết nối trong file .env (Atlas).');
    
    // Trong môi trường development, không bắt buộc crash hoàn toàn nếu muốn xem trước UI tĩnh,
    // nhưng trong production nên dừng tiến trình để tránh dữ liệu sai lệch.
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

/**
 * Lắng nghe các sự kiện vòng đời (Lifecycle Events) của kết nối Mongoose
 */
mongoose.connection.on('connected', () => {
  console.log('🟢 [Mongoose Event] Trạng thái: Sẵn sàng thực thi truy vấn (Connected).');
});

mongoose.connection.on('error', (err) => {
  console.error(`🔴 [Mongoose Event] Lỗi kết nối runtime: ${err.message}`);
});

mongoose.connection.on('disconnected', () => {
  console.warn('🟡 [Mongoose Event] Đã mất kết nối tới MongoDB (Disconnected).');
});

/**
 * Cơ chế Ngắt kết nối an toàn (Graceful Shutdown)
 * Khi ứng dụng bị dừng (nhấn Ctrl+C / SIGINT hoặc SIGTERM từ hosting)
 */
const gracefulShutdown = async (signal) => {
  console.log(`\n⚠️  [Graceful Shutdown] Nhận tín hiệu ${signal}. Đang đóng kết nối MongoDB an toàn...`);
  try {
    await mongoose.connection.close();
    console.log('🔒 [MongoDB] Kết nối đã được đóng an toàn. Tiến trình kết thúc.');
    process.exit(0);
  } catch (err) {
    console.error('❌ [MongoDB] Lỗi khi đóng kết nối:', err);
    process.exit(1);
  }
};

// Đăng ký bắt tín hiệu ngắt server
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

module.exports = connectDB;
