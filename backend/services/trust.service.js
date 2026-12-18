const Review = require('../models/Review');
const User = require('../models/User');
const { buildIdQuery } = require('../utils/response');

async function recalculateTrustScore(userId) {
  const reviews = await Review.find({ to_user_id: userId }).select('rating');
  const avg = reviews.length
    ? Math.round((reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length) * 10) / 10
    : 5.0;

  await User.findOneAndUpdate(buildIdQuery(userId), { $set: { trust_score: avg } });
  return avg;
}

async function rewardCompletedExchange(ownerId, requesterId) {
  await Promise.all([
    User.findOneAndUpdate(buildIdQuery(ownerId), {
      $inc: { completed_exchanges: 1, eco_points: 15 }
    }),
    User.findOneAndUpdate(buildIdQuery(requesterId), {
      $inc: { completed_exchanges: 1, eco_points: 15 }
    })
  ]);
}

async function incrementNoShow(targetUserId) {
  await User.findOneAndUpdate(buildIdQuery(targetUserId), {
    $inc: { no_show_count: 1 }
  });
}

module.exports = {
  recalculateTrustScore,
  rewardCompletedExchange,
  incrementNoShow
};
