const mongoose = require('mongoose');

const ExchangeRequestSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    post_id: { type: String, required: true, index: true },
    post_title: { type: String, default: '' },
    post_image: { type: String, default: '' },
    trade_type: { type: String, enum: ['give', 'trade', 'sell'], default: 'give' },
    reference_price: { type: Number, default: 0 },
    owner_id: { type: String, required: true, index: true },
    owner_name: { type: String, default: '' },
    requester_id: { type: String, required: true, index: true },
    requester_name: { type: String, default: '' },
    offered_post_id: { type: String, default: '' },
    offered_post_title: { type: String, default: '' },
    note: { type: String, default: '', maxlength: 500 },
    status: {
      type: String,
      enum: [
        'pending',
        'accepted',
        'rejected',
        'cancelled',
        'meetup_scheduled',
        'owner_confirmed',
        'requester_confirmed',
        'completed'
      ],
      default: 'pending',
      index: true
    },
    owner_confirmed_at: { type: Date, default: null },
    requester_confirmed_at: { type: Date, default: null },
    completed_at: { type: Date, default: null },
    cancel_reason: { type: String, default: '' }
  },
  { timestamps: true, versionKey: false }
);

ExchangeRequestSchema.index({ post_id: 1, requester_id: 1, status: 1 });

module.exports = mongoose.model('ExchangeRequest', ExchangeRequestSchema);
