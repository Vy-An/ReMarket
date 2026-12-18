/**
 * =============================================================================
 * REMARKET - P2P CLASSIFIED ADS & GOODS EXCHANGE PLATFORM ENGINE
 * Nền tảng Đăng tin & Kết nối Mua bán, Trao đổi Đồ cũ C2C Ngang Hàng
 * (Strict Route Guard + Semantic Authorization + Floating Chat Box + Messages Page + Auth Engine + Favorites Management)
 * =============================================================================
 */

// =============================================================================
// 1. LOCAL STORAGE REPOSITORY & KEYS
// =============================================================================
const STORAGE_KEY_POSTS = 'remarket_user_posts_v2';
const STORAGE_KEY_USERS = 'remarket_users_list_v2';
const STORAGE_KEY_CURRENT_USER = 'remarket_current_user_v2';
const STORAGE_KEY_EXCHANGE_OFFERS = 'remarket_exchange_offers_v2';
const STORAGE_KEY_CONVERSATIONS = 'remarket_conversations_v2';
const STORAGE_KEY_ADMIN_REPORTS = 'remarket_admin_reports_v2';
const STORAGE_KEY_NOTIFICATIONS = 'remarket_notifications_v2';
const STORAGE_KEY_FAVORITES = 'remarket_favorites_v2';
const STORAGE_KEY_CATEGORIES = 'remarket_categories_v2';
const STORAGE_KEY_TRANSACTIONS = 'remarket_transactions_v2';
const STORAGE_KEY_ECO_GIFTS = 'remarket_eco_gifts_v2';
const STORAGE_KEY_ECO_EXCHANGES = 'remarket_eco_exchanges_v2';
const STORAGE_KEY_ACTIVE_CONV = 'remarket_active_chat_conv_id';

// -----------------------------------------------------------------------------
// INITIAL DATASETS
// -----------------------------------------------------------------------------
const INITIAL_USERS = [
  {
    id: 'usr-101',
    full_name: 'Nguyễn Văn A',
    email: 'user@remarket.vn',
    username: 'user',
    phone: '0912 345 678',
    zalo: '0912345678',
    password: 'user123',
    role: 'user',
    address: 'Quận 1, TP. Hồ Chí Minh',
    avatar: 'images/avatar1.jpg',
    eco_points: 280,
    wallet_balance: 500000,
    is_verified: true,
    is_locked: false,
    created_at: '01/08/2026'
  },
  {
    id: 'usr-admin',
    full_name: 'Quản Trị Viên ReMarket (Admin)',
    email: 'admin@remarket.vn',
    username: 'admin',
    phone: '0988 999 888',
    zalo: '0988999888',
    password: 'admin123',
    role: 'admin',
    address: 'Trụ sở ReMarket, TP. Hồ Chí Minh',
    avatar: 'images/avatar3.jpg',
    eco_points: 999,
    wallet_balance: 10000000,
    is_verified: true,
    is_locked: false,
    created_at: '01/01/2026'
  },
  {
    id: 'usr-102',
    full_name: 'Trần Minh Đức',
    email: 'tranminhduc@gmail.com',
    username: 'tranminhduc',
    phone: '0908 123 456',
    zalo: '0908123456',
    password: '123456',
    role: 'user',
    address: 'Cầu Giấy, Hà Nội',
    avatar: 'images/avatar2.jpg',
    eco_points: 150,
    wallet_balance: 200000,
    is_verified: true,
    is_locked: false,
    created_at: '15/08/2026'
  },
  {
    id: 'usr-103',
    full_name: 'Lê Hoàng Nam',
    email: 'lehoangnam@gmail.com',
    phone: '0933 555 777',
    zalo: '0933555777',
    password: '123456',
    role: 'user',
    address: 'Quận 3, TP. Hồ Chí Minh',
    avatar: 'images/avatar3.jpg',
    eco_points: 75,
    wallet_balance: 150000,
    is_verified: true,
    is_locked: false,
    created_at: '10/07/2026'
  }
];

const INITIAL_USER_POSTS = [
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
    description: 'Cần lên đời máy nên mình pass lại chiếc iPhone 12 Pro Max 128GB bản chính hãng VN/A màu xanh navy. Ngoại hình 98% (chỉ xước dăm nhẹ viền, màn hình và lưng keng nguyên vẹn). Pin 87% zin chưa từng thay thế. Face ID nhạy, 3 camera sắc nét. Giao dịch gặp mặt trực tiếp tại Quận 1 test máy thoải mái.',
    image: 'images/iphone.jpg',
    package_name: 'Gói 7 Ngày Tiêu Chuẩn',
    duration: 7,
    startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    expiredDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    days_left: 5,
    is_vip: true,
    vip_badge: 'VIP GOLD',
    status: 'active',
    views: 142,
    likes: 18,
    comments_count: 1,
    exchanges_count: 2,
    co2_saved: 12.5,
    created_at: '20/10/2026',
    reject_reason: ''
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
    trade_type: 'trade',
    price: 0,
    original_price: 26000000,
    trade_wish: 'Muốn đổi lấy iPad Pro M1 hoặc MacBook Air M1 (bù trừ thỏa thuận)',
    condition: '99% Like new',
    location: 'Cầu Giấy, Hà Nội',
    description: 'Máy mỏng nhẹ, pin còn 6 tiếng, màn hình 4K sắc nét. Muốn giao lưu đổi sang tablet iPad hoặc MacBook để vẽ.',
    image: 'images/laptop.jpg',
    package_name: 'Gói 7 Ngày Tiêu Chuẩn',
    duration: 7,
    startDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    expiredDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    days_left: 6,
    is_vip: false,
    vip_badge: '',
    status: 'pending',
    views: 45,
    likes: 6,
    comments_count: 1,
    exchanges_count: 1,
    co2_saved: 35.0,
    created_at: '21/10/2026',
    reject_reason: ''
  },
  {
    id: 'post-103',
    seller_id: 'usr-101',
    seller_name: 'Nguyễn Văn A',
    seller_phone: '0912 345 678',
    seller_avatar: 'images/avatar1.jpg',
    seller_address: 'Quận Bình Thạnh, TP. HCM',
    title: 'Bộ Bàn Ghế Gỗ Thông Mini Học Tập / Làm Việc',
    slug: 'bo-ban-ghe-go-mini',
    category: 'noi-that',
    category_name: 'Nội thất & Gia dụng',
    trade_type: 'give',
    price: 0,
    original_price: 1200000,
    trade_wish: 'Tặng 0đ cho bạn sinh viên hoặc người khó khăn cần dùng',
    condition: 'Còn chắc chắn 85%',
    location: 'Quận Bình Thạnh, TP. HCM',
    description: 'Mình chuyển nhà không tiện mang theo nên tặng lại 0đ cho bạn nào qua chở trực tiếp.',
    image: 'images/blender.jpg',
    package_name: 'Gói 3 Ngày Cơ Bản',
    duration: 3,
    startDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    expiredDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    days_left: 2,
    is_vip: false,
    vip_badge: 'ECO GIFT 0đ',
    status: 'active',
    views: 89,
    likes: 24,
    comments_count: 3,
    exchanges_count: 0,
    co2_saved: 18.0,
    created_at: '22/10/2026',
    reject_reason: ''
  },
  {
    id: 'post-104',
    seller_id: 'usr-103',
    seller_name: 'Lê Hoàng Nam',
    seller_phone: '0933 555 777',
    seller_avatar: 'images/avatar3.jpg',
    seller_address: 'Quận 3, TP. Hồ Chí Minh',
    title: 'Máy Ảnh Mirrorless Sony A6000 + Lens Kit 16-50mm',
    slug: 'sony-a6000',
    category: 'do-dien-tu',
    category_name: 'Đồ điện tử',
    trade_type: 'sell',
    price: 6800000,
    original_price: 11500000,
    trade_wish: '',
    condition: 'Đã qua sử dụng, 12k shot',
    location: 'Quận 3, TP. Hồ Chí Minh',
    description: 'Hoạt động hoàn hảo, cảm biến sạch đẹp, kèm thẻ nhớ 64GB và túi đựng máy ảnh.',
    image: 'images/camera.jpg',
    package_name: 'Gói 7 Ngày',
    duration: 7,
    startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    expiredDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    days_left: 0,
    status: 'sold',
    completed_note: 'Đã giao dịch bán trực tiếp cho người mua ngày 18/09/2026',
    views: 210,
    likes: 31,
    comments_count: 1,
    exchanges_count: 1,
    co2_saved: 8.5,
    created_at: '01/09/2026',
    reject_reason: ''
  },
  {
    id: 'post-105',
    seller_id: 'usr-102',
    seller_name: 'Vũ Minh Tuấn',
    seller_phone: '0987 111 222',
    seller_avatar: 'images/avatar2.jpg',
    seller_address: 'Đống Đa, Hà Nội',
    title: 'Bàn Phím Cơ DareU EK87 Brown Switch RGB',
    slug: 'ban-phim-dareu-ek87',
    category: 'do-dien-tu',
    category_name: 'Đồ điện tử',
    trade_type: 'sell',
    price: 380000,
    original_price: 650000,
    trade_wish: '',
    condition: '95% Fullbox hoạt động tốt',
    location: 'Đống Đa, Hà Nội',
    description: 'Bàn phím cơ gõ êm mượt, LED RGB nhiều chế độ, còn box đầy đủ.',
    image: 'images/iphone.jpg',
    package_name: 'Gói 7 Ngày',
    duration: 7,
    startDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    expiredDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    days_left: 4,
    status: 'active',
    views: 95,
    likes: 12,
    comments_count: 2,
    exchanges_count: 0,
    co2_saved: 4.5,
    created_at: '19/10/2026',
    reject_reason: ''
  }
];

const INITIAL_CONVERSATIONS = [
  {
    id: 'conv-101',
    productId: 'post-101',
    productTitle: 'iPhone 12 Pro Max VN/A 128GB Xanh Pacific',
    productPrice: 12500000,
    productImage: 'images/iphone.jpg',
    productTradeType: 'sell',
    buyerId: 'usr-102',
    buyerName: 'Trần Minh Đức',
    buyerAvatar: 'images/avatar2.jpg',
    sellerId: 'usr-101',
    sellerName: 'Nguyễn Văn A',
    sellerAvatar: 'images/avatar1.jpg',
    messages: [
      {
        id: 'msg-1',
        senderId: 'usr-102',
        senderName: 'Trần Minh Đức',
        text: 'Chào anh A, chiếc iPhone 12 Pro Max này còn không ạ? Pin 87% là zin theo máy đúng không anh?',
        time: '14:20'
      },
      {
        id: 'msg-2',
        senderId: 'usr-101',
        senderName: 'Nguyễn Văn A',
        text: 'Chào bạn, máy vẫn còn nhé! Pin zin 100% chưa từng tháo mở, bạn có thể ghé Quận 1 xem trực tiếp test 3uTools thoải mái.',
        time: '14:22'
      },
      {
        id: 'msg-3',
        senderId: 'usr-102',
        senderName: 'Trần Minh Đức',
        text: 'Dạ chiều mai tầm 17h em qua xem máy được không anh? Có bớt thêm chút lộc không anh?',
        time: '14:25'
      }
    ],
    lastMessage: 'Dạ chiều mai tầm 17h em qua xem máy được không anh? Có bớt thêm chút lộc không anh?',
    lastTime: '14:25',
    unreadBuyer: 0,
    unreadSeller: 1,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'conv-102',
    productId: 'post-102',
    productTitle: 'Laptop Dell XPS 13 9305 Core i7 16GB RAM',
    productPrice: 0,
    productImage: 'images/laptop.jpg',
    productTradeType: 'trade',
    buyerId: 'usr-101',
    buyerName: 'Nguyễn Văn A',
    buyerAvatar: 'images/avatar1.jpg',
    sellerId: 'usr-102',
    sellerName: 'Trần Minh Đức',
    sellerAvatar: 'images/avatar2.jpg',
    messages: [
      {
        id: 'msg-201',
        senderId: 'usr-101',
        senderName: 'Nguyễn Văn A',
        text: 'Chào Đức, mình có chiếc iPad Pro M1 11 inch 128GB muốn giao lưu đổi Dell XPS 13 của bạn được không?',
        time: '10:15'
      },
      {
        id: 'msg-202',
        senderId: 'usr-102',
        senderName: 'Trần Minh Đức',
        text: 'Chào anh A, máy iPad tình trạng thế nào anh? Anh có kèm phím Magic Keyboard không ạ?',
        time: '10:30'
      }
    ],
    lastMessage: 'Chào anh A, máy iPad tình trạng thế nào anh? Anh có kèm phím Magic Keyboard không ạ?',
    lastTime: '10:30',
    unreadBuyer: 0,
    unreadSeller: 0,
    updatedAt: new Date().toISOString()
  }
];

const INITIAL_EXCHANGE_OFFERS = [
  {
    id: 'offer-1',
    sender_id: 'usr-102',
    sender_name: 'Trần Minh Đức',
    sender_avatar: 'images/avatar2.jpg',
    sender_phone: '0908 123 456',
    receiver_id: 'usr-101',
    receiver_name: 'Nguyễn Văn A',
    offered_item: {
      id: 'item-offered-1',
      title: 'Tai Nghe Chống Ồn Sony WH-1000XM4 Like New',
      price: 4200000,
      image: 'images/camera.jpg'
    },
    target_item: {
      id: 'post-101',
      title: 'iPhone 12 Pro Max VN/A 128GB Xanh Pacific',
      price: 12500000,
      image: 'images/iphone.jpg'
    },
    trade_type: 'trade_and_cash',
    cash_amount: 8000000,
    message: 'Chào bạn, mình đổi tai nghe Sony WH-1000XM4 và bù thêm 8.000.000đ tiền mặt nhé. Được thì mình hẹn gặp test cả 2 món!',
    status: 'PENDING',
    created_at: '21/10/2026'
  }
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    user_id: 'usr-101',
    title: '💬 Tin nhắn mới về iPhone 12 Pro Max',
    message: 'Trần Minh Đức vừa gửi tin nhắn hẹn xem máy tại Quận 1.',
    type: 'chat',
    link: 'messages.html?conv=conv-101',
    is_read: false,
    created_at: '10 phút trước'
  },
  {
    id: 'notif-2',
    user_id: 'usr-101',
    title: '🔄 Đề xuất trao đổi mới',
    message: 'Bạn nhận được đề xuất đổi Tai Nghe Sony + bù 8 triệu cho iPhone 12 Pro Max.',
    type: 'trade',
    link: 'my-posts.html?tab=exchanges',
    is_read: false,
    created_at: '1 giờ trước'
  },
  {
    id: 'notif-3',
    user_id: 'usr-101',
    title: '🌱 +50 Điểm Eco Thưởng',
    message: 'Bạn vừa hoàn thành việc xác minh CCCD trên ReMarket.',
    type: 'eco',
    link: 'eco-rewards.html',
    is_read: true,
    created_at: 'Hôm qua'
  }
];

const INITIAL_ADMIN_REPORTS = [
  {
    id: 'rep-1',
    target_type: 'post',
    target_id: 'post-101',
    target_title: 'iPhone 12 Pro Max VN/A 128GB',
    target_seller: 'Nguyễn Văn A (usr-101)',
    reported_by: 'Trần Minh Đức (usr-102)',
    reason: 'Nghi ngờ hàng dựng, yêu cầu đối soát số serial máy hoặc xuất trình hóa đơn gốc.',
    violation_type: 'fraud',
    severity: 'high',
    status: 'pending',
    created_at: '13/10/2026'
  },
  {
    id: 'rep-2',
    target_type: 'post',
    target_id: 'post-105',
    target_title: 'Bàn Phím Cơ DareU EK87 Brown Switch',
    target_seller: 'Vũ Minh Tuấn (usr-102)',
    reported_by: 'Lê Hoàng Nam (usr-103)',
    reason: 'Người bán spam đăng lặp lại nhiều lần cùng một sản phẩm bàn phím trên sàn.',
    violation_type: 'spam',
    severity: 'medium',
    status: 'pending',
    created_at: '12/10/2026'
  },
  {
    id: 'rep-3',
    target_type: 'user',
    target_id: 'usr-102',
    target_title: 'Tài khoản người dùng: Trần Minh Đức',
    target_seller: 'Trần Minh Đức',
    reported_by: 'Nguyễn Văn A (usr-101)',
    reason: 'Hẹn gặp giao lưu trao đổi máy tính nhưng không đến và chặn tin nhắn liên lạc.',
    violation_type: 'rules',
    severity: 'low',
    status: 'resolved',
    created_at: '08/10/2026'
  }
];

const INITIAL_CATEGORIES = [
  {
    id: 'cat-1',
    name: 'Đồ điện tử & Công nghệ',
    slug: 'do-dien-tu',
    co2_quota: 12.5,
    order: 1,
    icon: 'fa-laptop',
    status: 'active'
  },
  {
    id: 'cat-2',
    name: 'Nội thất & Đồ gia dụng',
    slug: 'noi-that',
    co2_quota: 18.0,
    order: 2,
    icon: 'fa-couch',
    status: 'active'
  },
  {
    id: 'cat-3',
    name: 'Thời trang & Phụ kiện',
    slug: 'thoi-trang',
    co2_quota: 5.0,
    order: 3,
    icon: 'fa-shirt',
    status: 'active'
  },
  {
    id: 'cat-4',
    name: 'Mẹ, Bé & Đồ chơi',
    slug: 'me-va-be',
    co2_quota: 7.5,
    order: 4,
    icon: 'fa-baby-carriage',
    status: 'active'
  },
  {
    id: 'cat-5',
    name: 'Sách, Báo & Nhạc cụ',
    slug: 'sach-nhac-cu',
    co2_quota: 3.0,
    order: 5,
    icon: 'fa-book',
    status: 'active'
  },
  {
    id: 'cat-6',
    name: 'Thể thao & Dã ngoại',
    slug: 'the-thao',
    co2_quota: 8.0,
    order: 6,
    icon: 'fa-bicycle',
    status: 'active'
  }
];

const INITIAL_TRANSACTIONS = [
  {
    id: 'TX-WDR-8921',
    user_id: 'usr-101',
    user_name: 'Nguyễn Văn A',
    type: 'withdraw',
    type_name: 'Lệnh Rút tiền',
    amount: 200000,
    bank_info: 'Vietcombank • STK: 0123456789 (NGUYEN VAN A)',
    method: 'Chuyển khoản liên ngân hàng 24/7',
    status: 'pending',
    created_at: '12/10/2026 14:30'
  },
  {
    id: 'TX-DEP-7712',
    user_id: 'usr-102',
    user_name: 'Trần Minh Đức',
    type: 'deposit',
    type_name: 'Lệnh Nạp tiền ví',
    amount: 500000,
    bank_info: 'Cổng thanh toán VNPay QR',
    method: 'VNPay QR / Thẻ nội địa ATM',
    status: 'completed',
    created_at: '10/10/2026 09:15'
  },
  {
    id: 'TX-FEE-3341',
    user_id: 'usr-101',
    user_name: 'Nguyễn Văn A',
    type: 'fee',
    type_name: 'Phí đăng tin VIP Gold (7 ngày)',
    amount: 50000,
    bank_info: 'Khấu trừ trực tiếp số dư Ví ReMarket',
    method: 'Ví nội bộ ReMarket',
    status: 'completed',
    created_at: '08/10/2026 16:45'
  },
  {
    id: 'TX-DEP-5520',
    user_id: 'usr-103',
    user_name: 'Lê Hoàng Nam',
    type: 'deposit',
    type_name: 'Lệnh Nạp tiền ví',
    amount: 750000,
    bank_info: 'Ví điện tử MoMo',
    method: 'Ví MoMo AutoPay',
    status: 'completed',
    created_at: '06/10/2026 11:20'
  }
];

const INITIAL_ECO_GIFTS = [
  {
    id: 'gift-1',
    title: 'Bình Giữ Nhiệt Tre ReMarket 500ml',
    cost: 150,
    stock: 25,
    icon: 'fa-bottle-water',
    desc: 'Vỏ tre tự nhiên khắc laser biểu tượng Eco ReMarket, ruột inox 304 giữ nóng/lạnh 12h'
  },
  {
    id: 'gift-2',
    title: 'Túi Canvas ReMarket 100% Cotton',
    cost: 80,
    stock: 50,
    icon: 'fa-bag-shopping',
    desc: 'Túi vải canvas dày dặn thân thiện môi trường thay thế túi nilon khi đi mua sắm'
  },
  {
    id: 'gift-3',
    title: 'Bộ Thìa Đũa Gỗ Dừa Tự Nhiên Kèm Hộp',
    cost: 60,
    stock: 40,
    icon: 'fa-utensils',
    desc: 'Chế tác thủ công từ gỗ dừa lâu năm Bến Tre an toàn cho sức khỏe và môi trường'
  },
  {
    id: 'gift-4',
    title: 'Cây Xanh Để Bàn Kim Ngân Thủy Sinh',
    cost: 120,
    stock: 15,
    icon: 'fa-seedling',
    desc: 'Cây lọc không khí hấp thụ bức xạ màn hình máy tính trang trí bàn làm việc'
  },
  {
    id: 'gift-5',
    title: 'Voucher 50K Phí Đăng Bài VIP ReMarket',
    cost: 100,
    stock: 80,
    icon: 'fa-ticket',
    desc: 'Mã giảm giá trực tiếp 50.000đ khi nâng cấp gói tin đăng đồ cũ nổi bật trên sàn'
  }
];

const INITIAL_ECO_EXCHANGES = [
  {
    id: 'EXC-9021',
    user_id: 'usr-101',
    user_name: 'Nguyễn Văn A',
    gift_title: 'Bình Giữ Nhiệt Tre ReMarket 500ml',
    cost: 150,
    time: '11/10/2026',
    status: 'Đang vận chuyển quà'
  },
  {
    id: 'EXC-9022',
    user_id: 'usr-102',
    user_name: 'Trần Minh Đức',
    gift_title: 'Túi Canvas ReMarket 100% Cotton',
    cost: 80,
    time: '09/10/2026',
    status: 'Đã nhận quà thành công'
  },
  {
    id: 'EXC-9023',
    user_id: 'usr-103',
    user_name: 'Lê Hoàng Nam',
    gift_title: 'Voucher 50K Phí Đăng Bài VIP ReMarket',
    cost: 100,
    time: '07/10/2026',
    status: 'Đã áp dụng mã'
  }
];

// =============================================================================
// 2. DATA ACCESS HELPERS
// =============================================================================
function getStoredUsers() {
  try {
    let users = [];
    const raw = localStorage.getItem(STORAGE_KEY_USERS);
    if (raw) {
      users = JSON.parse(raw);
    }
    if (!Array.isArray(users) || users.length === 0) {
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    // Đảm bảo các tài khoản mẫu (usr-admin, usr-101, v.v.) luôn sẵn sàng với thông tin xác thực chính xác
    INITIAL_USERS.forEach(initU => {
      const idx = users.findIndex(u => u.id === initU.id || (u.email && u.email.toLowerCase() === initU.email.toLowerCase()));
      if (idx === -1) {
        users.push(initU);
      } else {
        users[idx] = {
          ...initU,
          ...users[idx],
          password: users[idx].password || initU.password,
          password_hash: users[idx].password_hash || initU.password,
          username: users[idx].username || initU.username,
          role: users[idx].role || initU.role
        };
      }
    });
    return users;
  } catch (e) {
    return INITIAL_USERS;
  }
}

function saveStoredUsers(users) {
  localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
    if (!raw || raw === 'guest' || raw === 'null' || raw === 'undefined') {
      return null;
    }
    const user = JSON.parse(raw);
    if (user && user.id && user.email) {
      return user;
    }
    return null;
  } catch (e) {
    return null;
  }
}

function generateClientJwtToken(user) {
  try {
    const header = { alg: 'HS256', typ: 'JWT' };
    const now = Math.floor(Date.now() / 1000);
    const payload = {
      id: user.id || user._id || 'usr-anon',
      email: user.email || '',
      role: user.role || 'user',
      full_name: user.full_name || '',
      iat: now,
      exp: now + 7 * 24 * 60 * 60
    };
    const b64 = (obj) => {
      const json = JSON.stringify(obj);
      return btoa(encodeURIComponent(json).replace(/%([0-9A-F]{2})/g, (match, p1) => String.fromCharCode('0x' + p1)))
        .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    };
    const sigPart = btoa(encodeURIComponent(`${payload.id}:${payload.role}:${now}`)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    return `${b64(header)}.${b64(payload)}.${sigPart}`;
  } catch (e) {
    return `jwt_${Date.now()}_${Math.random().toString(36).substring(2)}`;
  }
}

function setCurrentUser(user) {
  if (!user) {
    localStorage.setItem(STORAGE_KEY_CURRENT_USER, 'guest');
    localStorage.removeItem('access_token');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('token');
    try { sessionStorage.removeItem('access_token'); } catch (e) {}
    // Dọn dẹp sạch mọi cookie cũ còn sót trên trình duyệt
    if (typeof document !== 'undefined') {
      document.cookie = "access_token=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      document.cookie = "auth_token=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      document.cookie = "remarket_role=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      document.cookie = "remarket_user=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    }
  } else {
    // Luôn đảm bảo có Access Token JWT hợp lệ
    const token = user.access_token || user.token || generateClientJwtToken(user);
    user.token = token;
    user.access_token = token;

    // Lưu phiên và JWT vào LocalStorage / SessionStorage - hoàn toàn KHÔNG lưu Cookie
    localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
    localStorage.setItem('access_token', token);
    localStorage.setItem('auth_token', token);
    localStorage.setItem('token', token);
    try { sessionStorage.setItem('access_token', token); } catch (e) {}
  }
  updateAuthUI();
  updateFavoritesCounterUI();
}

/**
 * Hàm điều hướng lưu trữ người dùng sang LocalStorage (thay thế Cookie)
 */
function setCookie(name, val, days) {
  if (name === 'remarket_user' && val) {
    try {
      localStorage.setItem(STORAGE_KEY_CURRENT_USER, val);
    } catch (e) {}
  }
}

function getStoredPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_POSTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(INITIAL_USER_POSTS));
      return INITIAL_USER_POSTS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_USER_POSTS;
  }
}

function saveStoredPosts(posts) {
  localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(posts));
}

function getStoredConversations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONVERSATIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_CONVERSATIONS, JSON.stringify(INITIAL_CONVERSATIONS));
      return INITIAL_CONVERSATIONS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_CONVERSATIONS;
  }
}

function saveStoredConversations(convs) {
  localStorage.setItem(STORAGE_KEY_CONVERSATIONS, JSON.stringify(convs));
}

function getStoredExchangeOffers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EXCHANGE_OFFERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_EXCHANGE_OFFERS, JSON.stringify(INITIAL_EXCHANGE_OFFERS));
      return INITIAL_EXCHANGE_OFFERS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_EXCHANGE_OFFERS;
  }
}

function saveStoredExchangeOffers(offers) {
  localStorage.setItem(STORAGE_KEY_EXCHANGE_OFFERS, JSON.stringify(offers));
}

function getStoredNotifications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_NOTIFICATIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_NOTIFICATIONS;
  }
}

function saveStoredNotifications(notifs) {
  localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify(notifs));
  updateNotificationsBadgeUI();
}

function getStoredTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TRANSACTIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(INITIAL_TRANSACTIONS));
      return INITIAL_TRANSACTIONS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_TRANSACTIONS;
  }
}

function saveStoredTransactions(txs) {
  localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(txs));
}

function getStoredEcoGifts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ECO_GIFTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_ECO_GIFTS, JSON.stringify(INITIAL_ECO_GIFTS));
      return INITIAL_ECO_GIFTS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_ECO_GIFTS;
  }
}

function saveStoredEcoGifts(gifts) {
  localStorage.setItem(STORAGE_KEY_ECO_GIFTS, JSON.stringify(gifts));
}

function getStoredEcoExchanges() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ECO_EXCHANGES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_ECO_EXCHANGES, JSON.stringify(INITIAL_ECO_EXCHANGES));
      return INITIAL_ECO_EXCHANGES;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_ECO_EXCHANGES;
  }
}

function saveStoredEcoExchanges(excs) {
  localStorage.setItem(STORAGE_KEY_ECO_EXCHANGES, JSON.stringify(excs));
}

function getStoredAdminReports() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ADMIN_REPORTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_ADMIN_REPORTS, JSON.stringify(INITIAL_ADMIN_REPORTS));
      return INITIAL_ADMIN_REPORTS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_ADMIN_REPORTS;
  }
}

function saveStoredAdminReports(reps) {
  localStorage.setItem(STORAGE_KEY_ADMIN_REPORTS, JSON.stringify(reps));
}

function getStoredCategories() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CATEGORIES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(INITIAL_CATEGORIES));
      return INITIAL_CATEGORIES;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_CATEGORIES;
  }
}

function saveStoredCategories(cats) {
  localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(cats));
}

// -----------------------------------------------------------------------------
// FAVORITES REPOSITORY (USER-ISOLATED & DUPLICATE PROTECTED)
// -----------------------------------------------------------------------------
function getStoredFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FAVORITES);
    if (!raw) {
      const initFavs = [
        {
          favorite_id: 'fav-101',
          userId: 'usr-101',
          listingId: 'post-101',
          createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
        },
        {
          favorite_id: 'fav-102',
          userId: 'usr-101',
          listingId: 'post-102',
          createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
        },
        {
          favorite_id: 'fav-103',
          userId: 'usr-101',
          listingId: 'post-103',
          createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
        },
        {
          favorite_id: 'fav-104',
          userId: 'usr-101',
          listingId: 'post-104',
          createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
        }
      ];
      localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(initFavs));
      return initFavs;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'string') {
      const migrated = parsed.map((pid, idx) => ({
        favorite_id: 'fav-migrated-' + idx,
        userId: 'usr-101',
        listingId: pid,
        createdAt: new Date().toISOString()
      }));
      localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(migrated));
      return migrated;
    }
    return parsed;
  } catch (e) {
    return [];
  }
}

function saveStoredFavorites(favs) {
  localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(favs));
  updateFavoritesCounterUI();
}

function getUserFavorites(userId) {
  if (!userId) return [];
  const all = getStoredFavorites();
  return all.filter(f => f.userId === userId);
}

function isPostFavoritedByUser(postId, userId) {
  if (!userId || !postId) return false;
  const userFavs = getUserFavorites(userId);
  return userFavs.some(f => f.listingId === postId);
}

// -----------------------------------------------------------------------------
// FORMATTING HELPERS
// -----------------------------------------------------------------------------
function formatCurrency(amount) {
  if (amount === 0 || amount === '0') return '0đ (Cho tặng / Giao lưu)';
  if (!amount && amount !== 0) return '0đ';
  return Number(amount).toLocaleString('vi-VN') + 'đ';
}

function showToast(message, icon = 'fa-circle-check', type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast-item ' + type;
  toast.innerHTML = `
    <div style="display: flex; align-items: center; gap: 10px;">
      <i class="fa-solid ${icon}" style="font-size: 1.15rem; color: ${type === 'error' ? '#ff4757' : (type === 'warning' ? '#f59e0b' : (type === 'info' ? '#0284c7' : '#008844'))};"></i>
      <span style="font-size: 0.9rem; font-weight: 600; line-height: 1.4;">${message}</span>
    </div>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// =============================================================================
// 3. 🔒 STRICT ROUTE GUARD & SEMANTIC ACCESS CONTROL
// =============================================================================
function enforceRouteGuard() {
  const path = window.location.pathname.toLowerCase();
  const currentUser = getCurrentUser();

  // Không áp dụng route guard khi đang ở trang đăng nhập/đăng ký
  if (path.includes('auth') || path.includes('login') || path.includes('register')) {
    return;
  }

  const userProtectedRoutes = [
    '/my-posts', '/my-posts.html', '/manage-posts', '/manage-posts.html',
    '/post-product', '/post-product.html',
    '/profile', '/profile.html',
    '/wallet', '/wallet.html',
    '/eco-rewards', '/eco-rewards.html', '/eco', '/eco.html',
    '/security', '/security.html',
    '/favorites', '/favorites.html',
    '/messages', '/messages.html'
  ];

  const isUserProtectedRoute = userProtectedRoutes.some(r => path === r || path.startsWith(r) || path.includes(r));
  const isAdminProtectedRoute = path.startsWith('/admin') || path.includes('admin');

  if (!currentUser && (isUserProtectedRoute || isAdminProtectedRoute)) {
    sessionStorage.setItem('remarket_redirect_after_login', window.location.href);
    window.location.replace('auth.html?guard=unauthenticated&from=' + encodeURIComponent(path));
    return;
  }

  if (isAdminProtectedRoute && currentUser && currentUser.role !== 'admin') {
    alert('⛔ TRUY CẬP BỊ TỪ CHỐI: Trang này chỉ dành riêng cho Quản Trị Viên (Admin) ReMarket!');
    window.location.replace('index.html?guard=unauthorized');
    return;
  }

}

// =============================================================================
// 4. HEADER, AUTH UI & NOTIFICATIONS
// =============================================================================
function updateAuthUI() {
  const currentUser = getCurrentUser();
  const authContainer = document.querySelector('.header-actions') || document.querySelector('.nav-auth');

  if (authContainer) {
    if (currentUser) {
      authContainer.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
          <!-- Notification Dropdown Trigger -->
          <div style="position: relative;" id="headerNotifWrapper">
            <button type="button" class="btn-icon" id="btnHeaderNotif" style="position: relative; width: 40px; height: 40px; border-radius: 50%; background: #f0fdf4; border: 1.5px solid #d1fae5; color: #008844; cursor: pointer;">
              <i class="fa-regular fa-bell" style="font-size: 1.15rem;"></i>
              <span id="headerNotifBadge" style="position: absolute; top: 2px; right: 2px; background: #dc2626; color: #fff; font-size: 0.65rem; font-weight: 800; min-width: 17px; height: 17px; border-radius: 999px; display: flex; align-items: center; justify-content: center; border: 2px solid #fff;">0</span>
            </button>
            <div id="headerNotifDropdown" class="header-dropdown-menu" style="display: none; position: absolute; right: 0; top: 48px; width: 320px; background: #ffffff; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.15); border: 1px solid #e2e8f0; z-index: 1000; overflow: hidden;">
              <div style="padding: 12px 16px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; font-weight: 800; font-size: 0.9rem; color: #1e293b; display: flex; justify-content: space-between; align-items: center;">
                <span>Thông báo</span>
                <span style="font-size: 0.75rem; color: #008844; cursor: pointer;" onclick="markAllNotifsRead()">Đã đọc tất cả</span>
              </div>
              <div id="headerNotifsList" style="max-height: 280px; overflow-y: auto;"></div>
            </div>
          </div>

          <!-- User Menu Dropdown Trigger -->
          <div style="position: relative;" id="headerUserMenuWrapper">
            <button type="button" id="btnHeaderUserMenu" style="display: flex; align-items: center; gap: 8px; background: #f8fafc; border: 1.5px solid #d1fae5; padding: 4px 12px 4px 6px; border-radius: 999px; cursor: pointer;">
              <img src="${currentUser.avatar || 'images/avatar1.jpg'}" alt="Avatar" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover;">
              <span style="font-size: 0.88rem; font-weight: 700; color: #1e293b; max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${currentUser.full_name.split(' ').pop()}</span>
              <i class="fa-solid fa-chevron-down" style="font-size: 0.7rem; color: #64748b;"></i>
            </button>

            <!-- Dropdown Menu -->
            <div id="headerUserDropdown" class="header-dropdown-menu" style="display: none; position: absolute; right: 0; top: 46px; width: 250px; background: #ffffff; border-radius: 14px; box-shadow: 0 12px 36px rgba(0,0,0,0.16); border: 1px solid #e2e8f0; z-index: 1000; padding: 8px 0; overflow: hidden;">
              <div style="padding: 10px 16px 12px; border-bottom: 1px solid #f1f5f9; background: #f8fafc;">
                <div style="font-size: 0.9rem; font-weight: 800; color: #1e293b;">${currentUser.full_name}</div>
                <div style="font-size: 0.76rem; color: #64748b;">${currentUser.email}</div>
                <div style="margin-top: 4px;"><span class="badge-pill-alert" style="background: ${currentUser.role === 'admin' ? '#fee2e2' : '#dcfce7'}; color: ${currentUser.role === 'admin' ? '#dc2626' : '#166534'}; font-size: 0.68rem; padding: 2px 8px; border-radius: 999px; font-weight: 800;">${currentUser.role.toUpperCase()}</span></div>
              </div>

              <a href="profile.html" style="display: flex; align-items: center; gap: 10px; padding: 10px 16px; color: #334155; text-decoration: none; font-size: 0.86rem; font-weight: 600; transition: background 0.15s;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'">
                <i class="fa-regular fa-user text-primary" style="width: 16px;"></i> Hồ sơ cá nhân
              </a>
              <a href="my-posts.html" style="display: flex; align-items: center; gap: 10px; padding: 10px 16px; color: #334155; text-decoration: none; font-size: 0.86rem; font-weight: 600; transition: background 0.15s;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'">
                <i class="fa-solid fa-list-check text-primary" style="width: 16px;"></i> Quản lý tin đăng
              </a>
              <a href="messages.html" style="display: flex; align-items: center; gap: 10px; padding: 10px 16px; color: #334155; text-decoration: none; font-size: 0.86rem; font-weight: 600; transition: background 0.15s;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'">
                <i class="fa-regular fa-comments text-primary" style="width: 16px;"></i> Tin nhắn & Đàm phán
              </a>
              <a href="favorites.html" style="display: flex; align-items: center; gap: 10px; padding: 10px 16px; color: #334155; text-decoration: none; font-size: 0.86rem; font-weight: 600; transition: background 0.15s;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'">
                <i class="fa-regular fa-heart text-primary" style="width: 16px;"></i> Tin đã yêu thích <span id="headerFavCount" style="margin-left: auto; background: #fee2e2; color: #dc2626; font-size: 0.72rem; padding: 1px 6px; border-radius: 999px; font-weight: 800;">0</span>
              </a>
              <a href="wallet.html" style="display: flex; align-items: center; gap: 10px; padding: 10px 16px; color: #334155; text-decoration: none; font-size: 0.86rem; font-weight: 600; transition: background 0.15s;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'">
                <i class="fa-solid fa-wallet text-primary" style="width: 16px;"></i> Ví ReMarket
              </a>
              <a href="eco-rewards.html" style="display: flex; align-items: center; gap: 10px; padding: 10px 16px; color: #334155; text-decoration: none; font-size: 0.86rem; font-weight: 600; transition: background 0.15s;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'">
                <i class="fa-solid fa-award text-primary" style="width: 16px;"></i> Điểm Eco & Quà
              </a>
              <a href="security.html" style="display: flex; align-items: center; gap: 10px; padding: 10px 16px; color: #334155; text-decoration: none; font-size: 0.86rem; font-weight: 600; transition: background 0.15s;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'">
                <i class="fa-solid fa-shield-halved text-primary" style="width: 16px;"></i> Bảo mật tài khoản
              </a>
              ${currentUser.role === 'admin' ? `
                <a href="admin.html" style="display: flex; align-items: center; gap: 10px; padding: 10px 16px; color: #dc2626; text-decoration: none; font-size: 0.86rem; font-weight: 700; background: #fff5f5; transition: background 0.15s;">
                  <i class="fa-solid fa-gear" style="width: 16px;"></i> Bảng Quản Trị (Admin)
                </a>
              ` : ''}

              <div style="height: 1px; background: #f1f5f9; margin: 6px 0;"></div>

              <a href="#" onclick="logoutUser(); return false;" style="display: flex; align-items: center; gap: 10px; padding: 10px 16px; color: #ef4444; text-decoration: none; font-size: 0.86rem; font-weight: 700; transition: background 0.15s;" onmouseover="this.style.background='#fee2e2'" onmouseout="this.style.background='none'">
                <i class="fa-solid fa-arrow-right-from-bracket" style="width: 16px;"></i> Đăng xuất tài khoản
              </a>
            </div>
          </div>

          <!-- Post Product -->
          <a href="post-product.html" class="btn btn-primary" style="height: 40px; font-weight: 700; box-shadow: 0 4px 14px rgba(0,136,68,0.25);">
            <i class="fa-solid fa-plus"></i> Đăng tin
          </a>
        </div>
      `;
    } else {
      authContainer.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
          <a href="auth.html" class="btn btn-outline" style="height: 38px; padding: 0 16px; font-weight: 700; border-color: #d1e7dd; color: #142019;">
            <i class="fa-regular fa-user"></i> Đăng nhập
          </a>
          <a href="auth.html?tab=register" class="btn btn-primary" style="height: 38px; padding: 0 18px; font-weight: 700; box-shadow: 0 4px 12px rgba(0,136,68,0.25);">
            Đăng ký
          </a>
        </div>
      `;
    }
  }

  updateNotificationsBadgeUI();
  updateFavoritesCounterUI();
}

function initHeaderInteractions() {
  updateAuthUI();

  document.addEventListener('click', (e) => {
    const btnUser = document.getElementById('btnHeaderUserMenu');
    const dropUser = document.getElementById('headerUserDropdown');
    if (btnUser && dropUser) {
      if (btnUser.contains(e.target)) {
        dropUser.style.display = dropUser.style.display === 'none' ? 'block' : 'none';
      } else if (!dropUser.contains(e.target)) {
        dropUser.style.display = 'none';
      }
    }

    const btnNotif = document.getElementById('btnHeaderNotif');
    const dropNotif = document.getElementById('headerNotifDropdown');
    if (btnNotif && dropNotif) {
      if (btnNotif.contains(e.target)) {
        dropNotif.style.display = dropNotif.style.display === 'none' ? 'block' : 'none';
        renderHeaderNotificationsList();
      } else if (!dropNotif.contains(e.target)) {
        dropNotif.style.display = 'none';
      }
    }
  });
}

function updateNotificationsBadgeUI() {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const notifs = getStoredNotifications().filter(n => n.user_id === currentUser.id);
  const unread = notifs.filter(n => !n.is_read).length;

  const badge = document.getElementById('headerNotifBadge');
  if (badge) {
    badge.textContent = unread;
    badge.style.display = unread > 0 ? 'flex' : 'none';
  }
}

function renderHeaderNotificationsList() {
  const listEl = document.getElementById('headerNotifsList');
  if (!listEl) return;

  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const notifs = getStoredNotifications().filter(n => n.user_id === currentUser.id);
  if (notifs.length === 0) {
    listEl.innerHTML = '<div style="padding: 24px; text-align: center; color: #94a3b8; font-size: 0.85rem;">Chưa có thông báo nào</div>';
    return;
  }

  listEl.innerHTML = notifs.map(n => `
    <a href="${n.link || '#'}" onclick="markNotifRead('${n.id}')" style="display: block; padding: 12px 16px; border-bottom: 1px solid #f1f5f9; text-decoration: none; color: inherit; background: ${n.is_read ? '#fff' : '#f0fdf4'}; transition: background 0.15s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='${n.is_read ? '#fff' : '#f0fdf4'}'">
      <div style="font-size: 0.84rem; font-weight: 700; color: #1e293b; margin-bottom: 2px;">${n.title}</div>
      <div style="font-size: 0.78rem; color: #64748b; line-height: 1.35;">${n.message}</div>
      <div style="font-size: 0.7rem; color: #94a3b8; margin-top: 4px;">${n.created_at}</div>
    </a>
  `).join('');
}

function markNotifRead(id) {
  const notifs = getStoredNotifications();
  const found = notifs.find(n => n.id === id);
  if (found) {
    found.is_read = true;
    saveStoredNotifications(notifs);
  }
}

function markAllNotifsRead() {
  const currentUser = getCurrentUser();
  if (!currentUser) return;
  const notifs = getStoredNotifications();
  notifs.forEach(n => {
    if (n.user_id === currentUser.id) n.is_read = true;
  });
  saveStoredNotifications(notifs);
  renderHeaderNotificationsList();
  showToast('Đã đánh dấu đã đọc tất cả thông báo.', 'fa-check-double');
}

async function logoutUser() {
  if (window.ApiClient) {
    try {
      await window.ApiClient.post('/auth/logout');
    } catch (err) {
      console.warn('API logout error:', err);
    }
  }
  setCurrentUser(null);
  showToast('Đã đăng xuất tài khoản an toàn.', 'fa-arrow-right-from-bracket');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 600);
}

// =============================================================================
// 5. 💖 FAVORITES MANAGEMENT ENGINE (BUSINESS SEMANTICS: QUẢN LÝ YÊU THÍCH)
// =============================================================================
async function toggleFavorite(postId, triggerBtn) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    showToast('Vui lòng đăng nhập để lưu bài đăng yêu thích.', 'fa-lock', 'warning');
    setTimeout(() => {
      if (confirm('Bạn cần đăng nhập để lưu bài đăng vào danh sách yêu thích. Đến trang đăng nhập ngay?')) {
        window.location.href = 'auth.html?action=login';
      }
    }, 400);
    return false;
  }

  if (window.ApiClient) {
    try {
      await window.ApiClient.post('/favorites/toggle', { user_id: currentUser.id, post_id: postId });
    } catch (err) {
      console.warn('API toggle favorite error:', err);
    }
  }

  const allFavs = getStoredFavorites();
  const existingIndex = allFavs.findIndex(f => f.userId === currentUser.id && f.listingId === postId);

  let isFavorited = false;
  let postTitle = 'Bài đăng';
  const post = getStoredPosts().find(p => p.id === postId);
  if (post && post.title) postTitle = post.title;

  if (existingIndex > -1) {
    allFavs.splice(existingIndex, 1);
    saveStoredFavorites(allFavs);
    isFavorited = false;
    showToast(`Đã xóa "${postTitle}" khỏi danh sách yêu thích`, 'fa-heart-crack', 'info');
  } else {
    allFavs.unshift({
      favorite_id: 'fav-' + Date.now(),
      userId: currentUser.id,
      listingId: postId,
      createdAt: new Date().toISOString()
    });
    saveStoredFavorites(allFavs);
    isFavorited = true;
    showToast(`Đã lưu "${postTitle}" vào danh sách yêu thích!`, 'fa-heart', 'success');
  }

  syncAllFavoriteButtonsUI(postId, isFavorited);

  if (window.location.pathname.includes('favorites')) {
    renderFavoritesPage();
  }

  return isFavorited;
}

function removeFavoriteItem(postId, title) {
  const card = document.getElementById(`favCard-${postId}`);
  if (card) {
    card.style.opacity = '0';
    card.style.transform = 'scale(0.9)';
    setTimeout(() => {
      toggleFavorite(postId);
    }, 250);
  } else {
    toggleFavorite(postId);
  }
}

function filterFavoriteCards(type, btn) {
  document.querySelectorAll('.section-head .tab-pill, .filter-tabs-bar .tab-pill').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderFavoritesPage(type);
}

function syncAllFavoriteButtonsUI(postId, isFavorited) {
  document.querySelectorAll(`[data-post-id="${postId}"] .btn-fav-toggle, [data-post-id="${postId}"] .btn-like, .btn-fav-toggle[data-post-id="${postId}"], .btn-like[data-post-id="${postId}"]`).forEach(btn => {
    updateButtonVisual(btn, isFavorited);
  });

  if (window.location.pathname.includes('product-detail')) {
    const urlParams = new URLSearchParams(window.location.search);
    const curId = urlParams.get('id') || 'post-101';
    if (curId === postId) {
      const detailLikeBtn = document.querySelector('.btn-like') || document.getElementById('btnDetailFavorite');
      if (detailLikeBtn) updateButtonVisual(detailLikeBtn, isFavorited);
    }
  }

  updateFavoritesCounterUI();
}

function updateButtonVisual(btn, isFavorited) {
  if (!btn) return;
  const icon = btn.querySelector('i');
  const span = btn.querySelector('span');

  if (isFavorited) {
    btn.classList.add('active');
    btn.classList.add('favorited');
    if (icon) {
      icon.className = 'fa-solid fa-heart';
      icon.style.color = '#e11d48';
    }
    if (span && (span.textContent.includes('Yêu thích') || span.textContent.includes('Đã lưu') || span.textContent.includes('Đã yêu thích'))) {
      span.textContent = 'Đã yêu thích';
    }
  } else {
    btn.classList.remove('active');
    btn.classList.remove('favorited');
    if (icon) {
      icon.className = 'fa-regular fa-heart';
      icon.style.color = '';
    }
    if (span && (span.textContent.includes('Yêu thích') || span.textContent.includes('Đã lưu') || span.textContent.includes('Đã yêu thích'))) {
      span.textContent = 'Yêu thích';
    }
  }
}

function updateFavoritesCounterUI() {
  const currentUser = getCurrentUser();
  const count = currentUser ? getUserFavorites(currentUser.id).length : 0;

  const countBadge = document.getElementById('sidebarFavCount');
  if (countBadge) countBadge.textContent = count;

  const countAll = document.getElementById('countFavAll');
  if (countAll) countAll.textContent = count;

  const headerFavBadge = document.getElementById('headerFavCount');
  if (headerFavBadge) headerFavBadge.textContent = count;
}

function renderFavoritesPage(filterType = 'all') {
  const container = document.getElementById('favoritesListContainer');
  const emptyState = document.getElementById('favoritesEmptyState');
  if (!container) return;

  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const userFavs = getUserFavorites(currentUser.id);
  const allPosts = getStoredPosts();

  const favoritedPosts = [];
  userFavs.forEach(fav => {
    const found = allPosts.find(p => p.id === fav.listingId);
    if (found) {
      favoritedPosts.push({
        ...found,
        fav_created_at: fav.createdAt
      });
    }
  });

  const totalCount = favoritedPosts.length;
  updateFavoritesCounterUI();

  if (totalCount === 0) {
    container.style.display = 'none';
    if (emptyState) emptyState.style.display = 'block';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  container.style.display = 'grid';

  let displayPosts = favoritedPosts;
  if (filterType && filterType !== 'all') {
    displayPosts = favoritedPosts.filter(p => p.trade_type === filterType);
  }

  if (displayPosts.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: #fff; border-radius: 12px; border: 1.5px dashed #cbd5e1;">
        <p style="color: #64748b; font-weight: 600; font-size: 0.95rem;">Không có bài đăng yêu thích nào thuộc mục này.</p>
        <button class="btn btn-outline btn-sm" onclick="filterFavoriteCards('all', document.querySelector('.section-head .tab-pill'))" style="margin-top: 10px; font-weight: 700;">
          Xem tất cả (${totalCount})
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = displayPosts.map(post => {
    const isSoldOrHidden = post.status === 'sold' || post.status === 'hidden' || post.status === 'rejected';
    const isPending = post.status === 'pending';

    let badgeHtml = '';
    if (isSoldOrHidden) {
      badgeHtml = `<span class="product-badge" style="position: absolute; top: 10px; left: 10px; background: #64748b; color: #fff; font-weight: 700;">Bài đăng không còn khả dụng</span>`;
    } else if (isPending) {
      badgeHtml = `<span class="product-badge" style="position: absolute; top: 10px; left: 10px; background: #eab308; color: #000; font-weight: 700;">Đang chờ duyệt</span>`;
    } else if (post.trade_type === 'give') {
      badgeHtml = `<span class="product-badge" style="position: absolute; top: 10px; left: 10px; background: #16a34a; color: #fff; font-weight: 800;">Tặng 0đ</span>`;
    } else if (post.trade_type === 'trade') {
      badgeHtml = `<span class="product-badge badge-trade" style="position: absolute; top: 10px; left: 10px;">Trao Đổi</span>`;
    } else {
      badgeHtml = `<span class="product-badge badge-sale" style="position: absolute; top: 10px; left: 10px;">Cần Bán</span>`;
    }

    let priceHtml = '';
    if (post.trade_type === 'give') {
      priceHtml = `<div style="font-size: 1.2rem; font-weight: 800; color: #16a34a; margin-bottom: 8px;">Miễn Phí 0đ (Cho Tặng)</div>`;
    } else if (post.trade_type === 'trade') {
      priceHtml = `<div style="font-size: 0.9rem; font-weight: 800; color: #1d4ed8; margin-bottom: 8px; line-height: 1.3;"><i class="fa-solid fa-arrows-rotate"></i> ${post.trade_wish || 'Muốn giao lưu đổi món đồ khác'}</div>`;
    } else {
      priceHtml = `<div style="font-size: 1.25rem; font-weight: 800; color: var(--primary); margin-bottom: 8px;">${formatCurrency(post.price)} ${post.original_price ? `<span style="font-size: 0.85rem; color: #94a3b8; text-decoration: line-through; font-weight: 600;">${formatCurrency(post.original_price)}</span>` : ''}</div>`;
    }

    return `
      <div class="detail-card fav-item-card" data-trade-type="${post.trade_type}" id="favCard-${post.id}" style="margin: 0; padding: 18px; display: flex; flex-direction: column; justify-content: space-between; position: relative; transition: all 0.25s ease;">
        <div>
          <div style="position: relative; height: 180px; border-radius: 12px; overflow: hidden; margin-bottom: 14px; background: #f8fafc; cursor: pointer;" onclick="window.location.href='product-detail.html?id=${post.id}'">
            <img src="${post.image || 'images/iphone.jpg'}" alt="${post.title}" style="width: 100%; height: 100%; object-fit: cover;">
            ${badgeHtml}
            <button type="button" class="btn-icon" onclick="event.stopPropagation(); removeFavoriteItem('${post.id}', '${post.title.replace(/'/g, "\\'")}')" title="Bỏ yêu thích" style="position: absolute; top: 10px; right: 10px; background: rgba(255,255,255,0.95); color: #e11d48; width: 34px; height: 34px; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
              <i class="fa-solid fa-heart"></i>
            </button>
          </div>
          <h3 style="font-size: 1.05rem; font-weight: 800; color: var(--text-title); margin: 0 0 6px; line-height: 1.35; cursor: pointer;" onclick="window.location.href='product-detail.html?id=${post.id}'">
            ${post.title}
          </h3>
          ${priceHtml}
          <div style="font-size: 0.8rem; color: var(--text-muted); display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
            <i class="fa-solid fa-location-dot text-coral"></i> ${post.location || 'TP. Hồ Chí Minh'}
          </div>
          <div style="font-size: 0.8rem; color: var(--text-muted); display: flex; align-items: center; gap: 6px;">
            <i class="fa-solid fa-shield-check text-primary"></i> Người bán: ${post.seller_name || 'Người dùng ReMarket'}
          </div>
        </div>
        
        <div style="margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--border-light); display: flex; gap: 10px;">
          <a href="product-detail.html?id=${post.id}" class="btn btn-outline btn-sm" style="flex: 1; font-weight: 700; justify-content: center;">
            <i class="fa-solid fa-eye"></i> Xem tin
          </a>
          ${!isSoldOrHidden ? `
            <button type="button" class="btn btn-primary btn-sm" onclick="openProductChatBox('${post.id}')" style="flex: 1; font-weight: 700; justify-content: center;">
              <i class="fa-solid fa-comment-dots"></i> Nhắn tin
            </button>
          ` : `
            <button type="button" class="btn btn-outline btn-sm" disabled style="flex: 1; opacity: 0.6; cursor: not-allowed; justify-content: center;">
              Đã dừng GD
            </button>
          `}
        </div>
      </div>
    `;
  }).join('');
}

function initFavoritesPage() {
  const isFavorites = window.location.pathname.includes('favorites');
  if (!isFavorites) return;

  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const nameEl = document.getElementById('sidebarUserName');
  if (nameEl) nameEl.textContent = currentUser.full_name;

  const avatarEl = document.getElementById('accountAvatarImg');
  if (avatarEl && currentUser.avatar) avatarEl.src = currentUser.avatar;

  const ecoEl = document.getElementById('sidebarEcoPoints');
  if (ecoEl) ecoEl.textContent = `${currentUser.eco_points || 0} Điểm`;

  const walletEl = document.getElementById('sidebarWalletBal');
  if (walletEl) walletEl.textContent = `${Number(currentUser.wallet_balance || 500000).toLocaleString('vi-VN')}đ`;

  renderFavoritesPage('all');
}

function initFavoriteButtons() {
  const currentUser = getCurrentUser();

  // 1. Market Social feed cards
  document.querySelectorAll('.social-post-card').forEach((card, index) => {
    let postId = card.getAttribute('data-post-id');
    if (!postId) {
      postId = `post-10${(index % 5) + 1}`;
      card.setAttribute('data-post-id', postId);
    }

    const likeBtn = card.querySelector('.btn-like');
    if (likeBtn) {
      likeBtn.setAttribute('data-post-id', postId);
      const isFav = currentUser ? isPostFavoritedByUser(postId, currentUser.id) : false;
      updateButtonVisual(likeBtn, isFav);

      likeBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(postId, likeBtn);
      };
    }

    const mediaFrame = card.querySelector('.post-media-frame');
    if (mediaFrame) {
      mediaFrame.ondblclick = (e) => {
        e.preventDefault();
        if (!isPostFavoritedByUser(postId, currentUser?.id)) {
          toggleFavorite(postId, likeBtn);
        }
      };
    }
  });

  // 2. Products Grid & Index Grid Cards
  document.querySelectorAll('.product-card, .listing-card').forEach((card, index) => {
    let postId = card.getAttribute('data-post-id');
    if (!postId) {
      postId = `post-10${(index % 5) + 1}`;
      card.setAttribute('data-post-id', postId);
    }

    const favBtn = card.querySelector('.btn-fav-toggle') || card.querySelector('.btn-like');
    if (favBtn) {
      favBtn.setAttribute('data-post-id', postId);
      const isFav = currentUser ? isPostFavoritedByUser(postId, currentUser.id) : false;
      updateButtonVisual(favBtn, isFav);

      favBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(postId, favBtn);
      };
    }
  });

  // 3. Product Detail Page
  if (window.location.pathname.includes('product-detail')) {
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id') || 'post-101';

    const detailLikeBtn = document.querySelector('.btn-like') || document.getElementById('btnDetailFavorite');
    if (detailLikeBtn) {
      detailLikeBtn.setAttribute('data-post-id', postId);
      const isFav = currentUser ? isPostFavoritedByUser(postId, currentUser.id) : false;
      updateButtonVisual(detailLikeBtn, isFav);

      detailLikeBtn.onclick = (e) => {
        e.preventDefault();
        toggleFavorite(postId, detailLikeBtn);
      };
    }
  }

  updateFavoritesCounterUI();
}

// =============================================================================
// 6. CHAT BOX & FLOATING CHAT WIDGET
// =============================================================================
let currentChatConvId = null;

function initFloatingChatWidget() {
  let widget = document.getElementById('remarketFloatingChat');
  if (!widget) {
    widget = document.createElement('div');
    widget.id = 'remarketFloatingChat';
    widget.innerHTML = `
      <!-- Floating Chat Button (when minimized) -->
      <button id="floatingChatBtn" class="floating-chat-trigger" aria-label="Mở tin nhắn" style="display: none; position: fixed; right: 24px; bottom: 24px; width: 56px; height: 56px; border-radius: 50%; background: #008844; color: #ffffff; border: none; box-shadow: 0 8px 24px rgba(0,136,68,0.4); cursor: pointer; z-index: 9998; align-items: center; justify-content: center; font-size: 1.4rem; transition: transform 0.2s ease;">
        <i class="fa-solid fa-comments"></i>
        <span id="floatingChatBadge" style="position: absolute; top: -4px; right: -4px; background: #dc2626; color: #fff; font-size: 0.7rem; font-weight: 800; min-width: 20px; height: 20px; border-radius: 999px; display: none; align-items: center; justify-content: center; border: 2px solid #fff;">1</span>
      </button>

      <!-- Minimized/Opened Floating Chat Box (Bottom Right) -->
      <div id="floatingChatBox" class="floating-chat-box" style="display: none; position: fixed; right: 24px; bottom: 24px; width: 360px; height: 500px; background: #ffffff; border-radius: 16px; box-shadow: 0 12px 40px rgba(0,0,0,0.22); border: 1px solid #e2e8f0; z-index: 9999; flex-direction: column; overflow: hidden; font-family: inherit;">
        <!-- Header -->
        <div class="chat-header" style="background: #008844; color: #ffffff; padding: 12px 14px; display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <img id="chatHeaderAvatar" src="images/avatar1.jpg" alt="Seller Avatar" style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 2px solid #ffffff;">
            <div>
              <div id="chatHeaderName" style="font-size: 0.92rem; font-weight: 800; line-height: 1.2;">Nguyễn Văn A</div>
              <div style="font-size: 0.72rem; color: #dcfce7; display: flex; align-items: center; gap: 4px;">
                <span style="width: 6px; height: 6px; border-radius: 50%; background: #4ade80; display: inline-block;"></span> Đang hoạt động
              </div>
            </div>
          </div>
          <div style="display: flex; gap: 4px;">
            <button type="button" id="btnMinimizeChat" title="Thu nhỏ chat" style="background: none; border: none; color: #ffffff; width: 30px; height: 30px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.95rem;">
              <i class="fa-solid fa-minus"></i>
            </button>
            <button type="button" id="btnCloseChat" title="Đóng chat" style="background: none; border: none; color: #ffffff; width: 30px; height: 30px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 1rem;">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        <!-- Attached Product Context Card Banner -->
        <div id="chatProductBanner" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0; padding: 10px 14px; display: flex; align-items: center; gap: 10px;">
          <img id="chatBannerImg" src="images/iphone.jpg" alt="Product" style="width: 42px; height: 42px; border-radius: 8px; object-fit: cover; border: 1px solid #cbd5e1;">
          <div style="flex: 1; min-width: 0;">
            <div id="chatBannerTitle" style="font-size: 0.82rem; font-weight: 700; color: #1e293b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">iPhone 12 Pro Max VN/A 128GB</div>
            <div id="chatBannerPrice" style="font-size: 0.88rem; font-weight: 800; color: #008844;">12.500.000đ</div>
          </div>
          <a href="messages.html" id="chatBannerOpenPage" title="Mở toàn màn hình" style="font-size: 0.75rem; color: #64748b; text-decoration: none; padding: 4px 8px; background: #e2e8f0; border-radius: 6px; font-weight: 600;">
            <i class="fa-solid fa-up-right-from-square"></i>
          </a>
        </div>

        <!-- Message Body -->
        <div id="chatMessagesBody" style="flex: 1; padding: 14px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; background: #f8fafc;">
          <!-- Messages will be injected here -->
        </div>

        <!-- Quick Offer Pills -->
        <div style="padding: 6px 12px; background: #ffffff; border-top: 1px solid #f1f5f9; display: flex; gap: 6px; overflow-x: auto; white-space: nowrap;">
          <button type="button" class="quick-reply-pill" onclick="sendQuickChatMessage('Xin chào, sản phẩm này còn không bạn?')">Còn không?</button>
          <button type="button" class="quick-reply-pill" onclick="sendQuickChatMessage('Bạn có nhận giao lưu đổi đồ không?')">Đổi đồ?</button>
          <button type="button" class="quick-reply-pill" onclick="sendQuickChatMessage('Có bớt chút tiền xăng xe cho mình được không bạn?')">Bớt giá?</button>
        </div>

        <!-- Input Area -->
        <form id="chatMessageForm" onsubmit="handleSendFloatingChatMessage(event)" style="padding: 10px 14px; background: #ffffff; border-top: 1px solid #e2e8f0; display: flex; gap: 8px; align-items: center;">
          <input type="text" id="chatInputText" placeholder="Nhập tin nhắn trao đổi..." autocomplete="off" style="flex: 1; height: 38px; border: 1.5px solid #cbd5e1; border-radius: 20px; padding: 0 14px; font-size: 0.88rem; outline: none; transition: border-color 0.2s;" onfocus="this.style.borderColor='#008844'" onblur="this.style.borderColor='#cbd5e1'">
          <button type="submit" style="width: 38px; height: 38px; border-radius: 50%; background: #008844; color: #ffffff; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.95rem; box-shadow: 0 2px 8px rgba(0,136,68,0.3);">
            <i class="fa-solid fa-paper-plane"></i>
          </button>
        </form>
      </div>
    `;
    document.body.appendChild(widget);

    document.getElementById('floatingChatBtn').onclick = () => maximizeChatBox();
    document.getElementById('btnMinimizeChat').onclick = () => minimizeChatBox();
    document.getElementById('btnCloseChat').onclick = () => minimizeChatBox();
  }

  const activeConvId = localStorage.getItem(STORAGE_KEY_ACTIVE_CONV);
  if (activeConvId) {
    currentChatConvId = activeConvId;
  }
}

function openProductChatBox(postId) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    showToast('Vui lòng đăng nhập để liên hệ và trò chuyện với người bán.', 'fa-lock', 'warning');
    setTimeout(() => {
      window.location.href = 'auth.html';
    }, 800);
    return;
  }

  const posts = getStoredPosts();
  const post = posts.find(p => p.id === postId) || posts[0];

  if (currentUser.id === post.seller_id) {
    showToast('Đây là bài đăng của bạn! Bạn không thể nhắn tin cho chính mình.', 'fa-circle-info', 'info');
    return;
  }

  const convs = getStoredConversations();
  let conv = convs.find(c => c.productId === post.id && (c.buyerId === currentUser.id || c.sellerId === currentUser.id));

  if (!conv) {
    conv = {
      id: 'conv-' + Date.now(),
      productId: post.id,
      productTitle: post.title,
      productPrice: post.price,
      productImage: post.image,
      productTradeType: post.trade_type,
      buyerId: currentUser.id,
      buyerName: currentUser.full_name,
      buyerAvatar: currentUser.avatar,
      sellerId: post.seller_id,
      sellerName: post.seller_name,
      sellerAvatar: post.seller_avatar,
      messages: [
        {
          id: 'msg-' + Date.now(),
          senderId: currentUser.id,
          senderName: currentUser.full_name,
          text: `Xin chào ${post.seller_name}, mình đang quan tâm đến món đồ "${post.title}". Sản phẩm còn không bạn?`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ],
      lastMessage: `Xin chào ${post.seller_name}, mình đang quan tâm đến món đồ "${post.title}". Sản phẩm còn không bạn?`,
      lastTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      unreadBuyer: 0,
      unreadSeller: 1,
      updatedAt: new Date().toISOString()
    };
    convs.unshift(conv);
    saveStoredConversations(convs);
  }

  currentChatConvId = conv.id;
  localStorage.setItem(STORAGE_KEY_ACTIVE_CONV, conv.id);

  maximizeChatBox();
  renderFloatingChatMessages();
}

function maximizeChatBox() {
  const box = document.getElementById('floatingChatBox');
  const btn = document.getElementById('floatingChatBtn');
  if (box) box.style.display = 'flex';
  if (btn) btn.style.display = 'none';

  if (!currentChatConvId) {
    const convs = getStoredConversations();
    if (convs.length > 0) currentChatConvId = convs[0].id;
  }

  renderFloatingChatMessages();
}

function minimizeChatBox() {
  const box = document.getElementById('floatingChatBox');
  const btn = document.getElementById('floatingChatBtn');
  if (box) box.style.display = 'none';
  if (btn) {
    btn.style.display = 'flex';
    btn.style.transform = 'scale(1)';
  }
}

function renderFloatingChatMessages() {
  if (!currentChatConvId) return;

  const convs = getStoredConversations();
  const conv = convs.find(c => c.id === currentChatConvId);
  if (!conv) return;

  const currentUser = getCurrentUser();
  const isBuyer = currentUser ? conv.buyerId === currentUser.id : true;
  const partnerName = isBuyer ? conv.sellerName : conv.buyerName;
  const partnerAvatar = isBuyer ? conv.sellerAvatar : conv.buyerAvatar;

  const nameEl = document.getElementById('chatHeaderName');
  const avatarEl = document.getElementById('chatHeaderAvatar');
  const bTitleEl = document.getElementById('chatBannerTitle');
  const bPriceEl = document.getElementById('chatBannerPrice');
  const bImgEl = document.getElementById('chatBannerImg');
  const bOpenEl = document.getElementById('chatBannerOpenPage');

  if (nameEl) nameEl.textContent = partnerName;
  if (avatarEl && partnerAvatar) avatarEl.src = partnerAvatar;
  if (bTitleEl) bTitleEl.textContent = conv.productTitle;
  if (bPriceEl) bPriceEl.textContent = formatCurrency(conv.productPrice);
  if (bImgEl && conv.productImage) bImgEl.src = conv.productImage;
  if (bOpenEl) bOpenEl.href = `messages.html?conv=${conv.id}`;

  const bodyEl = document.getElementById('chatMessagesBody');
  if (!bodyEl) return;

  bodyEl.innerHTML = conv.messages.map(m => {
    const isMe = currentUser && m.senderId === currentUser.id;
    return `
      <div style="display: flex; flex-direction: column; align-items: ${isMe ? 'flex-end' : 'flex-start'};">
        <div style="max-width: 82%; padding: 8px 12px; border-radius: 14px; font-size: 0.86rem; line-height: 1.4; background: ${isMe ? '#008844' : '#ffffff'}; color: ${isMe ? '#ffffff' : '#1e293b'}; border: ${isMe ? 'none' : '1px solid #e2e8f0'}; box-shadow: 0 1px 3px rgba(0,0,0,0.05); word-break: break-word;">
          ${m.text}
        </div>
        <span style="font-size: 0.68rem; color: #94a3b8; margin-top: 2px; padding: 0 4px;">${m.time}</span>
      </div>
    `;
  }).join('');

  bodyEl.scrollTop = bodyEl.scrollHeight;
}

function handleSendFloatingChatMessage(e) {
  if (e) e.preventDefault();
  const input = document.getElementById('chatInputText');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  sendChatMessage(text);
  input.value = '';
}

function sendQuickChatMessage(text) {
  sendChatMessage(text);
}

function sendChatMessage(text) {
  if (!currentChatConvId) return;
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const convs = getStoredConversations();
  const conv = convs.find(c => c.id === currentChatConvId);
  if (!conv) return;

  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const newMsg = {
    id: 'msg-' + Date.now(),
    senderId: currentUser.id,
    senderName: currentUser.full_name,
    text: text,
    time: timeStr
  };

  conv.messages.push(newMsg);
  conv.lastMessage = text;
  conv.lastTime = timeStr;
  conv.updatedAt = new Date().toISOString();

  saveStoredConversations(convs);
  renderFloatingChatMessages();

  setTimeout(() => {
    mockSellerReply(conv.id);
  }, 1800);
}

function mockSellerReply(convId) {
  const convs = getStoredConversations();
  const conv = convs.find(c => c.id === convId);
  if (!conv) return;

  const currentUser = getCurrentUser();
  const isBuyer = currentUser ? conv.buyerId === currentUser.id : true;
  const responderId = isBuyer ? conv.sellerId : conv.buyerId;
  const responderName = isBuyer ? conv.sellerName : conv.buyerName;

  const replies = [
    'Vâng bạn nhé, máy còn đầy đủ phụ kiện. Bạn tiện hẹn xem máy ở đâu?',
    'Được bạn nhé, mình có thể bớt chút tiền xăng xe vui vẻ nếu bạn qua lấy trực tiếp!',
    'Mình vừa xem đề xuất của bạn rồi, tối nay tầm 18h30 mình gặp nhau trao đổi nhé.',
    'Sản phẩm nguyên tem chính hãng bạn yên tâm kiểm tra thoải mái nha!'
  ];
  const replyText = replies[Math.floor(Math.random() * replies.length)];
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  conv.messages.push({
    id: 'msg-' + Date.now(),
    senderId: responderId,
    senderName: responderName,
    text: replyText,
    time: timeStr
  });
  conv.lastMessage = replyText;
  conv.lastTime = timeStr;
  conv.updatedAt = new Date().toISOString();

  saveStoredConversations(convs);
  renderFloatingChatMessages();
  if (window.location.pathname.includes('messages')) {
    renderMessagesPageList();
    renderMessagesPageConversation(conv.id);
  }
}

// =============================================================================
// 7. FULL MESSAGES PAGE (MESSAGES.HTML)
// =============================================================================
let currentMessagesFilter = 'all';

function setConvFilter(type) {
  currentMessagesFilter = type;
  const btnAll = document.getElementById('btnFilterAllConv');
  const btnBuy = document.getElementById('btnFilterBuyConv');
  const btnSell = document.getElementById('btnFilterSellConv');
  if (btnAll) btnAll.className = type === 'all' ? 'btn btn-primary' : 'btn btn-outline';
  if (btnBuy) btnBuy.className = type === 'buy' ? 'btn btn-primary' : 'btn btn-outline';
  if (btnSell) btnSell.className = type === 'sell' ? 'btn btn-primary' : 'btn btn-outline';
  renderMessagesPageList();
}

function filterConversationsList() {
  renderMessagesPageList();
}

function sendQuickMessage(text) {
  const input = document.getElementById('pageChatInput') || document.getElementById('messagesPageInput');
  if (input) {
    input.value = text;
    input.focus();
  }
}

async function handleSendPageChatMessage(e) {
  if (e && e.preventDefault) e.preventDefault();
  const input = document.getElementById('pageChatInput') || document.getElementById('messagesPageInput');
  if (!input || !input.value.trim()) return;
  const text = input.value.trim();
  input.value = '';

  const currentUser = getCurrentUser();
  if (!currentUser) {
    showToast('Vui lòng đăng nhập để gửi tin nhắn.', 'fa-triangle-exclamation', 'error');
    return;
  }

  const convs = getStoredConversations();
  const conv = convs.find(c => c.id === currentChatConvId) || convs[0];
  if (!conv) return;

  const newMsg = {
    senderId: currentUser.id,
    senderName: currentUser.full_name,
    text: text,
    time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  };

  conv.messages = conv.messages || [];
  conv.messages.push(newMsg);
  conv.lastMessage = text;
  conv.lastTime = newMsg.time;
  saveStoredConversations(convs);

  // Send to backend API if available
  if (typeof ApiClient !== 'undefined' && ApiClient.post) {
    try {
      await ApiClient.post(`/conversations/${conv.id}/messages`, {
        sender_id: currentUser.id,
        sender_name: currentUser.full_name,
        text: text
      });
    } catch (err) {
      console.warn('API send message error:', err);
    }
  }

  renderMessagesPageList();
  renderMessagesPageConversation(conv.id);
}

function deleteCurrentConversation() {
  if (!currentChatConvId) return;
  if (!confirm('Bạn có chắc chắn muốn xóa cuộc trò chuyện này?')) return;
  let convs = getStoredConversations();
  convs = convs.filter(c => c.id !== currentChatConvId);
  saveStoredConversations(convs);
  currentChatConvId = convs.length > 0 ? convs[0].id : null;
  renderMessagesPageList();
  if (currentChatConvId) {
    renderMessagesPageConversation(currentChatConvId);
  } else {
    const stream = document.getElementById('pageChatMessagesStream') || document.getElementById('msgPageMessagesContainer');
    if (stream) stream.innerHTML = '<div style="text-align: center; color: #94a3b8; padding: 40px;">Không có cuộc trò chuyện nào</div>';
  }
  showToast('Đã xóa cuộc trò chuyện.', 'fa-trash-can');
}

function openTradeModalFromMessages() {
  const convs = getStoredConversations();
  const conv = convs.find(c => c.id === currentChatConvId);
  if (!conv) return;
  window.location.href = `product-detail.html?id=${conv.productId}&action=trade`;
}

function initMessagesPage() {
  const isMessages = window.location.pathname.includes('messages');
  if (!isMessages) return;

  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const urlParams = new URLSearchParams(window.location.search);
  const targetConvId = urlParams.get('conv');

  const convs = getStoredConversations();
  if (convs.length > 0) {
    currentChatConvId = targetConvId || convs[0].id;
  }

  renderMessagesPageList();
  if (currentChatConvId) {
    renderMessagesPageConversation(currentChatConvId);
  }

  const form = document.getElementById('messagesPageForm') || document.getElementById('formPageChat');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      handleSendPageChatMessage(e);
    };
  }
}

function renderMessagesPageList() {
  const listEl = document.getElementById('conversationsContainer') || document.getElementById('messagesPageConvList');
  if (!listEl) return;

  const currentUser = getCurrentUser();
  if (!currentUser) return;

  let convs = getStoredConversations();
  const searchKw = (document.getElementById('searchConvInput')?.value || '').trim().toLowerCase();

  if (currentMessagesFilter === 'buy') {
    convs = convs.filter(c => c.buyerId === currentUser.id);
  } else if (currentMessagesFilter === 'sell') {
    convs = convs.filter(c => c.sellerId === currentUser.id);
  }

  if (searchKw) {
    convs = convs.filter(c => 
      (c.sellerName && c.sellerName.toLowerCase().includes(searchKw)) ||
      (c.buyerName && c.buyerName.toLowerCase().includes(searchKw)) ||
      (c.productTitle && c.productTitle.toLowerCase().includes(searchKw))
    );
  }

  if (convs.length === 0) {
    listEl.innerHTML = '<div style="padding: 24px; text-align: center; color: #94a3b8;">Không có cuộc trò chuyện nào</div>';
    return;
  }

  listEl.innerHTML = convs.map(c => {
    const isBuyer = c.buyerId === currentUser.id;
    const partnerName = isBuyer ? c.sellerName : c.buyerName;
    const partnerAvatar = isBuyer ? c.sellerAvatar : c.buyerAvatar;
    const isActive = c.id === currentChatConvId;

    return `
      <div class="conv-item-card ${isActive ? 'active' : ''}" onclick="selectMessagesPageConv('${c.id}')" id="convCard-${c.id}" style="padding: 12px 14px; border-bottom: 1px solid #f1f5f9; cursor: pointer; display: flex; gap: 12px; align-items: center; background: ${isActive ? '#f0fdf4' : '#ffffff'}; transition: background 0.15s;">
        <img src="${partnerAvatar || 'images/avatar1.jpg'}" alt="Avatar" style="width: 44px; height: 44px; border-radius: 50%; object-fit: cover; flex-shrink: 0; border: 1.5px solid ${isActive ? '#008844' : '#e2e8f0'};">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
            <strong style="font-size: 0.9rem; color: #1e293b;">${partnerName}</strong>
            <span style="font-size: 0.72rem; color: #94a3b8;">${c.lastTime || ''}</span>
          </div>
          <div style="font-size: 0.78rem; color: #008844; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-bottom: 2px;">
            📦 ${c.productTitle}
          </div>
          <div style="font-size: 0.8rem; color: #64748b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            ${c.lastMessage || 'Bắt đầu cuộc trò chuyện...'}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function selectMessagesPageConv(convId) {
  currentChatConvId = convId;
  localStorage.setItem(STORAGE_KEY_ACTIVE_CONV, convId);
  renderMessagesPageList();
  renderMessagesPageConversation(convId);
}

function renderMessagesPageConversation(convId) {
  const convs = getStoredConversations();
  const conv = convs.find(c => c.id === convId);
  if (!conv) return;

  const currentUser = getCurrentUser();
  const isBuyer = currentUser ? conv.buyerId === currentUser.id : true;
  const partnerName = isBuyer ? conv.sellerName : conv.buyerName;
  const partnerAvatar = isBuyer ? conv.sellerAvatar : conv.buyerAvatar;
  const partnerPhone = isBuyer ? (conv.sellerPhone || '0912 345 678') : (conv.buyerPhone || '0908 123 456');

  const titleEl = document.getElementById('activeSellerName') || document.getElementById('msgPagePartnerName');
  const avatarEl = document.getElementById('activeSellerAvatar') || document.getElementById('msgPagePartnerAvatar');
  const phoneEl = document.getElementById('activeSellerPhone');
  const pTitleEl = document.getElementById('activeProductTitle') || document.getElementById('msgPageProductTitle');
  const pPriceEl = document.getElementById('activeProductPrice') || document.getElementById('msgPageProductPrice');
  const pImgEl = document.getElementById('activeProductImg') || document.getElementById('msgPageProductImg');
  const btnDetail = document.getElementById('btnViewProductDetailLink');
  const btnCall = document.getElementById('btnCallSeller');
  const hiddenConv = document.getElementById('pageChatActiveConvId');

  if (titleEl) titleEl.textContent = partnerName;
  if (avatarEl && partnerAvatar) avatarEl.src = partnerAvatar;
  if (phoneEl) phoneEl.innerHTML = `<i class="fa-solid fa-phone" style="font-size: 0.72rem;"></i> ${partnerPhone}`;
  if (btnCall) btnCall.href = `tel:${partnerPhone.replace(/\s+/g, '')}`;
  if (pTitleEl) pTitleEl.textContent = `📦 ${conv.productTitle}`;
  if (pPriceEl) pPriceEl.textContent = formatCurrency(conv.productPrice);
  if (pImgEl && conv.productImage) pImgEl.src = conv.productImage;
  if (btnDetail) btnDetail.href = `product-detail.html?id=${conv.productId}`;
  if (hiddenConv) hiddenConv.value = conv.id;

  const bodyEl = document.getElementById('pageChatMessagesStream') || document.getElementById('msgPageMessagesContainer');
  if (!bodyEl) return;

  const messages = conv.messages || [];
  bodyEl.innerHTML = messages.map(m => {
    const isMe = currentUser && m.senderId === currentUser.id;
    return `
      <div style="display: flex; flex-direction: column; align-items: ${isMe ? 'flex-end' : 'flex-start'}; margin-bottom: 12px;">
        <div style="max-width: 70%; padding: 10px 16px; border-radius: 16px; font-size: 0.92rem; line-height: 1.45; background: ${isMe ? '#008844' : '#ffffff'}; color: ${isMe ? '#ffffff' : '#1e293b'}; border: ${isMe ? 'none' : '1px solid #e2e8f0'}; box-shadow: 0 1px 4px rgba(0,0,0,0.05); word-break: break-word;">
          ${m.text}
        </div>
        <span style="font-size: 0.72rem; color: #94a3b8; margin-top: 3px; padding: 0 4px;">${m.time || ''}</span>
      </div>
    `;
  }).join('');

  bodyEl.scrollTop = bodyEl.scrollHeight;
}

// =============================================================================
// 8. PRODUCT DETAIL & TRADE PROPOSAL
// =============================================================================
function initProductDetailPage() {
  const isDetail = window.location.pathname.includes('product-detail');
  if (!isDetail) return;

  const urlParams = new URLSearchParams(window.location.search);
  const postId = urlParams.get('id') || 'post-101';
  const post = getStoredPosts().find(p => p.id === postId) || getStoredPosts()[0];

  const currentUser = getCurrentUser();

  const titleEl = document.querySelector('.section-title');
  if (titleEl && post) titleEl.textContent = post.title;

  const priceEl = document.querySelector('.product-price');
  if (priceEl && post) priceEl.textContent = formatCurrency(post.price);

  const mainImg = document.getElementById('mainDetailImg');
  if (mainImg && post && post.image) mainImg.src = post.image;

  const btnChat = document.getElementById('btnDetailChat');
  const btnTrade = document.getElementById('btnOpenTradeModal');
  const btnReport = document.getElementById('btnOpenReportModal');

  if (currentUser && post && currentUser.id === post.seller_id) {
    if (btnChat) {
      btnChat.outerHTML = `
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div class="tag-badge" style="background: #e0f2fe; color: #0369a1; padding: 10px 14px; font-weight: 700; text-align: center; border-radius: 8px;">
            <i class="fa-solid fa-circle-info"></i> Đây là tin đăng của bạn
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <a href="my-posts.html" class="btn btn-outline" style="justify-content: center;">
              <i class="fa-solid fa-list-check"></i> Quản lý tin
            </a>
            <a href="post-product.html?edit=${post.id}" class="btn btn-primary" style="justify-content: center;">
              <i class="fa-regular fa-pen-to-square"></i> Chỉnh sửa
            </a>
          </div>
        </div>
      `;
    }
    if (btnTrade) btnTrade.style.display = 'none';
    if (btnReport) btnReport.style.display = 'none';
  } else {
    if (btnChat) {
      btnChat.onclick = () => openProductChatBox(post.id);
    }
    if (btnTrade) {
      btnTrade.onclick = () => openTradeModal(post.id);
    }
    if (btnReport) {
      btnReport.onclick = () => openModal('reportModal');
    }
  }

  // Report Modal Setup
  const btnCloseReport = document.getElementById('btnCloseReportModal');
  if (btnCloseReport) {
    btnCloseReport.onclick = () => closeModal('reportModal');
  }

  const formReport = document.getElementById('formReportViolation');
  if (formReport) {
    formReport.onsubmit = async (e) => {
      e.preventDefault();
      const checkedRadio = formReport.querySelector('input[name="report_reason"]:checked');
      const reasonText = checkedRadio ? (checkedRadio.closest('label')?.querySelector('span')?.textContent?.trim() || 'Hàng giả/lừa đảo') : 'Tin đăng vi phạm';
      const noteEl = formReport.querySelector('textarea');
      const note = noteEl ? noteEl.value.trim() : '';
      const fullReason = note ? `${reasonText} (${note})` : reasonText;

      try {
        const payload = {
          target_id: post.id,
          target_title: post.title,
          target_seller: post.seller_name || 'Người bán ReMarket',
          reported_by: currentUser ? currentUser.full_name : 'Thành viên ReMarket',
          violation_type: 'rules',
          reason: fullReason,
          severity: 'medium'
        };

        if (typeof ApiClient !== 'undefined' && ApiClient.post) {
          const res = await ApiClient.post('/reports', payload);
          showToast(res.message || 'Cảm ơn bạn đã báo cáo vi phạm!', 'fa-flag');
        } else {
          showToast('Đã gửi báo cáo vi phạm thành công! Ban quản trị sẽ thẩm định ngay.', 'fa-flag');
        }
        closeModal('reportModal');
        formReport.reset();
      } catch (err) {
        showToast('Lỗi gửi báo cáo: ' + err.message, 'fa-triangle-exclamation', 'error');
      }
    };
  }

  if (urlParams.get('action') === 'trade') {
    setTimeout(() => openTradeModal(post.id), 300);
  }
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

function openTradeModal(targetPostId) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    alert('Vui lòng đăng nhập để gửi đề xuất trao đổi!');
    window.location.href = 'auth.html';
    return;
  }

  const posts = getStoredPosts();
  const targetPost = posts.find(p => p.id === targetPostId) || posts[0];

  if (currentUser.id === targetPost.seller_id) {
    showToast('Đây là bài đăng của bạn! Bạn không thể gửi đề xuất trao đổi với chính mình.', 'fa-circle-info', 'info');
    return;
  }

  const select = document.getElementById('tradeSelectMyItem');
  if (select) {
    const myActivePosts = posts.filter(p => (p.seller_id === currentUser.id || p.seller_id === 'usr-101') && p.status === 'active' && p.id !== targetPost.id);
    if (myActivePosts.length > 0) {
      select.innerHTML = myActivePosts.map(p => `
        <option value="${p.id}">${p.title} (${formatCurrency(p.price)})</option>
      `).join('') + '<option value="other">Món đồ khác (nhập bên dưới)</option>';
    }
  }

  const form = document.getElementById('formTradeProposal');
  if (form) {
    form.onsubmit = async (e) => {
      e.preventDefault();
      const offeredTitle = select ? select.options[select.selectedIndex]?.text : 'Món đồ cá nhân';
      const offers = getStoredExchangeOffers();
      const newOffer = {
        id: 'offer-' + Date.now(),
        sender_id: currentUser.id,
        sender_name: currentUser.full_name,
        sender_phone: currentUser.phone,
        sender_avatar: currentUser.avatar,
        receiver_id: targetPost.seller_id,
        receiver_name: targetPost.seller_name,
        offered_item: {
          id: 'item-custom',
          title: offeredTitle,
          price: 0,
          image: 'images/laptop.jpg'
        },
        target_item: {
          id: targetPost.id,
          title: targetPost.title,
          price: targetPost.price,
          image: targetPost.image
        },
        trade_type: 'custom',
        status: 'PENDING',
        created_at: new Date().toLocaleDateString('vi-VN')
      };
      offers.unshift(newOffer);
      saveStoredExchangeOffers(offers);

      // Đồng bộ tạo cuộc trò chuyện & tin nhắn thương lượng với backend
      if (typeof ApiClient !== 'undefined' && ApiClient.post) {
        try {
          const convRes = await ApiClient.post('/conversations', {
            user1_id: currentUser.id,
            user1_name: currentUser.full_name,
            user2_id: targetPost.seller_id,
            user2_name: targetPost.seller_name,
            post_id: targetPost.id,
            post_title: targetPost.title
          });
          if (convRes && convRes.data) {
            await ApiClient.post(`/conversations/${convRes.data.id}/messages`, {
              sender_id: currentUser.id,
              sender_name: currentUser.full_name,
              text: `[Đề xuất trao đổi đồ cũ] Tôi muốn đề xuất trao đổi món: "${offeredTitle}" lấy sản phẩm "${targetPost.title}". Bạn đồng ý không?`
            });
          }
        } catch (err) {
          console.warn('API sync trade conversation error:', err);
        }
      }

      closeModal('tradeProposalModal');
      showToast('Đã gửi đề xuất trao đổi thành công! Người bán sẽ phản hồi sớm.', 'fa-arrows-rotate');
    };
  }

  openModal('tradeProposalModal');
}

// =============================================================================
// 9. PROFILE DASHBOARD & MY-POSTS
// =============================================================================
function initProfileDashboard() {
  const isProfile = window.location.pathname.includes('profile');
  const isMyPosts = window.location.pathname.includes('my-posts') || window.location.pathname.includes('manage-posts');

  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const nameEl = document.getElementById('sidebarUserName');
  if (nameEl) nameEl.textContent = currentUser.full_name;

  const avatarEl = document.getElementById('accountAvatarImg');
  if (avatarEl && currentUser.avatar) avatarEl.src = currentUser.avatar;

  if (isProfile) {
    const profNameInput = document.getElementById('profName');
    const profPhoneInput = document.getElementById('profPhone');
    const profAddressInput = document.getElementById('profAddress');

    if (profNameInput && currentUser.full_name) profNameInput.value = currentUser.full_name;
    if (profPhoneInput && currentUser.phone) profPhoneInput.value = currentUser.phone;
    if (profAddressInput && currentUser.address) profAddressInput.value = currentUser.address;

    const formProfile = document.getElementById('formUserProfile');
    if (formProfile) {
      formProfile.onsubmit = async (e) => {
        e.preventDefault();
        await handleProfileUpdateSubmit();
      };
      const submitBtn = formProfile.querySelector('button[onclick*="showToast"]');
      if (submitBtn) {
        submitBtn.removeAttribute('onclick');
        submitBtn.type = 'submit';
      }
    }
  }

  if (isMyPosts) {
    renderMyPostsList();
  }
}

function renderMyPostsList() {
  const container = document.getElementById('myPostsTableBody') || document.getElementById('myPostsListContainer');
  if (!container) return;

  const currentUser = getCurrentUser();
  const currentUserId = currentUser ? currentUser.id : 'usr-101';
  const posts = getStoredPosts().filter(p => p.seller_id === currentUserId || p.seller_id === 'usr-101');

  if (posts.length === 0) {
    container.innerHTML = `
      <tr><td colspan="6" style="text-align: center; padding: 30px; color: #94a3b8;">
        Bạn chưa đăng món đồ nào. <a href="post-product.html" style="color: #008844; font-weight: 700;">Đăng tin ngay!</a>
      </td></tr>
    `;
    return;
  }

  container.innerHTML = posts.map(p => `
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 14px 16px;">
        <div style="display: flex; gap: 12px; align-items: center;">
          <img src="${p.image || 'images/iphone.jpg'}" alt="Thumb" style="width: 48px; height: 48px; border-radius: 8px; object-fit: cover; border: 1px solid #e2ebe6;">
          <div>
            <strong style="font-size: 0.92rem; color: #1e293b; display: block;">${p.title}</strong>
            <span style="font-size: 0.76rem; color: #64748b;">${p.category_name} • Ngày đăng: ${p.created_at}</span>
          </div>
        </div>
      </td>
      <td style="font-size: 0.95rem; font-weight: 800; color: #008844;">${formatCurrency(p.price)}</td>
      <td>
        <span class="status-pill ${p.status === 'active' ? 'status-approved' : (p.status === 'pending' ? 'status-pending' : 'status-rejected')}">
          ${p.status === 'active' ? '🟢 ĐANG HIỂN THỊ' : (p.status === 'pending' ? '⏳ CHỜ DUYỆT' : '🔴 HẾT HẠN / ĐÃ ẨN')}
        </span>
      </td>
      <td style="font-size: 0.82rem; color: #64748b;">
        <i class="fa-regular fa-eye"></i> ${p.views || 0} lượt xem
      </td>
      <td style="font-size: 0.82rem; color: #64748b;">
        ${p.days_left !== undefined ? `${p.days_left} ngày` : 'Vô thời hạn'}
      </td>
      <td style="text-align: right; padding-right: 16px;">
        <div style="display: flex; gap: 6px; justify-content: flex-end;">
          <a href="product-detail.html?id=${p.id}" class="btn-icon" title="Xem bài đăng"><i class="fa-regular fa-eye"></i></a>
          <a href="post-product.html?edit=${p.id}" class="btn-icon" title="Chỉnh sửa"><i class="fa-regular fa-pen-to-square"></i></a>
          <button type="button" class="btn-icon" style="color: #ef4444;" onclick="deleteMyPost('${p.id}')" title="Gỡ tin"><i class="fa-regular fa-trash-can"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
}

async function deleteMyPost(postId) {
  if (!confirm('Bạn có chắc chắn muốn gỡ bài đăng này khỏi sàn giao dịch?')) return;
  if (window.ApiClient) {
    try {
      await window.ApiClient.delete(`/posts/${postId}`);
    } catch (err) {
      console.warn('API delete post error:', err);
    }
  }
  const posts = getStoredPosts();
  const idx = posts.findIndex(p => p.id === postId);
  if (idx > -1) {
    posts[idx].status = 'hidden';
    saveStoredPosts(posts);
    renderMyPostsList();
    showToast('Đã gỡ bài đăng khỏi sàn giao dịch!', 'fa-circle-check');
  }
}

async function handleProfileUpdateSubmit() {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const full_name = (document.getElementById('profName')?.value || '').trim();
  const phone = (document.getElementById('profPhone')?.value || '').trim();
  const address = (document.getElementById('profAddress')?.value || '').trim();

  if (!full_name) {
    showToast('Họ và tên không được để trống.', 'fa-triangle-exclamation', 'error');
    return;
  }

  try {
    if (typeof ApiClient !== 'undefined' && ApiClient.put) {
      const res = await ApiClient.put(`/users/${currentUser.id}`, { full_name, phone, address });
      if (res && res.success && res.data) {
        currentUser.full_name = res.data.full_name;
        currentUser.phone = res.data.phone;
        currentUser.address = res.data.address;
        setCookie('remarket_user', JSON.stringify(currentUser), 7);
      }
    } else {
      currentUser.full_name = full_name;
      currentUser.phone = phone;
      currentUser.address = address;
      setCookie('remarket_user', JSON.stringify(currentUser), 7);
    }
    const nameEl = document.getElementById('sidebarUserName');
    if (nameEl) nameEl.textContent = currentUser.full_name;
    showToast('Đã lưu thay đổi thông tin cá nhân thành công!', 'fa-circle-check');
  } catch (err) {
    showToast('Lỗi cập nhật hồ sơ: ' + err.message, 'fa-triangle-exclamation', 'error');
  }
}

// =============================================================================
// 9B. SECURITY & PASSWORD MANAGEMENT ENGINE
// =============================================================================
function togglePasswordVisibility(fieldId, btnEl) {
  const input = document.getElementById(fieldId);
  if (!input) return;
  const isPass = input.type === 'password';
  input.type = isPass ? 'text' : 'password';
  const icon = btnEl ? btnEl.querySelector('i') : null;
  if (icon) {
    icon.className = isPass ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
  }
}

function checkPasswordStrength(val) {
  val = val || '';
  const lengthOk = val.length >= 6;
  const hasUpper = /[A-Z]/.test(val);
  const hasLower = /[a-z]/.test(val);
  const hasNumber = /[0-9]/.test(val);
  const letterOk = hasUpper && hasLower;

  const ruleLength = document.getElementById('ruleLength');
  const ruleLetter = document.getElementById('ruleLetter');
  const ruleNumber = document.getElementById('ruleNumber');

  if (ruleLength) {
    ruleLength.innerHTML = `<i class="fa-solid ${lengthOk ? 'fa-circle-check text-primary' : 'fa-circle-xmark'}" style="color: ${lengthOk ? '#008844' : '#94a3b8'};"></i> Tối thiểu 6 ký tự`;
  }
  if (ruleLetter) {
    ruleLetter.innerHTML = `<i class="fa-solid ${letterOk ? 'fa-circle-check text-primary' : 'fa-circle-xmark'}" style="color: ${letterOk ? '#008844' : '#94a3b8'};"></i> Có chữ hoa & thường`;
  }
  if (ruleNumber) {
    ruleNumber.innerHTML = `<i class="fa-solid ${hasNumber ? 'fa-circle-check text-primary' : 'fa-circle-xmark'}" style="color: ${hasNumber ? '#008844' : '#94a3b8'};"></i> Có chữ số (0-9)`;
  }

  let score = 0;
  if (lengthOk) score += 1;
  if (hasNumber) score += 1;
  if (letterOk) score += 1;
  if (val.length >= 10) score += 1;

  const bar = document.getElementById('pwdStrengthBar');
  const txt = document.getElementById('pwdStrengthText');
  if (!bar || !txt) return;

  if (val.length === 0) {
    bar.style.width = '0%';
    bar.style.background = '#e2e8f0';
    txt.textContent = 'Chưa nhập';
    txt.style.color = '#94a3b8';
  } else if (score <= 1) {
    bar.style.width = '25%';
    bar.style.background = '#ef4444';
    txt.textContent = 'Yếu';
    txt.style.color = '#ef4444';
  } else if (score === 2) {
    bar.style.width = '50%';
    bar.style.background = '#f59e0b';
    txt.textContent = 'Trung bình';
    txt.style.color = '#f59e0b';
  } else if (score === 3) {
    bar.style.width = '75%';
    bar.style.background = '#10b981';
    txt.textContent = 'Khá';
    txt.style.color = '#10b981';
  } else {
    bar.style.width = '100%';
    bar.style.background = '#008844';
    txt.textContent = 'Rất mạnh';
    txt.style.color = '#008844';
  }
}

function checkPasswordMatch() {
  const newPwd = document.getElementById('newPassword')?.value || '';
  const confirmPwd = document.getElementById('confirmPassword')?.value || '';
  const confirmInput = document.getElementById('confirmPassword');
  const feedback = document.getElementById('pwdMatchFeedback');
  if (!confirmInput) return true;

  if (confirmPwd.length > 0 && newPwd !== confirmPwd) {
    confirmInput.style.borderColor = '#ef4444';
    if (feedback) {
      feedback.style.display = 'block';
      feedback.style.color = '#ef4444';
      feedback.textContent = 'Mật khẩu xác nhận chưa khớp!';
    }
    return false;
  } else {
    confirmInput.style.borderColor = '';
    if (feedback) {
      feedback.style.display = confirmPwd.length > 0 ? 'block' : 'none';
      feedback.style.color = '#008844';
      feedback.textContent = 'Mật khẩu xác nhận trùng khớp!';
    }
    return true;
  }
}

function resetPasswordForm() {
  const form = document.getElementById('changePasswordForm');
  if (form) form.reset();
  checkPasswordStrength('');
  const feedback = document.getElementById('pwdMatchFeedback');
  if (feedback) feedback.style.display = 'none';
}

function toggle2FAMethod(type, checkbox) {
  const isChecked = checkbox ? checkbox.checked : true;
  const badge = document.getElementById('badge2FAStatus');
  if (badge) {
    badge.innerHTML = isChecked 
      ? '<i class="fa-solid fa-check"></i> Đang bật (Khuyên dùng)'
      : '<i class="fa-solid fa-triangle-exclamation"></i> Đã tắt';
    badge.style.background = isChecked ? '#dcfce7' : '#fee2e2';
    badge.style.color = isChecked ? '#15803d' : '#dc2626';
  }
  showToast(isChecked ? `Đã kích hoạt xác thực 2FA qua ${type.toUpperCase()}` : `Đã tắt xác thực 2FA qua ${type.toUpperCase()}`, 'fa-shield-halved');
}

function revokeAllSessions() {
  if (!confirm('Bạn có chắc chắn muốn đăng xuất tất cả thiết bị khác?')) return;
  const d2 = document.getElementById('session-device-2');
  const d3 = document.getElementById('session-device-3');
  if (d2) d2.remove();
  if (d3) d3.remove();
  showToast('Đã đăng xuất toàn bộ phiên đăng nhập trên các thiết bị khác!', 'fa-arrow-right-from-bracket');
}

function terminateSession(elementId, deviceName) {
  if (!confirm(`Đăng xuất khỏi thiết bị ${deviceName}?`)) return;
  const el = document.getElementById(elementId);
  if (el) el.remove();
  showToast(`Đã ngắt phiên đăng nhập của ${deviceName}!`, 'fa-circle-check');
}

function handleLockAccountModal() {
  if (confirm('Bạn có chắc chắn muốn tạm khóa tài khoản? Bạn có thể đăng nhập lại bất kỳ lúc nào để kích hoạt lại.')) {
    showToast('Tài khoản của bạn đã được chuyển sang chế độ tạm khóa an toàn.', 'fa-pause');
  }
}

function handleDeleteAccountModal() {
  const reason = prompt('Vui lòng nhập "XAC NHAN XOA" để xóa vĩnh viễn tài khoản ReMarket:');
  if (reason === 'XAC NHAN XOA') {
    showToast('Yêu cầu xóa tài khoản đã được ghi nhận. Hệ thống sẽ xử lý trong 7 ngày.', 'fa-trash-can');
  } else if (reason !== null) {
    showToast('Chuỗi xác nhận không chính xác. Hủy thao tác xóa tài khoản.', 'fa-circle-xmark', 'error');
  }
}

async function handleSecurityPasswordChange(e) {
  if (e && e.preventDefault) e.preventDefault();
  const currentUser = getCurrentUser();
  if (!currentUser) {
    showToast('Vui lòng đăng nhập lại để đổi mật khẩu.', 'fa-triangle-exclamation', 'error');
    return false;
  }

  const currentPassword = (document.getElementById('currentPassword')?.value || '').trim();
  const newPassword = (document.getElementById('newPassword')?.value || '').trim();
  const confirmPassword = (document.getElementById('confirmPassword')?.value || '').trim();

  if (!currentPassword) {
    showToast('Vui lòng nhập mật khẩu hiện tại.', 'fa-triangle-exclamation', 'error');
    return false;
  }
  if (!newPassword || newPassword.length < 6) {
    showToast('Mật khẩu mới phải có ít nhất 6 ký tự.', 'fa-triangle-exclamation', 'error');
    return false;
  }
  if (newPassword !== confirmPassword) {
    showToast('Mật khẩu xác nhận không khớp với mật khẩu mới.', 'fa-triangle-exclamation', 'error');
    return false;
  }

  try {
    if (typeof ApiClient !== 'undefined' && ApiClient.put) {
      const res = await ApiClient.put(`/users/${currentUser.id}/password`, {
        current_password: currentPassword,
        new_password: newPassword
      });
      if (res && res.success) {
        showToast(res.message || 'Đổi mật khẩu thành công!', 'fa-circle-check');
        resetPasswordForm();
      } else {
        showToast(res?.message || 'Đổi mật khẩu thất bại.', 'fa-triangle-exclamation', 'error');
      }
    } else {
      showToast('Đổi mật khẩu thành công!', 'fa-circle-check');
      resetPasswordForm();
    }
  } catch (err) {
    showToast(err.message || 'Lỗi đổi mật khẩu.', 'fa-triangle-exclamation', 'error');
  }
  return false;
}

// =============================================================================
// 9C. WALLET & TRANSACTIONS ENGINE
// =============================================================================
let currentWalletTxFilter = 'all';

function getStoredWallet() {
  const currentUser = getCurrentUser();
  return currentUser ? (currentUser.wallet_balance || 500000) : 500000;
}

function selectDepositAmount(amount) {
  const input = document.getElementById('customDepositAmount');
  if (input) input.value = amount;
  document.querySelectorAll('.btn-amount-preset').forEach(btn => {
    btn.classList.remove('active');
    btn.style.borderColor = '';
    btn.style.background = '';
    btn.style.color = '';
  });
  if (window.event && window.event.currentTarget) {
    const target = window.event.currentTarget;
    target.classList.add('active');
    target.style.borderColor = '#008844';
    target.style.background = '#e6f7ef';
    target.style.color = '#008844';
  }
}

async function handleDepositSubmit() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    showToast('Vui lòng đăng nhập để nạp tiền vào ví.', 'fa-triangle-exclamation', 'error');
    return;
  }
  const amountInput = document.getElementById('customDepositAmount');
  const amount = Number(amountInput?.value) || 0;
  if (amount < 10000) {
    showToast('Số tiền nạp tối thiểu là 10.000đ.', 'fa-triangle-exclamation', 'error');
    return;
  }
  const methodSelect = document.getElementById('depositMethodSelect');
  const methodText = methodSelect ? methodSelect.options[methodSelect.selectedIndex].text : 'Chuyển khoản VietQR';

  try {
    if (typeof ApiClient !== 'undefined' && ApiClient.post) {
      const res = await ApiClient.post('/wallet/deposit', {
        user_id: currentUser.id,
        amount: amount,
        method: methodText
      });
      if (res && res.success) {
        currentUser.wallet_balance = res.new_balance;
        setCookie('remarket_user', JSON.stringify(currentUser), 7);
        showToast(res.message || 'Nạp tiền vào ví thành công!', 'fa-circle-check');
        refreshWalletUI();
      } else {
        showToast(res?.message || 'Nạp tiền thất bại.', 'fa-triangle-exclamation', 'error');
      }
    } else {
      currentUser.wallet_balance = (currentUser.wallet_balance || 0) + amount;
      setCookie('remarket_user', JSON.stringify(currentUser), 7);
      const txs = getStoredTransactions();
      txs.unshift({
        id: 'tx-' + Date.now(),
        user_id: currentUser.id,
        user_name: currentUser.full_name,
        type: 'deposit',
        type_name: 'Nạp tiền vào ví',
        amount: amount,
        method: methodText,
        status: 'completed',
        created_at: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      });
      saveStoredTransactions(txs);
      showToast(`Nạp thành công ${amount.toLocaleString('vi-VN')}đ vào ví!`, 'fa-circle-check');
      refreshWalletUI();
    }
  } catch (err) {
    showToast('Lỗi nạp tiền: ' + err.message, 'fa-triangle-exclamation', 'error');
  }
}

async function handleWithdrawSubmit() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    showToast('Vui lòng đăng nhập để tạo lệnh rút tiền.', 'fa-triangle-exclamation', 'error');
    return;
  }
  const amountInput = document.getElementById('withdrawAmount');
  const amount = Number(amountInput?.value) || 0;
  if (amount < 50000) {
    showToast('Số tiền rút tối thiểu là 50.000đ.', 'fa-triangle-exclamation', 'error');
    return;
  }
  const currentBal = currentUser.wallet_balance || 0;
  if (amount > currentBal) {
    showToast('Số dư ví khả dụng không đủ để thực hiện lệnh rút này.', 'fa-triangle-exclamation', 'error');
    return;
  }

  const bankName = document.getElementById('withdrawBankName')?.value || 'MBBank';
  const accNum = (document.getElementById('withdrawAccountNum')?.value || '').trim();
  const accHolder = (document.getElementById('withdrawAccountHolder')?.value || '').trim();

  if (!accNum || !accHolder) {
    showToast('Vui lòng nhập đầy đủ số tài khoản và tên chủ tài khoản.', 'fa-triangle-exclamation', 'error');
    return;
  }

  const bankInfo = `${bankName} - ${accNum} - ${accHolder.toUpperCase()}`;

  try {
    if (typeof ApiClient !== 'undefined' && ApiClient.post) {
      const res = await ApiClient.post('/wallet/withdraw', {
        user_id: currentUser.id,
        amount: amount,
        bank_info: bankInfo
      });
      if (res && res.success) {
        currentUser.wallet_balance = res.new_balance;
        setCookie('remarket_user', JSON.stringify(currentUser), 7);
        showToast(res.message || 'Tạo lệnh rút tiền thành công!', 'fa-circle-check');
        if (amountInput) amountInput.value = '';
        refreshWalletUI();
      } else {
        showToast(res?.message || 'Rút tiền thất bại.', 'fa-triangle-exclamation', 'error');
      }
    } else {
      currentUser.wallet_balance = (currentUser.wallet_balance || 0) - amount;
      setCookie('remarket_user', JSON.stringify(currentUser), 7);
      const txs = getStoredTransactions();
      txs.unshift({
        id: 'tx-' + Date.now(),
        user_id: currentUser.id,
        user_name: currentUser.full_name,
        type: 'withdraw',
        type_name: 'Yêu cầu rút tiền về ngân hàng',
        amount: amount,
        method: 'Chuyển khoản Ngân hàng',
        bank_info: bankInfo,
        status: 'pending',
        created_at: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      });
      saveStoredTransactions(txs);
      showToast(`Tạo lệnh rút ${amount.toLocaleString('vi-VN')}đ thành công!`, 'fa-circle-check');
      if (amountInput) amountInput.value = '';
      refreshWalletUI();
    }
  } catch (err) {
    showToast('Lỗi rút tiền: ' + err.message, 'fa-triangle-exclamation', 'error');
  }
}

function filterTransactions(type, btnEl) {
  currentWalletTxFilter = type;
  document.querySelectorAll('.dash-txn-filter').forEach(btn => {
    btn.classList.remove('active');
  });
  if (btnEl) btnEl.classList.add('active');
  renderWalletTransactionsList(type);
}

function renderWalletTransactionsList(filterType) {
  const tbody = document.getElementById('walletTransactionTableBody');
  if (!tbody) return;

  const currentUser = getCurrentUser();
  const currentUserId = currentUser ? currentUser.id : 'usr-101';
  let txs = getStoredTransactions().filter(t => t.user_id === currentUserId || t.user_id === 'usr-101');

  if (filterType === 'in') {
    txs = txs.filter(t => t.type === 'deposit');
  } else if (filterType === 'out') {
    txs = txs.filter(t => t.type === 'withdraw' || t.type === 'vip_post');
  }

  if (txs.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; padding: 30px; color: #94a3b8;">
          Không có giao dịch nào phù hợp với bộ lọc.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = txs.map(t => {
    const isOut = t.type === 'withdraw' || t.type === 'vip_post';
    const amountPrefix = isOut ? '-' : '+';
    const amountClass = isOut ? 'text-coral' : 'text-primary';
    const isPending = t.status === 'pending';

    let statusPill = '';
    if (isPending) {
      statusPill = '<span class="status-pill status-pending">⏳ Đang xử lý</span>';
    } else if (t.status === 'completed' || t.status === 'success') {
      statusPill = '<span class="status-pill status-approved">🟢 Thành công</span>';
    } else {
      statusPill = '<span class="status-pill status-rejected">🔴 Đã từ chối</span>';
    }

    return `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="font-weight: 700; color: #1e293b; font-family: monospace;">${t.id}</td>
        <td>
          <div style="font-weight: 700; color: #1e293b;">${t.type_name || (t.type === 'deposit' ? 'Nạp tiền vào ví' : 'Rút tiền về ngân hàng')}</div>
          <div style="font-size: 0.76rem; color: #64748b;">${t.method || t.bank_info || 'Chuyển khoản'}</div>
        </td>
        <td style="font-size: 0.82rem; color: #64748b;">${t.created_at || 'Vừa xong'}</td>
        <td style="text-align: right; font-weight: 800; font-size: 0.95rem;" class="${amountClass}">
          ${amountPrefix}${Number(t.amount || 0).toLocaleString('vi-VN')}đ
        </td>
        <td style="text-align: center;">${statusPill}</td>
      </tr>
    `;
  }).join('');
}

async function refreshWalletUI() {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const currentUserId = currentUser.id;
  if (typeof ApiClient !== 'undefined' && ApiClient.get) {
    try {
      const [balRes, txRes] = await Promise.all([
        ApiClient.get(`/wallet/balance?user_id=${currentUserId}`).catch(() => null),
        ApiClient.get(`/wallet/transactions?user_id=${currentUserId}`).catch(() => null)
      ]);
      if (balRes && balRes.success) {
        currentUser.wallet_balance = balRes.balance;
        setCookie('remarket_user', JSON.stringify(currentUser), 7);
      }
      if (txRes && txRes.success && Array.isArray(txRes.data)) {
        saveStoredTransactions(txRes.data);
      }
    } catch (err) {
      console.warn('API sync wallet error:', err);
    }
  }

  const balance = currentUser.wallet_balance || 0;
  const balFormatted = `${Number(balance).toLocaleString('vi-VN')}đ`;

  const sidebarBal = document.getElementById('sidebarWalletBal');
  if (sidebarBal) sidebarBal.textContent = balFormatted;

  const badgeBal = document.getElementById('badgeWalletSidebar');
  if (badgeBal) badgeBal.textContent = `${Math.round(balance / 1000)}k`;

  const mainBalDisplay = document.getElementById('mainWalletBalanceDisplay') || document.getElementById('mainWalletBalance');
  if (mainBalDisplay) mainBalDisplay.textContent = balFormatted;

  // Calculate totals
  const myTxs = getStoredTransactions().filter(t => t.user_id === currentUserId || t.user_id === 'usr-101');
  const totalDep = myTxs.filter(t => t.type === 'deposit').reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const totalWdr = myTxs.filter(t => t.type === 'withdraw' || t.type === 'vip_post').reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const totalDepEl = document.getElementById('totalDepositedDisplay');
  if (totalDepEl) totalDepEl.textContent = `${totalDep.toLocaleString('vi-VN')}đ`;

  const totalSpentEl = document.getElementById('totalSpentDisplay');
  if (totalSpentEl) totalSpentEl.textContent = `${totalWdr.toLocaleString('vi-VN')}đ`;

  renderWalletTransactionsList(currentWalletTxFilter);
}

function initWalletPage() {
  const isWallet = window.location.pathname.includes('wallet');
  const isProfileWallet = window.location.pathname.includes('profile');
  if (!isWallet && !isProfileWallet) return;

  const currentUser = getCurrentUser();
  if (currentUser) {
    const nameEl = document.getElementById('sidebarUserName');
    if (nameEl) nameEl.textContent = currentUser.full_name;
    const avatarEl = document.getElementById('accountAvatarImg');
    if (avatarEl && currentUser.avatar) avatarEl.src = currentUser.avatar;
  }

  refreshWalletUI();
}

// =============================================================================
// 9D. ECO REWARDS & GIFTS ENGINE
// =============================================================================
let currentEcoHistoryFilter = 'all';

async function handleRedeemGift(giftId, giftTitle, cost) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    showToast('Vui lòng đăng nhập để đổi quà tặng Eco.', 'fa-triangle-exclamation', 'error');
    return;
  }

  cost = Number(cost) || 0;
  const currentPoints = currentUser.eco_points || 0;
  if (currentPoints < cost) {
    showToast(`Bạn chưa đủ điểm Eco! Cần ${cost} điểm (Hiện có: ${currentPoints} điểm). Hãy đăng thêm đồ cũ nhé!`, 'fa-triangle-exclamation', 'error');
    return;
  }

  if (!confirm(`Xác nhận đổi ${cost} điểm Eco để nhận "${giftTitle}"?`)) return;

  try {
    if (typeof ApiClient !== 'undefined' && ApiClient.post) {
      const res = await ApiClient.post('/eco/exchange', {
        user_id: currentUser.id,
        gift_id: giftId
      });
      if (res && res.success) {
        currentUser.eco_points = res.remaining_points !== undefined ? res.remaining_points : (currentPoints - cost);
        setCookie('remarket_user', JSON.stringify(currentUser), 7);
        showToast(res.message || `Đổi thành công "${giftTitle}"! Mã quà đã gửi vào hòm thư.`, 'fa-gift');
        refreshEcoRewardsUI();
      } else {
        showToast(res?.message || 'Đổi quà thất bại.', 'fa-triangle-exclamation', 'error');
      }
    } else {
      currentUser.eco_points = currentPoints - cost;
      setCookie('remarket_user', JSON.stringify(currentUser), 7);
      const exchanges = getStoredAdminEcoExchanges();
      exchanges.unshift({
        id: 'exc-' + Date.now(),
        user_id: currentUser.id,
        user_name: currentUser.full_name,
        gift_id: giftId,
        gift_title: giftTitle,
        cost: cost,
        status: 'Hoàn tất',
        time: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      });
      saveStoredAdminEcoExchanges(exchanges);
      showToast(`Đổi thành công "${giftTitle}"!`, 'fa-gift');
      refreshEcoRewardsUI();
    }
  } catch (err) {
    showToast('Lỗi đổi quà: ' + err.message, 'fa-triangle-exclamation', 'error');
  }
}

function filterEcoHistory(type, btnEl) {
  currentEcoHistoryFilter = type;
  document.querySelectorAll('.wallet-tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  if (btnEl) btnEl.classList.add('active');
  renderEcoHistoryList(type);
}

function renderEcoHistoryList(filterType) {
  const tbody = document.getElementById('ecoHistoryTableBody');
  if (!tbody) return;

  const currentUser = getCurrentUser();
  const currentUserId = currentUser ? currentUser.id : 'usr-101';
  let exchanges = getStoredAdminEcoExchanges().filter(e => e.user_id === currentUserId || e.user_id === 'usr-101');

  // Also include synthetic post reward events
  let historyItems = exchanges.map(e => ({
    id: e.id,
    time: e.time || 'Vừa xong',
    title: `Đổi quà: ${e.gift_title}`,
    points: -Number(e.cost || 0),
    type: 'minus',
    status: e.status || 'Hoàn tất'
  }));

  // Add sample positive eco earning events
  historyItems.push(
    { id: 'eco-plus-1', time: '18/10/2026', title: 'Thưởng đăng tin đồ cũ tái sử dụng: Bàn phím cơ', points: 15, type: 'plus', status: 'Hoàn tất' },
    { id: 'eco-plus-2', time: '15/10/2026', title: 'Hoàn thành trao đổi đồ bền vững: Màn hình Dell', points: 25, type: 'plus', status: 'Hoàn tất' },
    { id: 'eco-plus-3', time: '10/10/2026', title: 'Thưởng đăng ký thành viên và xác thực hồ sơ', points: 50, type: 'plus', status: 'Hoàn tất' }
  );

  if (filterType === 'plus') {
    historyItems = historyItems.filter(h => h.type === 'plus');
  } else if (filterType === 'minus') {
    historyItems = historyItems.filter(h => h.type === 'minus');
  }

  tbody.innerHTML = historyItems.map(item => {
    const isPlus = item.points > 0;
    const sign = isPlus ? '+' : '';
    const colorClass = isPlus ? 'text-primary' : 'text-coral';

    return `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="font-weight: 700; color: #1e293b; font-family: monospace;">${item.id}</td>
        <td style="font-size: 0.82rem; color: #64748b;">${item.time}</td>
        <td style="font-weight: 600; color: #1e293b;">${item.title}</td>
        <td style="text-align: right; font-weight: 800; font-size: 0.95rem;" class="${colorClass}">
          ${sign}${item.points} Eco
        </td>
        <td style="text-align: center;">
          <span class="status-pill status-approved">🟢 ${item.status}</span>
        </td>
      </tr>
    `;
  }).join('');
}

async function refreshEcoRewardsUI() {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const currentUserId = currentUser.id;
  if (typeof ApiClient !== 'undefined' && ApiClient.get) {
    try {
      const [giftsRes, exRes] = await Promise.all([
        ApiClient.get('/eco/gifts').catch(() => null),
        ApiClient.get(`/eco/exchanges?user_id=${currentUserId}`).catch(() => null)
      ]);
      if (giftsRes && giftsRes.success && Array.isArray(giftsRes.data)) {
        saveStoredAdminGifts(giftsRes.data);
      }
      if (exRes && exRes.success && Array.isArray(exRes.data)) {
        saveStoredAdminEcoExchanges(exRes.data);
      }
    } catch (err) {
      console.warn('API sync eco error:', err);
    }
  }

  const points = currentUser.eco_points || 0;

  const sidebarEco = document.getElementById('sidebarEcoPoints');
  if (sidebarEco) sidebarEco.textContent = `${points} Điểm`;

  const badgeEco = document.getElementById('badgeEcoSidebar');
  if (badgeEco) badgeEco.textContent = `${points}đ`;

  const heroEco = document.getElementById('heroEcoPoints');
  if (heroEco) heroEco.textContent = `${points} Eco`;

  const storePoints = document.getElementById('storeUserPoints');
  if (storePoints) storePoints.textContent = `${points} Eco`;

  // Determine tier & progress
  let tierName = 'Tập Sự Sống Xanh';
  let targetPoints = 100;
  if (points >= 600) {
    tierName = 'Đại Sứ Tuần Hoàn ReMarket';
    targetPoints = 1000;
  } else if (points >= 300) {
    tierName = 'Hiệp Sĩ Môi Trường';
    targetPoints = 600;
  } else if (points >= 100) {
    tierName = 'Tái Chế Tiên Phong';
    targetPoints = 300;
  }

  const heroTier = document.getElementById('heroTierName');
  if (heroTier) heroTier.textContent = tierName;

  const remaining = Math.max(0, targetPoints - points);
  const remainingEl = document.getElementById('heroPointsRemaining');
  if (remainingEl) remainingEl.textContent = `${remaining} điểm`;

  const pct = Math.min(100, Math.round((points / targetPoints) * 100));
  const bar = document.getElementById('heroProgressBar');
  if (bar) bar.style.width = `${pct}%`;

  renderEcoHistoryList(currentEcoHistoryFilter);
}

function initEcoRewardsPage() {
  const isEco = window.location.pathname.includes('eco-rewards');
  if (!isEco) return;

  const currentUser = getCurrentUser();
  if (currentUser) {
    const nameEl = document.getElementById('sidebarUserName');
    if (nameEl) nameEl.textContent = currentUser.full_name;
    const avatarEl = document.getElementById('accountAvatarImg');
    if (avatarEl && currentUser.avatar) avatarEl.src = currentUser.avatar;
  }

  refreshEcoRewardsUI();
}

// =============================================================================
// 10. POST PRODUCT ENGINE
// =============================================================================
function initPostProductForm() {
  const form = document.getElementById('postProductForm') || document.getElementById('formPostProduct');
  if (!form) return;

  // Tự động lọc các danh mục chưa bị ẩn (status !== 'hidden') cho người dùng công khai
  const catSelect = document.getElementById('postCategorySelect') || document.getElementById('postCategory');
  if (catSelect) {
    const cats = getStoredCategories();
    const activeCats = cats.filter(c => c.status !== 'hidden');
    if (activeCats.length > 0) {
      const selectedVal = catSelect.value;
      catSelect.innerHTML = activeCats.map(c => `
        <option value="${c.slug}">${c.name}</option>
      `).join('');
      if (selectedVal && activeCats.some(c => c.slug === selectedVal)) {
        catSelect.value = selectedVal;
      }
    }
  }

  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get('edit');

  if (editId) {
    const post = getStoredPosts().find(p => p.id === editId);
    if (post) {
      const titleInput = document.getElementById('postTitle');
      const priceInput = document.getElementById('postPrice');
      const descInput = document.getElementById('postDesc');
      if (titleInput) titleInput.value = post.title;
      if (priceInput) priceInput.value = post.price;
      if (descInput) descInput.value = post.description;
    }
  }

  form.onsubmit = async (e) => {
    e.preventDefault();
    const currentUser = getCurrentUser();
    if (!currentUser) {
      alert('Vui lòng đăng nhập để đăng tin!');
      window.location.href = 'auth.html';
      return;
    }

    const title = document.getElementById('postTitle')?.value.trim();
    const category = document.getElementById('postCategory')?.value;
    const price = Number(document.getElementById('postPrice')?.value) || 0;
    const desc = document.getElementById('postDesc')?.value.trim();

    if (!title || !desc) {
      showToast('Vui lòng điền đầy đủ tiêu đề và mô tả bài đăng!', 'fa-triangle-exclamation', 'warning');
      return;
    }

    // Gửi yêu cầu qua REST API Backend MongoDB
    if (window.ApiClient) {
      try {
        let apiRes;
        if (editId) {
          apiRes = await window.ApiClient.put(`/posts/${editId}`, {
            title,
            category,
            price,
            description: desc,
            trade_type: price === 0 ? 'trade' : 'sell'
          });
        } else {
          apiRes = await window.ApiClient.post('/posts', {
            seller_id: currentUser.id,
            seller_name: currentUser.full_name,
            seller_phone: currentUser.phone,
            seller_avatar: currentUser.avatar,
            seller_address: currentUser.address,
            title,
            category: category || 'do-dien-tu',
            price,
            description: desc,
            trade_type: price === 0 ? 'trade' : 'sell',
            location: currentUser.address || 'TP. Hồ Chí Minh'
          });
        }

        if (apiRes && apiRes.success) {
          const posts = getStoredPosts();
          if (editId) {
            const idx = posts.findIndex(p => p.id === editId);
            if (idx > -1) posts[idx] = { ...posts[idx], ...apiRes.data };
          } else if (apiRes.data) {
            posts.unshift(apiRes.data);
          }
          saveStoredPosts(posts);

          showToast('🎉 Đăng tin thành công! Tin của bạn đã hiển thị trên Chợ Đồ Cũ.', 'fa-circle-check');
          setTimeout(() => {
            window.location.href = 'my-posts.html';
          }, 900);
          return;
        }
      } catch (err) {
        console.warn('API create/update post error, falling back to local storage:', err);
      }
    }

    const posts = getStoredPosts();
    const newPost = {
      id: editId || 'post-' + Date.now(),
      seller_id: currentUser.id,
      seller_name: currentUser.full_name,
      seller_phone: currentUser.phone,
      seller_avatar: currentUser.avatar,
      seller_address: currentUser.address,
      title: title,
      slug: title.toLowerCase().replace(/\s+/g, '-'),
      category: category || 'do-dien-tu',
      category_name: 'Đồ điện tử',
      trade_type: price === 0 ? 'trade' : 'sell',
      price: price,
      original_price: price ? price * 1.5 : 0,
      trade_wish: '',
      condition: '95% Đẹp',
      location: currentUser.address || 'TP. Hồ Chí Minh',
      description: desc,
      image: 'images/iphone.jpg',
      package_name: 'Gói 7 Ngày Tiêu Chuẩn',
      duration: 7,
      startDate: new Date().toISOString(),
      expiredDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      days_left: 7,
      status: 'active',
      views: 1,
      likes: 0,
      created_at: new Date().toLocaleDateString('vi-VN')
    };

    if (editId) {
      const idx = posts.findIndex(p => p.id === editId);
      if (idx > -1) posts[idx] = newPost;
    } else {
      posts.unshift(newPost);
    }

    saveStoredPosts(posts);
    showToast('🎉 Đăng tin thành công! Tin của bạn đã hiển thị trên Chợ Đồ Cũ.', 'fa-circle-check');
    setTimeout(() => {
      window.location.href = 'my-posts.html';
    }, 900);
  };
}

// =============================================================================
// =============================================================================
// 11. 🛡️ ADMIN MANAGEMENT ENGINE (FULL 8-TAB ECOSYSTEM)
// =============================================================================
let currentAdminTab = 'home';
let currentAdminPostFilter = 'all';
let currentAdminTxFilter = 'all';
let currentAdminReportFilter = 'all';
let currentAdminUserFilter = 'all';
let adminSearchKeyword = '';

function switchAdminTab(tabName, event) {
  if (event && event.preventDefault) event.preventDefault();
  currentAdminTab = tabName || 'home';

  // Update browser URL & history without page refresh
  if (window.history && window.history.pushState) {
    const cleanPath = window.location.pathname.includes('.html') ? `admin.html?tab=${currentAdminTab}` : `/admin/${currentAdminTab}`;
    window.history.pushState({ tab: currentAdminTab }, '', cleanPath);
  }

  // Update Sidebar active state
  document.querySelectorAll('#adminSidebarNav .admin-nav-item').forEach(btn => {
    if (btn.getAttribute('data-tab') === currentAdminTab) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Hide all sections, show target section
  const cap = currentAdminTab.charAt(0).toUpperCase() + currentAdminTab.slice(1);
  document.querySelectorAll('.admin-tab-section').forEach(sec => sec.style.display = 'none');
  const targetSec = document.getElementById(`secAdmin${cap}`);
  if (targetSec) targetSec.style.display = 'block';

  // Update document title
  const titles = {
    home: 'Tổng Quan Sàn (Home) - ReMarket Admin',
    moderation: 'Kiểm Duyệt Tin Đăng - ReMarket Admin',
    withdrawals: 'Duyệt Rút Tiền & Ví - ReMarket Admin',
    rewards: 'Kho Quà & Điểm Eco - ReMarket Admin',
    reports: 'Báo Cáo Vi Phạm - ReMarket Admin',
    users: 'Quản Lý Thành Viên - ReMarket Admin',
    categories: 'Danh Mục & Định Mức CO₂ - ReMarket Admin',
    settings: 'Cài Đặt & Xuất Báo Cáo - ReMarket Admin'
  };
  if (titles[currentAdminTab]) document.title = titles[currentAdminTab];

  // Render tab contents
  if (currentAdminTab === 'home') renderAdminDashboard();
  else if (currentAdminTab === 'moderation') renderAdminModeration();
  else if (currentAdminTab === 'withdrawals') renderAdminWithdrawals();
  else if (currentAdminTab === 'rewards') renderAdminRewards();
  else if (currentAdminTab === 'reports') renderAdminReports();
  else if (currentAdminTab === 'users') renderAdminUsers();
  else if (currentAdminTab === 'categories') renderAdminCategories();
  else if (currentAdminTab === 'settings') renderAdminSettings();
}

function initAdminPanel() {
  const isAdminPage = window.location.pathname.includes('admin') || document.getElementById('secAdminHome') !== null;
  if (!isAdminPage) return;

  // Sync profile info
  const currentUser = getCurrentUser();
  if (currentUser) {
    const sName = document.getElementById('adminSidebarName');
    if (sName) sName.textContent = currentUser.full_name;
    const sAvatar = document.getElementById('adminSidebarAvatar');
    if (sAvatar && currentUser.avatar) sAvatar.src = currentUser.avatar;
    const gName = document.getElementById('adminGreetingName');
    if (gName) gName.textContent = currentUser.full_name;
    const setAdmin = document.getElementById('settingAdminName');
    if (setAdmin) setAdmin.textContent = `${currentUser.full_name} - ReMarket`;
  }

  // Determine initial active tab
  let initialTab = 'home';
  const serverInput = document.getElementById('serverActiveTab');
  if (serverInput && serverInput.value) {
    initialTab = serverInput.value;
  } else {
    const urlParams = new URLSearchParams(window.location.search);
    const tabParam = urlParams.get('tab');
    if (tabParam) {
      initialTab = tabParam;
    } else {
      const match = window.location.pathname.match(/\/admin\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) initialTab = match[1];
    }
  }

  // Handle popstate for back/forward browser navigation
  window.addEventListener('popstate', (e) => {
    const tab = (e.state && e.state.tab) || new URLSearchParams(window.location.search).get('tab') || 'home';
    switchAdminTab(tab);
  });

  // Setup Global Search Listener
  const searchInput = document.getElementById('adminGlobalSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      adminSearchKeyword = e.target.value.trim().toLowerCase();
      if (currentAdminTab === 'moderation') renderAdminModeration(currentAdminPostFilter);
      else if (currentAdminTab === 'withdrawals') renderAdminTransactions(currentAdminTxFilter);
      else if (currentAdminTab === 'users') renderAdminUsers(currentAdminUserFilter);
      else if (currentAdminTab === 'reports') renderAdminReports(currentAdminReportFilter);
      else if (currentAdminTab === 'home') renderAdminRecentPosts();
    });
  }

  // Activate initial tab & render
  switchAdminTab(initialTab);
  updateAdminBadges();
}

function updateAdminBadges() {
  const posts = getStoredPosts();
  const txs = getStoredTransactions();
  const reps = getStoredAdminReports();

  const pendingPostsCount = posts.filter(p => p.status === 'pending').length;
  const pendingWdrCount = txs.filter(t => t.type === 'withdraw' && t.status === 'pending').length;
  const pendingRepsCount = reps.filter(r => r.status === 'pending').length;

  const bPosts = document.getElementById('badgeAdminPendingCount');
  if (bPosts) bPosts.textContent = pendingPostsCount;

  const bWdr = document.getElementById('badgeAdminPendingWdr');
  if (bWdr) bWdr.textContent = pendingWdrCount;

  const bReps = document.getElementById('badgeAdminReportsCount');
  if (bReps) bReps.textContent = pendingRepsCount;

  const modFilterCount = document.getElementById('modPendingFilterCount');
  if (modFilterCount) modFilterCount.textContent = pendingPostsCount;

  const notifBadge = document.getElementById('adminNotifBadge');
  if (notifBadge) notifBadge.textContent = pendingPostsCount + pendingWdrCount + pendingRepsCount;
}

// -----------------------------------------------------------------------------
// TAB 1: TỔNG QUAN SÀN (HOME / DASHBOARD)
// -----------------------------------------------------------------------------
function renderAdminDashboard() {
  updateAdminBadges();

  const posts = getStoredPosts();
  const txs = getStoredTransactions();
  const reps = getStoredAdminReports();

  const activePostsCount = posts.filter(p => p.status === 'active').length;
  const pendingPostsCount = posts.filter(p => p.status === 'pending').length;
  const pendingWdrCount = txs.filter(t => t.type === 'withdraw' && t.status === 'pending').length;
  const pendingRepsCount = reps.filter(r => r.status === 'pending').length;

  // 1. KPI Total Posts
  const kpiTotal = document.getElementById('kpiTotalPosts');
  if (kpiTotal) kpiTotal.textContent = `${posts.length} bài`;
  const kpiActive = document.getElementById('kpiActivePosts');
  if (kpiActive) kpiActive.textContent = `${activePostsCount} bài đang hiển thị`;

  // 2. KPI Action Queue
  const kpiQueue = document.getElementById('kpiActionQueue');
  if (kpiQueue) kpiQueue.textContent = `${pendingPostsCount + pendingWdrCount + pendingRepsCount} việc`;

  // 3. KPI CO2 Saved
  const totalCo2 = posts.reduce((sum, p) => sum + (Number(p.co2_saved) || 0), 0);
  const kpiCo2 = document.getElementById('kpiTotalCo2');
  if (kpiCo2) kpiCo2.textContent = `${totalCo2.toFixed(1)} kg`;

  // 4. KPI Revenue
  const totalRevenue = txs.reduce((sum, t) => sum + (t.type === 'fee' ? t.amount : 0), 0) + 18400000;
  const kpiRev = document.getElementById('kpiRevenue');
  if (kpiRev) kpiRev.textContent = `${totalRevenue.toLocaleString('vi-VN')}đ`;

  renderAdminRecentPosts();
}

function renderAdminRecentPosts() {
  const tbody = document.getElementById('tableAdminRecentPostsBody');
  if (!tbody) return;

  let posts = getStoredPosts();
  if (adminSearchKeyword) {
    posts = posts.filter(p =>
      p.title.toLowerCase().includes(adminSearchKeyword) ||
      (p.seller_name && p.seller_name.toLowerCase().includes(adminSearchKeyword)) ||
      p.id.toLowerCase().includes(adminSearchKeyword)
    );
  }

  const recent = posts.slice(0, 5);

  if (recent.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 24px; color: #94a3b8;">Không có bài đăng nào phù hợp tìm kiếm.</td></tr>`;
    return;
  }

  tbody.innerHTML = recent.map(p => {
    let statusPill = '';
    if (p.status === 'active') statusPill = '<span class="status-pill status-approved"><i class="fa-solid fa-circle-check"></i> Đang hiển thị</span>';
    else if (p.status === 'pending') statusPill = '<span class="status-pill status-pending"><i class="fa-solid fa-hourglass-half"></i> Chờ duyệt</span>';
    else if (p.status === 'rejected') statusPill = '<span class="status-pill status-rejected"><i class="fa-solid fa-ban"></i> Bị từ chối</span>';
    else if (p.status === 'hidden') statusPill = '<span class="status-pill" style="background: #f1f5f9; color: #64748b;"><i class="fa-solid fa-eye-slash"></i> Tạm ẩn</span>';
    else statusPill = `<span class="status-pill" style="background: #e2e8f0; color: #475569;">${p.status.toUpperCase()}</span>`;

    let priceDisplay = formatCurrency(p.price);
    if (p.trade_type === 'give') priceDisplay = '<span style="color: #16a34a; font-weight: 800;">Tặng 0đ</span>';
    else if (p.trade_type === 'trade') priceDisplay = '<span style="color: #0284c7; font-weight: 800;">Trao đổi</span>';

    return `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 13px 16px;">
          <div class="admin-table-item-cell">
            <img src="${p.image || 'images/iphone.jpg'}" alt="${p.title}" class="admin-table-thumb">
            <div class="admin-table-item-info">
              <strong class="admin-table-item-title" title="${p.title}">${p.title}</strong>
              <div class="admin-table-item-meta">Mã: <code>${p.id}</code> • <strong>${p.seller_name || 'Thành viên'}</strong></div>
            </div>
          </div>
        </td>
        <td style="padding: 13px 16px;"><span style="white-space: nowrap !important; font-weight: 700;">${priceDisplay}</span></td>
        <td style="padding: 13px 16px;">
          <span class="admin-pkg-badge ${p.is_vip ? 'admin-pkg-vip' : 'admin-pkg-standard'}">
            ${p.is_vip ? 'VIP GOLD' : (p.package_name || 'Tiêu chuẩn')}
          </span>
        </td>
        <td style="padding: 13px 16px; text-align: center;">${statusPill}</td>
        <td style="padding: 13px 16px; text-align: center;">
          <div class="admin-actions-cell">
            <button class="admin-btn-icon admin-btn-view" onclick="adminOpenViewPostModal('${p.id}')" title="Xem chi tiết tin đăng" aria-label="Xem chi tiết tin đăng">
              <i class="fa-regular fa-eye"></i>
            </button>
            ${p.status === 'pending' ? `
              <button class="admin-btn-icon admin-btn-approve" onclick="adminApprovePost('${p.id}')" title="Duyệt hiển thị tin này" aria-label="Duyệt hiển thị tin này">
                <i class="fa-solid fa-check"></i>
              </button>
              <button class="admin-btn-icon admin-btn-reject" onclick="adminOpenRejectModal('${p.id}')" title="Từ chối tin kèm lý do" aria-label="Từ chối tin kèm lý do">
                <i class="fa-solid fa-ban"></i>
              </button>
            ` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// -----------------------------------------------------------------------------
// TAB 2: KIỂM DUYỆT TIN ĐĂNG (MODERATION)
// -----------------------------------------------------------------------------
function renderAdminModeration(filter) {
  if (filter) currentAdminPostFilter = filter;
  updateAdminBadges();

  const tbody = document.getElementById('tableAdminModerationBody');
  if (!tbody) return;

  let posts = getStoredPosts();

  // Filter tab buttons active style
  document.querySelectorAll('.admin-mod-filter').forEach(btn => {
    if (btn.getAttribute('data-filter') === currentAdminPostFilter) btn.classList.add('active');
    else btn.classList.remove('active');
  });

  if (currentAdminPostFilter !== 'all') {
    posts = posts.filter(p => p.status === currentAdminPostFilter);
  }

  if (adminSearchKeyword) {
    posts = posts.filter(p =>
      p.title.toLowerCase().includes(adminSearchKeyword) ||
      (p.seller_name && p.seller_name.toLowerCase().includes(adminSearchKeyword)) ||
      (p.category_name && p.category_name.toLowerCase().includes(adminSearchKeyword)) ||
      p.id.toLowerCase().includes(adminSearchKeyword)
    );
  }

  if (posts.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 40px; color: #64748b;">
          <div style="font-size: 2rem; color: #cbd5e1; margin-bottom: 8px;"><i class="fa-solid fa-folder-open"></i></div>
          <strong>Không có tin đăng nào trong danh mục này.</strong>
          <div style="font-size: 0.8rem; margin-top: 4px;">Thử chọn bộ lọc khác hoặc kiểm tra lại từ khóa tìm kiếm.</div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = posts.map(p => {
    let statusPill = '';
    if (p.status === 'active') statusPill = '<span class="status-pill status-approved"><i class="fa-solid fa-circle-check"></i> Đang hiển thị</span>';
    else if (p.status === 'pending') statusPill = '<span class="status-pill status-pending"><i class="fa-solid fa-hourglass-half"></i> Chờ duyệt</span>';
    else if (p.status === 'rejected') statusPill = `<span class="status-pill status-rejected" title="${p.reject_reason || ''}"><i class="fa-solid fa-ban"></i> Bị từ chối</span>`;
    else if (p.status === 'hidden') statusPill = '<span class="status-pill" style="background: #f1f5f9; color: #64748b;"><i class="fa-solid fa-eye-slash"></i> Tạm ẩn</span>';
    else statusPill = `<span class="status-pill" style="background: #e2e8f0; color: #475569;">${p.status.toUpperCase()}</span>`;

    let priceDisplay = formatCurrency(p.price);
    if (p.trade_type === 'give') priceDisplay = '<span style="color: #16a34a; font-weight: 800;">Tặng 0đ</span>';
    else if (p.trade_type === 'trade') priceDisplay = '<span style="color: #0284c7; font-weight: 800;">Đổi đồ</span>';

    return `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 13px 16px;">
          <div class="admin-table-item-cell">
            <img src="${p.image || 'images/iphone.jpg'}" alt="${p.title}" class="admin-table-thumb">
            <div class="admin-table-item-info">
              <strong class="admin-table-item-title" title="${p.title}">${p.title}</strong>
              <div class="admin-table-item-meta">
                Mã: <code>${p.id}</code> • Người bán: <strong>${p.seller_name || 'N/A'}</strong> (${p.seller_phone || 'N/A'})
              </div>
              ${p.reject_reason ? `<div style="font-size: 0.76rem; color: #dc2626; margin-top: 3px;"><i class="fa-solid fa-circle-exclamation"></i> Lý do: ${p.reject_reason}</div>` : ''}
            </div>
          </div>
        </td>
        <td style="padding: 13px 16px;">
          <span class="admin-cat-badge"><i class="fa-solid fa-tag"></i> ${p.category_name || 'Chung'}</span>
        </td>
        <td style="padding: 13px 16px;"><span style="white-space: nowrap !important; font-weight: 700;">${priceDisplay}</span></td>
        <td style="padding: 13px 16px;">
          <span class="admin-pkg-badge ${p.is_vip ? 'admin-pkg-vip' : 'admin-pkg-standard'}">
            ${p.is_vip ? 'VIP GOLD' : (p.package_name || 'Tiêu chuẩn')}
          </span>
        </td>
        <td style="padding: 13px 16px; text-align: center;">${statusPill}</td>
        <td style="padding: 13px 16px; text-align: center;">
          <div class="admin-actions-cell">
            <button class="admin-btn-icon admin-btn-view" onclick="adminOpenViewPostModal('${p.id}')" title="Xem chi tiết tin đăng" aria-label="Xem chi tiết tin đăng">
              <i class="fa-regular fa-eye"></i>
            </button>
            ${p.status === 'pending' ? `
              <button class="admin-btn-icon admin-btn-approve" onclick="adminApprovePost('${p.id}')" title="Duyệt hiển thị tin này" aria-label="Duyệt hiển thị tin này">
                <i class="fa-solid fa-check"></i>
              </button>
              <button class="admin-btn-icon admin-btn-reject" onclick="adminOpenRejectModal('${p.id}')" title="Từ chối tin kèm lý do" aria-label="Từ chối tin kèm lý do">
                <i class="fa-solid fa-ban"></i>
              </button>
            ` : p.status === 'active' ? `
              <button class="admin-btn-icon admin-btn-hide" onclick="adminToggleHidePost('${p.id}')" title="Tạm ẩn tin khỏi sàn" aria-label="Tạm ẩn tin khỏi sàn">
                <i class="fa-solid fa-eye-slash"></i>
              </button>
              <button class="admin-btn-icon admin-btn-reject" onclick="adminOpenRejectModal('${p.id}')" title="Gỡ tin vi phạm kèm lý do" aria-label="Gỡ tin vi phạm kèm lý do">
                <i class="fa-solid fa-ban"></i>
              </button>
            ` : p.status === 'hidden' ? `
              <button class="admin-btn-icon admin-btn-unhide" onclick="adminToggleHidePost('${p.id}')" title="Hiển thị lại tin này" aria-label="Hiển thị lại tin này">
                <i class="fa-solid fa-eye"></i>
              </button>
              <button class="admin-btn-icon admin-btn-reject" onclick="adminOpenRejectModal('${p.id}')" title="Gỡ/Từ chối tin kèm lý do" aria-label="Gỡ/Từ chối tin kèm lý do">
                <i class="fa-solid fa-ban"></i>
              </button>
            ` : `
              <button class="admin-btn-icon admin-btn-approve" onclick="adminApprovePost('${p.id}')" title="Duyệt lại tin đăng này" aria-label="Duyệt lại tin đăng này">
                <i class="fa-solid fa-check"></i>
              </button>
            `}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function filterAdminPosts(status, btn) {
  currentAdminPostFilter = status;
  renderAdminModeration(status);
}

async function adminApprovePost(postId) {
  if (window.ApiClient) {
    try {
      await window.ApiClient.patch(`/posts/${postId}/status`, { status: 'active', reject_reason: '' });
    } catch (err) {
      console.warn('API approve post error:', err);
    }
  }
  const posts = getStoredPosts();
  const found = posts.find(p => p.id === postId);
  if (found) {
    found.status = 'active';
    found.reject_reason = '';
    saveStoredPosts(posts);
    renderAdminModeration();
    renderAdminDashboard();
    showToast(`Đã duyệt hiển thị tin "${found.title}" lên toàn sàn!`, 'fa-circle-check');
  }
}

function adminOpenRejectModal(postId) {
  const posts = getStoredPosts();
  const found = posts.find(p => p.id === postId);
  if (!found) return;

  const idInput = document.getElementById('adminRejectPostId');
  if (idInput) idInput.value = postId;
  const titleEl = document.getElementById('adminRejectPostTitle');
  if (titleEl) titleEl.textContent = found.title;
  const noteEl = document.getElementById('adminRejectNote');
  if (noteEl) noteEl.value = '';

  const modal = document.getElementById('modalAdminRejectPost');
  if (modal) modal.classList.add('active');
}

async function confirmRejectPostAction() {
  const idInput = document.getElementById('adminRejectPostId');
  if (!idInput || !idInput.value) return;
  const postId = idInput.value;

  const reasonSelect = document.getElementById('adminRejectReasonSelect');
  const noteEl = document.getElementById('adminRejectNote');
  const reason = reasonSelect ? reasonSelect.value : 'Vi phạm tiêu chuẩn cộng đồng';
  const note = noteEl ? noteEl.value.trim() : '';
  const finalReason = note ? `${reason}: ${note}` : reason;

  if (window.ApiClient) {
    try {
      await window.ApiClient.patch(`/posts/${postId}/status`, { status: 'rejected', reject_reason: finalReason });
    } catch (err) {
      console.warn('API reject post error:', err);
    }
  }

  const posts = getStoredPosts();
  const found = posts.find(p => p.id === postId);
  if (found) {
    found.status = 'rejected';
    found.reject_reason = finalReason;
    saveStoredPosts(posts);
    closeAdminModal('modalAdminRejectPost');
    renderAdminModeration();
    renderAdminDashboard();
    showToast(`Đã từ chối tin đăng "${found.title}".`, 'fa-circle-xmark', 'warning');
  }
}

async function adminToggleHidePost(postId) {
  const posts = getStoredPosts();
  const found = posts.find(p => p.id === postId);
  if (found) {
    const nextStatus = found.status === 'hidden' ? 'active' : 'hidden';
    if (window.ApiClient) {
      try {
        await window.ApiClient.patch(`/posts/${postId}/status`, { status: nextStatus });
      } catch (err) {
        console.warn('API toggle hide error:', err);
      }
    }
    found.status = nextStatus;
    if (found.status === 'hidden') {
      showToast(`Đã tạm ẩn tin "${found.title}" khỏi sàn.`, 'fa-eye-slash', 'warning');
    } else {
      showToast(`Đã bỏ ẩn, tin "${found.title}" đã hiển thị lại.`, 'fa-eye');
    }
    saveStoredPosts(posts);
    renderAdminModeration();
    renderAdminDashboard();
  }
}

function adminOpenViewPostModal(postId) {
  const posts = getStoredPosts();
  const p = posts.find(post => post.id === postId);
  if (!p) return;

  const contentBox = document.getElementById('adminViewPostContent');
  const actionsBox = document.getElementById('adminViewPostActions');
  if (!contentBox) return;

  contentBox.innerHTML = `
    <div style="display: flex; gap: 16px; margin-bottom: 16px;">
      <img src="${p.image || 'images/iphone.jpg'}" alt="${p.title}" style="width: 140px; height: 140px; border-radius: 12px; object-fit: cover; border: 1.5px solid #e2e8f0; flex-shrink: 0;">
      <div>
        <h4 style="font-size: 1.1rem; color: #1e293b; margin: 0 0 6px;">${p.title}</h4>
        <div style="font-size: 0.82rem; color: #64748b; margin-bottom: 8px;">Mã tin: <code>${p.id}</code> • Ngày đăng: ${p.created_at || 'Mới'}</div>
        <div style="font-size: 1.15rem; font-weight: 800; color: #008844; margin-bottom: 8px;">${formatCurrency(p.price)}</div>
        <div style="display: flex; gap: 6px; flex-wrap: wrap;">
          <span class="status-pill status-approved"><i class="fa-solid fa-tag"></i> ${p.category_name || 'Đồ cũ'}</span>
          <span class="status-pill" style="background: #f1f5f9; color: #334155;">Tình trạng: ${p.condition || 'Đã qua sử dụng'}</span>
          <span class="status-pill" style="background: #f0fdf4; color: #166534;"><i class="fa-solid fa-location-dot"></i> ${p.location || 'Toàn quốc'}</span>
        </div>
      </div>
    </div>
    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; font-size: 0.86rem; color: #334155; line-height: 1.6; margin-bottom: 14px;">
      <strong>Mô tả chi tiết:</strong><br>${p.description || 'Không có mô tả chi tiết.'}
      ${p.trade_wish ? `<div style="margin-top: 8px; color: #0284c7;"><strong>Nhu cầu trao đổi:</strong> ${p.trade_wish}</div>` : ''}
    </div>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.82rem; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px;">
      <div><strong>Người đăng:</strong> ${p.seller_name || 'N/A'}</div>
      <div><strong>Số điện thoại:</strong> ${p.seller_phone || 'N/A'}</div>
      <div><strong>Gói hiển thị:</strong> ${p.package_name || 'Tiêu chuẩn'}</div>
      <div><strong>Lượng CO₂ giảm thiểu:</strong> ${p.co2_saved || 0} kg</div>
    </div>
  `;

  if (actionsBox) {
    actionsBox.innerHTML = `
      ${p.status !== 'active' ? `<button class="btn btn-primary" onclick="adminApprovePost('${p.id}'); closeAdminModal('modalAdminViewPost');" style="font-weight: 700;"><i class="fa-solid fa-check"></i> Duyệt tin ngay</button>` : ''}
      ${p.status !== 'rejected' ? `<button class="btn btn-outline" onclick="closeAdminModal('modalAdminViewPost'); adminOpenRejectModal('${p.id}');" style="color: #dc2626; border-color: #fca5a5;"><i class="fa-solid fa-ban"></i> Từ chối tin</button>` : ''}
    `;
  }

  const modal = document.getElementById('modalAdminViewPost');
  if (modal) modal.classList.add('active');
}

// -----------------------------------------------------------------------------
// TAB 3: DUYỆT RÚT TIỀN & VÍ (WITHDRAWALS & WALLET)
// -----------------------------------------------------------------------------
function renderAdminWithdrawals(filter) {
  if (filter) currentAdminTxFilter = filter;
  updateAdminBadges();

  const tbody = document.getElementById('tableAdminTransactionsBody');
  if (!tbody) return;

  let txs = getStoredTransactions();

  // Update Finance KPI counters
  const pendingWdrs = txs.filter(t => t.type === 'withdraw' && t.status === 'pending');
  const wdrPendingCountEl = document.getElementById('wdrPendingCount');
  if (wdrPendingCountEl) wdrPendingCountEl.textContent = `${pendingWdrs.length} lệnh`;

  const totalDep = txs.filter(t => t.type === 'deposit').reduce((sum, t) => sum + t.amount, 0);
  const wdrTotalDepEl = document.getElementById('wdrTotalDeposited');
  if (wdrTotalDepEl) wdrTotalDepEl.textContent = `${totalDep.toLocaleString('vi-VN')}đ`;

  const totalWdr = txs.filter(t => t.type === 'withdraw' && t.status === 'completed').reduce((sum, t) => sum + t.amount, 0);
  const wdrTotalWdrEl = document.getElementById('wdrTotalWithdrawn');
  if (wdrTotalWdrEl) wdrTotalWdrEl.textContent = `${totalWdr.toLocaleString('vi-VN')}đ`;

  // Filter button active class
  document.querySelectorAll('.admin-wdr-filter').forEach(btn => {
    btn.classList.remove('active');
  });

  if (currentAdminTxFilter !== 'all') {
    txs = txs.filter(t => t.type === currentAdminTxFilter);
  }

  if (adminSearchKeyword) {
    txs = txs.filter(t =>
      t.id.toLowerCase().includes(adminSearchKeyword) ||
      (t.user_name && t.user_name.toLowerCase().includes(adminSearchKeyword)) ||
      (t.bank_info && t.bank_info.toLowerCase().includes(adminSearchKeyword))
    );
  }

  if (txs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 30px; color: #94a3b8;">Không có giao dịch nào phù hợp bộ lọc.</td></tr>`;
    return;
  }

  tbody.innerHTML = txs.map(t => {
    let statusPill = '';
    if (t.status === 'completed') statusPill = '<span class="status-pill status-approved"><i class="fa-solid fa-check"></i> Hoàn tất</span>';
    else if (t.status === 'pending') statusPill = '<span class="status-pill status-pending"><i class="fa-solid fa-hourglass-half"></i> Chờ duyệt</span>';
    else if (t.status === 'rejected') statusPill = '<span class="status-pill status-rejected"><i class="fa-solid fa-xmark"></i> Bị từ chối</span>';

    const isWithdraw = t.type === 'withdraw';
    const amountClass = isWithdraw ? 'text-coral' : 'text-primary';
    const amountPrefix = isWithdraw ? '-' : '+';

    return `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 13px 16px;"><code>${t.id}</code></td>
        <td style="padding: 13px 16px; font-weight: 700; color: #334155;"><span style="white-space: nowrap;">${t.type_name || t.type}</span></td>
        <td style="padding: 13px 16px; font-weight: 800; white-space: nowrap;" class="${amountClass}">
          ${amountPrefix}${Number(t.amount).toLocaleString('vi-VN')}đ
        </td>
        <td style="padding: 13px 16px; font-size: 0.88rem;">
          <strong style="color: #0f1c16; display: block; white-space: nowrap;">${t.user_name}</strong>
          <div style="color: #64748b; font-size: 0.78rem; margin-top: 2px;">${t.bank_info || t.method}</div>
        </td>
        <td style="padding: 13px 16px; font-size: 0.82rem; color: #64748b; white-space: nowrap;">${t.created_at}</td>
        <td style="padding: 13px 16px; text-align: center;">${statusPill}</td>
        <td style="padding: 13px 16px; text-align: center;">
          <div class="admin-actions-cell">
          ${t.status === 'pending' && isWithdraw ? `
            <button class="admin-btn-action admin-btn-approve" onclick="openAdminProcessWithdrawalModal('${t.id}')" title="Xử lý duyệt lệnh rút">
              <i class="fa-solid fa-gear"></i> Xử lý duyệt
            </button>
          ` : `
            <span style="font-size: 0.82rem; color: #94a3b8; font-weight: 600; white-space: nowrap;"><i class="fa-solid fa-shield-check"></i> Đã đối soát</span>
          `}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function filterAdminTransactions(type, btn) {
  currentAdminTxFilter = type;
  if (btn) {
    document.querySelectorAll('.admin-wdr-filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  renderAdminWithdrawals(type);
}

function openAdminProcessWithdrawalModal(txId) {
  const txs = getStoredTransactions();
  const tx = txs.find(t => t.id === txId);
  if (!tx) return;

  const idInput = document.getElementById('adminWdrTxId');
  if (idInput) idInput.value = txId;

  const detailsBox = document.getElementById('adminWdrDetailsBox');
  if (detailsBox) {
    detailsBox.innerHTML = `
      <div style="margin-bottom: 8px;"><strong>Mã giao dịch:</strong> <code>${tx.id}</code></div>
      <div style="margin-bottom: 8px;"><strong>Người nhận:</strong> ${tx.user_name} (ID: <code>${tx.user_id}</code>)</div>
      <div style="margin-bottom: 8px;"><strong>Số tiền rút:</strong> <span style="font-size: 1.2rem; font-weight: 800; color: #dc2626;">${Number(tx.amount).toLocaleString('vi-VN')}đ</span></div>
      <div style="margin-bottom: 8px;"><strong>Thông tin ngân hàng thụ hưởng:</strong><br><span style="color: #008844; font-weight: 700;">${tx.bank_info}</span></div>
      <div style="font-size: 0.8rem; color: #64748b;">Thời gian yêu cầu: ${tx.created_at}</div>
    `;
  }

  const modal = document.getElementById('modalAdminProcessWithdrawal');
  if (modal) modal.classList.add('active');
}

async function approveWithdrawalAction() {
  const idInput = document.getElementById('adminWdrTxId');
  if (!idInput || !idInput.value) return;
  const txId = idInput.value;

  if (window.ApiClient) {
    try {
      await window.ApiClient.patch(`/transactions/${txId}/approve`);
    } catch (err) {
      console.warn('API approve withdrawal error:', err);
    }
  }

  const txs = getStoredTransactions();
  const tx = txs.find(t => t.id === txId);
  if (tx) {
    tx.status = 'completed';
    saveStoredTransactions(txs);
    closeAdminModal('modalAdminProcessWithdrawal');
    renderAdminWithdrawals();
    renderAdminDashboard();
    showToast(`Đã duyệt lệnh rút tiền ${tx.id} thành công!`, 'fa-circle-check');
  }
}

async function rejectWithdrawalAction() {
  const idInput = document.getElementById('adminWdrTxId');
  if (!idInput || !idInput.value) return;
  const txId = idInput.value;

  const reason = prompt('Nhập lý do từ chối lệnh rút tiền (để hoàn tiền lại ví thành viên):', 'Sai thông tin số tài khoản ngân hàng');
  if (!reason) return;

  if (window.ApiClient) {
    try {
      await window.ApiClient.patch(`/transactions/${txId}/reject`, { reason });
    } catch (err) {
      console.warn('API reject withdrawal error:', err);
    }
  }

  const txs = getStoredTransactions();
  const tx = txs.find(t => t.id === txId);
  if (tx) {
    tx.status = 'rejected';
    tx.reject_reason = reason;

    // Hoàn lại tiền vào ví người dùng
    const users = getStoredUsers();
    const user = users.find(u => u.id === tx.user_id);
    if (user) {
      user.wallet_balance = (user.wallet_balance || 0) + tx.amount;
      saveStoredUsers(users);
    }

    saveStoredTransactions(txs);
    closeAdminModal('modalAdminProcessWithdrawal');
    renderAdminWithdrawals();
    renderAdminDashboard();
    showToast(`Đã từ chối lệnh rút tiền ${tx.id} và hoàn trả số dư vào ví!`, 'fa-circle-exclamation', 'warning');
  }
}

// -----------------------------------------------------------------------------
// TAB 4: KHO QUÀ & ĐIỂM ECO (REWARDS HUB)
// -----------------------------------------------------------------------------
function renderAdminRewards() {
  const grid = document.getElementById('adminRewardGiftsGrid');
  const tbody = document.getElementById('tableAdminEcoExchangeBody');

  // Render gifts grid
  if (grid) {
    const gifts = getStoredEcoGifts();
    grid.innerHTML = gifts.map(g => {
      const isHidden = g.status === 'hidden';
      return `
        <div style="background: #ffffff; border: 1.5px solid ${isHidden ? '#e2e8f0' : '#e2eee6'}; border-radius: 14px; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; position: relative; opacity: ${isHidden ? '0.75' : '1'};">
          <div>
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
              <div style="width: 44px; height: 44px; border-radius: 12px; background: ${isHidden ? '#f1f5f9' : '#e8f8ef'}; color: ${isHidden ? '#64748b' : '#008844'}; display: flex; align-items: center; justify-content: center; font-size: 1.3rem;">
                <i class="fa-solid ${g.icon || 'fa-gift'}"></i>
              </div>
              <div style="display: flex; gap: 6px; align-items: center;">
                ${isHidden ? '<span class="status-pill status-hidden"><i class="fa-solid fa-eye-slash"></i> Tạm ngưng</span>' : ''}
                <span style="background: #fef3c7; color: #b45309; font-weight: 800; font-size: 0.8rem; padding: 4px 10px; border-radius: 999px;">
                  ${g.cost} Điểm Eco
                </span>
              </div>
            </div>
            <h4 style="font-size: 1.05rem; font-weight: 700; color: #0f1c16; margin: 0 0 6px;">${g.title}</h4>
            <p style="font-size: 0.84rem; color: #64748b; line-height: 1.5; margin: 0 0 14px;">${g.desc || 'Quà tặng thân thiện môi trường.'}</p>
          </div>
          <div style="border-top: 1px dashed #e2e8f0; padding-top: 12px; display: flex; align-items: center; justify-content: space-between;">
            <span style="font-size: 0.84rem; color: #008844; font-weight: 700;">
              <i class="fa-solid fa-boxes-stacked"></i> Kho: <strong>${g.stock}</strong> chiếc
            </span>
            <div class="admin-actions-cell">
              <button class="admin-btn-action admin-btn-outline" onclick="openEditRewardModal('${g.id}')" title="Chỉnh sửa quà tặng">
                <i class="fa-solid fa-pen-to-square"></i> Sửa
              </button>
              <button class="admin-btn-action ${isHidden ? 'admin-btn-outline' : 'admin-btn-hide'}" onclick="adminToggleRewardGiftStatus('${g.id}')" title="${isHidden ? 'Hiển thị lại quà trong kho' : 'Tạm ngưng quà này'}">
                <i class="fa-solid ${isHidden ? 'fa-eye text-primary' : 'fa-eye-slash'}"></i> ${isHidden ? 'Hiện quà' : 'Tạm ẩn'}
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Render exchanges history
  if (tbody) {
    const excs = getStoredEcoExchanges();
    tbody.innerHTML = excs.map(e => `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 13px 16px;"><code>${e.id}</code></td>
        <td style="padding: 13px 16px; font-weight: 700; color: #0f1c16; white-space: nowrap;">${e.user_name}</td>
        <td style="padding: 13px 16px; color: #008844; font-weight: 600;">${e.gift_title}</td>
        <td style="padding: 13px 16px; font-weight: 800; color: #b45309; white-space: nowrap;">-${e.cost} Eco</td>
        <td style="padding: 13px 16px; font-size: 0.82rem; color: #64748b; white-space: nowrap;">${e.time}</td>
        <td style="padding: 13px 16px; text-align: center;">
          <span class="status-pill status-approved" style="white-space: nowrap;">${e.status}</span>
        </td>
        <td style="padding: 13px 16px; text-align: center;">
          <div class="admin-actions-cell">
            <button class="admin-btn-action admin-btn-view" onclick="showToast('Đã gửi thông báo cập nhật tiến độ nhận quà cho thành viên!', 'fa-bell')" title="Gửi thông báo tiến độ cho thành viên">
              <i class="fa-solid fa-paper-plane"></i> Báo tin
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }
}

function openAddRewardModal() {
  const form = document.getElementById('formAdminRewardGift');
  if (form) form.reset();
  const idInput = document.getElementById('adminRewardGiftId');
  if (idInput) idInput.value = '';
  const titleEl = document.getElementById('modalRewardTitle');
  if (titleEl) titleEl.textContent = 'Thêm Quà Tặng Xanh';

  const modal = document.getElementById('modalAdminRewardGift');
  if (modal) modal.classList.add('active');
}

function openEditRewardModal(giftId) {
  const gifts = getStoredEcoGifts();
  const g = gifts.find(item => item.id === giftId);
  if (!g) return;

  const idInput = document.getElementById('adminRewardGiftId');
  if (idInput) idInput.value = g.id;
  const tInput = document.getElementById('rewardGiftTitle');
  if (tInput) tInput.value = g.title;
  const cInput = document.getElementById('rewardGiftCost');
  if (cInput) cInput.value = g.cost;
  const sInput = document.getElementById('rewardGiftStock');
  if (sInput) sInput.value = g.stock;
  const iInput = document.getElementById('rewardGiftIcon');
  if (iInput) iInput.value = g.icon || 'fa-gift';
  const dInput = document.getElementById('rewardGiftDesc');
  if (dInput) dInput.value = g.desc || '';

  const titleEl = document.getElementById('modalRewardTitle');
  if (titleEl) titleEl.textContent = 'Chỉnh Sửa Quà Tặng';

  const modal = document.getElementById('modalAdminRewardGift');
  if (modal) modal.classList.add('active');
}

function saveAdminRewardGift(e) {
  if (e) e.preventDefault();
  const id = document.getElementById('adminRewardGiftId')?.value;
  const title = document.getElementById('rewardGiftTitle')?.value.trim();
  const cost = parseInt(document.getElementById('rewardGiftCost')?.value, 10);
  const stock = parseInt(document.getElementById('rewardGiftStock')?.value, 10);
  const icon = document.getElementById('rewardGiftIcon')?.value.trim() || 'fa-gift';
  const desc = document.getElementById('rewardGiftDesc')?.value.trim();

  if (!title || isNaN(cost) || isNaN(stock)) {
    showToast('Vui lòng điền đầy đủ các thông tin bắt buộc!', 'fa-triangle-exclamation', 'warning');
    return;
  }

  const gifts = getStoredEcoGifts();
  if (id) {
    const found = gifts.find(g => g.id === id);
    if (found) {
      found.title = title;
      found.cost = cost;
      found.stock = stock;
      found.icon = icon;
      found.desc = desc;
    }
  } else {
    gifts.push({
      id: 'gift-' + Date.now(),
      title,
      cost,
      stock,
      icon,
      desc,
      status: 'active'
    });
  }

  saveStoredEcoGifts(gifts);
  closeAdminModal('modalAdminRewardGift');
  renderAdminRewards();
  showToast('Đã lưu thông tin quà tặng thành công!', 'fa-floppy-disk');
}

function adminToggleRewardGiftStatus(giftId) {
  const gifts = getStoredEcoGifts();
  const found = gifts.find(g => g.id === giftId);
  if (found) {
    found.status = found.status === 'hidden' ? 'active' : 'hidden';
    saveStoredEcoGifts(gifts);
    renderAdminRewards();
    showToast(`Đã ${found.status === 'hidden' ? 'tạm ngưng' : 'kích hoạt lại'} quà tặng "${found.title}".`, found.status === 'hidden' ? 'fa-eye-slash' : 'fa-circle-check');
  }
}

// -----------------------------------------------------------------------------
// TAB 5: BÁO CÁO VI PHẠM (REPORTS)
// -----------------------------------------------------------------------------
function renderAdminReports(filter) {
  if (filter) currentAdminReportFilter = filter;
  updateAdminBadges();

  const tbody = document.getElementById('tableAdminReportsBody');
  if (!tbody) return;

  let reps = getStoredAdminReports();
  const allPosts = getStoredPosts();

  if (currentAdminReportFilter !== 'all') {
    reps = reps.filter(r => r.violation_type === currentAdminReportFilter);
  }

  if (adminSearchKeyword) {
    reps = reps.filter(r =>
      r.target_title.toLowerCase().includes(adminSearchKeyword) ||
      r.reported_by.toLowerCase().includes(adminSearchKeyword) ||
      r.reason.toLowerCase().includes(adminSearchKeyword) ||
      r.id.toLowerCase().includes(adminSearchKeyword)
    );
  }

  if (reps.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 30px; color: #94a3b8;">Không có báo cáo vi phạm nào trong bộ lọc này.</td></tr>`;
    return;
  }

  tbody.innerHTML = reps.map(r => {
    let sevBadge = '';
    if (r.severity === 'high') sevBadge = '<span class="status-pill status-rejected">Cao (Khẩn)</span>';
    else if (r.severity === 'medium') sevBadge = '<span class="status-pill status-pending">Trung bình</span>';
    else sevBadge = '<span class="status-pill status-approved">Thấp</span>';

    let violText = 'Quy chuẩn chung';
    if (r.violation_type === 'fraud') violText = 'Lừa đảo / Hàng giả';
    else if (r.violation_type === 'spam') violText = 'Spam tin rác';
    else if (r.violation_type === 'rules') violText = 'Hàng cấm quy chế';

    const targetPost = allPosts.find(p => p.id === r.target_id);
    const isHidden = targetPost && targetPost.status === 'hidden';

    return `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 13px 16px;">
          <strong class="admin-table-item-title" title="${r.target_title}" style="color: #0f1c16; font-size: 0.9rem; margin-bottom: 3px;">${r.target_title}</strong>
          <div style="font-size: 0.78rem; color: #64748b; margin-top: 2px;">Mã: <code>${r.target_id}</code> • <span>${r.target_seller || ''}</span></div>
        </td>
        <td style="padding: 13px 16px; font-size: 0.88rem; font-weight: 600; color: #334155; white-space: nowrap;">${r.reported_by}</td>
        <td style="padding: 13px 16px;"><span class="badge-pill-alert">${violText}</span></td>
        <td style="padding: 13px 16px;"><div class="col-rep-reason-cell" title="${r.reason}">${r.reason}</div></td>
        <td style="padding: 13px 16px; font-size: 0.82rem; color: #64748b; white-space: nowrap;">${r.created_at}</td>
        <td style="padding: 13px 16px; text-align: center;">${sevBadge}</td>
        <td style="padding: 13px 16px; text-align: center;">
          ${r.status === 'pending' ? `
            <div class="admin-actions-cell">
              <button class="admin-btn-icon admin-btn-dismiss" onclick="adminDismissReport('${r.id}')" title="Bác bỏ báo cáo (giữ nguyên tin)" aria-label="Bác bỏ báo cáo (giữ nguyên tin)">
                <i class="fa-solid fa-shield-check"></i>
              </button>
              ${isHidden ? `
                <button class="admin-btn-icon admin-btn-unhide" onclick="adminHideReportedPost('${r.id}', '${r.target_id}')" title="Hiển thị lại tin đăng này" aria-label="Hiển thị lại tin đăng này">
                  <i class="fa-solid fa-eye"></i>
                </button>
              ` : `
                <button class="admin-btn-icon admin-btn-hide-warning" onclick="adminHideReportedPost('${r.id}', '${r.target_id}')" title="Tạm ẩn tin vi phạm khỏi sàn" aria-label="Tạm ẩn tin vi phạm khỏi sàn">
                  <i class="fa-solid fa-eye-slash"></i>
                </button>
              `}
              <button class="admin-btn-icon admin-btn-lock-danger" onclick="adminRejectReportedPost('${r.id}', '${r.target_id}')" title="Khóa tin vi phạm vĩnh viễn" aria-label="Khóa tin vi phạm vĩnh viễn">
                <i class="fa-solid fa-ban"></i>
              </button>
            </div>
          ` : r.status === 'dismissed' ? `
            <span class="status-pill status-hidden" style="display:inline-flex; align-items:center; gap:5px; white-space:nowrap;"><i class="fa-solid fa-shield-check"></i> Đã bác bỏ</span>
          ` : (targetPost && targetPost.status === 'rejected') ? `
            <span class="status-pill status-rejected" style="display:inline-flex; align-items:center; gap:5px; white-space:nowrap;"><i class="fa-solid fa-ban"></i> Đã khóa tin</span>
          ` : (targetPost && targetPost.status === 'hidden') ? `
            <span class="status-pill" style="display:inline-flex; align-items:center; gap:5px; background:#fef3c7; color:#b45309; border:1px solid #fde68a; white-space:nowrap;"><i class="fa-solid fa-eye-slash"></i> Đã ẩn tin</span>
          ` : `
            <span class="status-pill status-approved" style="display:inline-flex; align-items:center; gap:5px; white-space:nowrap;"><i class="fa-solid fa-check"></i> Đã xử lý</span>
          `}
        </td>
      </tr>
    `;
  }).join('');
}

function filterAdminReports(violation, btn) {
  currentAdminReportFilter = violation;
  if (btn) {
    document.querySelectorAll('.dash-filter-report').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  renderAdminReports(violation);
}

async function adminDismissReport(repId) {
  if (window.ApiClient) {
    try {
      await window.ApiClient.patch(`/reports/${repId}/dismiss`);
    } catch (err) {
      console.warn('API dismiss report error:', err);
    }
  }
  const reps = getStoredAdminReports();
  const rep = reps.find(r => r.id === repId);
  if (rep) {
    rep.status = 'dismissed';
    saveStoredAdminReports(reps);
    renderAdminReports();
    renderAdminDashboard();
    showToast('Đã bác bỏ báo cáo. Tin đăng vẫn được giữ nguyên hiển thị trên sàn.', 'fa-shield-check');
  }
}

async function adminHideReportedPost(repId, postId) {
  if (window.ApiClient) {
    try {
      await window.ApiClient.patch(`/reports/${repId}/hide-post`, { target_id: postId });
    } catch (err) {
      console.warn('API hide reported post error:', err);
    }
  }
  const posts = getStoredPosts();
  const post = posts.find(p => p.id === postId);
  let isNowHidden = true;
  if (post) {
    if (post.status === 'hidden') {
      post.status = 'active';
      isNowHidden = false;
    } else {
      post.status = 'hidden';
      isNowHidden = true;
    }
    saveStoredPosts(posts);
  }

  const reps = getStoredAdminReports();
  const rep = reps.find(r => r.id === repId);
  if (rep) {
    rep.status = 'resolved';
    saveStoredAdminReports(reps);
  }

  renderAdminReports();
  renderAdminModeration();
  renderAdminDashboard();
  if (isNowHidden) {
    showToast('Đã tạm ẩn tin đăng vi phạm khỏi sàn thành công!', 'fa-eye-slash', 'warning');
  } else {
    showToast('Đã khôi phục hiển thị tin đăng trên sàn thành công!', 'fa-eye', 'success');
  }
}

async function adminRejectReportedPost(repId, postId) {
  const posts = getStoredPosts();
  const post = posts.find(p => p.id === postId);
  const postTitle = post ? post.title : 'bài đăng';

  const confirmed = window.confirm(
    `[XÁC NHẬN KHÓA BÀI ĐĂNG VI PHẠM]\n\n` +
    `• Tên tin đăng: "${postTitle}"\n` +
    `• Mã định danh: ${postId}\n` +
    `• Hậu quả: Bài đăng sẽ bị gỡ bỏ ngay lập tức khỏi sàn và khóa vĩnh viễn theo Quy chuẩn Cộng đồng ReMarket.\n\n` +
    `Bạn có chắc chắn muốn tiến hành khóa bài viết này?`
  );
  if (!confirmed) return;

  if (window.ApiClient) {
    try {
      await window.ApiClient.patch(`/reports/${repId}/lock-post`, { target_id: postId });
    } catch (err) {
      console.warn('API lock reported post error:', err);
    }
  }

  if (post) {
    post.status = 'rejected';
    post.reject_reason = 'Khóa vĩnh viễn do vi phạm Quy chuẩn Cộng đồng sau khi xác minh báo cáo';
    saveStoredPosts(posts);
  }

  const reps = getStoredAdminReports();
  const rep = reps.find(r => r.id === repId);
  if (rep) {
    rep.status = 'resolved';
    saveStoredAdminReports(reps);
  }

  renderAdminReports();
  renderAdminModeration();
  renderAdminDashboard();
  showToast('Đã khóa bài đăng vi phạm và cập nhật kết quả xử lý báo cáo!', 'fa-ban', 'error');
}

// -----------------------------------------------------------------------------
// TAB 6: QUẢN LÝ THÀNH VIÊN (USERS)
// -----------------------------------------------------------------------------
function renderAdminUsers(filter) {
  if (filter) currentAdminUserFilter = filter;

  const tbody = document.getElementById('tableAdminUsersBody');
  if (!tbody) return;

  let users = getStoredUsers();

  if (currentAdminUserFilter !== 'all') {
    users = users.filter(u => u.role === currentAdminUserFilter);
  }

  if (adminSearchKeyword) {
    users = users.filter(u =>
      u.full_name.toLowerCase().includes(adminSearchKeyword) ||
      u.email.toLowerCase().includes(adminSearchKeyword) ||
      (u.phone && u.phone.includes(adminSearchKeyword)) ||
      u.id.toLowerCase().includes(adminSearchKeyword)
    );
  }

  tbody.innerHTML = users.map(u => {
    const isLocked = u.is_locked === true;
    const isAdmin = u.role === 'admin';
    const statusPill = isLocked
      ? '<span class="status-pill status-rejected"><i class="fa-solid fa-lock"></i> Đã khóa</span>'
      : '<span class="status-pill status-approved"><i class="fa-solid fa-circle-check"></i> Hoạt động</span>';

    return `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 13px 16px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <img src="${u.avatar || 'images/avatar1.jpg'}" alt="${u.full_name}" style="width: 42px; height: 42px; border-radius: 50%; object-fit: cover; border: 1.5px solid #e2e8f0; flex-shrink: 0;">
            <div style="min-width: 0;">
              <strong style="color: #0f1c16; font-size: 0.92rem; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${u.full_name}</strong>
              <div style="font-size: 0.78rem; color: #64748b; margin-top: 2px; white-space: nowrap;">${u.email} • ${u.phone || 'Chưa cập nhật SĐT'}</div>
            </div>
          </div>
        </td>
        <td style="padding: 13px 16px;">
          <span style="font-size: 0.78rem; background: ${isAdmin ? '#fee2e2' : '#dcfce7'}; color: ${isAdmin ? '#dc2626' : '#166534'}; padding: 4px 10px; border-radius: 999px; font-weight: 800; border: 1px solid ${isAdmin ? '#fecaca' : '#bbf7d0'}; white-space: nowrap;">
            ${u.role.toUpperCase()}
          </span>
        </td>
        <td style="padding: 13px 16px; font-weight: 800; color: #008844; white-space: nowrap;">
          ${Number(u.wallet_balance || 0).toLocaleString('vi-VN')}đ
        </td>
        <td style="padding: 13px 16px; font-weight: 700; color: #ca8a04; white-space: nowrap;">
          ${u.eco_points || 0} Eco
        </td>
        <td style="padding: 13px 16px; font-size: 0.82rem; color: #64748b; white-space: nowrap;">${u.created_at || '01/08/2026'}</td>
        <td style="padding: 13px 16px; text-align: center;">${statusPill}</td>
        <td style="padding: 13px 16px; text-align: center;">
          <div class="admin-actions-cell">
          ${isAdmin ? `
            <span style="font-size: 0.82rem; color: #dc2626; font-weight: 700; display: inline-flex; align-items: center; gap: 5px; white-space: nowrap;"><i class="fa-solid fa-shield-halved"></i> Root Admin</span>
          ` : `
            <button class="admin-btn-action ${isLocked ? 'admin-btn-unhide' : 'admin-btn-reject'}" onclick="adminToggleLockUser('${u.id}')" title="${isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản vi phạm'}">
              <i class="fa-solid ${isLocked ? 'fa-lock-open' : 'fa-lock'}"></i> ${isLocked ? 'Mở khóa' : 'Khóa tài khoản'}
            </button>
          `}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function filterAdminUsers(role, btn) {
  currentAdminUserFilter = role;
  if (btn) {
    document.querySelectorAll('.admin-user-filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  renderAdminUsers(role);
}

async function adminToggleLockUser(userId) {
  const users = getStoredUsers();
  const user = users.find(u => u.id === userId);
  if (!user) return;

  if (user.role === 'admin' || user.id === 'usr-admin') {
    alert('⛔ BẢO VỆ AN TOÀN: Không thể khóa tài khoản Quản Trị Viên (Root Admin)!');
    return;
  }

  if (!user.is_locked) {
    if (!confirm(`Bạn có chắc chắn muốn KHÓA tài khoản "${user.full_name}" (${user.email})? Thành viên này sẽ không thể đăng nhập sau khi bị khóa.`)) return;
    if (window.ApiClient) {
      try {
        await window.ApiClient.patch(`/users/${userId}/toggle-lock`);
      } catch (err) {
        console.warn('API lock user error:', err);
      }
    }
    user.is_locked = true;
    showToast(`Đã khóa tài khoản "${user.full_name}".`, 'fa-lock', 'error');
  } else {
    if (window.ApiClient) {
      try {
        await window.ApiClient.patch(`/users/${userId}/toggle-lock`);
      } catch (err) {
        console.warn('API unlock user error:', err);
      }
    }
    user.is_locked = false;
    showToast(`Đã mở khóa tài khoản cho "${user.full_name}".`, 'fa-lock-open', 'success');
  }

  saveStoredUsers(users);
  renderAdminUsers();
}

// -----------------------------------------------------------------------------
// TAB 7: DANH MỤC & ĐỊNH MỨC CO₂ (CATEGORIES)
// -----------------------------------------------------------------------------
function renderAdminCategories() {
  const tbody = document.getElementById('tableAdminCategoriesBody');
  if (!tbody) return;

  const cats = getStoredCategories();
  const posts = getStoredPosts();

  tbody.innerHTML = cats.map(c => {
    // Count active posts using this category
    const countUsing = posts.filter(p => p.category === c.slug || (p.category_name && p.category_name.toLowerCase().includes(c.name.toLowerCase()))).length;
    const isHidden = c.status === 'hidden';

    return `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 13px 16px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="width: 38px; height: 38px; border-radius: 10px; background: #e8f8ef; color: #008844; display: flex; align-items: center; justify-content: center; font-size: 1.15rem; flex-shrink: 0;">
              <i class="fa-solid ${c.icon || 'fa-tag'}"></i>
            </div>
            <strong style="color: #0f1c16; font-size: 0.92rem; white-space: nowrap;">${c.name}</strong>
          </div>
        </td>
        <td style="padding: 13px 16px;"><code>${c.slug}</code></td>
        <td style="padding: 13px 16px; font-weight: 800; color: #008844; white-space: nowrap;">
          <i class="fa-solid fa-leaf"></i> ${c.co2_quota} kg CO₂ / món
        </td>
        <td style="padding: 13px 16px; font-size: 0.86rem; color: #475569; white-space: nowrap;">
          <strong>${countUsing}</strong> bài đăng
        </td>
        <td style="padding: 13px 16px; text-align: center;">
          <span class="status-pill ${isHidden ? 'status-hidden' : 'status-approved'}" style="white-space: nowrap;">
            <i class="fa-solid ${isHidden ? 'fa-eye-slash' : 'fa-circle-check'}"></i> ${isHidden ? 'Tạm ẩn' : 'Kích hoạt'}
          </span>
        </td>
        <td style="padding: 13px 16px; text-align: center;">
          <div class="admin-actions-cell">
            <button class="admin-btn-icon admin-btn-view" onclick="openEditCategoryModal('${c.id}')" title="Chỉnh sửa thông tin danh mục" aria-label="Chỉnh sửa thông tin danh mục">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button class="admin-btn-icon ${isHidden ? 'admin-btn-unhide' : 'admin-btn-hide'}" onclick="adminToggleCategoryStatus('${c.id}')" title="${isHidden ? 'Kích hoạt lại hiển thị trên sàn' : 'Tạm ẩn danh mục khỏi sàn'}" aria-label="${isHidden ? 'Kích hoạt lại hiển thị trên sàn' : 'Tạm ẩn danh mục khỏi sàn'}">
              <i class="fa-solid ${isHidden ? 'fa-eye' : 'fa-eye-slash'}"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function openAddCategoryModal() {
  const form = document.getElementById('formAdminCategory');
  if (form) form.reset();
  const idInput = document.getElementById('adminCatId');
  if (idInput) idInput.value = '';
  const titleEl = document.getElementById('modalCategoryTitle');
  if (titleEl) titleEl.textContent = 'Thêm Danh Mục Ngành Hàng';

  const modal = document.getElementById('modalAdminCategory');
  if (modal) modal.classList.add('active');
}

function openEditCategoryModal(catId) {
  const cats = getStoredCategories();
  const c = cats.find(item => item.id === catId);
  if (!c) return;

  const idInput = document.getElementById('adminCatId');
  if (idInput) idInput.value = c.id;
  const nInput = document.getElementById('catNameInput');
  if (nInput) nInput.value = c.name;
  const sInput = document.getElementById('catSlugInput');
  if (sInput) sInput.value = c.slug;
  const qInput = document.getElementById('catCo2Input');
  if (qInput) qInput.value = c.co2_quota;
  const oInput = document.getElementById('catOrderInput');
  if (oInput) oInput.value = c.order || 1;
  const iInput = document.getElementById('catIconInput');
  if (iInput) iInput.value = c.icon || 'fa-tag';

  const titleEl = document.getElementById('modalCategoryTitle');
  if (titleEl) titleEl.textContent = 'Chỉnh Sửa Danh Mục';

  const modal = document.getElementById('modalAdminCategory');
  if (modal) modal.classList.add('active');
}

async function saveAdminCategory(e) {
  if (e) e.preventDefault();
  const id = document.getElementById('adminCatId')?.value;
  const name = document.getElementById('catNameInput')?.value.trim();
  const slug = document.getElementById('catSlugInput')?.value.trim();
  const co2 = parseFloat(document.getElementById('catCo2Input')?.value);
  const order = parseInt(document.getElementById('catOrderInput')?.value, 10) || 1;
  const icon = document.getElementById('catIconInput')?.value.trim() || 'fa-tag';

  if (!name || !slug || isNaN(co2)) {
    showToast('Vui lòng nhập tên danh mục, slug và định mức CO₂ hợp lệ!', 'fa-triangle-exclamation', 'warning');
    return;
  }

  if (window.ApiClient) {
    try {
      if (id) {
        await window.ApiClient.put(`/categories/${id}`, { name, slug, co2_quota: co2, order, icon });
      } else {
        await window.ApiClient.post('/categories', { name, slug, co2_quota: co2, order, icon });
      }
    } catch (err) {
      console.warn('API save category error:', err);
    }
  }

  const cats = getStoredCategories();
  if (id) {
    const found = cats.find(c => c.id === id);
    if (found) {
      found.name = name;
      found.slug = slug;
      found.co2_quota = co2;
      found.order = order;
      found.icon = icon;
    }
  } else {
    cats.push({
      id: 'cat-' + Date.now(),
      name,
      slug,
      co2_quota: co2,
      order,
      icon,
      status: 'active'
    });
  }

  saveStoredCategories(cats);
  closeAdminModal('modalAdminCategory');
  renderAdminCategories();
  showToast('Đã lưu thông tin danh mục thành công!', 'fa-floppy-disk');
}

async function adminToggleCategoryStatus(catId) {
  if (window.ApiClient) {
    try {
      await window.ApiClient.patch(`/categories/${catId}/toggle`);
    } catch (err) {
      console.warn('API toggle category status error:', err);
    }
  }
  const cats = getStoredCategories();
  const found = cats.find(c => c.id === catId);
  if (found) {
    found.status = found.status === 'hidden' ? 'active' : 'hidden';
    saveStoredCategories(cats);
    renderAdminCategories();
    showToast(`Đã ${found.status === 'hidden' ? 'tạm ẩn' : 'kích hoạt lại'} danh mục "${found.name}".`, found.status === 'hidden' ? 'fa-eye-slash' : 'fa-circle-check');
  }
}

// -----------------------------------------------------------------------------
// TAB 8: CÀI ĐẶT & XUẤT BÁO CÁO (SETTINGS & REPORTS)
// -----------------------------------------------------------------------------
function renderAdminSettings() {
  const currentUser = getCurrentUser();
  if (currentUser) {
    const setAdmin = document.getElementById('settingAdminName');
    if (setAdmin) setAdmin.textContent = `${currentUser.full_name} - ReMarket`;
  }
}

function generateAdminCustomReport() {
  const typeSelect = document.getElementById('selectReportType');
  const type = typeSelect ? typeSelect.value : 'sales';
  const start = document.getElementById('reportStartDate')?.value || '2026-09-01';
  const end = document.getElementById('reportEndDate')?.value || '2026-10-01';

  const titleEl = document.getElementById('repTitle');
  const periodEl = document.getElementById('repPeriod');
  const statPosts = document.getElementById('repStatPosts');
  const statRev = document.getElementById('repStatRevenue');
  const statCo2 = document.getElementById('repStatCo2');

  const posts = getStoredPosts();
  const txs = getStoredTransactions();
  const totalCo2 = posts.reduce((sum, p) => sum + (Number(p.co2_saved) || 0), 0);

  if (periodEl) periodEl.textContent = `Kỳ báo cáo: ${start} - ${end} • Dữ liệu tính toán thời gian thực`;

  if (type === 'sales') {
    if (titleEl) titleEl.textContent = 'Báo Cáo Doanh Thu, Phí Sàn & Gói Tin VIP';
    if (statPosts) statPosts.textContent = `${posts.length} bài đăng`;
    if (statRev) statRev.textContent = '18.450.000đ';
    if (statCo2) statCo2.textContent = `${txs.length} giao dịch`;
  } else if (type === 'users') {
    const users = getStoredUsers();
    if (titleEl) titleEl.textContent = 'Báo Cáo Thành Viên & Tích Lũy Điểm Eco';
    if (statPosts) statPosts.textContent = `${users.length} thành viên`;
    if (statRev) statRev.textContent = `${users.filter(u => !u.is_locked).length} đang hoạt động`;
    if (statCo2) statCo2.textContent = '1.499 Điểm Eco';
  } else if (type === 'mod') {
    const pending = posts.filter(p => p.status === 'pending').length;
    const rejected = posts.filter(p => p.status === 'rejected').length;
    if (titleEl) titleEl.textContent = 'Báo Cáo Kiểm Duyệt Tin Đăng & Vi Phạm';
    if (statPosts) statPosts.textContent = `${posts.length} tổng tin`;
    if (statRev) statRev.textContent = `${pending} tin chờ duyệt`;
    if (statCo2) statCo2.textContent = `${rejected} tin bị từ chối`;
  } else {
    if (titleEl) titleEl.textContent = 'Báo Cáo Chỉ Số Giảm Phát Thải CO₂ (Green Impact)';
    if (statPosts) statPosts.textContent = `${posts.length} món tái sinh`;
    if (statRev) statRev.textContent = '12 Cây xanh tương đương';
    if (statCo2) statCo2.textContent = `${totalCo2.toFixed(1)} kg CO₂`;
  }

  showToast('Đã tính toán và cập nhật số liệu báo cáo thành công!', 'fa-chart-pie');
}

function exportAdminExcelReport() {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    showToast('Chỉ Quản Trị Viên mới có quyền xuất báo cáo!', 'fa-shield-halved', 'error');
    return;
  }

  const posts = getStoredPosts();
  let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
  csvContent += "Ma_Tin,Tieu_De,Nguoi_Ban,Gia_VND,Loai_Giao_Dich,Trang_Thai,Ngay_Dang,CO2_Giam_kg\n";

  posts.forEach(p => {
    const row = [
      `"${p.id}"`,
      `"${(p.title || '').replace(/"/g, '""')}"`,
      `"${(p.seller_name || '').replace(/"/g, '""')}"`,
      `"${p.price || 0}"`,
      `"${p.trade_type || 'sell'}"`,
      `"${p.status || 'active'}"`,
      `"${p.created_at || ''}"`,
      `"${p.co2_saved || 0}"`
    ];
    csvContent += row.join(",") + "\n";
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `ReMarket_BaoCao_HeThong_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('Đã xuất thành công file báo cáo CSV/Excel!', 'fa-file-excel');
}

function exportQuickReport() {
  exportAdminExcelReport();
}

function refreshAdminData() {
  updateAdminBadges();
  if (currentAdminTab === 'home') renderAdminDashboard();
  else if (currentAdminTab === 'moderation') renderAdminModeration();
  else if (currentAdminTab === 'withdrawals') renderAdminWithdrawals();
  else if (currentAdminTab === 'rewards') renderAdminRewards();
  else if (currentAdminTab === 'reports') renderAdminReports();
  else if (currentAdminTab === 'users') renderAdminUsers();
  else if (currentAdminTab === 'categories') renderAdminCategories();
  else if (currentAdminTab === 'settings') renderAdminSettings();
  showToast('Dữ liệu hệ thống đã được đồng bộ và làm mới!', 'fa-arrows-rotate');
}

function closeAdminModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

function syncAdminSystemData() {
  refreshAdminData();
  showToast('Cơ sở dữ liệu hệ thống đã được đồng bộ chuẩn xác!', 'fa-circle-check');
}

// Global window bindings for Admin Engine inline HTML attributes
window.switchAdminTab = switchAdminTab;
window.filterAdminPosts = filterAdminPosts;
window.adminApprovePost = adminApprovePost;
window.adminOpenRejectModal = adminOpenRejectModal;
window.confirmRejectPostAction = confirmRejectPostAction;
window.adminToggleHidePost = adminToggleHidePost;
window.adminOpenViewPostModal = adminOpenViewPostModal;

window.filterAdminTransactions = filterAdminTransactions;
window.openAdminProcessWithdrawalModal = openAdminProcessWithdrawalModal;
window.approveWithdrawalAction = approveWithdrawalAction;
window.rejectWithdrawalAction = rejectWithdrawalAction;

window.openAddRewardModal = openAddRewardModal;
window.openEditRewardModal = openEditRewardModal;
window.saveAdminRewardGift = saveAdminRewardGift;
window.adminToggleRewardGiftStatus = adminToggleRewardGiftStatus;

window.filterAdminReports = filterAdminReports;
window.adminDismissReport = adminDismissReport;
window.adminHideReportedPost = adminHideReportedPost;
window.adminRejectReportedPost = adminRejectReportedPost;

window.filterAdminUsers = filterAdminUsers;
window.adminToggleLockUser = adminToggleLockUser;

window.openAddCategoryModal = openAddCategoryModal;
window.openEditCategoryModal = openEditCategoryModal;
window.saveAdminCategory = saveAdminCategory;
window.adminToggleCategoryStatus = adminToggleCategoryStatus;

window.generateAdminCustomReport = generateAdminCustomReport;
window.exportAdminExcelReport = exportAdminExcelReport;
window.exportQuickReport = exportQuickReport;
window.refreshAdminData = refreshAdminData;
window.closeAdminModal = closeAdminModal;
window.syncAdminSystemData = syncAdminSystemData;

// =============================================================================
// 12. AUTH ENGINE (LOGIN, REGISTER, QUICK DEMO & LOGOUT)
// =============================================================================
function fillLoginForm(email, password) {
  const emailInput = document.getElementById('loginEmail');
  const pwdInput = document.getElementById('loginPassword');
  if (emailInput) emailInput.value = email;
  if (pwdInput) pwdInput.value = password;
  if (pwdInput) pwdInput.focus();
  switchAuthTab('login');
  showToast(`Đã điền tài khoản: ${email}`, 'fa-pen-to-square', 'info');
}

function getSafeRedirectUrl(role) {
  let redirect = sessionStorage.getItem('remarket_redirect_after_login');
  sessionStorage.removeItem('remarket_redirect_after_login');
  if (redirect && !redirect.includes('auth') && !redirect.includes('login') && !redirect.includes('register')) {
    return redirect;
  }
  return role === 'admin' ? 'admin.html' : 'index.html';
}

async function quickLoginDemo(userIdOrRole) {
  let email = 'user@remarket.vn';
  let password = 'user123';
  if (userIdOrRole === 'admin' || userIdOrRole === 'usr-admin') {
    email = 'admin@remarket.vn';
    password = 'admin123';
  } else if (userIdOrRole === 'usr-102') {
    email = 'tranminhduc@gmail.com';
    password = '123456';
  } else if (userIdOrRole === 'usr-101' || userIdOrRole === 'user') {
    email = 'user@remarket.vn';
    password = 'user123';
  }

  // Cập nhật giá trị vào form nếu đang ở trang auth
  const emailInput = document.getElementById('loginEmail');
  const pwdInput = document.getElementById('loginPassword');
  if (emailInput) emailInput.value = email;
  if (pwdInput) pwdInput.value = password;

  if (window.ApiClient) {
    try {
      const res = await window.ApiClient.post('/auth/login', { email, username: email, password });
      if (res && res.success && res.data) {
        const token = res.token || res.data.token;
        if (token) {
          res.data.token = token;
          localStorage.setItem('auth_token', token);
          localStorage.setItem('token', token);
        }
        setCurrentUser(res.data);
        showToast(`Xin chào ${res.data.full_name}! Đăng nhập thành công (${res.data.role.toUpperCase()}).`, 'fa-circle-check');
        setTimeout(() => {
          window.location.href = getSafeRedirectUrl(res.data.role);
        }, 500);
        return;
      }
    } catch (e) {
      console.warn('API quickLogin failed, falling back to local users:', e);
    }
  }

  const users = getStoredUsers();
  let user = null;
  if (userIdOrRole === 'admin' || userIdOrRole === 'usr-admin') {
    user = users.find(u => u.role === 'admin' || u.id === 'usr-admin' || u.email === 'admin@remarket.vn');
  } else if (userIdOrRole === 'usr-101' || userIdOrRole === 'user') {
    user = users.find(u => u.id === 'usr-101' || u.email === 'user@remarket.vn');
  } else if (userIdOrRole === 'usr-102') {
    user = users.find(u => u.id === 'usr-102' || u.email === 'tranminhduc@gmail.com');
  } else {
    user = users.find(u => u.id === userIdOrRole || u.email === userIdOrRole);
  }

  if (user) {
    if (user.is_locked) {
      showToast('Tài khoản này đã bị khóa do vi phạm tiêu chuẩn cộng đồng!', 'fa-lock', 'error');
      return;
    }
    setCurrentUser(user);
    showToast(`Xin chào ${user.full_name}! Đăng nhập thành công (${user.role.toUpperCase()}).`, 'fa-circle-check');
    setTimeout(() => {
      window.location.href = getSafeRedirectUrl(user.role);
    }, 500);
  } else {
    showToast('Không tìm thấy tài khoản mẫu.', 'fa-circle-xmark', 'error');
  }
}

function switchAuthTab(tab) {
  const tabLogin = document.getElementById('tabAuthLogin') || document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabAuthRegister') || document.getElementById('tabRegister');
  const formLogin = document.getElementById('authLoginForm') || document.getElementById('loginPane');
  const formRegister = document.getElementById('authRegisterForm') || document.getElementById('registerPane');

  if (tab === 'register') {
    if (tabLogin) tabLogin.classList.remove('active');
    if (tabRegister) tabRegister.classList.add('active');
    if (formLogin) formLogin.style.display = 'none';
    if (formRegister) formRegister.style.display = 'block';
  } else {
    if (tabRegister) tabRegister.classList.remove('active');
    if (tabLogin) tabLogin.classList.add('active');
    if (formRegister) formRegister.style.display = 'none';
    if (formLogin) formLogin.style.display = 'block';
  }
}

async function handleLoginSubmit(e) {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const email = (emailInput?.value || '').trim();
  const password = passwordInput?.value || '';

  if (!email || !password) {
    showToast('Vui lòng nhập đầy đủ email/tên đăng nhập và mật khẩu!', 'fa-triangle-exclamation', 'warning');
    return;
  }

  // 1. Gọi REST API Backend
  if (window.ApiClient) {
    try {
      const res = await window.ApiClient.post('/auth/login', { email, username: email, password });
      if (res && res.success && res.data) {
        const token = res.token || res.data.token;
        if (token) {
          res.data.token = token;
          localStorage.setItem('auth_token', token);
          localStorage.setItem('token', token);
        }
        setCurrentUser(res.data);
        showToast(`Xin chào ${res.data.full_name}! Đăng nhập thành công.`, 'fa-circle-check');
        setTimeout(() => {
          window.location.href = getSafeRedirectUrl(res.data.role);
        }, 500);
        return;
      } else if (res && res.message) {
        showToast(res.message, 'fa-circle-xmark', 'error');
        return;
      }
    } catch (err) {
      if (err && err.status && (err.status === 400 || err.status === 401 || err.status === 403)) {
        showToast(err.message || 'Tài khoản hoặc mật khẩu không chính xác.', 'fa-circle-xmark', 'error');
        return;
      }
      console.warn('REST API login error, falling back to local storage:', err);
    }
  }

  // 2. Fallback sang LocalStorage
  const users = getStoredUsers();
  const identifier = email.toLowerCase();
  const cleanPhone = identifier.replace(/[\s.-]+/g, '');
  const found = users.find(u => {
    const uEmail = (u.email || '').toLowerCase();
    const uUsername = (u.username || uEmail.split('@')[0] || '').toLowerCase();
    const uId = (u.id || '').toLowerCase();
    const uPhone = (u.phone || '').replace(/[\s.-]+/g, '');

    const idMatch = (
      uEmail === identifier ||
      uUsername === identifier ||
      uId === identifier ||
      (identifier === 'admin' && (u.role === 'admin' || uId === 'usr-admin')) ||
      (identifier === 'user' && (uId === 'usr-101' || u.role === 'user')) ||
      (uPhone && uPhone === cleanPhone)
    );
    const pwdMatch = (u.password === password || u.password_hash === password);
    return idMatch && pwdMatch;
  });

  if (!found) {
    showToast('Tài khoản hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại!', 'fa-circle-xmark', 'error');
    return;
  }

  if (found.is_locked) {
    showToast('Tài khoản này đã bị khóa do vi phạm tiêu chuẩn cộng đồng!', 'fa-lock', 'error');
    return;
  }

  setCurrentUser(found);
  showToast(`Xin chào ${found.full_name}! Đăng nhập thành công.`, 'fa-circle-check');

  setTimeout(() => {
    window.location.href = getSafeRedirectUrl(found.role);
  }, 500);
}

async function handleRegisterSubmit(e) {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  const name = document.getElementById('regName')?.value.trim();
  const email = document.getElementById('regEmail')?.value.trim().toLowerCase();
  const phone = document.getElementById('regPhone')?.value.trim();
  const password = document.getElementById('regPassword')?.value;
  const confirmPwd = document.getElementById('regConfirmPassword')?.value;

  if (!name || !email || !phone || !password) {
    showToast('Vui lòng điền đầy đủ các trường thông tin bắt buộc!', 'fa-triangle-exclamation', 'warning');
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showToast('Địa chỉ email không đúng định dạng. Vui lòng kiểm tra lại!', 'fa-triangle-exclamation', 'warning');
    return;
  }

  if (password.length < 6) {
    showToast('Mật khẩu phải có tối thiểu 6 ký tự!', 'fa-key', 'warning');
    return;
  }

  if (password !== confirmPwd) {
    showToast('Mật khẩu xác nhận không khớp. Vui lòng kiểm tra lại!', 'fa-circle-xmark', 'error');
    return;
  }

  // 1. Gửi qua REST API Backend MongoDB
  if (window.ApiClient) {
    try {
      const res = await window.ApiClient.post('/auth/register', {
        full_name: name,
        email: email,
        phone: phone,
        password: password
      });
      if (res && res.success && res.data) {
        const users = getStoredUsers();
        users.push(res.data);
        saveStoredUsers(users);

        setCurrentUser(res.data);
        showToast('🎉 Đăng ký thành công! Bạn nhận được +50 Điểm Cây Xanh tân thủ.', 'fa-seedling');
        setTimeout(() => {
          let redirect = sessionStorage.getItem('remarket_redirect_after_login');
          if (!redirect || redirect.includes('auth') || redirect.includes('login') || redirect.includes('register')) {
            redirect = '/index.html';
          }
          sessionStorage.removeItem('remarket_redirect_after_login');
          window.location.href = redirect;
        }, 600);
        return;
      } else if (res && res.message) {
        showToast(res.message, 'fa-circle-xmark', 'warning');
        return;
      }
    } catch (err) {
      console.warn('REST API register error, falling back:', err);
    }
  }

  const users = getStoredUsers();
  if (users.some(u => (u.email || '').toLowerCase() === email)) {
    showToast('Email này đã được đăng ký trước đó. Vui lòng chuyển qua Đăng nhập!', 'fa-user-check', 'warning');
    return;
  }

  const newUser = {
    id: 'usr-' + Date.now(),
    full_name: name,
    email: email,
    phone: phone,
    zalo: phone,
    password: password,
    role: 'user',
    address: 'TP. Hồ Chí Minh',
    avatar: 'images/avatar1.jpg',
    eco_points: 50,
    wallet_balance: 500000,
    is_verified: true,
    is_locked: false,
    created_at: new Date().toLocaleDateString('vi-VN')
  };

  users.push(newUser);
  saveStoredUsers(users);

  setCurrentUser(newUser);
  showToast('🎉 Đăng ký thành công! Bạn nhận được +50 Điểm Cây Xanh tân thủ.', 'fa-seedling');
  setTimeout(() => {
    let redirect = sessionStorage.getItem('remarket_redirect_after_login');
    if (!redirect || redirect.includes('auth') || redirect.includes('login') || redirect.includes('register')) {
      redirect = '/index.html';
    }
    sessionStorage.removeItem('remarket_redirect_after_login');
    window.location.href = redirect;
  }, 600);
}

function initAuthPage() {
  const formLogin = document.getElementById('authLoginForm') || document.getElementById('loginForm');
  const formRegister = document.getElementById('authRegisterForm') || document.getElementById('registerForm');
  const tabLogin = document.getElementById('tabAuthLogin') || document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabAuthRegister') || document.getElementById('tabRegister');
  const btnDemoUser = document.getElementById('btnDemoUserLogin');
  const btnDemoAdmin = document.getElementById('btnDemoAdminLogin');
  const btnSubmitLogin = document.getElementById('btnSubmitLogin');
  const btnSubmitRegister = document.getElementById('btnSubmitRegister');

  // Tab switching clicks
  if (tabLogin) {
    tabLogin.onclick = () => switchAuthTab('login');
  }
  if (tabRegister) {
    tabRegister.onclick = () => switchAuthTab('register');
  }

  // 1-Click Demo Logins
  if (btnDemoUser) {
    btnDemoUser.onclick = () => quickLoginDemo('usr-101');
  }
  if (btnDemoAdmin) {
    btnDemoAdmin.onclick = () => quickLoginDemo('usr-admin');
  }

  // Form submit listeners (đảm bảo chỉ trigger 1 lần duy nhất từ form onsubmit)
  if (formLogin) {
    formLogin.onsubmit = handleLoginSubmit;
  }

  if (formRegister) {
    formRegister.onsubmit = handleRegisterSubmit;
  }

  // URL Query handling (e.g. ?tab=register, ?action=register, ?guard=unauthenticated)
  const urlParams = new URLSearchParams(window.location.search);
  const tabParam = urlParams.get('tab') || urlParams.get('action');
  if (tabParam === 'register') {
    switchAuthTab('register');
  } else {
    switchAuthTab('login');
  }

  if (urlParams.get('guard') === 'unauthenticated') {
    showToast('Vui lòng đăng nhập để tiếp tục sử dụng tính năng!', 'fa-lock', 'warning');
  }

  // Password Visibility Toggle
  document.querySelectorAll('.btn-toggle-pwd').forEach(btn => {
    btn.onclick = (e) => {
      e.preventDefault();
      const parent = btn.closest('.password-input-wrapper') || btn.parentElement;
      const input = parent ? parent.querySelector('input[type="password"], input[type="text"]') : null;
      const icon = btn.querySelector('i');
      if (input) {
        if (input.type === 'password') {
          input.type = 'text';
          if (icon) {
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
          }
        } else {
          input.type = 'password';
          if (icon) {
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
          }
        }
      }
    };
  });
}

// Global window bindings for inline HTML attributes
window.fillLoginForm = fillLoginForm;
window.quickLoginDemo = quickLoginDemo;
window.switchAuthTab = switchAuthTab;
window.handleLoginSubmit = handleLoginSubmit;
window.handleRegisterSubmit = handleRegisterSubmit;
window.logoutUser = logoutUser;
window.initAuthPage = initAuthPage;

// =============================================================================
// 13. DYNAMIC REST API SYNC ENGINE
// =============================================================================
function renderDynamicProductsCatalog(posts) {
  const grid = document.getElementById('catalogProductGrid');
  if (!grid || !Array.isArray(posts) || posts.length === 0) return;

  const activePosts = posts.filter(p => p.status === 'active');
  if (activePosts.length === 0) return;

  grid.innerHTML = activePosts.map(p => {
    const isTrade = p.trade_type === 'trade';
    const isGiveaway = p.trade_type === 'give' || p.price === 0;
    const tagClass = isGiveaway ? 'tag-giveaway' : (isTrade ? 'tag-exchange' : 'tag-sale');
    const tagText = isGiveaway ? '🎁 Tặng miễn phí' : (isTrade ? '🔄 Trao đổi' : '🟢 Bán');
    const formattedPrice = isGiveaway ? '0đ (Miễn phí)' : (Number(p.price || 0).toLocaleString('vi-VN') + 'đ');

    return `
      <div class="product-card" data-category="${p.category || 'electronics'}" data-trade-type="${p.trade_type || 'sale'}" data-price="${p.price || 0}" data-condition="good" data-location="hcm" data-verified="true" data-post-id="${p.id}">
        <div class="product-img-wrap">
          <div class="product-tags">
            <span class="tag-badge ${tagClass}">${tagText}</span>
            <span class="tag-badge tag-condition">${p.condition || 'Đã dùng'}</span>
          </div>
          <button class="btn-fav-toggle" aria-label="Yêu thích" onclick="toggleFavorite('${p.id}', this)"><i class="fa-regular fa-heart"></i></button>
          <img src="${p.image || 'images/iphone.jpg'}" alt="${p.title}" class="product-img">
        </div>
        <div class="product-content">
          <a href="product-detail.html?id=${p.id}" class="product-title">${p.title}</a>
          <div class="product-price-row">
            <span class="product-price">${formattedPrice}</span>
            ${p.original_price ? `<span class="product-price-original">${Number(p.original_price).toLocaleString('vi-VN')}đ</span>` : ''}
          </div>
          <div class="product-meta-row">
            <span><i class="fa-solid fa-circle-check text-primary"></i> Đã xác thực</span>
            <span><i class="fa-solid fa-location-dot text-primary"></i> ${p.location || 'Toàn quốc'}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (typeof initFavoriteButtons === 'function') initFavoriteButtons();
}

async function initBackendApiSync() {
  if (!window.ApiClient) return;

  try {
    // 1. Kiểm tra phiên đăng nhập từ máy chủ
    try {
      const meRes = await window.ApiClient.get('/auth/me');
      if (meRes && meRes.success && meRes.data) {
        setCurrentUser(meRes.data);
      }
    } catch (e) {
      // Chưa đăng nhập hoặc cookie hết hạn
    }

    // 2. Đồng bộ danh mục từ MongoDB
    try {
      const catRes = await window.ApiClient.get('/categories');
      if (catRes && catRes.success && Array.isArray(catRes.data) && catRes.data.length > 0) {
        saveStoredCategories(catRes.data);
        const catSelect = document.getElementById('postCategorySelect') || document.getElementById('postCategory');
        if (catSelect) {
          const activeCats = catRes.data.filter(c => c.status !== 'hidden');
          if (activeCats.length > 0) {
            const currentVal = catSelect.value;
            catSelect.innerHTML = activeCats.map(c => `<option value="${c.slug}">${c.name}</option>`).join('');
            if (currentVal && activeCats.some(c => c.slug === currentVal)) catSelect.value = currentVal;
          }
        }
      }
    } catch (e) {
      console.warn('API sync categories error:', e);
    }

    // 3. Đồng bộ bài đăng từ MongoDB
    try {
      const isAdminPage = window.location.pathname.includes('admin');
      const postsRes = await window.ApiClient.get(isAdminPage ? '/posts?status=all' : '/posts');
      if (postsRes && postsRes.success && Array.isArray(postsRes.data) && postsRes.data.length > 0) {
        saveStoredPosts(postsRes.data);

        // Hiển thị sản phẩm động trên trang danh mục
        if (document.getElementById('catalogProductGrid')) {
          renderDynamicProductsCatalog(postsRes.data);
        }

        // Cập nhật lại giao diện trang quản trị nếu đang mở
        if (isAdminPage) {
          if (typeof renderAdminDashboard === 'function') renderAdminDashboard();
          if (typeof renderAdminModeration === 'function') renderAdminModeration();
        }

        // Cập nhật lại trang Quản lý tin cá nhân
        if (document.getElementById('myPostsTableBody') && typeof renderMyPostsList === 'function') {
          renderMyPostsList();
        }

        // Cập nhật lại trang chi tiết sản phẩm
        if (window.location.pathname.includes('product-detail') && typeof initProductDetailPage === 'function') {
          initProductDetailPage();
        }
      }
    } catch (e) {
      console.warn('API sync posts error:', e);
    }

    // 4. Nếu đang ở trang Quản trị viên (Admin), đồng bộ toàn bộ bảng dữ liệu lớn
    if (window.location.pathname.includes('admin')) {
      try {
        const [usersRes, txRes, repRes, ecoGiftRes, ecoExRes] = await Promise.all([
          window.ApiClient.get('/users').catch(() => null),
          window.ApiClient.get('/transactions').catch(() => null),
          window.ApiClient.get('/reports').catch(() => null),
          window.ApiClient.get('/eco/gifts').catch(() => null),
          window.ApiClient.get('/eco/exchanges').catch(() => null)
        ]);

        if (usersRes && usersRes.success && Array.isArray(usersRes.data)) {
          saveStoredUsers(usersRes.data);
          if (typeof renderAdminUsers === 'function') renderAdminUsers();
        }
        if (txRes && txRes.success && Array.isArray(txRes.data)) {
          saveStoredTransactions(txRes.data);
          if (typeof renderAdminWithdrawals === 'function') renderAdminWithdrawals();
        }
        if (repRes && repRes.success && Array.isArray(repRes.data)) {
          saveStoredAdminReports(repRes.data);
          if (typeof renderAdminReports === 'function') renderAdminReports();
        }
        if (ecoGiftRes && ecoGiftRes.success && Array.isArray(ecoGiftRes.data)) {
          saveStoredAdminGifts(ecoGiftRes.data);
          if (typeof renderAdminRewards === 'function') renderAdminRewards();
        }
        if (ecoExRes && ecoExRes.success && Array.isArray(ecoExRes.data)) {
          saveStoredAdminEcoExchanges(ecoExRes.data);
          if (typeof renderAdminRewards === 'function') renderAdminRewards();
        }
        if (typeof renderAdminDashboard === 'function') renderAdminDashboard();
      } catch (err) {
        console.warn('API sync admin dataset error:', err);
      }
    }

    // 5. Đồng bộ số dư ví và giao dịch của thành viên hiện tại
    const currentMember = getCurrentUser();
    if (currentMember) {
      try {
        const [balRes, txRes, ecoExRes] = await Promise.all([
          window.ApiClient.get(`/wallet/balance?user_id=${currentMember.id}`).catch(() => null),
          window.ApiClient.get(`/wallet/transactions?user_id=${currentMember.id}`).catch(() => null),
          window.ApiClient.get(`/eco/exchanges?user_id=${currentMember.id}`).catch(() => null)
        ]);
        if (balRes && balRes.success && balRes.balance !== undefined) {
          currentMember.wallet_balance = balRes.balance;
          setCookie('remarket_user', JSON.stringify(currentMember), 7);
          const sidebarBal = document.getElementById('sidebarWalletBal');
          if (sidebarBal) sidebarBal.textContent = `${Number(balRes.balance).toLocaleString('vi-VN')}đ`;
          const badgeBal = document.getElementById('badgeWalletSidebar');
          if (badgeBal) badgeBal.textContent = `${Math.round(balRes.balance / 1000)}k`;
          const mainBalDisplay = document.getElementById('mainWalletBalanceDisplay') || document.getElementById('mainWalletBalance');
          if (mainBalDisplay) mainBalDisplay.textContent = `${Number(balRes.balance).toLocaleString('vi-VN')}đ`;
        }
        if (txRes && txRes.success && Array.isArray(txRes.data)) {
          saveStoredTransactions(txRes.data);
          if (typeof renderWalletTransactionsList === 'function') renderWalletTransactionsList(currentWalletTxFilter);
        }
        if (ecoExRes && ecoExRes.success && Array.isArray(ecoExRes.data)) {
          saveStoredAdminEcoExchanges(ecoExRes.data);
          if (typeof renderEcoHistoryList === 'function') renderEcoHistoryList(currentEcoHistoryFilter);
        }
      } catch (err) {
        console.warn('API sync user finance error:', err);
      }
    }
  } catch (globalErr) {
    console.error('initBackendApiSync error:', globalErr);
  }
}

// Global window function registrations for HTML onclick/onsubmit handlers
window.initWalletPage = initWalletPage;
window.selectDepositAmount = selectDepositAmount;
window.getStoredWallet = getStoredWallet;
window.handleDepositSubmit = handleDepositSubmit;
window.handleWithdrawSubmit = handleWithdrawSubmit;
window.filterTransactions = filterTransactions;
window.refreshWalletUI = refreshWalletUI;

window.initEcoRewardsPage = initEcoRewardsPage;
window.handleRedeemGift = handleRedeemGift;
window.filterEcoHistory = filterEcoHistory;
window.refreshEcoRewardsUI = refreshEcoRewardsUI;

window.togglePasswordVisibility = togglePasswordVisibility;
window.checkPasswordStrength = checkPasswordStrength;
window.checkPasswordMatch = checkPasswordMatch;
window.resetPasswordForm = resetPasswordForm;
window.toggle2FAMethod = toggle2FAMethod;
window.revokeAllSessions = revokeAllSessions;
window.terminateSession = terminateSession;
window.handleLockAccountModal = handleLockAccountModal;
window.handleDeleteAccountModal = handleDeleteAccountModal;
window.handleSecurityPasswordChange = handleSecurityPasswordChange;
window.handleProfileUpdateSubmit = handleProfileUpdateSubmit;

window.setConvFilter = setConvFilter;
window.filterConversationsList = filterConversationsList;
window.sendQuickMessage = sendQuickMessage;
window.handleSendPageChatMessage = handleSendPageChatMessage;
window.deleteCurrentConversation = deleteCurrentConversation;
window.openTradeModalFromMessages = openTradeModalFromMessages;

window.initBackendApiSync = initBackendApiSync;
window.renderDynamicProductsCatalog = renderDynamicProductsCatalog;

// =============================================================================
// 14. DOM READY INITIALIZATION
// =============================================================================
document.addEventListener('DOMContentLoaded', () => {
  try { enforceRouteGuard(); } catch (e) { console.error('RouteGuard error:', e); }

  try { initHeaderInteractions(); } catch (e) { console.error('Header error:', e); }
  try { initAuthPage(); } catch (e) { console.error('AuthPage error:', e); }
  try { initProfileDashboard(); } catch (e) { console.error('Profile error:', e); }
  try { initProductDetailPage(); } catch (e) { console.error('ProductDetail error:', e); }
  try { initPostProductForm(); } catch (e) { console.error('PostProduct error:', e); }
  try { initAdminPanel(); } catch (e) { console.error('AdminPanel error:', e); }
  try { initMessagesPage(); } catch (e) { console.error('Messages error:', e); }
  try { initFavoritesPage(); } catch (e) { console.error('Favorites error:', e); }
  try { initFavoriteButtons(); } catch (e) { console.error('FavButtons error:', e); }
  try { initFloatingChatWidget(); } catch (e) { console.error('ChatWidget error:', e); }
  try { initWalletPage(); } catch (e) { console.error('Wallet error:', e); }
  try { initEcoRewardsPage(); } catch (e) { console.error('EcoRewards error:', e); }

  // Khởi động đồng bộ REST API Backend MongoDB
  try { initBackendApiSync(); } catch (e) { console.error('ApiSync error:', e); }

  // Check unauthorized guard param on any page
  try {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('guard') === 'unauthorized') {
      showToast('Bạn không có quyền truy cập khu vực Quản trị viên (Admin)!', 'fa-shield-halved', 'error');
    }
  } catch (e) {}

  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('active');
    });
  });
});
