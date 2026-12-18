const ExchangeRequest = require('../models/ExchangeRequest');
const Meetup = require('../models/Meetup');
const Report = require('../models/Report');
const User = require('../models/User');
const { buildIdQuery, sendError, sendSuccess } = require('../utils/response');
const { isParticipant, releasePostIfReserved } = require('../services/exchange.service');
const { incrementNoShow } = require('../services/trust.service');

exports.proposeMeetup = async (req, res) => {
  try {
    const { location_name, area, scheduled_at, note } = req.body || {};
    if (!location_name || !area || !scheduled_at) {
      return sendError(res, 'Vui lòng nhập đầy đủ địa điểm công cộng, khu vực và thời gian hẹn.', 400);
    }

    const exchange = await ExchangeRequest.findOne(buildIdQuery(req.params.id));
    if (!exchange) return sendError(res, 'Không tìm thấy yêu cầu trao đổi.', 404);
    if (!isParticipant(exchange, req.user.id)) {
      return sendError(res, 'Bạn không phải thành viên của lượt trao đổi này.', 403);
    }

    if (!['accepted', 'meetup_scheduled'].includes(exchange.status)) {
      return sendError(res, 'Chỉ có thể hẹn lịch gặp khi đề nghị đã được chấp nhận.', 400);
    }

    // Đánh dấu các lịch hẹn cũ đang chờ thành đã đổi lịch
    await Meetup.updateMany(
      { exchange_id: exchange.id, status: { $in: ['proposed', 'confirmed'] } },
      { $set: { status: 'rescheduled' } }
    );

    const proposer = await User.findOne(buildIdQuery(req.user.id));
    const meetup = await Meetup.create({
      id: 'meet-' + Date.now(),
      exchange_id: exchange.id,
      proposed_by: req.user.id,
      proposed_by_name: proposer ? proposer.full_name : 'Thành viên ReMarket',
      location_name: String(location_name).trim(),
      area: String(area).trim(),
      scheduled_at: String(scheduled_at).trim(),
      note: String(note || '').trim().slice(0, 400),
      status: 'proposed'
    });

    exchange.status = 'meetup_scheduled';
    await exchange.save();

    return sendSuccess(res, meetup, 'Đã gửi đề xuất lịch hẹn gặp trực tiếp!', 201);
  } catch (err) {
    return sendError(res, 'Lỗi tạo lịch hẹn: ' + err.message, 500);
  }
};

exports.confirmMeetup = async (req, res) => {
  try {
    const meetup = await Meetup.findOne(buildIdQuery(req.params.id));
    if (!meetup) return sendError(res, 'Không tìm thấy lịch hẹn.', 404);

    const exchange = await ExchangeRequest.findOne(buildIdQuery(meetup.exchange_id));
    if (!exchange || !isParticipant(exchange, req.user.id)) {
      return sendError(res, 'Bạn không có quyền xác nhận lịch hẹn này.', 403);
    }
    if (meetup.proposed_by === req.user.id) {
      return sendError(res, 'Vui lòng chờ đối tác xác nhận lịch hẹn do bạn đề xuất.', 400);
    }
    if (meetup.status !== 'proposed') {
      return sendError(res, 'Lịch hẹn này không ở trạng thái chờ xác nhận.', 400);
    }

    meetup.status = 'confirmed';
    meetup.confirmed_by = req.user.id;
    await meetup.save();

    return sendSuccess(res, meetup, 'Đã chốt lịch hẹn gặp trực tiếp! Nhớ kiểm tra đồ kỹ tại điểm công cộng.');
  } catch (err) {
    return sendError(res, 'Lỗi xác nhận lịch hẹn: ' + err.message, 500);
  }
};

exports.cancelMeetup = async (req, res) => {
  try {
    const meetup = await Meetup.findOne(buildIdQuery(req.params.id));
    if (!meetup) return sendError(res, 'Không tìm thấy lịch hẹn.', 404);

    const exchange = await ExchangeRequest.findOne(buildIdQuery(meetup.exchange_id));
    if (!exchange || !isParticipant(exchange, req.user.id)) {
      return sendError(res, 'Bạn không có quyền hủy lịch hẹn này.', 403);
    }

    meetup.status = 'cancelled';
    await meetup.save();

    if (exchange.status === 'meetup_scheduled') {
      exchange.status = 'accepted';
      await exchange.save();
    }

    return sendSuccess(res, meetup, 'Đã hủy lịch hẹn. Hai bên có thể đề xuất lịch mới.');
  } catch (err) {
    return sendError(res, 'Lỗi hủy lịch hẹn: ' + err.message, 500);
  }
};

exports.reportNoShow = async (req, res) => {
  try {
    const meetup = await Meetup.findOne(buildIdQuery(req.params.id));
    if (!meetup) return sendError(res, 'Không tìm thấy lịch hẹn.', 404);

    const exchange = await ExchangeRequest.findOne(buildIdQuery(meetup.exchange_id));
    if (!exchange || !isParticipant(exchange, req.user.id)) {
      return sendError(res, 'Bạn không có quyền báo cáo lịch hẹn này.', 403);
    }
    if (!['confirmed', 'proposed'].includes(meetup.status)) {
      return sendError(res, 'Không thể báo vắng mặt cho lịch hẹn đã kết thúc.', 400);
    }

    const targetId = exchange.owner_id === req.user.id ? exchange.requester_id : exchange.owner_id;
    const targetName = exchange.owner_id === req.user.id ? exchange.requester_name : exchange.owner_name;

    meetup.status = 'no_show_reported';
    meetup.no_show_reported_by = req.user.id;
    meetup.no_show_target_id = targetId;
    await meetup.save();

    exchange.status = 'cancelled';
    exchange.cancel_reason = 'Một bên báo cáo không đến điểm hẹn (No-show).';
    await exchange.save();

    await releasePostIfReserved(exchange.post_id);
    await incrementNoShow(targetId);

    await Report.create({
      id: 'rep-' + Date.now(),
      target_id: exchange.post_id,
      target_title: exchange.post_title,
      target_seller: targetName,
      reported_by: req.user.email || req.user.id,
      violation_type: 'no_show',
      reason: String(req.body?.reason || 'Không đến điểm hẹn đúng lịch đã chốt.').trim(),
      severity: 'high',
      status: 'pending',
      created_at: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    });

    return sendSuccess(res, meetup, 'Đã ghi nhận báo cáo không đến hẹn và mở lại tin đăng.');
  } catch (err) {
    return sendError(res, 'Lỗi báo cáo không đến hẹn: ' + err.message, 500);
  }
};
