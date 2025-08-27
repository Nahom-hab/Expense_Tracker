import {
  FiDollarSign,
  FiFilter,
  FiSearch,
  FiPlus,
  FiTrash2,
  FiEdit,
  FiShoppingBag,
  FiActivity,
  FiWifi,
  FiHeart,
  FiBook,
  FiTruck,
  FiCreditCard,
  FiDollarSign as FiDollar,
  FiChevronDown,
  FiRefreshCw,
  FiPieChart,
  FiBarChart2,
  FiX
} from 'react-icons/fi';
import { FaPiggyBank, FaMoneyBillWave } from 'react-icons/fa';
import { GiPayMoney, GiReceiveMoney } from 'react-icons/gi';
import { MdFastfood, MdLocalGroceryStore } from 'react-icons/md';
import Layout from '../components/Layout';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { motion, AnimatePresence } from 'framer-motion';
import useCart from '../zustand/useCart';

// Category icons mapping with more vibrant colors
const categoryIcons = {
  'Food': <MdFastfood className="text-red-500" size={20} />,
  'Transport': <FiTruck className="text-blue-500" size={20} />,
  'Entertainment': <FiActivity className="text-purple-500" size={20} />,
  'Utilities': <FiWifi className="text-yellow-500" size={20} />,
  'Healthcare': <FiHeart className="text-pink-500" size={20} />,
  'Shopping': <FiShoppingBag className="text-indigo-500" size={20} />,
  'Education': <FiBook className="text-green-500" size={20} />,
  'Groceries': <MdLocalGroceryStore className="text-emerald-500" size={20} />,
  'Other': <FiDollar className="text-gray-400" size={20} />
};

// Payment method icons
const paymentMethodIcons = {
  'Cash': <FaMoneyBillWave className="text-green-500" size={16} />,
  'Credit Card': <FiCreditCard className="text-blue-500" size={16} />,
  'Debit Card': <FiCreditCard className="text-purple-500" size={16} />,
  'Bank Transfer': <GiReceiveMoney className="text-indigo-500" size={16} />,
  'Other': <GiPayMoney className="text-gray-400" size={16} />
};

// Category colors for badges
const categoryColors = {
  'Food': 'bg-red-500/10 text-red-500',
  'Transport': 'bg-blue-500/10 text-blue-500',
  'Entertainment': 'bg-purple-500/10 text-purple-500',
  'Utilities': 'bg-yellow-500/10 text-yellow-500',
  'Healthcare': 'bg-pink-500/10 text-pink-500',
  'Shopping': 'bg-indigo-500/10 text-indigo-500',
  'Education': 'bg-green-500/10 text-green-500',
  'Groceries': 'bg-emerald-500/10 text-emerald-500',
  'Other': 'bg-gray-500/10 text-gray-500'
};

const Expenses = () => {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const { isEng } = useCart();

  // Add state for editing
  const [editingExpense, setEditingExpense] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'Food',
    date: new Date(),
    paymentMethod: 'Cash',
    recurring: false,
    notes: ''
  });

  const [filters, setFilters] = useState({
    searchTerm: '',
    selectedCategory: 'All',
    startDate: null,
    endDate: null,
    sortBy: 'date-desc'
  });

  const categories = ['All', 'Food', 'Transport', 'Entertainment', 'Utilities', 'Healthcare', 'Shopping', 'Education', 'Groceries', 'Other'];
  const paymentMethods = ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Other'];

  // Fetch expenses from API
  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/expenses');
        setExpenses(response.data);
      } catch (error) {
        console.error('Error fetching expenses:', error);
        toast.error('Failed to load expenses');
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleEditInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditingExpense({
      ...editingExpense,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const handleDateChange = (date, field) => {
    setFormData({
      ...formData,
      [field]: date
    });
  };

  const handleEditDateChange = (date) => {
    setEditingExpense({
      ...editingExpense,
      date: date
    });
  };

  const handleFilterDateChange = (date, field) => {
    setFilters({
      ...filters,
      [field]: date
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.description || !formData.amount) {
      toast.error('Description and amount are required');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        ...formData,
        date: formData.date.toISOString().split('T')[0]
      };

      const response = await axios.post('/api/expenses', payload, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setExpenses([response.data.expense, ...expenses]);
      toast.success('Expense added successfully');
      setFormData({
        description: '',
        amount: '',
        category: 'Food',
        date: new Date(),
        paymentMethod: 'Cash',
        recurring: false,
        notes: ''
      });
    } catch (error) {
      console.error('Error adding expense:', error);
      toast.error('Failed to add expense');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(isEng ? 'Are you sure you want to delete this expense?' : 'ይህን ወጪ ለማስወገድ እርግጠኛ ነዎት?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/expenses/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setExpenses(expenses.filter((expense) => expense._id !== id));
      toast.success(isEng ? 'Expense deleted successfully' : 'ወጪ በተሳካ ሁኔታ ተሰርዟል');
    } catch (error) {
      console.error('Error deleting expense:', error);
      toast.error(isEng ? 'Failed to delete expense' : 'ወጪ ማስወገድ አልተቻለም');
    }
  };

  const handleEditClick = (expense) => {
    setEditingExpense({
      ...expense,
      date: new Date(expense.date)
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!editingExpense.description || !editingExpense.amount) {
      toast.error(isEng ? 'Description and amount are required' : 'መግለጫ እና መጠን ያስፈልጋል');
      return;
    }

    setIsUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        ...editingExpense,
        date: editingExpense.date.toISOString().split('T')[0]
      };

      const response = await axios.put(`/api/expenses/${editingExpense._id}`, payload, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setExpenses(expenses.map(item =>
        item._id === editingExpense._id ? response.data.expense : item
      ));
      setIsEditModalOpen(false);
      setEditingExpense(null);
      toast.success(isEng ? 'Expense updated successfully' : 'ወጪ በተሳካ ሁኔታ ተዘምኗል');
    } catch (error) {
      console.error('Error updating expense:', error);
      toast.error(isEng ? 'Failed to update expense' : 'ወጪ ማዘመን አልተቻለም');
    } finally {
      setIsUpdating(false);
    }
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingExpense(null);
  };

  const filteredExpenses = expenses.filter((expense) => {
    const matchesSearch =
      expense.description?.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      expense.notes?.toLowerCase().includes(filters.searchTerm.toLowerCase());
    const matchesCategory = filters.selectedCategory === 'All' || expense.category === filters.selectedCategory;
    const matchesDate =
      (!filters.startDate || new Date(expense.date) >= new Date(filters.startDate)) &&
      (!filters.endDate || new Date(expense.date) <= new Date(filters.endDate));
    return matchesSearch && matchesCategory && matchesDate;
  }).sort((a, b) => {
    if (filters.sortBy === 'date-asc') {
      return new Date(a.date) - new Date(b.date);
    } else if (filters.sortBy === 'amount-asc') {
      return a.amount - b.amount;
    } else if (filters.sortBy === 'amount-desc') {
      return b.amount - a.amount;
    } else {
      // Default: date-desc
      return new Date(b.date) - new Date(a.date);
    }
  });

  // Calculate total expenses
  const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  // Reset all filters
  const resetFilters = () => {
    setFilters({
      searchTerm: '',
      selectedCategory: 'All',
      startDate: null,
      endDate: null,
      sortBy: 'date-desc'
    });
  };

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row gap-6">

        <AnimatePresence>

          {isEditModalOpen && editingExpense && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                      {isEng ? 'Edit Expense' : 'ወጪ አስተካክል'}
                    </h2>
                    <button
                      onClick={closeEditModal}
                      className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg"
                    >
                      <FiX size={24} />
                    </button>
                  </div>

                  <form onSubmit={handleUpdateSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {isEng ? 'Description' : 'መግለጫ'}
                      </label>
                      <input
                        type="text"
                        name="description"
                        value={editingExpense.description}
                        onChange={handleEditInputChange}
                        className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {isEng ? 'Amount' : 'መጠን'}
                      </label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                          <FiDollarSign />
                        </span>
                        <input
                          type="number"
                          name="amount"
                          value={editingExpense.amount}
                          onChange={handleEditInputChange}
                          className="w-full pl-10 px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white"
                          placeholder="0.00"
                          step="0.01"
                          min="0.01"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          {isEng ? 'Category' : 'ምድብ'}
                        </label>
                        <select
                          name="category"
                          value={editingExpense.category}
                          onChange={handleEditInputChange}
                          className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white"
                        >
                          {categories.filter(cat => cat !== 'All').map((category) => (
                            <option key={category} value={category}>{category}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          {isEng ? 'Payment Method' : 'የክፍያ መንገድ'}
                        </label>
                        <select
                          name="paymentMethod"
                          value={editingExpense.paymentMethod}
                          onChange={handleEditInputChange}
                          className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white"
                        >
                          {paymentMethods.map((method) => (
                            <option key={method} value={method}>{method}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          {isEng ? 'Date' : 'ቀን'}
                        </label>
                        <DatePicker
                          selected={editingExpense.date}
                          onChange={handleEditDateChange}
                          className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white"
                          dateFormat="MMM d, yyyy"
                        />
                      </div>
                      <div className="flex items-end">
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            name="recurring"
                            checked={editingExpense.recurring}
                            onChange={handleEditInputChange}
                            className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {isEng ? 'Recurring' : 'ተደጋጋሚ'}
                          </span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {isEng ? 'Notes (Optional)' : 'ማስታወሻ (አማራጭ)'}
                      </label>
                      <textarea
                        name="notes"
                        value={editingExpense.notes}
                        onChange={handleEditInputChange}
                        className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white"
                        rows="2"
                      />
                    </div>

                    <div className="flex space-x-3 pt-4">
                      <button
                        type="button"
                        onClick={closeEditModal}
                        className="flex-1 px-4 py-3 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                      >
                        {isEng ? 'Cancel' : 'ሰርዝ'}
                      </button>
                      <button
                        type="submit"
                        disabled={isUpdating}
                        className="flex-1 bg-purple-600 text-white py-3 px-4 rounded-xl hover:bg-purple-700 transition-colors disabled:opacity-50"
                      >
                        {isUpdating ? (
                          <span className="flex items-center justify-center">
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            {isEng ? 'Updating...' : 'በማዘመን ላይ...'}
                          </span>
                        ) : (isEng ? 'Update Expense' : 'ወጪ አዘምን')}
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Add Expense Form - Left Side */}
        <div className="lg:w-1/3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center">
                <FiPlus className="mr-2 text-purple-600 dark:text-purple-400" />
                {isEng ? 'New Expense' : 'አዲስ ወጪ'}
              </h2>
              <button
                onClick={() => setFormData({
                  description: '',
                  amount: '',
                  category: 'Food',
                  date: new Date(),
                  paymentMethod: 'Cash',
                  recurring: false,
                  notes: ''
                })}
                className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 flex items-center"
              >
                <FiRefreshCw size={14} className="mr-1" /> {isEng ? 'Reset' : 'ዳግም አስጀምር'}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="description">
                  {isEng ? 'Description' : 'መግለጫ'}
                </label>
                <input
                  type="text"
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 transition-all"
                  placeholder={isEng ? 'Dinner with clients' : 'ከደንበኞች ጋር እራት'}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="amount">
                  {isEng ? 'Amount' : 'መጠን'}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <FiDollarSign />
                  </span>
                  <input
                    type="number"
                    id="amount"
                    name="amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                    className="w-full pl-10 px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 transition-all"
                    placeholder="0.00"
                    step="0.01"
                    min="0.01"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="category">
                    {isEng ? 'Category' : 'ምድብ'}
                  </label>
                  <div className="relative">
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full appearance-none px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white transition-all"
                    >
                      {categories.filter(cat => cat !== 'All').map((category) => (
                        <option key={category} value={category} className="bg-white dark:bg-gray-800">
                          {category}
                        </option>
                      ))}
                    </select>
                    <FiChevronDown className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="paymentMethod">
                    {isEng ? 'Payment Method' : 'የክፍያ መንገድ'}
                  </label>
                  <div className="relative">
                    <select
                      id="paymentMethod"
                      name="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleInputChange}
                      className="w-full appearance-none px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white transition-all"
                    >
                      {paymentMethods.map((method) => (
                        <option key={method} value={method} className="bg-white dark:bg-gray-800">
                          {method}
                        </option>
                      ))}
                    </select>
                    <FiChevronDown className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="date">
                    {isEng ? 'Date' : 'ቀን'}
                  </label>
                  <DatePicker
                    selected={formData.date}
                    onChange={(date) => handleDateChange(date, 'date')}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white transition-all"
                    dateFormat="MMM d, yyyy"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <div className="relative">
                      <input
                        type="checkbox"
                        name="recurring"
                        checked={formData.recurring}
                        onChange={handleInputChange}
                        className="sr-only"
                      />
                      <div className={`w-10 h-6 rounded-full transition ${formData.recurring ? 'bg-purple-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${formData.recurring ? 'transform translate-x-5' : 'transform translate-x-1'}`}></div>
                      </div>
                    </div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">{isEng ? 'Recurring' : 'ተደጋጋሚ'}</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="notes">
                  {isEng ? 'Notes (Optional)' : 'ማስታወሻ (አማራጭ)'}
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 transition-all"
                  rows="2"
                  placeholder={isEng ? 'Client meeting, business expense...' : 'ከደንበኛ ጋር ስብሰባ፣ የንግድ ወጪ...'}
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 px-4 rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {isEng ? 'Processing...' : 'በሂደት ላይ...'}
                  </span>
                ) : (isEng ? 'Add Expense' : 'ወጪ ጨምር')}
              </button>
            </form>
          </motion.div>

          {/* Summary Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 mt-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{isEng ? 'Summary' : 'ማጠቃለያ'}</h3>
              <div className="flex space-x-2">
                <button className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600">
                  <FiPieChart size={16} />
                </button>
                <button className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600">
                  <FiBarChart2 size={16} />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
                    <FiDollarSign size={18} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{isEng ? 'Total Expenses' : 'ጠቅላላ ወጪዎች'}</p>
                    <p className="font-medium text-gray-800 dark:text-white">{filteredExpenses.length}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500 dark:text-gray-400">{isEng ? 'This period' : 'በዚህ ጊዜ'}</p>
                  <p className="font-bold text-red-500 dark:text-red-400">
                    {formatCurrency(totalExpenses)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">{isEng ? 'Daily Avg' : 'ዕለታዊ አማካኝ'}</p>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {formatCurrency(filteredExpenses.length > 0 ? totalExpenses / 30 : 0)}
                  </p>
                </div>
                <div className="p-2 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">{isEng ? 'Highest' : 'ከፍተኛ'}</p>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {filteredExpenses.length > 0 ? formatCurrency(Math.max(...filteredExpenses.map(e => e.amount))) : '$0.00'}
                  </p>
                </div>
                <div className="p-2 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">{isEng ? 'Categories' : 'ምድቦች'}</p>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {new Set(filteredExpenses.map(e => e.category)).size}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  {isEng ? `Showing ${filteredExpenses.length} of ${expenses.length} transactions` : `${expenses.length} ግብይቶች ውስጥ ${filteredExpenses.length} እየታዩ ነው`}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Expense List - Right Side */}
        <div className="lg:w-2/3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-1">
                  {isEng ? 'Expense History' : 'የወጪ ታሪክ'}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {isEng
                    ? (filters.selectedCategory !== 'All' ? `Showing ${filters.selectedCategory} expenses` : 'All expenses')
                    : (filters.selectedCategory !== 'All' ? `${filters.selectedCategory} ወጪዎች እየታዩ ነው` : 'ሁሉም ወጪዎች')}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mt-4 md:mt-0">
                <div className="relative flex-1 min-w-[200px]">
                  <FiSearch className="absolute left-3 top-3 text-gray-400" />
                  <input
                    type="text"
                    placeholder={isEng ? 'Search expenses...' : 'ወጪዎችን ይፈልጉ...'}
                    name="searchTerm"
                    value={filters.searchTerm}
                    onChange={handleFilterChange}
                    className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 transition-all"
                  />
                </div>

                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                >
                  <FiFilter className="text-gray-500 dark:text-gray-400" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{isEng ? 'Filters' : 'ማጣሪያዎች'}</span>
                </button>
              </div>
            </div>

            {/* Filters Panel */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col sm:flex-row gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{isEng ? 'Category' : 'ምድብ'}</label>
                      <div className="relative">
                        <select
                          name="selectedCategory"
                          value={filters.selectedCategory}
                          onChange={handleFilterChange}
                          className="w-full appearance-none px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white transition-all"
                        >
                          {categories.map((category) => (
                            <option key={category} value={category} className="bg-white dark:bg-gray-800">
                              {category}
                            </option>
                          ))}
                        </select>
                        <FiChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
                      </div>
                    </div>

                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{isEng ? 'Date Range' : 'የቀን ክልል'}</label>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="relative">
                          <DatePicker
                            selected={filters.startDate}
                            onChange={(date) => handleFilterDateChange(date, 'startDate')}
                            selectsStart
                            startDate={filters.startDate}
                            endDate={filters.endDate}
                            placeholderText={isEng ? 'Start date' : 'የመጀመሪያ ቀን'}
                            className="w-full px-3 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white transition-all"
                          />
                        </div>
                        <div className="relative">
                          <DatePicker
                            selected={filters.endDate}
                            onChange={(date) => handleFilterDateChange(date, 'endDate')}
                            selectsEnd
                            startDate={filters.startDate}
                            endDate={filters.endDate}
                            minDate={filters.startDate}
                            placeholderText={isEng ? 'End date' : 'የመጨረሻ ቀን'}
                            className="w-full px-3 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{isEng ? 'Sort By' : 'በዚህ ደርድር'}</label>
                      <div className="relative">
                        <select
                          name="sortBy"
                          value={filters.sortBy}
                          onChange={handleFilterChange}
                          className="w-full appearance-none px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white transition-all"
                        >
                          <option value="date-desc" className="bg-white dark:bg-gray-800">{isEng ? 'Newest First' : 'አዲሱ ቀድሞ'}</option>
                          <option value="date-asc" className="bg-white dark:bg-gray-800">{isEng ? 'Oldest First' : 'አሮጌው ቀድሞ'}</option>
                          <option value="amount-desc" className="bg-white dark:bg-gray-800">{isEng ? 'Amount (High to Low)' : 'መጠን (ከፍተኛ ወደ ዝቅተኛ)'}</option>
                          <option value="amount-asc" className="bg-white dark:bg-gray-800">{isEng ? 'Amount (Low to High)' : 'መጠን (ዝቅተኛ ወደ ከፍተኛ)'}</option>
                        </select>
                        <FiChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
                      </div>
                    </div>

                    <div className="flex items-end">
                      <button
                        onClick={resetFilters}
                        className="w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500 rounded-xl transition-colors"
                      >
                        {isEng ? 'Reset' : 'ዳግም አስጀምር'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Expense List */}
            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="p-4 border rounded-xl border-gray-200 dark:border-gray-700">
                    <Skeleton
                      height={20}
                      count={3}
                      baseColor={'#374151'}
                      highlightColor={'#4b5563'}
                    />
                  </div>
                ))}
              </div>
            ) : filteredExpenses.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <div className="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                  <FiDollarSign className="text-gray-400 text-3xl" />
                </div>
                <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-1">{isEng ? 'No expenses found' : 'ምንም ወጪዎች አልተገኙም'}</h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  {isEng
                    ? (filters.searchTerm || filters.selectedCategory !== 'All' || filters.startDate || filters.endDate
                      ? 'Try adjusting your filters or search term'
                      : 'Add your first expense using the form on the left')
                    : (filters.searchTerm || filters.selectedCategory !== 'All' || filters.startDate || filters.endDate
                      ? 'ማጣሪያዎችዎን ወይም የፍለጋ ቃልዎን ለማስተካከል ይሞክሩ'
                      : 'በግራ በኩል ያለውን ቅጽ በመጠቀም የመጀመሪያውን ወጪዎን ያክሉ')}
                </p>
                {(filters.searchTerm || filters.selectedCategory !== 'All' || filters.startDate || filters.endDate) && (
                  <button
                    onClick={resetFilters}
                    className="mt-4 px-4 py-2 text-sm text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors"
                  >
                    {isEng ? 'Clear all filters' : 'ሁሉንም ማጣሪያዎች አጽዳ'}
                  </button>
                )}
              </motion.div>
            ) : (
              <motion.div layout className="space-y-3">
                <AnimatePresence>
                  {filteredExpenses.map((expense) => (
                    <motion.div
                      key={expense._id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                      className="group p-4 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl hover:border-purple-300 dark:hover:border-purple-500/30 hover:shadow-sm dark:hover:shadow-md transition-all"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-start space-x-3">
                          <div className="p-2.5 bg-gray-100 dark:bg-gray-600 rounded-lg text-purple-500 dark:text-purple-400">
                            {categoryIcons[expense.category] || categoryIcons.Other}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-gray-800 dark:text-white truncate">{expense.description}</h3>
                            <div className="flex items-center mt-1 space-x-2">
                              <span className={`text-xs px-2 py-1 rounded-full ${categoryColors[expense.category] || categoryColors.Other}`}>
                                {expense.category}
                              </span>
                              {expense.recurring && (
                                <span className="text-xs px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full">
                                  {isEng ? 'Recurring' : 'ተደጋጋሚ'}
                                </span>
                              )}
                            </div>
                            {expense.notes && (
                              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">{expense.notes}</p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-red-500 dark:text-red-400 block whitespace-nowrap">
                            {formatCurrency(expense.amount)}
                          </span>
                          <div className="flex items-center justify-end mt-1 space-x-2">
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {new Date(expense.date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric'
                              })}
                            </span>
                            <span className="text-gray-400 dark:text-gray-500">
                              {paymentMethodIcons[expense.paymentMethod] || paymentMethodIcons.Other}
                            </span>
                          </div>
                          <div className="mt-3 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleEditClick(expense)}
                              className="p-1.5 text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
                              title={isEng ? 'Edit' : 'አስተካክል'}
                            >
                              <FiEdit size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(expense._id)}
                              className="p-1.5 text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
                              title={isEng ? 'Delete' : 'አጥፋ'}
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div >
    </Layout >
  );
};

export default Expenses;