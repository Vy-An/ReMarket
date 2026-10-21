const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    user_id: { type: String, required: true, index: true },
    user_name: { type: String, default: '' },
    type: { type: String, enum: ['deposit', 'withdraw', 'vip_post', 'trade_escrow'], required: true },
    type_name: { type: String, default: '' },
    amount: { type: Number, required: true },
    method: { type: String, default: 'Ví ReMarket' },
    bank_info: { type: String, default: '' },
    status: { type: String, enum: ['completed', 'pending', 'rejected'], default: 'completed', index: true },
    created_at: { type: String, default: '' }
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Transaction', TransactionSchema);
