/**
 * FILE: config/seed.js
 * MÔ TẢ: Tự động khởi tạo dữ liệu mẫu nếu Database MongoDB trống
 */

const User = require('../models/User');
const Post = require('../models/Post');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const EcoGift = require('../models/EcoGift');
const EcoExchange = require('../models/EcoExchange');
const Report = require('../models/Report');
const Conversation = require('../models/Conversation');

const seedDatabase = async () => {
  try {
    // 1. Seed Categories
    const catCount = await Category.countDocuments();
    if (catCount === 0 || !(await Category.findOne({ slug: 'do-dien-tu' }))) {
      console.log('🌱 [Seed] Đang khởi tạo danh mục ngành hàng...');
      await Category.create([
        { id: 'cat-1', name: 'Đồ điện tử', slug: 'do-dien-tu', icon: 'fa-laptop', co2_quota: 15, status: 'active' },
        { id: 'cat-2', name: 'Thời trang & Phụ kiện', slug: 'thoi-trang', icon: 'fa-shirt', co2_quota: 8, status: 'active' },
        { id: 'cat-3', name: 'Nội thất & Đồ gia dụng', slug: 'noi-that', icon: 'fa-couch', co2_quota: 25, status: 'active' },
        { id: 'cat-4', name: 'Xe cộ & Phương tiện', slug: 'xe-co', icon: 'fa-motorcycle', co2_quota: 45, status: 'active' },
        { id: 'cat-5', name: 'Thể thao & Dã ngoại', slug: 'the-thao', icon: 'fa-bicycle', co2_quota: 12, status: 'active' },
        { id: 'cat-6', name: 'Sách & Văn phòng phẩm', slug: 'sach-truyen', icon: 'fa-book', co2_quota: 3, status: 'active' },
        { id: 'cat-7', name: 'Mẹ & Bé', slug: 'me-va-be', icon: 'fa-baby-carriage', co2_quota: 6, status: 'active' },
        { id: 'cat-8', name: 'Khác & Trao đổi tự do', slug: 'khac', icon: 'fa-cubes', co2_quota: 5, status: 'active' }
      ]);
    }

    // 2. Seed Users
    const userCount = await User.countDocuments();
    if (userCount === 0 || !(await User.findOne({ email: 'user@remarket.vn' }))) {
      console.log('🌱 [Seed] Đang khởi tạo người dùng mẫu...');
      await User.create([
        {
          id: 'usr-101',
          username: 'user_nguyenvana',
          full_name: 'Nguyễn Văn A',
          email: 'user@remarket.vn',
          phone: '0912 345 678',
          password_hash: 'user123',
          role: 'user',
          address: 'Quận 1, TP. Hồ Chí Minh',
          avatar_url: 'images/avatar1.jpg',
          eco_points: 280,
          wallet_balance: 500000,
          badge: 'Eco Pioneer',
          is_verified: true,
          is_locked: false
        },
        {
          id: 'usr-admin',
          username: 'admin_root',
          full_name: 'Quản Trị Viên ReMarket (Admin)',
          email: 'admin@remarket.vn',
          phone: '0988 999 888',
          password_hash: 'admin123',
          role: 'admin',
          address: 'Trụ sở ReMarket, TP. Hồ Chí Minh',
          avatar_url: 'images/avatar3.jpg',
          eco_points: 999,
          wallet_balance: 10000000,
          badge: 'Eco Legend',
          is_verified: true,
          is_locked: false
        },
        {
          id: 'usr-102',
          username: 'tranminhduc_dev',
          full_name: 'Trần Minh Đức',
          email: 'tranminhduc@gmail.com',
          phone: '0908 123 456',
          password_hash: '123456',
          role: 'user',
          address: 'Cầu Giấy, Hà Nội',
          avatar_url: 'images/avatar2.jpg',
          eco_points: 150,
          wallet_balance: 200000,
          badge: 'Eco Contributor',
          is_verified: true,
          is_locked: false
        },
        {
          id: 'usr-103',
          username: 'lehoangnam_eco',
          full_name: 'Lê Hoàng Nam',
          email: 'lehoangnam@gmail.com',
          phone: '0933 555 777',
          password_hash: '123456',
          role: 'user',
          address: 'Quận 3, TP. Hồ Chí Minh',
          avatar_url: 'images/avatar3.jpg',
          eco_points: 75,
          wallet_balance: 150000,
          badge: 'Eco Starter',
          is_verified: true,
          is_locked: false
        }
      ]);
    }

    // 3. Seed Posts
    const postCount = await Post.countDocuments();
    if (postCount === 0) {
      console.log('🌱 [Seed] Đang khởi tạo tin đăng mẫu...');
      await Post.create([
        {
          id: 'post-101',
          seller_id: 'usr-101',
          seller_name: 'Nguyễn Văn A',
          seller_phone: '0912 345 678',
          seller_avatar: 'images/avatar1.jpg',
          seller_address: 'Quận 1, TP. Hồ Chí Minh',
          title: 'iPhone 12 Pro Max VN/A 128GB Xanh Pacific',
          slug: 'iphone-12-pro-max',
          category: 'do-dien-tu',
          category_name: 'Đồ điện tử',
          trade_type: 'sell',
          price: 12500000,
          original_price: 24000000,
          trade_wish: '',
          condition: '98% Like New',
          location: 'Quận 1, TP. Hồ Chí Minh',
          description: 'Cần lên đời máy nên mình pass lại chiếc iPhone 12 Pro Max 128GB bản chính hãng VN/A màu xanh navy. Ngoại hình 98%. Pin 87% zin chưa từng thay thế.',
          image: 'images/iphone.jpg',
          images: ['images/iphone.jpg'],
          package_id: 'pkg-vip-gold',
          package_name: 'VIP GOLD 7 Ngày',
          duration: 7,
          is_vip: true,
          vip_badge: 'VIP GOLD',
          status: 'active',
          views: 142,
          likes: 18,
          co2_saved: 12.5,
          created_at: '20/10/2026'
        },
        {
          id: 'post-102',
          seller_id: 'usr-102',
          seller_name: 'Trần Minh Đức',
          seller_phone: '0908 123 456',
          seller_avatar: 'images/avatar2.jpg',
          seller_address: 'Cầu Giấy, Hà Nội',
          title: 'Laptop Dell XPS 13 9305 Core i7 16GB RAM',
          slug: 'laptop-dell-xps-13',
          category: 'do-dien-tu',
          category_name: 'Đồ điện tử',
          trade_type: 'sell',
          price: 16800000,
          original_price: 29000000,
          trade_wish: '',
          condition: '99% Keng',
          location: 'Cầu Giấy, Hà Nội',
          description: 'Máy phụ ít dùng, cấu hình mạnh mẽ i7-1165G7, 16GB RAM, SSD 512GB NVMe. Màn hình Full HD sắc nét, phím gõ êm, pin dùng 6-7h liên tục.',
          image: 'images/laptop.jpg',
          images: ['images/laptop.jpg'],
          package_id: 'pkg-vip-gold',
          package_name: 'VIP GOLD 7 Ngày',
          duration: 7,
          is_vip: true,
          vip_badge: 'VIP GOLD',
          status: 'active',
          views: 98,
          likes: 12,
          co2_saved: 18.2,
          created_at: '20/10/2026'
        },
        {
          id: 'post-103',
          seller_id: 'usr-103',
          seller_name: 'Lê Hoàng Nam',
          seller_phone: '0933 555 777',
          seller_avatar: 'images/avatar3.jpg',
          seller_address: 'Quận 3, TP. Hồ Chí Minh',
          title: 'Bàn Làm Việc Gỗ Sồi Bắc Âu 1m4 Kèm Giá Sách',
          slug: 'ban-lam-viec-go-soi',
          category: 'noi-that',
          category_name: 'Nội thất & Đồ gia dụng',
          trade_type: 'sell',
          price: 1450000,
          original_price: 2800000,
          trade_wish: '',
          condition: '95% Tốt',
          location: 'Quận 3, TP. Hồ Chí Minh',
          description: 'Chuyển nhà cần thanh lý gấp bàn làm việc gỗ sồi tự nhiên chống ẩm, mặt bàn rộng 140x60cm, có 2 ngăn kéo và kệ để sách tiện lợi.',
          image: 'images/table.jpg',
          images: ['images/table.jpg'],
          package_id: 'pkg-standard',
          package_name: 'Tiêu chuẩn',
          duration: 30,
          is_vip: false,
          status: 'active',
          views: 65,
          likes: 7,
          co2_saved: 24.0,
          created_at: '19/10/2026'
        },
        {
          id: 'post-104',
          seller_id: 'usr-101',
          seller_name: 'Nguyễn Văn A',
          seller_phone: '0912 345 678',
          seller_avatar: 'images/avatar1.jpg',
          seller_address: 'Quận 1, TP. Hồ Chí Minh',
          title: 'Xe Đạp Thể Thao Giant ATX 26 Inch Khung Nhôm',
          slug: 'xe-dap-giant-atx',
          category: 'the-thao',
          category_name: 'Thể thao & Dã ngoại',
          trade_type: 'sell',
          price: 3200000,
          original_price: 6500000,
          trade_wish: '',
          condition: '90% Đã bảo dưỡng',
          location: 'Quận 1, TP. Hồ Chí Minh',
          description: 'Xe đạp địa hình Giant nguyên bản khung hợp kim nhôm siêu nhẹ, bộ đề Shimano 21 tốc độ mượt mà, phanh đĩa trước sau ăn chắc.',
          image: 'images/bicycle.jpg',
          images: ['images/bicycle.jpg'],
          package_id: 'pkg-standard',
          package_name: 'Tiêu chuẩn',
          duration: 30,
          is_vip: false,
          status: 'active',
          views: 89,
          likes: 14,
          co2_saved: 42.0,
          created_at: '18/10/2026'
        },
        {
          id: 'post-105',
          seller_id: 'usr-102',
          seller_name: 'Trần Minh Đức',
          seller_phone: '0908 123 456',
          seller_avatar: 'images/avatar2.jpg',
          seller_address: 'Cầu Giấy, Hà Nội',
          title: 'Bộ Sách Kỹ Năng Sống & Kinh Doanh 10 Cuốn Tuyển Chọn',
          slug: 'bo-sach-ky-nang',
          category: 'sach-truyen',
          category_name: 'Sách & Văn phòng phẩm',
          trade_type: 'trade',
          price: 0,
          original_price: 1200000,
          trade_wish: 'Đổi lấy sách ngoại văn hoặc thiết bị công nghệ mini',
          condition: '99% Mới đọc 1 lần',
          location: 'Cầu Giấy, Hà Nội',
          description: 'Gồm Đắc Nhân Tâm, Nghĩ Giàu Làm Giàu, Tuần Làm Việc 4 Giờ... Muốn giao lưu đổi ngang lấy sách khoa học hoặc tai nghe Bluetooth.',
          image: 'images/books.jpg',
          images: ['images/books.jpg'],
          package_id: 'pkg-standard',
          package_name: 'Tiêu chuẩn',
          duration: 30,
          is_vip: false,
          status: 'active',
          views: 110,
          likes: 21,
          co2_saved: 5.5,
          created_at: '17/10/2026'
        },
        {
          id: 'post-106',
          seller_id: 'usr-103',
          seller_name: 'Lê Hoàng Nam',
          seller_phone: '0933 555 777',
          seller_avatar: 'images/avatar3.jpg',
          seller_address: 'Quận 3, TP. Hồ Chí Minh',
          title: 'Bình Giữ Nhiệt Lock&Lock 500ml Inox 316 Mới Tinh',
          slug: 'binh-giu-nhiet-lock-lock',
          category: 'noi-that',
          category_name: 'Nội thất & Đồ gia dụng',
          trade_type: 'give',
          price: 0,
          original_price: 350000,
          trade_wish: '',
          condition: '100% Chưa qua sử dụng',
          location: 'Quận 3, TP. Hồ Chí Minh',
          description: 'Được tặng sinh nhật không dùng đến, tặng miễn phí cho bạn học sinh, sinh viên nào cần dùng mang nước đi học để giảm rác thải nhựa.',
          image: 'images/bottle.jpg',
          images: ['images/bottle.jpg'],
          package_id: 'pkg-standard',
          package_name: 'Tiêu chuẩn',
          duration: 30,
          is_vip: false,
          status: 'active',
          views: 230,
          likes: 45,
          co2_saved: 3.2,
          created_at: '16/10/2026'
        },
        {
          id: 'post-107',
          seller_id: 'usr-101',
          seller_name: 'Nguyễn Văn A',
          seller_phone: '0912 345 678',
          seller_avatar: 'images/avatar1.jpg',
          seller_address: 'Quận 1, TP. Hồ Chí Minh',
          title: 'Tai Nghe Chống Ồn Sony WH-1000XM4 Màu Đen',
          slug: 'tai-nghe-sony-xm4',
          category: 'do-dien-tu',
          category_name: 'Đồ điện tử',
          trade_type: 'sell',
          price: 4200000,
          original_price: 7500000,
          trade_wish: '',
          condition: '97% Đầy đủ phụ kiện',
          location: 'Quận 1, TP. Hồ Chí Minh',
          description: 'Hàng chính hãng Sony VN hết bảo hành, chống ồn đỉnh cao, pin trâu 30 tiếng. Kèm cáp sạc type-C và jack 3.5mm.',
          image: 'images/headphone.jpg',
          images: ['images/headphone.jpg'],
          package_id: 'pkg-standard',
          package_name: 'Tiêu chuẩn',
          duration: 30,
          is_vip: false,
          status: 'pending',
          views: 12,
          likes: 2,
          co2_saved: 4.8,
          created_at: '21/10/2026'
        },
        {
          id: 'post-108',
          seller_id: 'usr-102',
          seller_name: 'Trần Minh Đức',
          seller_phone: '0908 123 456',
          seller_avatar: 'images/avatar2.jpg',
          seller_address: 'Cầu Giấy, Hà Nội',
          title: 'Bộ Vợt Cầu Lông Yonex Astrox 88D Kèm Bao Vợt',
          slug: 'vot-cau-long-yonex',
          category: 'the-thao',
          category_name: 'Thể thao & Dã ngoại',
          trade_type: 'sell',
          price: 1800000,
          original_price: 3600000,
          trade_wish: '',
          condition: '95% Khung căng 11kg',
          location: 'Cầu Giấy, Hà Nội',
          description: 'Vợt tấn công chuyên nghiệp, đập cầu uy lực. Tay cầm đã quấn cán xịn chống mồ hôi. Bao test vợt thoải mái.',
          image: 'images/badminton.jpg',
          images: ['images/badminton.jpg'],
          package_id: 'pkg-standard',
          package_name: 'Tiêu chuẩn',
          duration: 30,
          is_vip: false,
          status: 'pending',
          views: 8,
          likes: 1,
          co2_saved: 3.5,
          created_at: '21/10/2026'
        }
      ]);
    }

    // 4. Seed Eco Gifts
    const giftCount = await EcoGift.countDocuments();
    if (giftCount === 0) {
      console.log('🌱 [Seed] Đang khởi tạo kho quà tặng Eco...');
      await EcoGift.create([
        { id: 'gift-101', title: 'Túi Vải Canvas Eco ReMarket', cost: 50, stock: 95, icon: 'fa-bag-shopping', desc: 'Túi vải cotton tái sử dụng bảo vệ môi trường', status: 'active' },
        { id: 'gift-102', title: 'Bình Nước Thủy Tinh Giữ Nhiệt 450ml', cost: 100, stock: 48, icon: 'fa-bottle-water', desc: 'Chất liệu thủy tinh Borosilicate chịu nhiệt cao', status: 'active' },
        { id: 'gift-103', title: 'Voucher Giảm 50K Phí Đăng Tin VIP', cost: 80, stock: 200, icon: 'fa-ticket', desc: 'Áp dụng cho mọi gói đăng tin VIP trên ReMarket', status: 'active' },
        { id: 'gift-104', title: 'Chậu Cây Mini Để Bàn Lọc Không Khí', cost: 120, stock: 32, icon: 'fa-seedling', desc: 'Cây kim ngân mini mang lại may mắn và lọc bụi', status: 'active' },
        { id: 'gift-105', title: 'Voucher Giảm 100K Dịch Vụ Vận Chuyển', cost: 150, stock: 85, icon: 'fa-truck-fast', desc: 'Ưu đãi cước vận chuyển đối tác Grab / GHTK', status: 'active' },
        { id: 'gift-106', title: 'Huy Hiệu Kim Loại Eco Ambassador Limited', cost: 300, stock: 15, icon: 'fa-medal', desc: 'Huy hiệu tôn vinh thành viên tích cực giảm thiểu rác thải', status: 'active' }
      ]);
    }

    // 5. Seed Transactions
    const txCount = await Transaction.countDocuments();
    if (txCount === 0) {
      console.log('🌱 [Seed] Đang khởi tạo giao dịch ví mẫu...');
      await Transaction.create([
        { id: 'tx-101', user_id: 'usr-101', user_name: 'Nguyễn Văn A', type: 'deposit', type_name: 'Nạp tiền vào ví', amount: 500000, method: 'Chuyển khoản Vietcombank', status: 'completed', created_at: '20/10/2026 09:30' },
        { id: 'tx-102', user_id: 'usr-101', user_name: 'Nguyễn Văn A', type: 'vip_post', type_name: 'Nâng cấp tin VIP GOLD', amount: 50000, method: 'Ví ReMarket', status: 'completed', created_at: '20/10/2026 10:15' },
        { id: 'tx-103', user_id: 'usr-101', user_name: 'Nguyễn Văn A', type: 'withdraw', type_name: 'Yêu cầu rút tiền về ngân hàng', amount: 200000, method: 'Techcombank', bank_info: 'Techcombank - 19036888888 - NGUYEN VAN A', status: 'pending', created_at: '21/10/2026 14:00' },
        { id: 'tx-104', user_id: 'usr-102', user_name: 'Trần Minh Đức', type: 'deposit', type_name: 'Nạp tiền vào ví', amount: 1000000, method: 'Momo QR Code', status: 'completed', created_at: '19/10/2026 16:45' }
      ]);
    }

    // 6. Seed Reports
    const repCount = await Report.countDocuments();
    if (repCount === 0) {
      console.log('🌱 [Seed] Đang khởi tạo báo cáo vi phạm mẫu...');
      await Report.create([
        { id: 'rep-101', target_id: 'post-107', target_title: 'Tai Nghe Chống Ồn Sony WH-1000XM4 Màu Đen', target_seller: 'Nguyễn Văn A', reported_by: 'Trần Minh Đức', violation_type: 'fraud', reason: 'Nghi ngờ hàng nhái không đúng xuất xứ chính hãng', severity: 'medium', status: 'pending', created_at: '21/10/2026 11:20' },
        { id: 'rep-102', target_id: 'post-104', target_title: 'Xe Đạp Thể Thao Giant ATX 26 Inch Khung Nhôm', target_seller: 'Nguyễn Văn A', reported_by: 'Lê Hoàng Nam', violation_type: 'spam', reason: 'Đăng trùng lặp nhiều bài tương tự gây nhiễu', severity: 'low', status: 'pending', created_at: '21/10/2026 13:45' }
      ]);
    }

    // 7. Seed Conversations
    const convCount = await Conversation.countDocuments();
    if (convCount === 0) {
      console.log('🌱 [Seed] Đang khởi tạo hội thoại chat mẫu...');
      await Conversation.create([
        {
          id: 'conv-101',
          post_id: 'post-101',
          post_title: 'iPhone 12 Pro Max VN/A 128GB Xanh Pacific',
          post_image: 'images/iphone.jpg',
          post_price: 12500000,
          buyer_id: 'usr-102',
          buyer_name: 'Trần Minh Đức',
          seller_id: 'usr-101',
          seller_name: 'Nguyễn Văn A',
          messages: [
            { sender_id: 'usr-102', sender_name: 'Trần Minh Đức', content: 'Chào bạn, máy iPhone 12 Pro Max này còn không ạ? Có fix nhẹ xăng xe không?', time: '09:30' },
            { sender_id: 'usr-101', sender_name: 'Nguyễn Văn A', content: 'Chào bạn, máy còn nhé! Nếu bạn qua xem trực tiếp tại Quận 1 mình bớt 200k tiền xăng xe nhé.', time: '09:35' }
          ]
        }
      ]);
    }

    console.log('✅ [Seed] Dữ liệu mẫu MongoDB đã được kiểm tra và sẵn sàng!');
  } catch (err) {
    console.error('❌ [Seed Error] Lỗi khởi tạo dữ liệu mẫu:', err.message);
  }
};

module.exports = seedDatabase;
