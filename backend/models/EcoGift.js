const mongoose = require('mongoose');

const EcoGiftSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    title: { type: String, required: true },
    cost: { type: Number, required: true },
    stock: { type: Number, default: 100 },
    icon: { type: String, default: 'fa-gift' },
    desc: { type: String, default: '' },
    status: { type: String, enum: ['active', 'hidden'], default: 'active' }
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('EcoGift', EcoGiftSchema);
