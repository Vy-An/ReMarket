const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    icon: { type: String, default: 'fa-tag' },
    co2_quota: { type: Number, default: 10 },
    status: { type: String, enum: ['active', 'hidden'], default: 'active' }
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Category', CategorySchema);
