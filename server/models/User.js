const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: {
      type: String,
      enum: ['Customer', 'Provider', 'Admin'],
      default: 'Customer',
    },
    area: { type: String, default: 'Karachi' },
    walletBalance: { type: Number, default: 5000 },
    providerProfile: {
      isVerified: { type: Boolean, default: false },
      status: {
        type: String,
        enum: ['unapplied', 'pending', 'verified', 'rejected'],
        default: 'unapplied',
      },
      documents: [{ type: String }],
      specialty: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);