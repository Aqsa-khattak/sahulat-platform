const express = require('express');
const router = express.Router();
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { payWithWallet, getBookingReceipt } = require('../controllers/walletController');

router.post('/pay', protect, authorizeRoles('Customer'), payWithWallet);
router.get('/receipt/:bookingId', protect, authorizeRoles('Customer', 'Provider', 'Admin'), getBookingReceipt);

module.exports = router;