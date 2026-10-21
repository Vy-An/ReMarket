const mongoose = require('mongoose');

const FavoriteSchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true, index: true },
    post_id: { type: String, required: true, index: true }
  },
  { timestamps: true, versionKey: false }
);

FavoriteSchema.index({ user_id: 1, post_id: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', FavoriteSchema);
