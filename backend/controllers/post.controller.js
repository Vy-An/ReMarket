const Post = require('../models/Post');
const User = require('../models/User');
const Category = require('../models/Category');
const {
  buildIdQuery,
  escapeRegex,
  toPublicPost,
  deriveConditionGrade
} = require('../utils/response');

exports.getAllPosts = async (req, res) => {
  try {
    const { category, search, trade_type, status, seller_id, area, condition_grade, limit, page } = req.query;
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

    if (area && area !== 'all') {
      const areaRegex = new RegExp(escapeRegex(area.trim()), 'i');
      filter.$and = filter.$and || [];
      filter.$and.push({ $or: [{ area: areaRegex }, { location: areaRegex }] });
    }

    if (condition_grade && condition_grade !== 'all') {
      filter.condition_grade = condition_grade;
    }

    // Khách công khai mặc định chỉ xem tin đang hiển thị; admin/chủ tin xem được trạng thái khác
    if (status && status !== 'all') {
      const canSeePrivateStatus = req.user && (req.user.role === 'admin' || (seller_id && seller_id === req.user.id));
      filter.status = canSeePrivateStatus ? status : 'active';
    } else if (!req.user || req.user.role !== 'admin') {
      if (!seller_id || !req.user || seller_id !== req.user.id) {
        filter.status = 'active';
      }
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { title: regex },
          { description: regex },
          { seller_name: regex },
          { area: regex },
          { location: regex },
          { id: regex }
        ]
      });
    }

    let query = Post.find(filter).sort({ createdAt: -1 });

    if (limit) {
      const lim = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
      const p = Math.max(parseInt(page, 10) || 1, 1);
      query = query.skip((p - 1) * lim).limit(lim);
    }

    const posts = await query.exec();
    const total = await Post.countDocuments(filter);

    return res.json({
      success: true,
      data: posts.map(toPublicPost),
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
    const post = await Post.findOne(buildIdQuery(id));

    if (!post) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin đăng.' });
    }

    post.views = (post.views || 0) + 1;
    await post.save();

    return res.json({ success: true, data: toPublicPost(post) });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi tải chi tiết tin: ' + err.message });
  }
};

exports.createPost = async (req, res) => {
  try {
    const {
      title,
      category,
      category_name,
      trade_type,
      price,
      reference_price,
      original_price,
      trade_wish,
      condition,
      condition_grade,
      condition_note,
      area,
      location,
      meetup_spots,
      quantity,
      description,
      image,
      images
    } = req.body;

    // Lấy danh tính chủ tin trực tiếp từ JWT token (chống giả mạo seller_id)
    const user = await User.findOne(buildIdQuery(req.user.id));
    if (!user) {
      return res.status(401).json({ success: false, message: 'Không tìm thấy tài khoản người đăng.' });
    }

    let co2Val = 5;
    let resolvedCategoryName = category_name || 'Đồ điện tử';
    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) {
        if (cat.co2_quota) co2Val = cat.co2_quota;
        if (!category_name && cat.name) resolvedCategoryName = cat.name;
      }
    }

    const effectiveTradeType = trade_type || 'give';
    const numericPrice = effectiveTradeType === 'sell' ? Math.max(0, Number(reference_price ?? price) || 0) : 0;
    const resolvedArea = (area || location || user.area || 'TP. Hồ Chí Minh').trim();
    const spots = Array.isArray(meetup_spots)
      ? meetup_spots.map((s) => String(s).trim()).filter(Boolean).slice(0, 5)
      : [];

    const newId = 'post-' + Date.now();
    const newPost = await Post.create({
      id: newId,
      seller_id: user.id || user._id.toString(),
      seller_name: user.full_name || 'Thành viên ReMarket',
      seller_avatar: user.avatar_url || 'images/avatar1.jpg',
      seller_phone: '', // Không lưu/công khai SĐT trên tin đăng
      seller_address: '', // Không lưu/công khai địa chỉ nhà riêng trên tin đăng
      title: title.trim(),
      category: category || 'do-dien-tu',
      category_name: resolvedCategoryName,
      trade_type: effectiveTradeType,
      price: numericPrice,
      reference_price: numericPrice,
      original_price: Math.max(0, Number(original_price) || 0),
      trade_wish: effectiveTradeType === 'trade' ? String(trade_wish || '').trim() : '',
      condition: condition || 'Còn dùng tốt',
      condition_grade: deriveConditionGrade(condition, condition_grade),
      condition_note: String(condition_note || '').trim(),
      area: resolvedArea,
      location: resolvedArea,
      meetup_spots: spots,
      quantity: Math.max(1, parseInt(quantity, 10) || 1),
      description: String(description || '').trim(),
      image: image || 'images/iphone.jpg',
      images: Array.isArray(images) && images.length ? images : [image || 'images/iphone.jpg'],
      is_vip: false,
      vip_badge: '',
      status: 'active',
      views: 1,
      likes: 0,
      co2_saved: co2Val,
      created_at: new Date().toLocaleDateString('vi-VN')
    });

    await User.findOneAndUpdate(buildIdQuery(user.id || user._id.toString()), { $inc: { eco_points: 10 } });

    return res.status(201).json({
      success: true,
      message: 'Đăng tin thành công! Tin đã sẵn sàng để trao đổi / gặp trực tiếp (+10 Điểm Eco).',
      data: toPublicPost(newPost)
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi đăng tin: ' + err.message });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await Post.findOne(buildIdQuery(id));
    if (!post) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin đăng để cập nhật.' });
    }

    const isOwner = post.seller_id === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền chỉnh sửa tin đăng của người khác.' });
    }

    // Whitelist tường minh (chống mass assignment)
    const allowedFields = [
      'title',
      'category',
      'category_name',
      'trade_type',
      'price',
      'reference_price',
      'original_price',
      'trade_wish',
      'condition',
      'condition_grade',
      'condition_note',
      'area',
      'location',
      'meetup_spots',
      'quantity',
      'description',
      'image',
      'images'
    ];

    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    if (updates.trade_type === 'give' || updates.trade_type === 'trade') {
      updates.price = 0;
      updates.reference_price = 0;
    } else if (updates.reference_price !== undefined) {
      updates.price = Math.max(0, Number(updates.reference_price) || 0);
      updates.reference_price = updates.price;
    }

    if (updates.area) updates.location = updates.area;
    if (updates.location && !updates.area) updates.area = updates.location;

    const updated = await Post.findOneAndUpdate(
      buildIdQuery(id),
      { $set: updates },
      { returnDocument: 'after' }
    );

    return res.json({ success: true, message: 'Cập nhật tin đăng thành công.', data: toPublicPost(updated) });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi cập nhật: ' + err.message });
  }
};

exports.updatePostStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reject_reason } = req.body;

    const validStatuses = ['active', 'pending', 'rejected', 'hidden', 'sold', 'reserved', 'exchanged'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Trạng thái tin đăng không hợp lệ.' });
    }

    const existing = await Post.findOne(buildIdQuery(id));
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin đăng.' });
    }

    const isOwner = existing.seller_id === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền đổi trạng thái tin đăng này.' });
    }

    if (status === 'rejected' && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Chỉ quản trị viên mới có quyền từ chối tin đăng.' });
    }

    const updateData = { status };
    if (isAdmin && reject_reason !== undefined) {
      updateData.reject_reason = reject_reason;
    }

    const post = await Post.findOneAndUpdate(
      buildIdQuery(id),
      { $set: updateData },
      { returnDocument: 'after' }
    );

    return res.json({ success: true, message: `Đã cập nhật trạng thái tin thành: ${status}`, data: toPublicPost(post) });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi cập nhật trạng thái: ' + err.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await Post.findOne(buildIdQuery(id));
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin đăng.' });
    }

    const isOwner = existing.seller_id === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền gỡ tin đăng của người khác.' });
    }

    await Post.findOneAndUpdate(
      buildIdQuery(id),
      { $set: { status: 'hidden' } },
      { returnDocument: 'after' }
    );

    return res.json({ success: true, message: 'Đã tạm gỡ tin đăng khỏi sàn.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi xóa tin: ' + err.message });
  }
};
