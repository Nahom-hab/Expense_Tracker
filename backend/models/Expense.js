const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [3, 'Description must be at least 3 characters long'],
      maxlength: [150, 'Description cannot exceed 150 characters'],
      trim: true,
    },

    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be at least 0.01']
    },

    date: {
      type: Date,
      required: true,
      default: Date.now,
    },

    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: [
          'Food',
          'Transport',
          'Entertainment',
          'Utilities',
          'Healthcare',
          'Shopping',
          'Education',
          'Other',
        ],
        message: '{VALUE} is not a valid category',
      },
    },

    paymentMethod: {
      type: String,
      enum: ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Other'],
      default: 'Cash',
    },

    recurring: {
      type: Boolean,
      default: false,
    },

    notes: {
      type: String,
      maxlength: [300, 'Notes cannot exceed 300 characters'],
      trim: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // Faster queries by user
    },
  },
  { timestamps: true }
);

// 📌 Virtual field: calculates the year-month for grouping
expenseSchema.virtual('month').get(function () {
  return this.date ? `${this.date.getFullYear()}-${this.date.getMonth() + 1}` : '';
});

// 📌 Index for performance on frequent queries
expenseSchema.index({ category: 1, date: -1 });
expenseSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
