const express = require('express');
const router = express.Router();
const {
  submitStartup,
  getMyStartup,
  runEvaluation,
  getEvaluation,
  runProposalImprovement,
  getProposal
} = require('../controllers/startupController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/', protect, authorize('startup'), submitStartup);
router.get('/me', protect, authorize('startup'), getMyStartup);
router.post('/evaluate', protect, authorize('startup'), runEvaluation);
router.get('/evaluation', protect, authorize('startup', 'investor', 'admin'), getEvaluation);
router.post('/proposal/enhance', protect, authorize('startup'), runProposalImprovement);
router.get('/proposal', protect, authorize('startup', 'investor', 'admin'), getProposal);

module.exports = router;
