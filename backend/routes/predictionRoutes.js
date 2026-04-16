const express = require('express');
const { getPrediction, getHistory, deleteHistoryItem, clearHistory } = require('../controllers/predictionController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect);
router.post('/predict', getPrediction);
router.get('/history', getHistory);

// Re-ordered to ensure clear-history is checked before specific history id
router.delete('/clear-history', clearHistory);
router.delete('/history/:id', deleteHistoryItem);

module.exports = router;
