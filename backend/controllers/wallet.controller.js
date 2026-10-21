const Transaction = require('../models/Transaction');
const User = require('../models/User');

exports.getBalance = async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) {
      return res.status(400).json({ success: false, message: 'Thiếu mã người dùng.' });
    }

    const user = await User.findOne({ $or: [{ id: user_id }, { _id: (user_id.match(/^[0-9a-fA-F]{24}$/) ? user_id : null) }] });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Người dùng không tồn tại.' });
    }

    return res.json({ success: true, balance: user.wallet_balance || 0 });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.deposit = async (req, res) => {
  try {
    const { user_id, amount, method } = req.body;
    const numAmount = Number(amount);
    if (!numAmount || numAmount < 10000) {
      return res.status(400).json({ success: false, message: 'Số tiền nạp tối thiểu là 10.000đ.' });
    }

    const user = await User.findOne({ $or: [{ id: user_id }, { _id: (user_id.match(/^[0-9a-fA-F]{24}$/) ? user_id : null) }] });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Người dùng không tồn tại.' });
    }

    user.wallet_balance = (user.wallet_balance || 0) + numAmount;
    await user.save();

    const newTxId = 'tx-' + Date.now();
    const tx = await Transaction.create({
      id: newTxId,
      user_id: user.id || user._id.toString(),
      user_name: user.full_name || 'Thành viên',
      type: 'deposit',
      type_name: 'Nạp tiền vào ví',
      amount: numAmount,
      method: method || 'Chuyển khoản Ngân hàng',
      status: 'completed',
      created_at: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    });

    return res.json({
      success: true,
      message: `Nạp thành công ${numAmount.toLocaleString('vi-VN')}đ vào ví ReMarket!`,
      new_balance: user.wallet_balance,
      transaction: tx
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi nạp tiền: ' + err.message });
  }
};

exports.withdraw = async (req, res) => {
  try {
    const { user_id, amount, bank_info } = req.body;
    const numAmount = Number(amount);
    if (!numAmount || numAmount < 50000) {
      return res.status(400).json({ success: false, message: 'Số tiền rút tối thiểu là 50.000đ.' });
    }

    const user = await User.findOne({ $or: [{ id: user_id }, { _id: (user_id.match(/^[0-9a-fA-F]{24}$/) ? user_id : null) }] });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Người dùng không tồn tại.' });
    }

    if ((user.wallet_balance || 0) < numAmount) {
      return res.status(400).json({ success: false, message: 'Số dư ví khả dụng không đủ để thực hiện lệnh rút này.' });
    }

    // Tạm trừ tiền trong ví trong khi chờ kế toán duyệt
    user.wallet_balance -= numAmount;
    await user.save();

    const newTxId = 'tx-' + Date.now();
    const tx = await Transaction.create({
      id: newTxId,
      user_id: user.id || user._id.toString(),
      user_name: user.full_name || 'Thành viên',
      type: 'withdraw',
      type_name: 'Yêu cầu rút tiền về ngân hàng',
      amount: numAmount,
      method: 'Chuyển khoản Ngân hàng',
      bank_info: bank_info || 'Ngân hàng thụ hưởng',
      status: 'pending',
      created_at: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    });

    return res.json({
      success: true,
      message: `Tạo lệnh rút ${numAmount.toLocaleString('vi-VN')}đ thành công! Kế toán ReMarket sẽ đối soát và giải ngân trong 24h.`,
      new_balance: user.wallet_balance,
      transaction: tx
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi rút tiền: ' + err.message });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const { user_id, type, status } = req.query;
    const filter = {};
    if (user_id) filter.user_id = user_id;
    if (type && type !== 'all') filter.type = type;
    if (status && status !== 'all') filter.status = status;

    const txs = await Transaction.find(filter).sort({ createdAt: -1 });
    return res.json({ success: true, data: txs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.approveWithdrawal = async (req, res) => {
  try {
    const { id } = req.params;
    const tx = await Transaction.findOneAndUpdate(
      { $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] },
      { $set: { status: 'completed' } },
      { returnDocument: 'after' }
    );

    if (!tx) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy giao dịch.' });
    }

    return res.json({ success: true, message: `Đã duyệt lệnh rút tiền ${tx.id} thành công!`, data: tx });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.rejectWithdrawal = async (req, res) => {
  try {
    const { id } = req.params;
    const tx = await Transaction.findOne({ $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] });

    if (!tx) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy giao dịch.' });
    }

    if (tx.status === 'pending') {
      // Hoàn lại tiền cho người dùng
      await User.findOneAndUpdate(
        { $or: [{ id: tx.user_id }, { _id: (tx.user_id.match(/^[0-9a-fA-F]{24}$/) ? tx.user_id : null) }] },
        { $inc: { wallet_balance: tx.amount } }
      );
    }

    tx.status = 'rejected';
    await tx.save();

    return res.json({
      success: true,
      message: `Đã từ chối lệnh rút tiền ${tx.id} và hoàn trả ${tx.amount.toLocaleString('vi-VN')}đ vào ví người dùng!`,
      data: tx
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
