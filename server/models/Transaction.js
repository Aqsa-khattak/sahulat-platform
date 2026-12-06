const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    idempotencyKey: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['Completed', 'Failed'], default: 'Completed' },
    receiptNumber: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);