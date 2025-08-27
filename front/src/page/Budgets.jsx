// pages/budgets.jsx
import {
  FiPieChart,
  FiPlus,
  FiCalendar,
  FiDollarSign,
  FiTrash2,
  FiEdit,
  FiChevronDown,
  FiChevronUp
} from 'react-icons/fi';
import { Bar, Doughnut } from 'react-chartjs-2';
import Layout from '../components/Layout';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import 'react-toastify/dist/ReactToastify.css';
import useCart from '../zustand/useCart';

const categoryIcons = [
  'Food',
  'Transport',
  'Entertainment',
  'Utilities',
  'Healthcare',
  'Shopping',
  'Education',
  'Groceries',
  'Other'
]

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedBudget, setExpandedBudget] = useState(null);
  const [expenseCategories, setExpenseCategories] = useState(categoryIcons);

  const { isEng } = useCart()

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    categories: [{ name: '', allocatedAmount: '' }],
  });

  // Fetch budgets from API
  useEffect(() => {
    const fetchBudgets = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('/api/budget', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        setBudgets(response.data);
      } catch (error) {
        console.error('Error fetching budgets:', error);
        toast.error('Failed to load budgets');
      } finally {
        setLoading(false);
      }
    };

    fetchBudgets();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleCategoryChange = (index, field, value) => {
    const updatedCategories = [...formData.categories];
    updatedCategories[index][field] = value;
    setFormData({ ...formData, categories: updatedCategories });
  };

  const addCategoryField = () => {
    setFormData({
      ...formData,
      categories: [...formData.categories, { name: '', allocatedAmount: '' }],
    });
  };

  const removeCategoryField = (index) => {
    const updatedCategories = [...formData.categories];
    updatedCategories.splice(index, 1);
    setFormData({ ...formData, categories: updatedCategories });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.startDate || !formData.endDate ||
      formData.categories.some(cat => !cat.name || !cat.allocatedAmount)) {
      toast.error('Please fill all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const budgetData = {
        title: formData.title,
        description: formData.description,
        period: {
          startDate: formData.startDate,
          endDate: formData.endDate
        },
        categories: formData.categories.map(cat => ({
          name: cat.name,
          allocatedAmount: parseFloat(cat.allocatedAmount)
        }))
      };

      const response = await axios.post('/api/budget', budgetData);
      toast.success('Budget created successfully');
      window.location.reload();

    } catch (error) {
      console.error('Error creating budget:', error);
      toast.error(error.response?.data?.message || 'Failed to create budget');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this budget?')) return;

    try {

      await axios.delete(`/api/budget/${id}`);

      setBudgets(budgets.filter((budget) => budget._id !== id));
      toast.success('Budget deleted successfully');
      if (expandedBudget === id) {
        setExpandedBudget(null);
      }
    } catch (error) {
      console.error('Error deleting budget:', error);
      toast.error(error.response?.data?.message || 'Failed to delete budget');
    }
  };

  const toggleExpandBudget = (id) => {
    setExpandedBudget(expandedBudget === id ? null : id);
  };

  // Format currency
  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  // Format date
  // Format date with better error handling
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Invalid Date';
      }
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Date formatting error:', error);
      return dateString; // Return original string if formatting fails
    }
  };

  // Calculate percentage spent
  const calculatePercentage = (spent, allocated) => {
    if (allocated === 0) return 0;
    return Math.min(100, Math.round((spent / allocated) * 100));
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-900 text-gray-100">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">Your Budgets</h1>
              <p className="text-gray-400">Track and manage your spending plans</p>
            </div>
            <button
              onClick={() => setExpandedBudget('new')}
              className="flex items-center justify-center bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 px-6 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg"
            >
              <FiPlus className="mr-2" /> New Budget
            </button>
          </div>

          {/* Budget Creation Form */}
          {expandedBudget === 'new' && (
            <div className="bg-gray-800 rounded-xl shadow-xl p-6 mb-8 border border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">{isEng ? 'Create New Budget' : 'አዲስ በጀት ፍጠር'}</h2>
                <div className="h-1 flex-1 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full ml-4"></div>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-lg font-medium text-gray-300 mb-2" htmlFor="title">
                      {isEng ? 'Title*' : 'ርዕስ*'}
                    </label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100"
                      placeholder={isEng ? 'e.g., May 2023 Budget' : 'ለምሳሌ፣ የግንቦት 2023 በጀት'}
                    />
                  </div>

                  <div>
                    <label className="block text-lg font-medium text-gray-300 mb-2" htmlFor="description">
                      {isEng ? 'Description' : 'መግለጫ'}
                    </label>
                    <input
                      type="text"
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100"
                      placeholder={isEng ? 'Short description' : 'አጭር መግለጫ'}
                    />
                  </div>

                  <div>
                    <label className="block text-lg font-medium text-gray-300 mb-2" htmlFor="startDate">
                      {isEng ? 'Start Date*' : 'የመጀመሪያ ቀን*'}
                    </label>
                    <div className="relative">
                      <FiCalendar className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type="date"
                        id="startDate"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleInputChange}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg pl-10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-lg font-medium text-gray-300 mb-2" htmlFor="endDate">
                      {isEng ? 'End Date*' : 'የመጨረሻ ቀን*'}
                    </label>
                    <div className="relative">
                      <FiCalendar className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type="date"
                        id="endDate"
                        name="endDate"
                        value={formData.endDate}
                        onChange={handleInputChange}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg pl-10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">{isEng ? 'Budget Categories*' : 'የበጀት ምድቦች*'}</h3>
                  {formData.categories.map((category, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4 items-end">
                      <select
                        value={category.name}
                        onChange={(e) => handleCategoryChange(index, 'name', e.target.value)}
                        className="col-span-3 bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100"
                      >
                        <option value="">{isEng ? 'Select a category' : 'ምድብ ይምረጡ'}</option>
                        {expenseCategories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                      <div className="md:col-span-3">
                        <label className="block text-lg font-medium text-gray-300 mb-2">{isEng ? 'Allocated Amount' : 'የተመደበ መጠን'}</label>
                        <div className="relative">
                          <FiDollarSign className="absolute left-3 top-3 text-gray-400" />
                          <input
                            type="number"
                            value={category.allocatedAmount}
                            onChange={(e) => handleCategoryChange(index, 'allocatedAmount', e.target.value)}
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg pl-10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100"
                            placeholder="0.00"
                            step="0.01"
                            min="0.01"
                          />
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        {formData.categories.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeCategoryField(index)}
                            className="w-full bg-gray-700 hover:bg-gray-600 text-red-400 py-3 px-4 rounded-lg transition-colors"
                          >
                            {isEng ? 'Remove' : 'አስወግድ'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addCategoryField}
                    className="mt-2 bg-gray-700 hover:bg-gray-600 text-gray-300 py-2 px-4 rounded-lg transition-colors"
                  >
                    {isEng ? '+ Add Another Category' : '+ ሌላ ምድብ ጨምር'}
                  </button>
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setExpandedBudget(null)}
                    className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-300 transition-colors"
                  >
                    {isEng ? 'Cancel' : 'አጥፋ'}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg flex items-center justify-center ${isSubmitting ? 'opacity-80 cursor-not-allowed' : ''
                      }`}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        {isEng ? 'Creating...' : 'በጀት እየተፈጠረ ነው...'}
                      </>
                    ) : (
                      isEng ? 'Create Budget' : 'በጀት ፍጠር'
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Budgets List */}
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="p-6 bg-gray-800 rounded-xl border border-gray-700 animate-pulse">
                  <div className="h-6 bg-gray-700 rounded w-1/3 mb-4"></div>
                  <div className="h-4 bg-gray-700 rounded w-1/2 mb-6"></div>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="h-3 bg-gray-700 rounded"></div>
                    <div className="h-3 bg-gray-700 rounded"></div>
                    <div className="h-3 bg-gray-700 rounded"></div>
                  </div>
                  <div className="h-64 bg-gray-700 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : budgets.length === 0 ? (
            <div className="bg-gray-800 rounded-xl shadow-xl p-8 text-center border border-gray-700">
              <FiPieChart className="mx-auto text-5xl text-gray-200 mb-4" />
              <h2 className="text-xl font-semibold text-white">{isEng ? 'No Budgets Created Yet' : 'እስካሁን በጀት አልተፈጠረም'}</h2>
              <p className="text-gray-400 mb-6">{isEng ? 'Create your first budget to start tracking your finances' : 'የእርስዎን ፋይናንስ ለመከታተል የመጀመሪያውን በጀት ይፍጠሩ'}</p>
              <button
                onClick={() => setExpandedBudget('new')}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 px-6 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg"
              >
                {isEng ? 'Create Budget' : 'በጀት ፍጠር'}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {budgets.map((budget) => (
                <div key={budget._id} className="bg-gray-800 rounded-xl shadow-xl overflow-hidden border border-gray-700">
                  <div
                    className="p-6 cursor-pointer"
                    onClick={() => toggleExpandBudget(budget._id)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-xl font-semibold text-white">{budget.title}</h2>
                        {budget.description && <p className="text-gray-400 mt-1">{budget.description}</p>}
                        <div className="flex items-center mt-3 text-lg text-gray-200">
                          <FiCalendar className="mr-2" />
                          <span>
                            {formatDate(budget.period.startDate)} - {formatDate(budget.period.endDate)}
                          </span>
                          <span className="mx-3">•</span>
                          <span className={`px-2 py-1 rounded-full text-lg ${budget.status === 'active'
                            ? 'bg-green-900 text-green-300'
                            : budget.status === 'completed'
                              ? 'bg-blue-900 text-blue-300'
                              : 'bg-red-900 text-red-300'
                            }`}>
                            {budget.status.charAt(0).toUpperCase() + budget.status.slice(1)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <span className="text-gray-400 mr-4">
                          {expandedBudget === budget._id ? <FiChevronUp /> : <FiChevronDown />}
                        </span>
                        <div className="flex space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              // Implement edit functionality
                            }}
                            className="p-2 text-indigo-400 hover:text-indigo-300 hover:bg-gray-700 rounded-lg transition-colors"
                          >
                            <FiEdit />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(budget._id);
                            }}
                            className="p-2 text-red-400 hover:text-red-300 hover:bg-gray-700 rounded-lg transition-colors"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                      <div className="bg-gray-750 p-4 rounded-lg">
                        <h3 className="text-lg font-medium text-gray-400 mb-2">{isEng ? 'Total Budget' : 'ጠቅላላ በጀት'}</h3>
                        <p className="text-2xl font-bold text-white">
                          {formatCurrency(budget.totalAllocated)}
                        </p>
                      </div>
                      <div className="bg-gray-750 p-4 rounded-lg">
                        <h3 className="text-lg font-medium text-gray-400 mb-2">{isEng ? 'Total Spent' : 'ጠቅላላ ወጪ'}</h3>
                        <p className="text-2xl font-bold text-white">
                          {formatCurrency(budget.totalSpent)}
                        </p>
                      </div>
                      <div className="bg-gray-750 p-4 rounded-lg">
                        <h3 className="text-lg font-medium text-gray-400 mb-2">{isEng ? 'Remaining' : 'ቀሪ'}</h3>
                        <p className={`text-2xl font-bold ${budget.totalAllocated - budget.totalSpent >= 0
                          ? 'text-emerald-400'
                          : 'text-red-400'
                          }`}>
                          {formatCurrency(budget.totalAllocated - budget.totalSpent)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {expandedBudget === budget._id && (
                    <div className="px-6 pb-6 pt-2 border-t border-gray-700 bg-gray-850">
                      {/* Budget Overview Chart */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                          <h3 className="text-lg font-semibold text-white mb-4">{isEng ? 'Spending by Category' : 'በምድብ የተከፋፈለ ወጪ'}</h3>
                          <div className="h-64">
                            <Bar
                              data={{
                                labels: budget.categories.map((cat) => cat.name),
                                datasets: [
                                  {
                                    label: isEng ? 'Allocated' : 'የተመደበ',
                                    data: budget.categories.map((cat) => cat.allocatedAmount),
                                    backgroundColor: 'rgba(99, 102, 241, 0.8)',
                                    borderRadius: 4
                                  },
                                  {
                                    label: isEng ? 'Spent' : 'የተወጣ',
                                    data: budget.categories.map((cat) => cat.spentAmount),
                                    backgroundColor: 'rgba(244, 63, 94, 0.8)',
                                    borderRadius: 4
                                  },
                                ],
                              }}
                              options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                  legend: {
                                    position: 'top',
                                    labels: {
                                      color: '#E5E7EB',
                                      font: {
                                        size: 12
                                      }
                                    }
                                  },
                                },
                                scales: {
                                  x: {
                                    grid: {
                                      color: 'rgba(55, 65, 81, 0.5)'
                                    },
                                    ticks: {
                                      color: '#9CA3AF'
                                    }
                                  },
                                  y: {
                                    beginAtZero: true,
                                    grid: {
                                      color: 'rgba(55, 65, 81, 0.5)'
                                    },
                                    ticks: {
                                      color: '#9CA3AF'
                                    }
                                  },
                                },
                              }}
                            />
                          </div>
                        </div>
                        <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                          <h3 className="text-lg font-semibold text-white mb-4">{isEng ? 'Spending Breakdown' : 'የወጪ ዝርዝር'}</h3>
                          <div className="h-64">
                            <Doughnut
                              data={{
                                labels: budget.categories.map((cat) => cat.name),
                                datasets: [{
                                  data: budget.categories.map((cat) => cat.spentAmount),
                                  backgroundColor: [
                                    'rgba(99, 102, 241, 0.8)',
                                    'rgba(244, 63, 94, 0.8)',
                                    'rgba(234, 179, 8, 0.8)',
                                    'rgba(16, 185, 129, 0.8)',
                                    'rgba(139, 92, 246, 0.8)',
                                    'rgba(20, 184, 166, 0.8)',
                                  ],
                                  borderWidth: 0
                                }]
                              }}
                              options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                  legend: {
                                    position: 'right',
                                    labels: {
                                      color: '#E5E7EB',
                                      font: {
                                        size: 12
                                      }
                                    }
                                  },
                                },
                                cutout: '70%',
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Categories Table */}
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-700">
                          <thead className="bg-gray-750">
                            <tr>
                              <th className="px-6 py-3 text-left text-lg font-medium text-gray-400 uppercase tracking-wider">
                                {isEng ? 'Category' : 'ምድብ'}
                              </th>
                              <th className="px-6 py-3 text-left text-lg font-medium text-gray-400 uppercase tracking-wider">
                                {isEng ? 'Allocated' : 'የተመደበ'}
                              </th>
                              <th className="px-6 py-3 text-left text-lg font-medium text-gray-400 uppercase tracking-wider">
                                {isEng ? 'Spent' : 'ወጪ'}
                              </th>
                              <th className="px-6 py-3 text-left text-lg font-medium text-gray-400 uppercase tracking-wider">
                                {isEng ? 'Progress' : 'ሂደት'}
                              </th>
                              <th className="px-6 py-3 text-left text-lg font-medium text-gray-400 uppercase tracking-wider">
                                {isEng ? 'Remaining' : 'ቀሪ'}
                              </th>
                              <th className="px-6 py-3 text-left text-lg font-medium text-gray-400 uppercase tracking-wider">
                                {isEng ? 'Status' : 'ሁኔታ'}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-gray-800 divide-y divide-gray-700">
                            {budget.categories.map((category, index) => {
                              const remaining = category.allocatedAmount - category.spentAmount;
                              const percentage = calculatePercentage(category.spentAmount, category.allocatedAmount);
                              return (
                                <tr key={index}>
                                  <td className="px-6 py-4 whitespace-nowrap text-lg font-medium text-white">
                                    {category.name}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-lg text-gray-300">
                                    {formatCurrency(category.allocatedAmount)}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-lg text-gray-300">
                                    {formatCurrency(category.spentAmount)}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                                      <div
                                        className={`h-2.5 rounded-full ${percentage > 100 ? 'bg-red-500' : 'bg-indigo-500'
                                          }`}
                                        style={{ width: `${Math.min(100, percentage)}%` }}
                                      ></div>
                                    </div>
                                    <div className="text-lg text-gray-400 mt-1">
                                      {percentage}% {isEng ? 'spent' : 'ወጪ ተደርጓል'}
                                    </div>
                                  </td>
                                  <td className={`px-6 py-4 whitespace-nowrap text-lg font-medium ${remaining >= 0 ? 'text-emerald-400' : 'text-red-400'
                                    }`}>
                                    {formatCurrency(remaining)}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    {category.warning ? (
                                      <span className="px-2 inline-flex text-lg leading-5 font-semibold rounded-full bg-red-900/50 text-red-300">
                                        {isEng ? 'Over Budget' : 'ከበጀት በላይ'}
                                      </span>
                                    ) : (
                                      <span className="px-2 inline-flex text-lg leading-5 font-semibold rounded-full bg-green-900/50 text-green-300">
                                        {isEng ? 'On Track' : 'በእቅዱ መሰረት'}
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Budgets;