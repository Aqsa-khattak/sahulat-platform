const mongoose = require('mongoose');
const User = require('../models/User');
const { Booking } = require('../models/Booking');
const Transaction = require('../models/Transaction');

// POST /api/wallet/pay
const payWithWallet = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const { bookingId } = req.body;
    const idempotencyKey = req.headers['idempotency-key'] || req.body.idempotencyKey;

    if (!idempotencyKey) {
      return res.status(400).json({ message: 'Idempotency-Key header is required' });
    }

    if (!bookingId) {
      return res.status(400).json({ message: 'bookingId is required' });
    }

    // Agar same idempotencyKey se pehle transaction ho chuki hai to dubara charge mat karo
    const existingTx = await Transaction.findOne({ idempotencyKey });
    if (existingTx) {
      const user = await User.findById(req.user._id).select('walletBalance name email');
      return res.status(200).json({
        message: 'Payment already processed (idempotent replay)',
        idempotentReplay: true,
        receipt: existingTx,
        walletBalance: user?.walletBalance,
      });
    }

    let receiptResult;
    let updatedBalance;

    await session.withTransaction(async () => {
      const booking = await Booking.findById(bookingId).session(session);
      if (!booking) {
        throw { status: 404, message: 'Booking not found' };
      }

      if (String(booking.customer) !== String(req.user._id)) {
        throw { status: 403, message: 'You can only pay for your own booking' };
      }

      if (booking.isPaid) {
        throw { status: 400, message: 'Booking is already paid' };
      }

      const customer = await User.findById(req.user._id).session(session);
      if (!customer || customer.walletBalance < booking.amount) {
        throw { status: 400, message: 'Insufficient Sahulat Wallet balance' };
      }

      customer.walletBalance -= booking.amount;
      await customer.save({ session });

      const receiptNumber = `RCPT-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

      booking.isPaid = true;
      booking.paymentRef = receiptNumber;
      await booking.save({ session });

      const [tx] = await Transaction.create(
        [
          {
            idempotencyKey,
            user: customer._id,
            booking: booking._id,
            amount: booking.amount,
            status: 'Completed',
            receiptNumber,
          },
        ],
        { session }
      );

      receiptResult = tx;
      updatedBalance = customer.walletBalance;
    });

    return res.status(201).json({
      message: 'Wallet payment successful',
      idempotentReplay: false,
      receipt: receiptResult,
      walletBalance: updatedBalance,
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    return res.status(500).json({ message: 'Wallet payment failed', error: error.message });
  } finally {
    await session.endSession();
  }
};

// GET /api/wallet/receipt/:bookingId
const getBookingReceipt = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId)
      .populate('service', 'title category price')
      .populate('customer', 'name email area')
      .populate('provider', 'name email');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const isOwner =
      String(booking.customer._id) === String(req.user._id) ||
      (booking.provider && String(booking.provider._id) === String(req.user._id)) ||
      req.user.role === 'Admin';

    if (!isOwner) {
      return res.status(403).json({ message: 'Not authorized to view this receipt' });
    }

    const transaction = await Transaction.findOne({ booking: booking._id });

    return res.status(200).json({ booking, transaction });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load receipt', error: error.message });
  }
};

module.exports = { payWithWallet, getBookingReceipt };