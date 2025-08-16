const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const mongoose=require('mongoose');



// Example after adding a new expense
exports.addExpense = async (req, res) => {
  try {
    const { description, amount, category, date } = req.body;
    const expense = new Expense({
      description,
      amount: parseFloat(amount),
      category,
      date,
      userId: req.user.userId
    });
    await expense.save();

    // Update related budgets
    const budgets = await Budget.find({
      user: req.user.userId,
      'categories.name': category,
      'period.startDate': { $lte: date },
      'period.endDate': { $gte: date }
    });

    for (const budget of budgets) {
      await budget.updateSpent(await Expense.find({
        userId: req.user.userId,
        date: { $gte: budget.period.startDate, $lte: budget.period.endDate }
      }));
    }

    res.status(201).json({ message: 'Expense added and budgets updated', expense });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all expenses for a user, with optional filters
exports.getExpenses = async (req, res) => {
  try {
    const { category, startDate, endDate } = req.query;

    let filter = { userId: req.user.userId };
    if (category) filter.category = category;
    if (startDate || endDate) filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);

    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update an expense
exports.updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const expense = await Expense.findById(id);

    if (!expense) return res.status(404).json({ message: 'Expense not found' });
    if (expense.userId.toString() !== req.user.userId)
      return res.status(403).json({ message: 'Not authorized' });

    Object.assign(expense, req.body);
    await expense.save();

    res.json({ message: 'Expense updated successfully', expense });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete an expense
exports.deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const expense = await Expense.findByIdAndDelete(id);

    if (!expense) return res.status(404).json({ message: 'Expense not found' });
    if (expense.userId.toString() !== req.user.userId)
      return res.status(403).json({ message: 'Not authorized' });

   
    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};



exports.getDashboardStats = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.userId);
    const currentDate = new Date();
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    // Run all queries in parallel
    const [totalIncome, totalExpenses, activeBudgets, overdueBudgets] = await Promise.all([
      // Total income for current month
      Income.aggregate([
        {
          $match: {
            user: userId,
            date: { $gte: startOfMonth, $lte: endOfMonth }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" }
          }
        }
      ]),
      
      // Total expenses for current month
      Expense.aggregate([
        {
          $match: {
            userId: userId,
            date: { $gte: startOfMonth, $lte: endOfMonth }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" }
          }
        }
      ]),
      
      // Active budgets count
      Budget.countDocuments({
        user: userId,
        status: 'active'
      }),
      
      // Overdue budgets count
      Budget.countDocuments({
        user: userId,
        status: 'overdue'
      })
    ]);

    // Extract values from aggregation results
    const incomeTotal = totalIncome[0]?.total || 0;
    const expensesTotal = totalExpenses[0]?.total || 0;
    const balance = incomeTotal - expensesTotal;
    
    // Calculate budget usage percentage (avoid division by zero)
    const budgetUsage = incomeTotal > 0 
      ? Math.min(Math.round((expensesTotal / incomeTotal) * 100), 100) 
      : 0;

    res.json({
      totalIncome: incomeTotal,
      totalExpenses: expensesTotal,
      balance,
      budgetUsage,
      activeBudgets,
      overdueBudgets
    });
    
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};