const mongoose = require('mongoose');

const BOOKING_STATUSES = [
  'Requested',
  'Accepted',
  'On the way',
  'In Progress',
  'Completed',
  'Cancelled',
];

// statusHistory kabhi edit ya delete nahi honi chahiye
const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: BOOKING_STATUSES, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    trackingNumber: { type: String, unique: true, required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    area: { type: String, required: true },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'Requested',
    },
    isPaid: { type: Boolean, default: false },
    paymentRef: { type: String, default: null },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Purani statusHistory entries ko modify/remove karne se rokne ka guard
bookingSchema.pre('save', function (next) {
  if (!this.isNew && this.isModified('statusHistory')) {
    return next(new Error('Booking status history is immutable and cannot be edited'));
  }
  next();
});

module.exports = {
  Booking: mongoose.model('Booking', bookingSchema),
  BOOKING_STATUSES,
};