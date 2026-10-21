const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema(
  {
    sender_id: { type: String, required: true },
    sender_name: { type: String, default: '' },
    content: { type: String, required: true },
    time: { type: String, default: '' },
    is_mine: { type: Boolean, default: false }
  },
  { _id: false }
);

const ConversationSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    post_id: { type: String, default: '' },
    post_title: { type: String, default: '' },
    post_image: { type: String, default: '' },
    post_price: { type: Number, default: 0 },
    buyer_id: { type: String, required: true, index: true },
    buyer_name: { type: String, default: '' },
    seller_id: { type: String, required: true, index: true },
    seller_name: { type: String, default: '' },
    messages: [MessageSchema]
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Conversation', ConversationSchema);
