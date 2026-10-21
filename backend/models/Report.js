const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    target_id: { type: String, required: true, index: true },
    target_title: { type: String, default: '' },
    target_seller: { type: String, default: '' },
    reported_by: { type: String, default: 'Thành viên ReMarket' },
    violation_type: { type: String, default: 'rules' },
    reason: { type: String, required: true },
    severity: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: { type: String, enum: ['pending', 'dismissed', 'resolved'], default: 'pending', index: true },
    created_at: { type: String, default: '' }
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Report', ReportSchema);
