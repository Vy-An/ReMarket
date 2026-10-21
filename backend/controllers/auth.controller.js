const User = require('../models/User');

exports.register = async (req, res) => {
  try {
    const { email, password, full_name, phone, address } = req.body;
    if (!email || !password || !full_name) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đầy đủ email, mật khẩu và họ tên.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email này đã được đăng ký trên hệ thống.' });
    }

    const newId = 'usr-' + Date.now();
    const user = await User.create({
      id: newId,
      username: email.toLowerCase().trim(),
      email: email.toLowerCase().trim(),
      password_hash: password, // Trong demo/assignment, lưu mật khẩu; sản phẩm thật hash qua bcrypt
      full_name: full_name.trim(),
      phone: phone || '',
      address: address || 'Chưa cập nhật',
      role: 'user',
      wallet_balance: 0,
      eco_points: 50, // Tặng 50 điểm Eco khởi tạo
      badge: 'Eco Starter',
      is_verified: true,
      is_locked: false
    });

    const safeUser = {
      id: user.id || user._id.toString(),
      _id: user._id,
      email: user.email,
      full_name: user.full_name,
      phone: user.phone,
      address: user.address,
      avatar: user.avatar_url,
      avatar_url: user.avatar_url,
      role: user.role,
      wallet_balance: user.wallet_balance,
      eco_points: user.eco_points,
      badge: user.badge
    };

    // Đặt cookie xác thực phiên
    res.cookie('remarket_user', JSON.stringify(safeUser), { maxAge: 7 * 24 * 60 * 60 * 1000, httpOnly: false });
    res.cookie('remarket_role', user.role, { maxAge: 7 * 24 * 60 * 60 * 1000, httpOnly: false });

    return res.status(201).json({
      success: true,
      message: 'Đăng ký tài khoản thành công! Bạn nhận được 50 điểm Eco khởi đầu.',
      data: safeUser
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi đăng ký tài khoản: ' + err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập email và mật khẩu.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Tài khoản email không tồn tại trong hệ thống.' });
    }

    // Kiểm tra khóa tài khoản
    if (user.is_locked) {
      return res.status(403).json({ success: false, message: 'Tài khoản của bạn đã bị khóa do vi phạm Quy chuẩn Cộng đồng.' });
    }

    // Kiểm tra mật khẩu (hỗ trợ cả password_hash và password)
    const isValid = (user.password_hash === password) || (user.password === password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Mật khẩu không chính xác. Vui lòng kiểm tra lại.' });
    }

    const safeUser = {
      id: user.id || user._id.toString(),
      _id: user._id,
      email: user.email,
      full_name: user.full_name || user.name || user.username,
      phone: user.phone || '',
      address: user.address || '',
      avatar: user.avatar_url || 'images/avatar1.jpg',
      avatar_url: user.avatar_url || 'images/avatar1.jpg',
      role: user.role || 'user',
      wallet_balance: user.wallet_balance || 0,
      eco_points: user.eco_points || 0,
      badge: user.badge || 'Eco Starter'
    };

    // Đặt cookie
    res.cookie('remarket_user', JSON.stringify(safeUser), { maxAge: 7 * 24 * 60 * 60 * 1000, httpOnly: false });
    res.cookie('remarket_role', safeUser.role, { maxAge: 7 * 24 * 60 * 60 * 1000, httpOnly: false });

    return res.json({
      success: true,
      message: 'Đăng nhập thành công! Chào mừng ' + safeUser.full_name,
      data: safeUser
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi đăng nhập: ' + err.message });
  }
};

exports.logout = (req, res) => {
  res.clearCookie('remarket_user');
  res.clearCookie('remarket_role');
  return res.json({ success: true, message: 'Đăng xuất tài khoản thành công.' });
};

exports.getMe = async (req, res) => {
  try {
    const userCookie = req.cookies.remarket_user;
    if (!userCookie) {
      return res.json({ success: true, data: null, authenticated: false });
    }

    let parsed = null;
    try {
      parsed = JSON.parse(decodeURIComponent(userCookie));
    } catch (e) {
      try { parsed = JSON.parse(userCookie); } catch (e2) {}
    }

    if (!parsed || (!parsed.id && !parsed.email)) {
      return res.json({ success: true, data: null, authenticated: false });
    }

    const user = await User.findOne({
      $or: [{ id: parsed.id }, { email: parsed.email }, { _id: parsed._id }]
    });

    if (!user) {
      return res.json({ success: true, data: null, authenticated: false });
    }

    return res.json({
      success: true,
      authenticated: true,
      data: {
        id: user.id || user._id.toString(),
        _id: user._id,
        email: user.email,
        full_name: user.full_name,
        phone: user.phone,
        address: user.address,
        avatar: user.avatar_url,
        avatar_url: user.avatar_url,
        role: user.role,
        wallet_balance: user.wallet_balance,
        eco_points: user.eco_points,
        badge: user.badge,
        is_locked: user.is_locked
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
