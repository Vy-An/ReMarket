const Post = require('../models/Post');
const User = require('../models/User');
const Category = require('../models/Category');

exports.getAllPosts = async (req, res) => {
  try {
    const { category, search, trade_type, status, seller_id, is_vip, limit, page } = req.query;
    const filter = {};

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (trade_type && trade_type !== 'all') {
      filter.trade_type = trade_type;
    }

    if (seller_id) {
      filter.seller_id = seller_id;
    }

    if (is_vip === 'true') {
      filter.is_vip = true;
    }

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { seller_name: regex },
        { id: regex }
      ];
    }

    let query = Post.find(filter).sort({ is_vip: -1, createdAt: -1 });

    if (limit) {
      const lim = parseInt(limit, 10);
      const p = parseInt(page, 10) || 1;
      query = query.skip((p - 1) * lim).limit(lim);
    }

    const posts = await query.exec();
    const total = await Post.countDocuments(filter);

    return res.json({
      success: true,
      data: posts,
      total,
      count: posts.length
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi tải danh sách tin: ' + err.message });
  }
};

exports.getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    let post = await Post.findOne({ $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] });

    if (!post) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin đăng.' });
    }

    // Tăng lượt xem
    post.views = (post.views || 0) + 1;
    await post.save();

    return res.json({ success: true, data: post });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi tải chi tiết tin: ' + err.message });
  }
};

exports.createPost = async (req, res) => {
  try {
    const {
      seller_id,
      seller_name,
      seller_phone,
      seller_avatar,
      seller_address,
      title,
      category,
      category_name,
      trade_type,
      price,
      original_price,
      trade_wish,
      condition,
      location,
      description,
      image,
      images,
      package_id,
      package_name,
      duration,
      is_vip
    } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Tiêu đề tin đăng không được để trống.' });
    }

    // Tìm hạn mức CO2 của danh mục
    let co2Val = 5;
    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat && cat.co2_quota) co2Val = cat.co2_quota;
    }

    const newId = 'post-' + Date.now();
    const newPost = await Post.create({
      id: newId,
      seller_id: seller_id || 'usr-101',
      seller_name: seller_name || 'Thành viên ReMarket',
      seller_phone: seller_phone || '',
      seller_avatar: seller_avatar || 'images/avatar1.jpg',
      seller_address: seller_address || 'TP. Hồ Chí Minh',
      title: title.trim(),
      category: category || 'do-dien-tu',
      category_name: category_name || 'Đồ điện tử',
      trade_type: trade_type || 'sell',
      price: Number(price) || 0,
      original_price: Number(original_price) || 0,
      trade_wish: trade_wish || '',
      condition: condition || 'Đã sử dụng',
      location: location || 'TP. Hồ Chí Minh',
      description: description || '',
      image: image || 'images/iphone.jpg',
      images: images && images.length ? images : [image || 'images/iphone.jpg'],
      package_id: package_id || 'pkg-standard',
      package_name: package_name || (is_vip ? 'VIP GOLD' : 'Tiêu chuẩn'),
      duration: Number(duration) || 30,
      is_vip: Boolean(is_vip),
      vip_badge: is_vip ? 'VIP GOLD' : '',
      status: 'active', // Trực tiếp hiển thị trên sàn
      views: 1,
      likes: 0,
      co2_saved: co2Val,
      created_at: new Date().toLocaleDateString('vi-VN')
    });

    // Cộng điểm Eco thưởng cho người đăng tin (+10 điểm)
    if (seller_id) {
      await User.findOneAndUpdate(
        { $or: [{ id: seller_id }, { _id: (seller_id.match(/^[0-9a-fA-F]{24}$/) ? seller_id : null) }] },
        { $inc: { eco_points: 10 } }
      );
    }

    return res.status(201).json({
      success: true,
      message: 'Đăng tin thành công! Tin của bạn đã hiển thị trên sàn ReMarket (+10 Điểm Eco)',
      data: newPost
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi đăng tin: ' + err.message });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await Post.findOneAndUpdate(
      { $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] },
      { $set: req.body },
      { returnDocument: 'after' }
    );

    if (!post) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin đăng để cập nhật.' });
    }

    return res.json({ success: true, message: 'Cập nhật tin đăng thành công.', data: post });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi cập nhật: ' + err.message });
  }
};

exports.updatePostStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reject_reason } = req.body;

    const validStatuses = ['active', 'pending', 'rejected', 'hidden', 'sold'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Trạng thái tin đăng không hợp lệ.' });
    }

    const updateData = { status };
    if (reject_reason !== undefined) {
      updateData.reject_reason = reject_reason;
    }

    const post = await Post.findOneAndUpdate(
      { $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] },
      { $set: updateData },
      { returnDocument: 'after' }
    );

    if (!post) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin đăng.' });
    }

    return res.json({ success: true, message: `Đã cập nhật trạng thái tin thành: ${status}`, data: post });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi cập nhật trạng thái: ' + err.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    // Chuyển sang hidden hoặc xóa vĩnh viễn
    const post = await Post.findOneAndUpdate(
      { $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] },
      { $set: { status: 'hidden' } },
      { returnDocument: 'after' }
    );

    if (!post) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin đăng.' });
    }

    return res.json({ success: true, message: 'Đã tạm gỡ tin đăng khỏi sàn.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi xóa tin: ' + err.message });
  }
};
