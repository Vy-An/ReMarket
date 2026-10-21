const mongoose = require('mongoose');

const EcoExchangeSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    user_id: { type: String, required: true, index: true },
    user_name: { type: String, default: '' },
    gift_id: { type: String, required: true },
    gift_title: { type: String, required: true },
    cost: { type: Number, required: true },
    status: { type: String, default: 'Hoàn tất' },
    time: { type: String, default: '' }
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('EcoExchange', EcoExchangeSchema);
