const Income = require('../models/Income');

// Add new income
exports.addIncome = async (req, res) => {
  try {
    const { type, amount, currency, date, notes } = req.body;

    if (!type || !amount) {
      return res.status(400).json({ message: 'Type and amount are required' });
    }

    const income = new Income({
      type,
      amount,
      currency,
      date,
      notes,
      user: req.user.userId
    });

    await income.save();
    res.status(201).json({ message: 'Income added successfully', income });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all incomes for logged-in user
exports.getIncomes = async (req, res) => {
  try {
    const incomes = await Income.find({ user: req.user.userId });
    res.json(incomes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update an income entry
exports.updateIncome = async (req, res) => {
  try {
    const { incomeId } = req.params;

    const income = await Income.findOne({ _id: incomeId, user: req.user.userId });
    if (!income) return res.status(404).json({ message: 'Income not found' });

    Object.assign(income, req.body);
    await income.save();

    res.json({ message: 'Income updated successfully', income });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete an income entry
exports.deleteIncome = async (req, res) => {
  try {
    const { incomeId } = req.params;

    const income = await Income.findOneAndDelete({ _id: incomeId, user: req.user.userId });
    if (!income) return res.status(404).json({ message: 'Income not found' });

    res.json({ message: 'Income deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
