const express = require('express');
const router = express.Router();
const incomeController = require('../controllers/IncomeController');
const authMiddleware = require('../middleware/authMiddleware');

// Add income
router.post('/', authMiddleware, incomeController.addIncome);

// Get all incomes
router.get('/', authMiddleware, incomeController.getIncomes);

// Update income
router.put('/:incomeId', authMiddleware, incomeController.updateIncome);

// Delete income
router.delete('/:incomeId', authMiddleware, incomeController.deleteIncome);

module.exports = router;
