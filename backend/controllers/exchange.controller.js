const ExchangeRequest = require('../models/ExchangeRequest');
const Meetup = require('../models/Meetup');
const Post = require('../models/Post');
const Review = require('../models/Review');
const User = require('../models/User');
const { buildIdQuery, sendError, sendSuccess } = require('../utils/response');
const {
  ACTIVE_LOCKED_STATUSES,
  confirmHandover,
  isParticipant,
  releasePostIfReserved,
  reservePostAtomically
} = require('../services/exchange.service');

exports.listExchanges = async (req, res) => {
  try {
    const userId = req.user.id;
    const { role, status } = req.query;

    const filter = {};
    if (role === 'incoming') {
      filter.owner_id = userId;
    } else if (role === 'outgoing') {
      filter.requester_id = userId;
    } else {
      filter.$or = [{ owner_id: userId }, { requester_id: userId }];
    }

    if (status && status !== 'all') {
      filter.status = status;
    }

    const exchanges = await ExchangeRequest.find(filter).sort({ updatedAt: -1 });
    return sendSuccess(res, exchanges, 'Tải danh sách trao đổi thành công.');
  } catch (err) {
    return sendError(res, 'Lỗi tải danh sách trao đổi: ' + err.message, 500);
  }
};

exports.getExchangeDetail = async (req, res) => {
  try {
    const exchange = await ExchangeRequest.findOne(buildIdQuery(req.params.id));
    if (!exchange) {
      return sendError(res, 'Không tìm thấy yêu cầu trao đổi.', 404);
    }

    if (!isParticipant(exchange, req.user.id) && req.user.role !== 'admin') {
      return sendError(res, 'Bạn không có quyền xem yêu cầu trao đổi này.', 403);
    }

    const [meetups, reviews] = await Promise.all([
      Meetup.find({ exchange_id: exchange.id }).sort({ createdAt: -1 }),
      Review.find({ exchange_id: exchange.id }).sort({ createdAt: -1 })
    ]);

    return sendSuccess(res, { exchange, meetups, reviews }, 'Tải chi tiết trao đổi thành công.');
  } catch (err) {
    return sendError(res, 'Lỗi tải chi tiết trao đổi: ' + err.message, 500);
  }
};

exports.createExchange = async (req, res) => {
  try {
    const { post_id, offered_post_id, note } = req.body || {};
    const requesterId = req.user.id;

    if (!post_id) {
      return sendError(res, 'Thiếu mã tin đăng muốn trao đổi.', 400);
    }

    const post = await Post.findOne(buildIdQuery(post_id));
    if (!post) {
      return sendError(res, 'Không tìm thấy tin đăng.', 404);
    }
    if (post.status !== 'active') {
      return sendError(res, 'Món đồ này hiện không còn mở để nhận đề nghị mới.', 400);
    }
    if (post.seller_id === requesterId) {
      return sendError(res, 'Bạn không thể gửi đề nghị trao đổi cho tin đăng của chính mình.', 400);
    }

    const resolvedPostId = post.id || post._id.toString();
    const existingOpen = await ExchangeRequest.findOne({
      post_id: resolvedPostId,
      requester_id: requesterId,
      status: { $in: ['pending', ...ACTIVE_LOCKED_STATUSES] }
    });
    if (existingOpen) {
      return sendError(res, 'Bạn đã gửi đề nghị đang chờ xử lý cho món đồ này.', 400);
    }

    let offeredPostTitle = '';
    let resolvedOfferedId = '';
    if (offered_post_id) {
      const offered = await Post.findOne(buildIdQuery(offered_post_id));
      if (!offered || offered.seller_id !== requesterId) {
        return sendError(res, 'Món đồ dùng để đổi không hợp lệ hoặc không thuộc quyền sở hữu của bạn.', 400);
      }
      if (offered.status !== 'active') {
        return sendError(res, 'Món đồ bạn chọn để đổi hiện không ở trạng thái đang mở.', 400);
      }
      resolvedOfferedId = offered.id || offered._id.toString();
      offeredPostTitle = offered.title;
    }

    const requester = await User.findOne(buildIdQuery(requesterId));
    const exchange = await ExchangeRequest.create({
      id: 'ex-' + Date.now(),
      post_id: resolvedPostId,
      post_title: post.title,
      post_image: post.image || '',
      trade_type: post.trade_type || 'give',
      reference_price: post.reference_price || post.price || 0,
      owner_id: post.seller_id,
      owner_name: post.seller_name || 'Thành viên ReMarket',
      requester_id: requesterId,
      requester_name: requester ? requester.full_name : 'Thành viên ReMarket',
      offered_post_id: resolvedOfferedId,
      offered_post_title: offeredPostTitle,
      note: String(note || '').trim().slice(0, 500),
      status: 'pending'
    });

    return sendSuccess(res, exchange, 'Đã gửi đề nghị trao đổi tới chủ món đồ!', 201);
  } catch (err) {
    return sendError(res, 'Lỗi tạo đề nghị trao đổi: ' + err.message, 500);
  }
};

exports.acceptExchange = async (req, res) => {
  try {
    const exchange = await ExchangeRequest.findOne(buildIdQuery(req.params.id));
    if (!exchange) return sendError(res, 'Không tìm thấy yêu cầu trao đổi.', 404);
    if (exchange.owner_id !== req.user.id) {
      return sendError(res, 'Chỉ chủ món đồ mới có quyền chấp nhận đề nghị.', 403);
    }
    if (exchange.status !== 'pending') {
      return sendError(res, 'Chỉ có thể chấp nhận đề nghị đang chờ xử lý.', 400);
    }

    // Khóa tin đăng atomically chống 2 người cùng được chốt 1 món đồ
    const reserved = await reservePostAtomically(exchange.post_id);
    if (!reserved) {
      return sendError(res, 'Món đồ này hiện đã được giữ hẹn cho một người khác.', 409);
    }

    exchange.status = 'accepted';
    await exchange.save();

    return sendSuccess(res, exchange, 'Đã chấp nhận đề nghị! Hai bên có thể hẹn lịch gặp trực tiếp.');
  } catch (err) {
    return sendError(res, 'Lỗi chấp nhận đề nghị: ' + err.message, 500);
  }
};

exports.rejectExchange = async (req, res) => {
  try {
    const exchange = await ExchangeRequest.findOne(buildIdQuery(req.params.id));
    if (!exchange) return sendError(res, 'Không tìm thấy yêu cầu trao đổi.', 404);
    if (exchange.owner_id !== req.user.id) {
      return sendError(res, 'Chỉ chủ món đồ mới có quyền từ chối đề nghị.', 403);
    }
    if (exchange.status !== 'pending') {
      return sendError(res, 'Chỉ có thể từ chối đề nghị đang chờ xử lý.', 400);
    }

    exchange.status = 'rejected';
    exchange.cancel_reason = String(req.body?.reason || '').trim().slice(0, 300);
    await exchange.save();

    return sendSuccess(res, exchange, 'Đã từ chối đề nghị trao đổi.');
  } catch (err) {
    return sendError(res, 'Lỗi từ chối đề nghị: ' + err.message, 500);
  }
};

exports.cancelExchange = async (req, res) => {
  try {
    const exchange = await ExchangeRequest.findOne(buildIdQuery(req.params.id));
    if (!exchange) return sendError(res, 'Không tìm thấy yêu cầu trao đổi.', 404);
    if (!isParticipant(exchange, req.user.id)) {
      return sendError(res, 'Bạn không có quyền hủy yêu cầu trao đổi này.', 403);
    }
    if (['completed', 'rejected', 'cancelled'].includes(exchange.status)) {
      return sendError(res, 'Yêu cầu trao đổi đã kết thúc trước đó.', 400);
    }

    const wasLocked = ACTIVE_LOCKED_STATUSES.includes(exchange.status);
    exchange.status = 'cancelled';
    exchange.cancel_reason = String(req.body?.reason || '').trim().slice(0, 300);
    await exchange.save();

    if (wasLocked) {
      await releasePostIfReserved(exchange.post_id);
      await Meetup.updateMany(
        { exchange_id: exchange.id, status: { $in: ['proposed', 'confirmed', 'rescheduled'] } },
        { $set: { status: 'cancelled' } }
      );
    }

    return sendSuccess(res, exchange, 'Đã hủy yêu cầu trao đổi. Món đồ đã mở lại cho cộng đồng.');
  } catch (err) {
    return sendError(res, 'Lỗi hủy đề nghị: ' + err.message, 500);
  }
};

exports.confirmHandover = async (req, res) => {
  try {
    const exchange = await ExchangeRequest.findOne(buildIdQuery(req.params.id));
    if (!exchange) return sendError(res, 'Không tìm thấy yêu cầu trao đổi.', 404);

    const { exchange: updated, justCompleted } = await confirmHandover(exchange, req.user.id);
    const msg = justCompleted
      ? 'Hai bên đã xác nhận hoàn tất trao đổi trực tiếp! (+15 Điểm Eco). Hãy đánh giá uy tín đối tác.'
      : 'Đã ghi nhận xác nhận bàn giao của bạn. Đang chờ bên còn lại xác nhận.';

    return sendSuccess(res, updated, msg);
  } catch (err) {
    return sendError(res, err.message || 'Lỗi xác nhận bàn giao.', err.status || 500);
  }
};
