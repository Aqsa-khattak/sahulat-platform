const { Booking } = require('../models/Booking');
const Transaction = require('../models/Transaction');

// GET /api/admin/overview?status=&category=&area=&q=
const getAdminOverview = async (req, res) => {
  try {
    const { status, category, area, q } = req.query;

    const allBookings = await Booking.find()
      .populate('service', 'title category price')
      .populate('customer', 'name email area')
      .populate('provider', 'name email area')
      .sort({ createdAt: -1 });

    // Breakdown by status
    const byStatus = {};
    for (const b of allBookings) {
      byStatus[b.status] = (byStatus[b.status] || 0) + 1;
    }

    // Breakdown by category
    const byCategory = {};
    for (const b of allBookings) {
      const cat = b.service?.category || 'Uncategorized';
      byCategory[cat] = (byCategory[cat] || 0) + 1;
    }

    // Breakdown by area
    const byArea = {};
    for (const b of allBookings) {
      const loc = b.area || 'Unknown';
      byArea[loc] = (byArea[loc] || 0) + 1;
    }

    // Simulated revenue from completed transactions
    const transactions = await Transaction.find({ status: 'Completed' });
    const simulatedRevenue = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);

    // Search & filters on bookings list
    const filteredBookings = allBookings.filter((b) => {
      if (status && status !== 'All' && b.status !== status) return false;
      if (category && category !== 'All' && b.service?.category !== category) return false;
      if (area && area !== 'All' && b.area.toLowerCase() !== area.toLowerCase()) return false;
      if (q && q.trim()) {
        const needle = q.toLowerCase();
        const matchTracking = b.trackingNumber?.toLowerCase().includes(needle);
        const matchCustomer = b.customer?.name?.toLowerCase().includes(needle);
        const matchService = b.service?.title?.toLowerCase().includes(needle);
        if (!matchTracking && !matchCustomer && !matchService) return false;
      }
      return true;
    });

    return res.status(200).json({
      stats: {
        totalBookings: allBookings.length,
        simulatedRevenue,
        byStatus,
        byCategory,
        byArea,
      },
      bookings: filteredBookings,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load admin overview', error: error.message });
  }
};

module.exports = { getAdminOverview };