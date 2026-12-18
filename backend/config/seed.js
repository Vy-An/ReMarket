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

    // 3. Seed Posts (đồ đã dùng nhưng còn mới, ảnh thực tế 100%)
    const SEED_POSTS = [
      {
        id: 'post-101',
        seller_id: 'usr-101',
        seller_name: 'Nguyễn Văn A',
        seller_avatar: 'images/avatar1.jpg',
        title: 'iPhone 12 Pro Max VN/A 128GB Xanh Pacific',
        slug: 'iphone-12-pro-max',
        category: 'do-dien-tu',
        category_name: 'Đồ điện tử',
        trade_type: 'sell',
        price: 12500000,
        reference_price: 12500000,
        original_price: 24000000,
        trade_wish: '',
        condition: 'Như mới (95–99%)',
        condition_grade: 'like_new',
        condition_note: 'Ngoại hình 98%, pin 87% zin chưa thay thế, đủ hộp.',
        area: 'Quận 1, TP. Hồ Chí Minh',
        location: 'Quận 1, TP. Hồ Chí Minh',
        meetup_spots: ['Highlands Công viên 23/9', 'Sảnh Takashimaya Quận 1'],
        description: 'Cần lên đời máy nên nhượng lại chiếc iPhone 12 Pro Max 128GB bản chính hãng VN/A. Gặp trực tiếp test máy thoải mái.',
        image: 'images/iphone.jpg',
        images: ['images/iphone.jpg', 'images/camera.jpg'],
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
        seller_avatar: 'images/avatar2.jpg',
        title: 'Laptop Dell XPS 13 9305 Core i7 16GB RAM',
        slug: 'laptop-dell-xps-13',
        category: 'do-dien-tu',
        category_name: 'Đồ điện tử',
        trade_type: 'sell',
        price: 16800000,
        reference_price: 16800000,
        original_price: 29000000,
        trade_wish: '',
        condition: 'Như mới (95–99%)',
        condition_grade: 'like_new',
        condition_note: 'Máy phụ ít dùng, pin 6-7h, bàn phím nguyên nhung.',
        area: 'Cầu Giấy, Hà Nội',
        location: 'Cầu Giấy, Hà Nội',
        meetup_spots: ['Cổng Công viên Cầu Giấy', 'Quán cà phê Trần Thái Tông'],
        description: 'Cấu hình i7-1165G7, 16GB RAM, SSD 512GB NVMe. Màn hình Full HD sắc nét, bao kiểm tra trực tiếp.',
        image: 'images/laptop.jpg',
        images: ['images/laptop.jpg', 'images/keyboard.jpg'],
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
        seller_avatar: 'images/avatar3.jpg',
        title: 'Chậu Cây Lưỡi Hổ Để Bàn Gốm Sứ Trắng Còn Mới',
        slug: 'chau-cay-luoi-ho',
        category: 'noi-that',
        category_name: 'Nội thất & Đồ gia dụng',
        trade_type: 'give',
        price: 0,
        reference_price: 0,
        original_price: 280000,
        trade_wish: '',
        condition: 'Như mới (95–99%)',
        condition_grade: 'like_new',
        condition_note: 'Cây khỏe, chậu sứ sạch đẹp không sứt mẻ.',
        area: 'Quận 3, TP. Hồ Chí Minh',
        location: 'Quận 3, TP. Hồ Chí Minh',
        meetup_spots: ['Công viên Lê Thị Riêng', 'Cổng nhà văn hóa Q.3'],
        description: 'Chuyển văn phòng nên tặng miễn phí chậu cây trang trí bàn làm việc cho bạn nào yêu cây xanh.',
        image: 'images/plant.jpg',
        images: ['images/plant.jpg'],
        status: 'active',
        views: 65,
        likes: 17,
        co2_saved: 6.0,
        created_at: '19/10/2026'
      },
      {
        id: 'post-104',
        seller_id: 'usr-101',
        seller_name: 'Nguyễn Văn A',
        seller_avatar: 'images/avatar1.jpg',
        title: 'Giày Sneaker Trắng Retro Vintage Size 42 Đi 2 Lần',
        slug: 'giay-sneaker-trang-vintage',
        category: 'thoi-trang',
        category_name: 'Thời trang & Phụ kiện',
        trade_type: 'sell',
        price: 520000,
        reference_price: 520000,
        original_price: 1150000,
        trade_wish: '',
        condition: 'Như mới (95–99%)',
        condition_grade: 'like_new',
        condition_note: 'Đế còn nguyên gai, da mềm không gãy mũi.',
        area: 'Quận 1, TP. Hồ Chí Minh',
        location: 'Quận 1, TP. Hồ Chí Minh',
        meetup_spots: ['Sảnh Vincom Đồng Khởi'],
        description: 'Mua hơi rộng nửa size nên nhượng lại cho bạn nào đi size 42, gặp trực tiếp thử vừa mới lấy.',
        image: 'images/shoes.jpg',
        images: ['images/shoes.jpg'],
        status: 'active',
        views: 89,
        likes: 14,
        co2_saved: 9.0,
        created_at: '18/10/2026'
      },
      {
        id: 'post-105',
        seller_id: 'usr-102',
        seller_name: 'Trần Minh Đức',
        seller_avatar: 'images/avatar2.jpg',
        title: 'Bộ Sách Kỹ Năng Sống & Kinh Doanh 10 Cuốn Tuyển Chọn',
        slug: 'bo-sach-ky-nang',
        category: 'sach-truyen',
        category_name: 'Sách & Văn phòng phẩm',
        trade_type: 'trade',
        price: 0,
        reference_price: 0,
        original_price: 1200000,
        trade_wish: 'Sách ngoại văn hoặc bàn phím cơ',
        condition: 'Như mới (95–99%)',
        condition_grade: 'like_new',
        condition_note: 'Sách mới đọc 1 lần, không quăn mép, không viết vẽ.',
        area: 'Cầu Giấy, Hà Nội',
        location: 'Cầu Giấy, Hà Nội',
        meetup_spots: ['Phố sách 19/12', 'Nhà sách Tiền Phong Cầu Giấy'],
        description: 'Gồm Đắc Nhân Tâm, Nghĩ Giàu Làm Giàu, Tuần Làm Việc 4 Giờ... Muốn giao lưu đổi ngang lấy sách ngoại văn hoặc phụ kiện công nghệ.',
        image: 'images/book.jpg',
        images: ['images/book.jpg'],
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
        seller_avatar: 'images/avatar3.jpg',
        title: 'Máy Xay Sinh Tố Cối Thủy Tinh Chịu Lực Dùng Lướt',
        slug: 'may-xay-sinh-to-thuy-tinh',
        category: 'noi-that',
        category_name: 'Nội thất & Đồ gia dụng',
        trade_type: 'give',
        price: 0,
        reference_price: 0,
        original_price: 680000,
        trade_wish: '',
        condition: 'Rất mới (85–94%)',
        condition_grade: 'very_good',
        condition_note: 'Lưỡi dao sắc, chạy êm, mới dùng vài lần.',
        area: 'Quận 3, TP. Hồ Chí Minh',
        location: 'Quận 3, TP. Hồ Chí Minh',
        meetup_spots: ['Sảnh chung cư Screc Q.3'],
        description: 'Nhà dư máy xay nên tặng lại cho bạn sinh viên ở trọ cần dùng. Hẹn gặp trực tiếp kiểm tra máy chạy thử.',
        image: 'images/blender.jpg',
        images: ['images/blender.jpg'],
        status: 'active',
        views: 230,
        likes: 45,
        co2_saved: 8.2,
        created_at: '16/10/2026'
      },
      {
        id: 'post-107',
        seller_id: 'usr-101',
        seller_name: 'Nguyễn Văn A',
        seller_avatar: 'images/avatar1.jpg',
        title: 'Tai Nghe Chống Ồn Sony WH-1000XM4 Màu Đen',
        slug: 'tai-nghe-sony-xm4',
        category: 'do-dien-tu',
        category_name: 'Đồ điện tử',
        trade_type: 'sell',
        price: 4200000,
        reference_price: 4200000,
        original_price: 7500000,
        trade_wish: '',
        condition: 'Như mới (95–99%)',
        condition_grade: 'like_new',
        condition_note: 'Đệm tai nguyên vẹn không bong tróc, pin 30 tiếng.',
        area: 'Quận 1, TP. Hồ Chí Minh',
        location: 'Quận 1, TP. Hồ Chí Minh',
        meetup_spots: ['Coffee House Nguyễn Thị Minh Khai'],
        description: 'Hàng chính hãng Sony VN, chống ồn cực tốt. Kèm hộp cứng, cáp sạc Type-C và jack 3.5mm.',
        image: 'images/headphones.jpg',
        images: ['images/headphones.jpg'],
        status: 'active',
        views: 74,
        likes: 16,
        co2_saved: 4.8,
        created_at: '21/10/2026'
      },
      {
        id: 'post-108',
        seller_id: 'usr-102',
        seller_name: 'Trần Minh Đức',
        seller_avatar: 'images/avatar2.jpg',
        title: 'Bộ Mô Hình Đồ Chơi Lắp Ráp Sưu Tầm Nguyên Hộp',
        slug: 'bo-do-choi-lap-rap',
        category: 'me-va-be',
        category_name: 'Mẹ & Bé',
        trade_type: 'trade',
        price: 0,
        reference_price: 0,
        original_price: 950000,
        trade_wish: 'Đổi sách thiếu nhi hoặc đồ chơi gỗ',
        condition: 'Như mới (95–99%)',
        condition_grade: 'like_new',
        condition_note: 'Đủ 100% mảnh ghép và sách hướng dẫn.',
        area: 'Cầu Giấy, Hà Nội',
        location: 'Cầu Giấy, Hà Nội',
        meetup_spots: ['Lotte Center Liễu Giai'],
        description: 'Bé lắp xong giữ kỹ, muốn giao lưu đổi sang bộ khác hoặc sách truyện cho bé.',
        image: 'images/toy.jpg',
        images: ['images/toy.jpg'],
        status: 'active',
        views: 52,
        likes: 11,
        co2_saved: 4.5,
        created_at: '21/10/2026'
      },
      {
        id: 'post-109',
        seller_id: 'usr-103',
        seller_name: 'Lê Hoàng Nam',
        seller_avatar: 'images/avatar3.jpg',
        title: 'Bàn Phím Cơ Không Dây Keychron K2 Switch Brown Còn Bảo Hành',
        slug: 'ban-phim-co-keychron-k2',
        category: 'do-dien-tu',
        category_name: 'Đồ điện tử',
        trade_type: 'trade',
        price: 0,
        reference_price: 0,
        original_price: 1950000,
        trade_wish: 'Đổi chuột Logitech MX Master 3 hoặc tai nghe',
        condition: 'Như mới (95–99%)',
        condition_grade: 'like_new',
        condition_note: 'Keycap PBT không bóng, kết nối Bluetooth 3 thiết bị mượt.',
        area: 'Quận Bình Thạnh, TP. Hồ Chí Minh',
        location: 'Quận Bình Thạnh, TP. Hồ Chí Minh',
        meetup_spots: ['Sảnh Landmark 81', 'Highlands Hàng Xanh'],
        description: 'Đổi sang layout 65% nên giao lưu chiếc Keychron K2 còn rất mới, đầy đủ hộp và keycap Mac/Win.',
        image: 'images/keyboard.jpg',
        images: ['images/keyboard.jpg'],
        status: 'active',
        views: 118,
        likes: 26,
        co2_saved: 7.5,
        created_at: '22/10/2026'
      },
      {
        id: 'post-110',
        seller_id: 'usr-101',
        seller_name: 'Nguyễn Văn A',
        seller_avatar: 'images/avatar1.jpg',
        title: 'Máy Ảnh Mirrorless Sony Alpha A6000 Kèm Lens Kit 16-50mm',
        slug: 'may-anh-sony-a6000',
        category: 'do-dien-tu',
        category_name: 'Đồ điện tử',
        trade_type: 'sell',
        price: 6800000,
        reference_price: 6800000,
        original_price: 11500000,
        trade_wish: '',
        condition: 'Rất mới (85–94%)',
        condition_grade: 'very_good',
        condition_note: 'Chụp dưới 8k shot, cảm biến sạch, không mốc rễ.',
        area: 'Quận 1, TP. Hồ Chí Minh',
        location: 'Quận 1, TP. Hồ Chí Minh',
        meetup_spots: ['Phố đi bộ Nguyễn Huệ', 'Nhà thờ Đức Bà'],
        description: 'Máy ít chụp để tủ chống ẩm, kèm 2 pin và thẻ nhớ 64GB. Gặp trực tiếp chụp thử thoải mái.',
        image: 'images/camera.jpg',
        images: ['images/camera.jpg'],
        status: 'active',
        views: 164,
        likes: 42,
        co2_saved: 15.0,
        created_at: '22/10/2026'
      },
      {
        id: 'post-111',
        seller_id: 'usr-102',
        seller_name: 'Trần Minh Đức',
        seller_avatar: 'images/avatar2.jpg',
        title: 'Áo Khoác Gió Chống Nước Uniqlo Size L Mặc Đúng 1 Chuyến Đi',
        slug: 'ao-khoac-gio-uniqlo-size-l',
        category: 'thoi-trang',
        category_name: 'Thời trang & Phụ kiện',
        trade_type: 'sell',
        price: 450000,
        reference_price: 450000,
        original_price: 980000,
        trade_wish: '',
        condition: 'Như mới (95–99%)',
        condition_grade: 'like_new',
        condition_note: 'Khóa kéo mượt, vải chống gió chống mưa nhẹ còn nguyên lớp phủ.',
        area: 'Đống Đa, Hà Nội',
        location: 'Đống Đa, Hà Nội',
        meetup_spots: ['Vincom Phạm Ngọc Thạch'],
        description: 'Áo chính hãng Uniqlo màu đen dễ phối đồ, còn rất mới do mình tăng cân mặc hơi ôm.',
        image: 'images/jacket.jpg',
        images: ['images/jacket.jpg'],
        status: 'active',
        views: 68,
        likes: 15,
        co2_saved: 8.0,
        created_at: '23/10/2026'
      },
      {
        id: 'post-112',
        seller_id: 'usr-103',
        seller_name: 'Lê Hoàng Nam',
        seller_avatar: 'images/avatar3.jpg',
        title: 'Đồng Hồ Cơ Tự Động Dây Da Classic Chống Nước 5ATM',
        slug: 'dong-ho-co-day-da-classic',
        category: 'thoi-trang',
        category_name: 'Thời trang & Phụ kiện',
        trade_type: 'trade',
        price: 0,
        reference_price: 0,
        original_price: 3200000,
        trade_wish: 'Đổi tai nghe chụp tai hoặc loa Bluetooth',
        condition: 'Rất mới (85–94%)',
        condition_grade: 'very_good',
        condition_note: 'Mặt kính Sapphire không xước, dây da bò thật mềm.',
        area: 'Hải Châu, Đà Nẵng',
        location: 'Hải Châu, Đà Nẵng',
        meetup_spots: ['Công viên APEC Đà Nẵng', 'Cầu Rồng'],
        description: 'Ít đeo nên muốn giao lưu đổi sang thiết bị âm thanh, gặp trực tiếp xem máy thoải mái.',
        image: 'images/watch.jpg',
        images: ['images/watch.jpg'],
        status: 'active',
        views: 94,
        likes: 29,
        co2_saved: 6.5,
        created_at: '23/10/2026'
      },
      {
        id: 'post-113',
        seller_id: 'usr-101',
        seller_name: 'Nguyễn Văn A',
        seller_avatar: 'images/avatar1.jpg',
        title: 'Combo 4 Cuốn Sách Lập Trình & Thiết Kế Hệ Thống (Bản Đẹp)',
        slug: 'combo-4-cuon-sach-lap-trinh',
        category: 'sach-truyen',
        category_name: 'Sách & Văn phòng phẩm',
        trade_type: 'give',
        price: 0,
        reference_price: 0,
        original_price: 760000,
        trade_wish: '',
        condition: 'Như mới (95–99%)',
        condition_grade: 'like_new',
        condition_note: 'Đã bọc nilon cẩn thận, không ghi chú bút mực.',
        area: 'Quận 10, TP. Hồ Chí Minh',
        location: 'Quận 10, TP. Hồ Chí Minh',
        meetup_spots: ['Cổng ĐH Bách Khoa TP.HCM', 'Công viên Lê Thị Riêng'],
        description: 'Tặng miễn phí cho bạn sinh viên CNTT năm 2–3 đang học kiến trúc phần mềm. Hẹn lấy trực tiếp cổng trường.',
        image: 'images/book.jpg',
        images: ['images/book.jpg'],
        status: 'active',
        views: 155,
        likes: 38,
        co2_saved: 4.2,
        created_at: '24/10/2026'
      },
      {
        id: 'post-114',
        seller_id: 'usr-102',
        seller_name: 'Trần Minh Đức',
        seller_avatar: 'images/avatar2.jpg',
        title: 'Tai Nghe Bluetooth Chụp Tai ANC Pin 30 Giờ Đủ Túi Đựng',
        slug: 'tai-nghe-anc-pin-30h',
        category: 'do-dien-tu',
        category_name: 'Đồ điện tử',
        trade_type: 'sell',
        price: 890000,
        reference_price: 890000,
        original_price: 1850000,
        trade_wish: '',
        condition: 'Như mới (95–99%)',
        condition_grade: 'like_new',
        condition_note: 'Mua dùng đi công tác 2 chuyến, âm bass ấm, chống ồn tốt.',
        area: 'Hai Bà Trưng, Hà Nội',
        location: 'Hai Bà Trưng, Hà Nội',
        meetup_spots: ['Vincom Bà Triệu', 'Công viên Thống Nhất'],
        description: 'Nhượng lại giá mềm cho bạn nào cần tai nghe học tập/làm việc tập trung.',
        image: 'images/headphones.jpg',
        images: ['images/headphones.jpg'],
        status: 'active',
        views: 83,
        likes: 19,
        co2_saved: 5.0,
        created_at: '24/10/2026'
      }
    ];

    const postCount = await Post.countDocuments();
    if (postCount === 0) {
      console.log('🌱 [Seed] Đang khởi tạo tin đăng mẫu...');
      await Post.create(SEED_POSTS);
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
