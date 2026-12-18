const User = require('../models/User');
const { buildIdQuery, escapeRegex, toPublicUser, toPrivateUser } = require('../utils/response');
const { hashPassword, verifyPassword } = require('../utils/password');

exports.getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role && role !== 'all') filter.role = role;
    if (search) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { full_name: regex },
        { email: regex },
        { phone: regex },
        { id: regex }
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    return res.json({ success: true, data: users.map(toPrivateUser) });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const u = await User.findOne(buildIdQuery(id));
    if (!u) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    const userId = u.id || u._id.toString();
    const isSelfOrAdmin = req.user && (req.user.id === userId || req.user.role === 'admin');

    return res.json({
      success: true,
      data: isSelfOrAdmin ? toPrivateUser(u) : toPublicUser(u)
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const target = await User.findOne(buildIdQuery(id));
    if (!target) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng để cập nhật.' });
    }

    const targetId = target.id || target._id.toString();
    if (req.user.id !== targetId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền chỉnh sửa hồ sơ người khác.' });
    }

    const updates = {};
    const allowedFields = ['full_name', 'phone', 'address', 'area', 'bio', 'avatar_url'];
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = typeof req.body[key] === 'string' ? req.body[key].trim() : req.body[key];
      }
    }

    const u = await User.findOneAndUpdate(
      buildIdQuery(id),
      { $set: updates },
      { returnDocument: 'after' }
    );

    return res.json({ success: true, message: 'Cập nhật hồ sơ thành công!', data: toPrivateUser(u) });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password || String(new_password).length < 6) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới (tối thiểu 6 ký tự).' });
    }

    const u = await User.findOne(buildIdQuery(id));
    if (!u) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    const targetId = u.id || u._id.toString();
    if (req.user.id !== targetId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền đổi mật khẩu tài khoản khác.' });
    }

    const isMatch = verifyPassword(String(current_password), u.password_hash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không chính xác.' });
    }

    u.password_hash = hashPassword(new_password);
    await u.save();

    return res.json({ success: true, message: 'Đổi mật khẩu thành công! Hãy đăng nhập lại bằng mật khẩu mới.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleLock = async (req, res) => {
  try {
    const { id } = req.params;
    const u = await User.findOne(buildIdQuery(id));
    if (!u) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    if (u.role === 'admin' || u.id === 'usr-admin') {
      return res.status(403).json({ success: false, message: 'Không thể khóa tài khoản Quản Trị Viên.' });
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
