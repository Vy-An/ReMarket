const Conversation = require('../models/Conversation');
const Post = require('../models/Post');
const User = require('../models/User');

exports.getConversations = async (req, res) => {
  try {
    const { user_id } = req.query;
    const filter = {};
    if (user_id) {
      filter.$or = [{ buyer_id: user_id }, { seller_id: user_id }];
    }

    const convs = await Conversation.find(filter).sort({ updatedAt: -1 });
    return res.json({ success: true, data: convs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getOrCreateConversation = async (req, res) => {
  try {
    const post_id = req.body.post_id;
    const buyer_id = req.body.buyer_id || req.body.user1_id;
    if (!post_id || !buyer_id) {
      return res.status(400).json({ success: false, message: 'Thiếu mã bài đăng hoặc mã người mua.' });
    }

    let conv = await Conversation.findOne({ post_id, buyer_id });
    if (conv) {
      return res.json({ success: true, data: conv });
    }

    const post = await Post.findOne({ $or: [{ id: post_id }, { _id: (post_id.match(/^[0-9a-fA-F]{24}$/) ? post_id : null) }] });
    if (!post) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin đăng.' });
    }

    const buyer = await User.findOne({ $or: [{ id: buyer_id }, { _id: (buyer_id.match(/^[0-9a-fA-F]{24}$/) ? buyer_id : null) }] });

    const newId = 'conv-' + Date.now();
    conv = await Conversation.create({
      id: newId,
      post_id: post.id || post._id.toString(),
      post_title: post.title,
      post_image: post.image,
      post_price: post.price,
      buyer_id: buyer ? (buyer.id || buyer._id.toString()) : buyer_id,
      buyer_name: buyer ? buyer.full_name : (req.body.user1_name || 'Người mua'),
      seller_id: post.seller_id,
      seller_name: post.seller_name,
      messages: [
        {
          sender_id: buyer_id,
          sender_name: buyer ? buyer.full_name : (req.body.user1_name || 'Người mua'),
          content: `Xin chào! Tôi quan tâm đến sản phẩm "${post.title}" của bạn.`,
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
    const { sender_id, sender_name } = req.body;
    const messageContent = req.body.content || req.body.text;

    if (!messageContent || !messageContent.trim()) {
      return res.status(400).json({ success: false, message: 'Nội dung tin nhắn không được rỗng.' });
    }

    const conv = await Conversation.findOne({ $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] });
    if (!conv) {
      return res.status(404).json({ success: false, message: 'Hội thoại không tồn tại.' });
    }

    const newMsg = {
      sender_id,
      sender_name: sender_name || 'Thành viên',
      content: messageContent.trim(),
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };

    conv.messages.push(newMsg);
    await conv.save();

    return res.json({ success: true, data: conv, message: newMsg });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
