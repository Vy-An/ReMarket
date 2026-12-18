const Report = require('../models/Report');
const Post = require('../models/Post');

exports.getReports = async (req, res) => {
  try {
    const { violation_type, status } = req.query;
    const filter = {};
    if (violation_type && violation_type !== 'all') filter.violation_type = violation_type;
    if (status && status !== 'all') filter.status = status;

    const reports = await Report.find(filter).sort({ createdAt: -1 });
    return res.json({ success: true, data: reports });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.createReport = async (req, res) => {
  try {
    const { target_id, target_title, target_seller, violation_type, reason, severity } = req.body;
    if (!target_id || !reason || !String(reason).trim()) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp mã tin đăng và lý do báo cáo.' });
    }

    const reporterLabel = req.user ? (req.user.email || req.user.id) : 'Thành viên ReMarket';
    const newId = 'rep-' + Date.now();
    const report = await Report.create({
      id: newId,
      target_id,
      target_title: target_title || '',
      target_seller: target_seller || '',
      reported_by: reporterLabel,
      violation_type: violation_type || 'rules',
      reason: String(reason).trim(),
      severity: severity || 'medium',
      status: 'pending',
      created_at: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    });

    return res.status(201).json({
      success: true,
      message: 'Cảm ơn bạn đã báo cáo vi phạm. Đội ngũ Kiểm Duyệt Viên ReMarket sẽ thẩm định tin đăng này ngay!',
      data: report
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi gửi báo cáo: ' + err.message });
  }
};

exports.dismissReport = async (req, res) => {
  try {
    const { id } = req.params;
    const report = await Report.findOneAndUpdate(
      { $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] },
      { $set: { status: 'dismissed' } },
      { returnDocument: 'after' }
    );

    if (!report) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy báo cáo.' });
    }

    return res.json({ success: true, message: 'Đã bác bỏ báo cáo. Tin đăng vẫn được giữ nguyên hiển thị trên sàn.', data: report });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.hideReportedPost = async (req, res) => {
  try {
    const { id } = req.params; // report id
    let { target_id } = req.body || {};

    if (!target_id) {
      const rep = await Report.findOne({ $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] });
      if (rep) target_id = rep.target_id;
    }

    const post = await Post.findOne({ $or: [{ id: target_id }, { _id: (target_id && target_id.match(/^[0-9a-fA-F]{24}$/) ? target_id : null) }] });
    if (!post) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin đăng liên quan.' });
    }

    const isNowHidden = post.status !== 'hidden';
    post.status = isNowHidden ? 'hidden' : 'active';
    await post.save();

    await Report.findOneAndUpdate(
      { $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] },
      { $set: { status: 'resolved' } }
    );

    return res.json({
      success: true,
      message: isNowHidden ? 'Đã tạm ẩn tin đăng vi phạm khỏi sàn.' : 'Đã hiển thị lại tin đăng trên sàn.',
      is_hidden: isNowHidden
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.lockReportedPost = async (req, res) => {
  try {
    const { id } = req.params; // report id
    let { target_id } = req.body || {};

    if (!target_id) {
      const rep = await Report.findOne({ $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] });
      if (rep) target_id = rep.target_id;
    }

    if (target_id) {
      await Post.findOneAndUpdate(
        { $or: [{ id: target_id }, { _id: (target_id.match(/^[0-9a-fA-F]{24}$/) ? target_id : null) }] },
        { $set: { status: 'rejected', reject_reason: 'Vi phạm Quy chuẩn Cộng đồng ReMarket' } }
      );
    }

    const report = await Report.findOneAndUpdate(
      { $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] },
      { $set: { status: 'resolved' } },
      { returnDocument: 'after' }
    );

    return res.json({
      success: true,
      message: 'Đã khóa bài đăng vi phạm theo Quy chuẩn Cộng đồng!',
      data: report
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
