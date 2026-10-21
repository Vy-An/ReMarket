const User = require('../models/User');

exports.getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role && role !== 'all') filter.role = role;
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { full_name: regex },
        { email: regex },
        { phone: regex },
        { id: regex }
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    const safeUsers = users.map(u => ({
      id: u.id || u._id.toString(),
      _id: u._id,
      full_name: u.full_name || u.name || u.username,
      email: u.email,
      phone: u.phone,
      address: u.address,
      avatar: u.avatar_url,
      avatar_url: u.avatar_url,
      role: u.role,
      wallet_balance: u.wallet_balance || 0,
      eco_points: u.eco_points || 0,
      badge: u.badge,
      is_verified: u.is_verified,
      is_locked: u.is_locked,
      created_at: u.createdAt ? new Date(u.createdAt).toLocaleDateString('vi-VN') : '01/08/2026'
    }));

    return res.json({ success: true, data: safeUsers });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const u = await User.findOne({ $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] });
    if (!u) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    return res.json({
      success: true,
      data: {
        id: u.id || u._id.toString(),
        _id: u._id,
        full_name: u.full_name || u.name || u.username,
        email: u.email,
        phone: u.phone,
        address: u.address,
        avatar: u.avatar_url,
        avatar_url: u.avatar_url,
        role: u.role,
        wallet_balance: u.wallet_balance || 0,
        eco_points: u.eco_points || 0,
        badge: u.badge,
        is_verified: u.is_verified,
        is_locked: u.is_locked
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, phone, address, avatar_url } = req.body;

    const u = await User.findOneAndUpdate(
      { $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] },
      { $set: { full_name, phone, address, avatar_url } },
      { returnDocument: 'after' }
    );

    if (!u) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng để cập nhật.' });
    }

    const safeUser = {
      id: u.id || u._id.toString(),
      _id: u._id,
      full_name: u.full_name,
      email: u.email,
      phone: u.phone,
      address: u.address,
      avatar: u.avatar_url,
      avatar_url: u.avatar_url,
      role: u.role,
      wallet_balance: u.wallet_balance,
      eco_points: u.eco_points,
      badge: u.badge
    };

    // Cập nhật cookie
    res.cookie('remarket_user', JSON.stringify(safeUser), { maxAge: 7 * 24 * 60 * 60 * 1000, httpOnly: false });

    return res.json({ success: true, message: 'Cập nhật hồ sơ thành công!', data: safeUser });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { current_password, new_password } = req.body;

    if (!new_password || new_password.length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
    }

    const u = await User.findOne({ $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] });
    if (!u) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    const isMatch = (u.password_hash === current_password) || (u.password === current_password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không chính xác.' });
    }

    u.password_hash = new_password;
    if (u.password) u.password = new_password;
    await u.save();

    return res.json({ success: true, message: 'Đổi mật khẩu thành công! Hãy đăng nhập lại bằng mật khẩu mới.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleLock = async (req, res) => {
  try {
    const { id } = req.params;
    const u = await User.findOne({ $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] });
    if (!u) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    if (u.role === 'admin' || u.id === 'usr-admin') {
      return res.status(403).json({ success: false, message: '⛔ BẢO VỆ AN TOÀN: Không thể khóa tài khoản Quản Trị Viên (Root Admin)!' });
    }

    u.is_locked = !u.is_locked;
    await u.save();

    return res.json({
      success: true,
      message: u.is_locked ? `Đã khóa tài khoản "${u.full_name}".` : `Đã mở khóa tài khoản cho "${u.full_name}".`,
      is_locked: u.is_locked
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
