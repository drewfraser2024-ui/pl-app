const express = require('express');
const router = express.Router();
const { calculatePL } = require('../services/pl-calculator.service');

router.post('/recalculate', (req, res, next) => {
  try {
    const { transactions } = req.body;
    if (!transactions || !Array.isArray(transactions)) {
      return res.status(400).json({ error: 'Invalid transactions array' });
    }
    const plStatement = calculatePL(transactions);
    res.json({ success: true, data: { plStatement } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
