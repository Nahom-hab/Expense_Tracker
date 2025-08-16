const Budget = require('../models/Budget');

// Create a new budget
exports.createBudget = async (req, res) => {
  try {
    const { title, description, period, categories } = req.body;

    if (!title || !period || !period.startDate || !period.endDate || !categories) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const totalAllocated = categories.reduce((sum, cat) => sum + cat.allocatedAmount, 0);

    const budget = new Budget({
      user: req.user.userId,
      title,
      description,
      period,
      categories,
      totalAllocated,
      totalSpent: 0,
      status: 'active'
    });

    await budget.save();
    res.status(201).json({ message: 'Budget created successfully', budget });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all budgets for the logged-in user
exports.getBudgets = async (req, res) => {
  try {
    const budgets = await Budget.find({ user: req.user.userId }).sort({ 'period.startDate': -1 });
    res.json(budgets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a budget
exports.updateBudget = async (req, res) => {
  try {
    const { id } = req.params;
    const budget = await Budget.findById(id);

    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    if (budget.user.toString() !== req.user.userId)
      return res.status(403).json({ message: 'Not authorized' });

    Object.assign(budget, req.body);

    if (req.body.categories) {
      budget.totalAllocated = req.body.categories.reduce((sum, cat) => sum + cat.allocatedAmount, 0);
    }

    await budget.save();
    res.json({ message: 'Budget updated successfully', budget });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a budget
exports.deleteBudget = async (req, res) => {
  try {
    const { id } = req.params;
    const budget = await Budget.findByIdAndDelete(id);

    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    if (budget.user.toString() !== req.user.userId)
      return res.status(403).json({ message: 'Not authorized' });

    res.json({ message: 'Budget deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
