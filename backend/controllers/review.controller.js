const ExchangeRequest = require('../models/ExchangeRequest');
const Review = require('../models/Review');
const User = require('../models/User');
const { buildIdQuery, sendError, sendSuccess } = require('../utils/response');
const { isParticipant } = require('../services/exchange.service');
const { recalculateTrustScore } = require('../services/trust.service');

exports.getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ to_user_id: req.params.id }).sort({ createdAt: -1 });
    return sendSuccess(res, reviews, 'Tải đánh giá uy tín thành công.');
  } catch (err) {
    return sendError(res, 'Lỗi tải đánh giá: ' + err.message, 500);
  }
};

exports.createReview = async (req, res) => {
  try {
    const { rating, tags, comment } = req.body || {};
    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return sendError(res, 'Điểm đánh giá phải từ 1 đến 5 sao.', 400);
    }

    const exchange = await ExchangeRequest.findOne(buildIdQuery(req.params.id));
    if (!exchange) return sendError(res, 'Không tìm thấy yêu cầu trao đổi.', 404);
    if (!isParticipant(exchange, req.user.id)) {
      return sendError(res, 'Chỉ thành viên trong lượt trao đổi mới được đánh giá.', 403);
    }
    if (exchange.status !== 'completed') {
      return sendError(res, 'Chỉ có thể đánh giá sau khi hai bên xác nhận đã trao đổi hoàn tất.', 400);
    }

    const existing = await Review.findOne({ exchange_id: exchange.id, from_user_id: req.user.id });
    if (existing) {
      return sendError(res, 'Bạn đã gửi đánh giá cho lượt trao đổi này rồi.', 400);
    }

    const toUserId = exchange.owner_id === req.user.id ? exchange.requester_id : exchange.owner_id;
    const reviewer = await User.findOne(buildIdQuery(req.user.id));

    const cleanTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 6)
      : [];

    const review = await Review.create({
      id: 'rev-' + Date.now(),
      exchange_id: exchange.id,
      from_user_id: req.user.id,
      from_user_name: reviewer ? reviewer.full_name : 'Thành viên ReMarket',
      to_user_id: toUserId,
      rating: Math.round(numericRating),
      tags: cleanTags,
      comment: String(comment || '').trim().slice(0, 500)
    });

    const newScore = await recalculateTrustScore(toUserId);

    return sendSuccess(res, review, 'Cảm ơn bạn đã đánh giá uy tín đối tác!', 201, { trust_score: newScore });
  } catch (err) {
    return sendError(res, 'Lỗi gửi đánh giá: ' + err.message, 500);
  }
};
