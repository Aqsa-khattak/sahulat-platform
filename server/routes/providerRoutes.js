const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const {
  applyProvider,
  getPendingProviders,
  verifyProvider,
  getVerifiedProviders,
} = require('../controllers/providerController');

router.get('/verified', getVerifiedProviders);
router.post('/apply', protect, authorizeRoles('Provider'), upload.array('documents', 5), applyProvider);
router.get('/pending', protect, authorizeRoles('Admin'), getPendingProviders);
router.patch('/:id/verify', protect, authorizeRoles('Admin'), verifyProvider);

module.exports = router;