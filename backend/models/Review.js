const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    exchange_id: { type: String, required: true, index: true },
    from_user_id: { type: String, required: true, index: true },
    from_user_name: { type: String, default: '' },
    to_user_id: { type: String, required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    tags: { type: [String], default: [] },
    comment: { type: String, default: '', maxlength: 500 }
  },
  { timestamps: true, versionKey: false }
);

ReviewSchema.index({ exchange_id: 1, from_user_id: 1 }, { unique: true });

module.exports = mongoose.model('Review', ReviewSchema);
