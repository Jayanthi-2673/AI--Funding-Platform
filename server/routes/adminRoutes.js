const express = require('express');
const router = express.Router();
const {
  getStats,
  getUsers,
  createScheme,
  createIncubator
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/stats', protect, authorize('admin'), getStats);
router.get('/users', protect, authorize('admin'), getUsers);
router.post('/schemes', protect, authorize('admin', 'government'), createScheme);
router.post('/incubators', protect, authorize('admin', 'incubator'), createIncubator);

module.exports = router;
