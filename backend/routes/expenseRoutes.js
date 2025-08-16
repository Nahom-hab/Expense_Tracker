const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const authMiddleware = require('../middleware/authMiddleware');

// Add expense
router.post('/', authMiddleware, expenseController.addExpense);

// Get expenses (optional filters: category, startDate, endDate)
router.get('/', authMiddleware, expenseController.getExpenses);

// Update expense
router.put('/:id', authMiddleware, expenseController.updateExpense);

// Delete expense
router.delete('/:id', authMiddleware, expenseController.deleteExpense);

router.get('/get/dashboardStats', authMiddleware, expenseController.getDashboardStats);




module.exports = router;
