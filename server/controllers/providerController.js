const User = require('../models/User');
const Notification = require('../models/Notification');

// POST /api/providers/apply (Provider documents upload)
const applyProvider = async (req, res) => {
  try {
    const docPaths = (req.files || []).map((file) => `/uploads/${file.filename}`);

    if (docPaths.length === 0) {
      return res.status(400).json({ message: 'Please upload at least one verification document' });
    }

    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'Provider') {
      return res.status(403).json({ message: 'Only Provider accounts can submit verification docs' });
    }

    user.providerProfile = {
      ...user.providerProfile?.toObject(),
      specialty: req.body.specialty || user.providerProfile?.specialty || 'Home Service',
      documents: [...(user.providerProfile?.documents || []), ...docPaths],
      status: 'pending',
      isVerified: false,
    };

    await user.save();

    return res.status(200).json({
      message: 'Documents uploaded. Application is pending admin review.',
      providerProfile: user.providerProfile,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to submit provider application', error: error.message });
  }
};

// GET /api/providers/pending (Admin only)
const getPendingProviders = async (_req, res) => {
  try {
    const providers = await User.find({
      role: 'Provider',
      'providerProfile.status': { $in: ['pending', 'verified', 'rejected'] },
    }).select('-password');

    return res.status(200).json({ providers });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch providers', error: error.message });
  }
};

// PATCH /api/providers/:id/verify (Admin only: approve ya reject)
const verifyProvider = async (req, res) => {
  try {
    const { decision } = req.body; // 'verified' ya 'rejected'
    if (!['verified', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Decision must be "verified" or "rejected"' });
    }

    const provider = await User.findById(req.params.id);
    if (!provider || provider.role !== 'Provider') {
      return res.status(404).json({ message: 'Provider not found' });
    }

    provider.providerProfile.status = decision;
    provider.providerProfile.isVerified = decision === 'verified';
    await provider.save();

    const notif = await Notification.create({
      recipient: provider._id,
      title: decision === 'verified' ? 'Provider Verified' : 'Application Rejected',
      message:
        decision === 'verified'
          ? 'Mubarak! Aapka provider account verify ho gaya hai aur Verified badge active hai.'
          : 'Aapki provider verification application reject kar di gayi hai.',
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${provider._id}`).emit('notification:new', notif);
    }

    return res.status(200).json({
      message: `Provider ${decision}`,
      provider: {
        _id: provider._id,
        name: provider.name,
        providerProfile: provider.providerProfile,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Verification update failed', error: error.message });
  }
};

// GET /api/providers/verified (Public/Authenticated list with Verified badge info)
const getVerifiedProviders = async (_req, res) => {
  try {
    const providers = await User.find({
      role: 'Provider',
      'providerProfile.isVerified': true,
    }).select('name area providerProfile');

    return res.status(200).json({ providers });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load verified providers', error: error.message });
  }
};

module.exports = {
  applyProvider,
  getPendingProviders,
  verifyProvider,
  getVerifiedProviders,
};