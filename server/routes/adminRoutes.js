const express = require('express');
const router = express.Router();
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { getAdminOverview } = require('../controllers/adminController');

router.get('/overview', protect, authorizeRoles('Admin'), getAdminOverview);

module.exports = router;