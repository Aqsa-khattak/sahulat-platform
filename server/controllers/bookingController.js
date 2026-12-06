const { Booking, BOOKING_STATUSES } = require('../models/Booking');
const Service = require('../models/Service');
const Notification = require('../models/Notification');

// SH-2026-0001 format mein tracking number generate karta hai
const generateTrackingNumber = async () => {
  const year = new Date().getFullYear();
  const count = await Booking.countDocuments();
  const nextNum = String(count + 1).padStart(4, '0');
  return `SH-${year}-${nextNum}`;
};

// POST /api/bookings (Customer creates booking)
const createBooking = async (req, res) => {
  try {
    const { serviceId, area, providerId } = req.body;

    if (!serviceId || !area) {
      return res.status(400).json({ message: 'Service and area are required' });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    const trackingNumber = await generateTrackingNumber();

    const booking = await Booking.create({
      trackingNumber,
      customer: req.user._id,
      provider: providerId || null,
      service: service._id,
      area,
      amount: service.price,
      status: 'Requested',
      statusHistory: [
        {
          status: 'Requested',
          changedBy: req.user._id,
          note: 'Booking created by customer',
          timestamp: new Date(),
        },
      ],
    });

    const populated = await booking.populate('service customer provider', 'title category price name email area');

    // Providers ko real-time alert + DB notification
    const io = req.app.get('io');
    const notif = await Notification.create({
      recipient: providerId || req.user._id,
      title: 'New Booking Request',
      message: `New booking ${trackingNumber} (${service.title}) in ${area}`,
      bookingId: booking._id,
    });

    if (io) {
      if (providerId) {
        io.to(`user:${providerId}`).emit('booking:new_job', populated);
        io.to(`user:${providerId}`).emit('notification:new', notif);
      } else {
        io.to('role:Provider').emit('booking:new_job', populated);
      }
    }

    return res.status(201).json({ booking: populated });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create booking', error: error.message });
  }
};

// GET /api/bookings (Role & ownership filtered)
const getBookings = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'Customer') {
      filter = { customer: req.user._id };
    } else if (req.user.role === 'Provider') {
      // Provider apni assigned bookings ya unassigned 'Requested' jobs dekh sakta hai
      filter = {
        $or: [{ provider: req.user._id }, { provider: null, status: 'Requested' }],
      };
    }
    // Admin sab bookings dekh sakta hai

    const bookings = await Booking.find(filter)
      .populate('service', 'title category price')
      .populate('customer', 'name email area')
      .populate('provider', 'name email area providerProfile')
      .sort({ createdAt: -1 });

    return res.status(200).json({ bookings });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch bookings', error: error.message });
  }
};

// PATCH /api/bookings/:id/status (Provider ya Customer cancel; history append-only)
const updateBookingStatus = async (req, res) => {
  try {
    const { status, note = '' } = req.body;

    if (!BOOKING_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Ownership & role checks
    if (req.user.role === 'Customer') {
      if (String(booking.customer) !== String(req.user._id)) {
        return res.status(403).json({ message: 'Not owner of this booking' });
      }
      if (status !== 'Cancelled') {
        return res.status(403).json({ message: 'Customers can only cancel bookings' });
      }
    } else if (req.user.role === 'Provider') {
      if (booking.provider && String(booking.provider) !== String(req.user._id)) {
        return res.status(403).json({ message: 'Assigned to another provider' });
      }
      if (!booking.provider && status === 'Accepted') {
        booking.provider = req.user._id;
      }
    } else if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Unauthorized role' });
    }

    booking.status = status;
    // Naya status history array mein push hota hai; purani entries kabhi edit nahi hotin
    booking.statusHistory.push({
      status,
      changedBy: req.user._id,
      note: note || `Status updated to ${status}`,
      timestamp: new Date(),
    });

    await booking.save();

    const populated = await booking.populate('service customer provider', 'title category price name email area');

    // Customer aur Provider ko live socket update + notification
    const notif = await Notification.create({
      recipient: booking.customer,
      title: `Booking ${booking.trackingNumber} Update`,
      message: `Status changed to ${status}`,
      bookingId: booking._id,
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${booking.customer}`).emit('booking:status_updated', populated);
      io.to(`user:${booking.customer}`).emit('notification:new', notif);
      if (booking.provider) {
        io.to(`user:${booking.provider}`).emit('booking:status_updated', populated);
      }
    }

    return res.status(200).json({ booking: populated });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update status', error: error.message });
  }
};

module.exports = { createBooking, getBookings, updateBookingStatus };