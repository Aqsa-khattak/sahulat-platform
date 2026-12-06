const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const {
  createBooking,
  getBookings,
  updateBookingStatus,
} = require('../controllers/bookingController');

// Services list (home services, health appointments, bills, tutoring)
router.get('/services', async (_req, res) => {
  try {
    const services = await Service.find().sort({ category: 1, title: 1 });
    return res.status(200).json({ services });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load services', error: error.message });
  }
});

router.post('/', protect, authorizeRoles('Customer'), createBooking);
router.get('/', protect, authorizeRoles('Customer', 'Provider', 'Admin'), getBookings);
router.patch('/:id/status', protect, authorizeRoles('Customer', 'Provider', 'Admin'), updateBookingStatus);

module.exports = router;