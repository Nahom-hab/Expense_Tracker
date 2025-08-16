const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },            
  currency: {
    type: String,
    default: 'USD'
  },
  date: {
    type: Date, 
    default: Date.now
  },
  notes: {
    type: String,
    trim: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
},{timestamps:true});


module.exports = mongoose.model('Income', incomeSchema);
