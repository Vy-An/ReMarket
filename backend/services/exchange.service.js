const ExchangeRequest = require('../models/ExchangeRequest');
const Post = require('../models/Post');
const { buildIdQuery } = require('../utils/response');
const { rewardCompletedExchange } = require('./trust.service');

const ACTIVE_LOCKED_STATUSES = ['accepted', 'meetup_scheduled', 'owner_confirmed', 'requester_confirmed'];

function isParticipant(exchange, userId) {
  return exchange.owner_id === userId || exchange.requester_id === userId;
}

async function reservePostAtomically(postId) {
  const query = { ...buildIdQuery(postId), status: 'active' };
  const reserved = await Post.findOneAndUpdate(
    query,
    { $set: { status: 'reserved' } },
    { returnDocument: 'after' }
  );
  return reserved;
}

async function releasePostIfReserved(postId) {
  const query = { ...buildIdQuery(postId), status: 'reserved' };
  await Post.findOneAndUpdate(query, { $set: { status: 'active' } });
}

async function markPostExchanged(postId) {
  await Post.findOneAndUpdate(buildIdQuery(postId), {
    $set: { status: 'exchanged' },
    $inc: { exchanges_count: 1 }
  });
}

async function confirmHandover(exchange, actorId) {
  const allowedStates = ['accepted', 'meetup_scheduled', 'owner_confirmed', 'requester_confirmed'];
  if (!allowedStates.includes(exchange.status)) {
    const err = new Error('Trạng thái hiện tại không thể xác nhận bàn giao.');
    err.status = 400;
    throw err;
  }

  const isOwner = exchange.owner_id === actorId;
  const isRequester = exchange.requester_id === actorId;
  if (!isOwner && !isRequester) {
    const err = new Error('Bạn không phải thành viên của lượt trao đổi này.');
    err.status = 403;
    throw err;
  }

  const now = new Date();
  if (isOwner && !exchange.owner_confirmed_at) {
    exchange.owner_confirmed_at = now;
  }
  if (isRequester && !exchange.requester_confirmed_at) {
    exchange.requester_confirmed_at = now;
  }

  let justCompleted = false;
  if (exchange.owner_confirmed_at && exchange.requester_confirmed_at) {
    exchange.status = 'completed';
    exchange.completed_at = now;
    justCompleted = true;
  } else if (exchange.owner_confirmed_at) {
    exchange.status = 'owner_confirmed';
  } else if (exchange.requester_confirmed_at) {
    exchange.status = 'requester_confirmed';
  }

  await exchange.save();

  if (justCompleted) {
    await markPostExchanged(exchange.post_id);
    if (exchange.offered_post_id) {
      await markPostExchanged(exchange.offered_post_id);
    }
    await rewardCompletedExchange(exchange.owner_id, exchange.requester_id);
  }

  return { exchange, justCompleted };
}

async function hasConflictingActiveExchange(postId, excludeId = '') {
  const filter = {
    post_id: postId,
    status: { $in: ACTIVE_LOCKED_STATUSES }
  };
  if (excludeId) filter.id = { $ne: excludeId };
  const found = await ExchangeRequest.findOne(filter).select('id');
  return Boolean(found);
}

module.exports = {
  ACTIVE_LOCKED_STATUSES,
  isParticipant,
  reservePostAtomically,
  releasePostIfReserved,
  markPostExchanged,
  confirmHandover,
  hasConflictingActiveExchange
};
