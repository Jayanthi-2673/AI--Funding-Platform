const express = require('express');
const router = express.Router();
const {
  getInvestorProfile,
  getStartupsForInvestor,
  getStartupDetailsForInvestor
} = require('../controllers/investorController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/profile', protect, authorize('investor'), getInvestorProfile);
router.get('/startups', protect, authorize('investor', 'admin'), getStartupsForInvestor);
router.get('/startups/:id', protect, authorize('investor', 'admin'), getStartupDetailsForInvestor);

module.exports = router;
