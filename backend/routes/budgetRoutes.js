const express = require('express');
const router = express.Router();
const budgetController = require('../controllers/budgetController');
const authenticate = require('../middleware/authMiddleware');

// Create a new budget
router.post('/', authenticate, budgetController.createBudget);

// Get all budgets
router.get('/', authenticate, budgetController.getBudgets);

// Update a budget
router.put('/:id', authenticate, budgetController.updateBudget);

// Delete a budget
router.delete('/:id', authenticate, budgetController.deleteBudget);

module.exports = router;
