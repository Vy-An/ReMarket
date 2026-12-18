const Favorite = require('../models/Favorite');
const Post = require('../models/Post');
const { buildIdQuery, isObjectId, toPublicPost } = require('../utils/response');

exports.getFavorites = async (req, res) => {
  try {
    const user_id = req.user.id;
    const favs = await Favorite.find({ user_id });
    const postIds = favs.map((f) => f.post_id);

    const posts = await Post.find({
      $or: [{ id: { $in: postIds } }, { _id: { $in: postIds.filter(isObjectId) } }]
    });

    return res.json({
      success: true,
      post_ids: postIds,
      data: posts.map(toPublicPost)
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { post_id } = req.body;
    if (!post_id) {
      return res.status(400).json({ success: false, message: 'Thiếu mã bài đăng.' });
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

    const count = await Favorite.countDocuments({ post_id });
    await Post.findOneAndUpdate(buildIdQuery(post_id), { $set: { likes: count } });

    return res.json({
      success: true,
      is_favorited,
      message: is_favorited ? 'Đã lưu tin vào danh sách Yêu thích.' : 'Đã xóa tin khỏi danh sách Yêu thích.'
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
