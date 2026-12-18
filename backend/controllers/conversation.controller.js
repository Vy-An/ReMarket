const Conversation = require('../models/Conversation');
const Post = require('../models/Post');
const User = require('../models/User');
const { buildIdQuery } = require('../utils/response');

exports.getConversations = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const filter = req.user.role === 'admin' && req.query.user_id
      ? { $or: [{ buyer_id: req.query.user_id }, { seller_id: req.query.user_id }] }
      : { $or: [{ buyer_id: currentUserId }, { seller_id: currentUserId }] };

    const convs = await Conversation.find(filter).sort({ updatedAt: -1 });
    return res.json({ success: true, data: convs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getOrCreateConversation = async (req, res) => {
  try {
    const post_id = req.body.post_id;
    const buyer_id = req.user.id;
    if (!post_id) {
      return res.status(400).json({ success: false, message: 'Thiếu mã bài đăng.' });
    }

    let conv = await Conversation.findOne({ post_id, buyer_id });
    if (conv) {
      return res.json({ success: true, data: conv });
    }

    const post = await Post.findOne(buildIdQuery(post_id));
    if (!post) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin đăng.' });
    }

    if (post.seller_id === buyer_id) {
      return res.status(400).json({ success: false, message: 'Bạn không thể tự nhắn tin với tin đăng của chính mình.' });
    }

    const buyer = await User.findOne(buildIdQuery(buyer_id));
    const buyerName = buyer ? buyer.full_name : 'Thành viên ReMarket';

    const newId = 'conv-' + Date.now();
    conv = await Conversation.create({
      id: newId,
      post_id: post.id || post._id.toString(),
      post_title: post.title,
      post_image: post.image,
      post_price: post.price,
      buyer_id,
      buyer_name: buyerName,
      seller_id: post.seller_id,
      seller_name: post.seller_name,
      messages: [
        {
          sender_id: buyer_id,
          sender_name: buyerName,
          content: `Xin chào! Tôi quan tâm đến món đồ "${post.title}" của bạn và muốn hẹn trao đổi trực tiếp.`,
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        }
      ]
    });

    return res.status(201).json({ success: true, data: conv });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const sender_id = req.user.id;
    const messageContent = req.body.content || req.body.text;

    if (!messageContent || !String(messageContent).trim()) {
      return res.status(400).json({ success: false, message: 'Nội dung tin nhắn không được rỗng.' });
    }

    const conv = await Conversation.findOne(buildIdQuery(id));
    if (!conv) {
      return res.status(404).json({ success: false, message: 'Hội thoại không tồn tại.' });
    }

    if (conv.buyer_id !== sender_id && conv.seller_id !== sender_id) {
      return res.status(403).json({ success: false, message: 'Bạn không phải thành viên của hội thoại này.' });
    }

    const sender = await User.findOne(buildIdQuery(sender_id));
    const newMsg = {
      sender_id,
      sender_name: sender ? sender.full_name : 'Thành viên',
      content: String(messageContent).trim(),
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };

    conv.messages.push(newMsg);
    await conv.save();

    return res.json({ success: true, data: conv, message: newMsg });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
