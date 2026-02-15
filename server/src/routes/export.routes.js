const express = require('express');
const router = express.Router();
const { generatePLExcel } = require('../services/excel-export.service');

router.post('/excel', async (req, res, next) => {
  try {
    const { transactions, plStatement } = req.body;

    if (!transactions || !plStatement) {
      return res.status(400).json({ error: 'Missing transaction or P&L data' });
    }

    const workbook = await generatePLExcel(plStatement, transactions);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="PL-Statement.xlsx"'
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
