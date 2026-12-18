const User = require('../models/User');
const jwt = require('../utils/jwt');
const { hashPassword, verifyPassword } = require('../utils/password');
const { toPrivateUser, escapeRegex } = require('../utils/response');

exports.register = async (req, res) => {
  try {
    const { email, password, full_name, phone, address, area } = req.body;
    if (!email || !password || !full_name) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đầy đủ email, mật khẩu và họ tên.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu phải có ít nhất 6 ký tự.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email này đã được đăng ký trên hệ thống.' });
    }

    const newId = 'usr-' + Date.now();
    const user = await User.create({
      id: newId,
      username: normalizedEmail,
      email: normalizedEmail,
      password_hash: hashPassword(password),
      full_name: full_name.trim(),
      phone: phone ? String(phone).trim() : '',
      address: address ? String(address).trim() : 'Chưa cập nhật',
      area: area ? String(area).trim() : '',
      role: 'user',
      wallet_balance: 0,
      eco_points: 50,
      badge: 'Eco Starter',
      is_verified: false,
      is_locked: false
    });

    const token = jwt.sign({
      id: user.id || user._id.toString(),
      email: user.email,
      role: user.role
    });

    const safeUser = { ...toPrivateUser(user), avatar: user.avatar_url, token, access_token: token };

    return res.status(201).json({
      success: true,
      message: 'Đăng ký tài khoản thành công! Bạn nhận được 50 điểm Eco khởi đầu.',
      token,
      access_token: token,
      data: safeUser
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi đăng ký tài khoản: ' + err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password, username } = req.body;
    const loginIdentifier = (email || username || '').toLowerCase().trim();
    if (!loginIdentifier || !password) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập tài khoản (email hoặc tên đăng nhập) và mật khẩu.' });
    }

    const cleanPhone = loginIdentifier.replace(/[\s.-]+/g, '');
    const searchConditions = [
      { email: loginIdentifier },
      { username: loginIdentifier },
      { id: loginIdentifier },
      { phone: loginIdentifier }
    ];

    if (cleanPhone && cleanPhone !== loginIdentifier) {
      searchConditions.push({ phone: cleanPhone });
    }

    if (!loginIdentifier.includes('@') && loginIdentifier.length >= 2) {
      searchConditions.push({ email: new RegExp('^' + escapeRegex(loginIdentifier) + '@', 'i') });
    }

    const user = await User.findOne({ $or: searchConditions });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không chính xác.' });
    }

    if (user.is_locked) {
      return res.status(403).json({ success: false, message: 'Tài khoản của bạn đã bị khóa do vi phạm Quy chuẩn Cộng đồng.' });
    }

    const isValid = verifyPassword(String(password), user.password_hash);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không chính xác.' });
    }

    const token = jwt.sign({
      id: user.id || user._id.toString(),
      email: user.email,
      role: user.role || 'user'
    });

    const safeUser = { ...toPrivateUser(user), avatar: user.avatar_url || 'images/avatar1.jpg', token, access_token: token };

    return res.json({
      success: true,
      message: 'Đăng nhập thành công! Chào mừng ' + safeUser.full_name,
      token,
      access_token: token,
      data: safeUser
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi đăng nhập: ' + err.message });
  }
};

exports.logout = (req, res) => {
  // Xóa dọn sạch cookie nếu còn sót từ phiên cũ
  res.clearCookie('remarket_user');
  res.clearCookie('remarket_role');
  res.clearCookie('access_token');
  res.clearCookie('auth_token');
  return res.json({ success: true, message: 'Đăng xuất tài khoản thành công.' });
};

exports.getMe = async (req, res) => {
  try {
    let token = null;

    // Xác thực người dùng bằng JWT Bearer Token trong Header Authorization
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    } else if (req.headers['x-access-token']) {
      token = req.headers['x-access-token'];
    }

    if (!token) {
      return res.json({ success: true, data: null, authenticated: false, message: 'Chưa đăng nhập hoặc thiếu token.' });
    }

    const decoded = jwt.verify(token);
    if (!decoded || (!decoded.id && !decoded.email)) {
      return res.json({ success: true, data: null, authenticated: false, message: 'Token JWT không hợp lệ hoặc đã hết hạn.' });
    }

    const userId = decoded.id;
    const userEmail = decoded.email;

    const user = await User.findOne({
      $or: [{ id: userId }, { email: userEmail }]
    });

    if (!user) {
      return res.json({ success: true, data: null, authenticated: false });
    }

    return res.json({
      success: true,
      authenticated: true,
      data: {
        ...toPrivateUser(user),
        avatar: user.avatar_url || 'images/avatar1.jpg'
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi lấy thông tin tài khoản: ' + err.message });
  }
};
