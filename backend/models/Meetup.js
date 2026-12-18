const mongoose = require('mongoose');

const MeetupSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    exchange_id: { type: String, required: true, index: true },
    proposed_by: { type: String, required: true },
    proposed_by_name: { type: String, default: '' },
    location_name: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    scheduled_at: { type: String, required: true },
    note: { type: String, default: '', maxlength: 400 },
    status: {
      type: String,
      enum: ['proposed', 'confirmed', 'rescheduled', 'cancelled', 'no_show_reported'],
      default: 'proposed',
      index: true
    },
    confirmed_by: { type: String, default: '' },
    no_show_reported_by: { type: String, default: '' },
    no_show_target_id: { type: String, default: '' }
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Meetup', MeetupSchema);
