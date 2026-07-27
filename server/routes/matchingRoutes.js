const express = require('express');
const router = express.Router();
const {
  generateMatches,
  getMyMatches,
  updateMatchStatus
} = require('../controllers/matchingController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/generate', protect, authorize('startup'), generateMatches);
router.get('/me', protect, authorize('startup'), getMyMatches);
router.put('/:id', protect, authorize('startup'), updateMatchStatus);

module.exports = router;
