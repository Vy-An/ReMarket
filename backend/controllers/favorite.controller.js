const Favorite = require('../models/Favorite');
const Post = require('../models/Post');

exports.getFavorites = async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) {
      return res.json({ success: true, data: [] });
    }

    const favs = await Favorite.find({ user_id });
    const postIds = favs.map(f => f.post_id);

    // Có thể trả về chi tiết các bài đăng đã lưu
    const posts = await Post.find({
      $or: [{ id: { $in: postIds } }, { _id: { $in: postIds.filter(id => id.match(/^[0-9a-fA-F]{24}$/)) } }]
    });

    return res.json({
      success: true,
      post_ids: postIds,
      data: posts
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const { user_id, post_id } = req.body;
    if (!user_id || !post_id) {
      return res.status(400).json({ success: false, message: 'Thiếu mã người dùng hoặc mã bài đăng.' });
    }

    const existing = await Favorite.findOne({ user_id, post_id });
    let is_favorited = false;

    if (existing) {
      await Favorite.deleteOne({ _id: existing._id });
      is_favorited = false;
    } else {
      await Favorite.create({ user_id, post_id });
      is_favorited = true;
    }

    // Cập nhật lại số like của bài đăng
    const count = await Favorite.countDocuments({ post_id });
    await Post.findOneAndUpdate(
      { $or: [{ id: post_id }, { _id: (post_id.match(/^[0-9a-fA-F]{24}$/) ? post_id : null) }] },
      { $set: { likes: count } }
    );

    return res.json({
      success: true,
      is_favorited,
      message: is_favorited ? 'Đã lưu tin vào danh sách Yêu thích.' : 'Đã xóa tin khỏi danh sách Yêu thích.'
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
