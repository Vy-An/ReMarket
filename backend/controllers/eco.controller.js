const EcoGift = require('../models/EcoGift');
const EcoExchange = require('../models/EcoExchange');
const User = require('../models/User');

exports.getGifts = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    const gifts = await EcoGift.find(filter).sort({ cost: 1 });
    return res.json({ success: true, data: gifts });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.createGift = async (req, res) => {
  try {
    const { title, cost, stock, icon, desc } = req.body;
    if (!title || !cost) {
      return res.status(400).json({ success: false, message: 'Tên quà tặng và số điểm Eco không được để trống.' });
    }

    const newId = 'gift-' + Date.now();
    const gift = await EcoGift.create({
      id: newId,
      title: title.trim(),
      cost: Number(cost),
      stock: Number(stock) || 50,
      icon: icon || 'fa-gift',
      desc: desc || '',
      status: 'active'
    });

    return res.status(201).json({ success: true, message: 'Thêm quà tặng mới thành công.', data: gift });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateGift = async (req, res) => {
  try {
    const { id } = req.params;
    const gift = await EcoGift.findOneAndUpdate(
      { $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] },
      { $set: req.body },
      { returnDocument: 'after' }
    );

    if (!gift) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy quà tặng.' });
    }

    return res.json({ success: true, message: 'Cập nhật quà tặng thành công.', data: gift });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.exchangeGift = async (req, res) => {
  try {
    const { user_id, gift_id } = req.body;
    const user = await User.findOne({ $or: [{ id: user_id }, { _id: (user_id.match(/^[0-9a-fA-F]{24}$/) ? user_id : null) }] });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Người dùng không tồn tại.' });
    }

    const gift = await EcoGift.findOne({ $or: [{ id: gift_id }, { _id: (gift_id.match(/^[0-9a-fA-F]{24}$/) ? gift_id : null) }] });
    if (!gift) {
      return res.status(404).json({ success: false, message: 'Quà tặng không tồn tại.' });
    }

    if (gift.stock <= 0) {
      return res.status(400).json({ success: false, message: 'Quà tặng này hiện tại đã hết số lượng tồn kho.' });
    }

    if ((user.eco_points || 0) < gift.cost) {
      return res.status(400).json({
        success: false,
        message: `Bạn chưa đủ điểm Eco! Cần ${gift.cost} điểm (Hiện có: ${user.eco_points || 0} điểm). Hãy đăng thêm tin đồ cũ để nhận điểm thưởng!`
      });
    }

    // Trừ điểm Eco và trừ tồn kho
    user.eco_points -= gift.cost;
    await user.save();

    gift.stock -= 1;
    await gift.save();

    const newExId = 'exc-' + Date.now();
    const exchange = await EcoExchange.create({
      id: newExId,
      user_id: user.id || user._id.toString(),
      user_name: user.full_name || 'Thành viên',
      gift_id: gift.id || gift._id.toString(),
      gift_title: gift.title,
      cost: gift.cost,
      status: 'Hoàn tất',
      time: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    });

    return res.json({
      success: true,
      message: `Đổi quà "${gift.title}" thành công! Mã nhận quà: ${exchange.id}. ReMarket sẽ liên hệ gửi quà trong 48h.`,
      remaining_points: user.eco_points,
      exchange
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi đổi quà: ' + err.message });
  }
};

exports.getExchanges = async (req, res) => {
  try {
    const { user_id } = req.query;
    const filter = {};
    if (user_id) filter.user_id = user_id;

    const exchanges = await EcoExchange.find(filter).sort({ createdAt: -1 });
    return res.json({ success: true, data: exchanges });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
