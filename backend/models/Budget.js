const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },

  period: {
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true }
  },

  categories: [
    {
      name: { type: String, required: true, trim: true },
      allocatedAmount: { type: Number, required: true, min: 0 },
      spentAmount: { type: Number, default: 0, min: 0 },
      warning: { type: Boolean, default: false } // ⚠️ Warning if overspent
    }
  ],

  totalAllocated: { type: Number, required: true, min: 0 },
  totalSpent: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['active', 'completed', 'overdue'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

// ⚡ Method to update spent amounts based on expenses
budgetSchema.methods.updateSpent = async function (expenses) {
  let totalSpent = 0;

  this.categories.forEach(cat => {
    // Sum expenses for this category
    const catSpent = expenses
      .filter(exp => exp.category === cat.name)
      .reduce((sum, exp) => sum + exp.amount, 0);

    cat.spentAmount = catSpent;
    cat.warning = catSpent > cat.allocatedAmount;
    totalSpent += catSpent;
  });

  this.totalSpent = totalSpent;
  this.status = this.totalSpent > this.totalAllocated ? 'overdue' : this.status;

  await this.save();
};

module.exports = mongoose.model('Budget', budgetSchema);
