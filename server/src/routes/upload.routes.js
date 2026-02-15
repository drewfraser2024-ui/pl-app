const express = require('express');
const router = express.Router();
const fs = require('fs');
const { upload } = require('../middleware/upload.middleware');
const { parseFile } = require('../services/csv-parser.service');
const { parsePdf } = require('../services/pdf-parser.service');
const { categorizeTransactions } = require('../services/categorizer.service');
const { calculatePL } = require('../services/pl-calculator.service');

router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const mimeType = req.file.mimetype;
    let rawTransactions;

    if (mimeType === 'application/pdf') {
      rawTransactions = await parsePdf(filePath);
    } else {
      rawTransactions = await parseFile(filePath, mimeType);
    }

    const categorizedTransactions = categorizeTransactions(rawTransactions);
    const plStatement = calculatePL(categorizedTransactions);

    // Clean up uploaded file
    try {
      fs.unlinkSync(filePath);
    } catch (e) {
      // Ignore cleanup errors
    }

    res.json({
      success: true,
      data: {
        transactions: categorizedTransactions,
        plStatement,
      },
    });
  } catch (error) {
    // Clean up file on error too
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {}
    }
    next(error);
  }
});

module.exports = router;
