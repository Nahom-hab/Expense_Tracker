// pages/incomes.jsx
import { 
  FiDollarSign, 
  FiCalendar, 
  FiFilter, 
  FiSearch, 
  FiPlus, 
  FiTrash2, 
  FiEdit, 
  FiTrendingUp,
  FiBriefcase,
  FiHome,
  FiPieChart,
  FiDollarSign as FiDollar,
  FiGift,
  FiChevronDown,
  FiChevronUp
} from 'react-icons/fi';
import { FaMoneyBillWave, FaPiggyBank } from 'react-icons/fa';
import { GiPayMoney, GiReceiveMoney } from 'react-icons/gi';
import Layout from '../components/Layout';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import useCart from '../zustand/useCart';

// Income type icons mapping with consistent sizing
const incomeTypeIcons = {
  Salary: <FaMoneyBillWave className="text-blue-400 text-xl" />,
  Freelance: <FiBriefcase className="text-purple-400 text-xl" />,
  Business: <GiReceiveMoney className="text-emerald-400 text-xl" />,
  Investment: <FiPieChart className="text-amber-400 text-xl" />,
  Rental: <FiHome className="text-rose-400 text-xl" />,
  Dividend: <FaPiggyBank className="text-indigo-400 text-xl" />,
  Bonus: <FiGift className="text-pink-400 text-xl" />,
  Other: <FiDollar className="text-gray-400 text-xl" />
};

const Incomes = () => {
  const navigate = useNavigate();
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedIncome, setExpandedIncome] = useState(null);
  const {isEng}=useCart()
  
  const [formData, setFormData] = useState({
    type: 'Salary',
    amount: '',
    currency: 'USD',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const [filters, setFilters] = useState({
    searchTerm: '',
    selectedType: 'All',
    startDate: '',
    endDate: '',
    sortBy: 'date-desc'
  });

  const incomeTypes = ['All', 'Salary', 'Freelance', 'Business', 'Investment', 'Rental', 'Dividend', 'Bonus', 'Other'];

  // Fetch incomes from API
  useEffect(() => {
    const fetchIncomes = async () => {
      try {
        const response = await axios.get('/api/incomes');
        setIncomes(response.data || []);
      } catch (error) {
        console.error('Error fetching incomes:', error);
        toast.error('Failed to load incomes');
      } finally {
        setLoading(false);
      }
    };

    fetchIncomes();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.type || !formData.amount) {
      toast.error('Type and amount are required');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/incomes', formData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setIncomes([response.data.income, ...incomes]);
      toast.success('Income added successfully');
      setFormData({
        type: 'Salary',
        amount: '',
        currency: 'USD',
        date: new Date().toISOString().split('T')[0],
        notes: '',
      });
    } catch (error) {
      console.error('Error adding income:', error);
      toast.error(error.response?.data?.message || 'Failed to add income');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this income?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/incomes/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setIncomes(incomes.filter((income) => income._id !== id));
      toast.success('Income deleted successfully');
      if (expandedIncome === id) {
        setExpandedIncome(null);
      }
    } catch (error) {
      console.error('Error deleting income:', error);
      toast.error(error.response?.data?.message || 'Failed to delete income');
    }
  };

  const handleUpdate = async (income) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`/api/incomes/${income._id}`, income, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setIncomes(incomes.map(item => item._id === income._id ? response.data.income : item));
      toast.success('Income updated successfully');
    } catch (error) {
      console.error('Error updating income:', error);
      toast.error(error.response?.data?.message || 'Failed to update income');
    }
  };

  const toggleExpandIncome = (id) => {
    setExpandedIncome(expandedIncome === id ? null : id);
  };

  const filteredIncomes = incomes.filter((income) => {
    const matchesSearch = 
      income.notes?.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      income.type?.toLowerCase().includes(filters.searchTerm.toLowerCase());
    const matchesType = filters.selectedType === 'All' || income.type === filters.selectedType;
    const matchesDate =
      (!filters.startDate || new Date(income.date) >= new Date(filters.startDate)) &&
      (!filters.endDate || new Date(income.date) <= new Date(filters.endDate));
    return matchesSearch && matchesType && matchesDate;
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

  // Calculate total income
  const totalIncome = filteredIncomes.reduce((sum, income) => sum + income.amount, 0);

  // Format currency
  const formatCurrency = (amount, currency) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD'
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-900 text-gray-100">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Add Income Form - Left Side */}
            <div className="lg:w-1/3 space-y-6">
  <div className="bg-gray-800 rounded-xl shadow-xl p-6 border border-gray-700">
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-xl font-semibold text-white">
        <FiPlus className="inline mr-2 text-indigo-400" />
        {isEng ? 'Add New Income' : 'አዲስ ገቢ ጨምር'}
      </h2>
      <div className="h-1 flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full ml-4"></div>
    </div>
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1" htmlFor="type">
          {isEng ? 'Income Type' : 'የገቢ አይነት'}
        </label>
        <select
          id="type"
          name="type"
          value={formData.type}
          onChange={handleInputChange}
          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100"
        >
          {incomeTypes.filter(type => type !== 'All').map((type) => (
            <option key={type} value={type} className="bg-gray-800">
              {type}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1" htmlFor="amount">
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
            className="w-full bg-gray-700 border border-gray-600 rounded-lg pl-10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100"
            placeholder="0.00"
            step="0.01"
            min="0.01"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1" htmlFor="currency">
            {isEng ? 'Currency' : 'የገንዘብ አይነት'}
          </label>
          <select
            id="currency"
            name="currency"
            value={formData.currency}
            onChange={handleInputChange}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100"
          >
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
            <option value="JPY">JPY (¥)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1" htmlFor="date">
            {isEng ? 'Date' : 'ቀን'}
          </label>
          <div className="relative">
            <FiCalendar className="absolute left-3 top-3 text-gray-400" />
            <input
              type="date"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg pl-10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1" htmlFor="notes">
          {isEng ? 'Notes' : 'ማስታወሻዎች'}
        </label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleInputChange}
          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100"
          rows="3"
          placeholder={isEng ? 'Additional information about this income' : 'ስለዚህ ገቢ ተጨማሪ መረጃ'}
        ></textarea>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className={`w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-4 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg flex items-center justify-center ${isSubmitting ? 'opacity-80 cursor-not-allowed' : ''}`}
      >
        {isSubmitting ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {isEng ? 'Processing...' : 'እየተሰራ ነው...'}
          </>
        ) : (
          isEng ? 'Add Income' : 'ገቢ ጨምር'
        )}
      </button>
    </form>
  </div>

  {/* Summary Card */}
  <div className="bg-gray-800 rounded-xl shadow-xl p-6 border border-gray-700">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-semibold text-white">{isEng ? 'Income Summary' : 'የገቢ ማጠቃለያ'}</h3>
      <div className="h-1 flex-1 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full ml-4"></div>
    </div>
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-gray-400">{isEng ? 'Total Incomes:' : 'ጠቅላላ ገቢዎች:'}</span>
        <span className="font-medium text-white">{filteredIncomes.length}</span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-gray-400">{isEng ? 'Total Amount:' : 'ጠቅላላ መጠን:'}</span>
        <span className="font-bold text-emerald-400 text-lg">
          {formatCurrency(totalIncome, incomes[0]?.currency || 'USD')}
        </span>
      </div>
      <div className="pt-4 border-t border-gray-700">
        <div className="flex justify-between text-sm text-gray-500">
          <span>{isEng ? `Filtered from ${incomes.length} records` : `${incomes.length} መዝገቦች ተጣርተዋል`}</span>
          <span>{new Date().toLocaleDateString('am-ET', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>
    </div>
  </div>
</div>

{/* Income List - Right Side */}
<div className="lg:w-2/3">
  <div className="bg-gray-800 rounded-xl shadow-xl p-6 border border-gray-700">
    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
      <div>
        <h2 className="text-xl font-semibold text-white">{isEng ? 'Income History' : 'የገቢ ታሪክ'}</h2>
        <p className="text-sm text-gray-400">{isEng ? 'Track and manage your income sources' : 'የገቢ ምንጮችዎን ይከታተሉ እና ያስተዳድሩ'}</p>
      </div>
      <div className="mt-4 md:mt-0 flex flex-col sm:flex-row gap-3">
        <div className="relative">
          <FiSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder={isEng ? 'Search incomes...' : 'ገቢዎችን ይፈልጉ...'}
            name="searchTerm"
            value={filters.searchTerm}
            onChange={handleFilterChange}
            className="bg-gray-700 border border-gray-600 rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100 text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <FiFilter className="text-gray-400" />
          <select
            name="selectedType"
            value={filters.selectedType}
            onChange={handleFilterChange}
            className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100 text-sm"
          >
            {incomeTypes.map((type) => (
              <option key={type} value={type} className="bg-gray-800">
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>

    {/* Filters Row */}
    <div className="flex flex-col sm:flex-row gap-3 mb-6">
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-400">{isEng ? 'From:' : 'ከ:'}</span>
        <div className="relative">
          <FiCalendar className="absolute left-3 top-3 text-gray-400" />
          <input
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleFilterChange}
            className="bg-gray-700 border border-gray-600 rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100 text-sm"
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-400">{isEng ? 'To:' : 'እስከ:'}</span>
        <div className="relative">
          <FiCalendar className="absolute left-3 top-3 text-gray-400" />
          <input
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleFilterChange}
            className="bg-gray-700 border border-gray-600 rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100 text-sm"
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-400">{isEng ? 'Sort:' : 'ደረጃ:'}</span>
        <select
          name="sortBy"
          value={filters.sortBy}
          onChange={handleFilterChange}
          className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-100 text-sm"
        >
          <option value="date-desc">{isEng ? 'Newest First' : 'አዲሱ ቀድሞ'}</option>
          <option value="date-asc">{isEng ? 'Oldest First' : 'አሮጌው ቀድሞ'}</option>
          <option value="amount-desc">{isEng ? 'Amount (High to Low)' : 'መጠን (ከፍተኛ ወደ ዝቅተኛ)'}</option>
          <option value="amount-asc">{isEng ? 'Amount (Low to High)' : 'መጠን (ዝቅተኛ ወደ ከፍተኛ)'}</option>
        </select>
      </div>
    </div>

    {/* Income List */}
    {loading ? (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="p-4 border border-gray-700 rounded-lg bg-gray-800">
            <Skeleton baseColor="#1f2937" highlightColor="#374151" height={20} count={3} />
          </div>
        ))}
      </div>
    ) : filteredIncomes.length === 0 ? (
      <div className="text-center py-12">
        <div className="mx-auto w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center mb-4">
          <FiTrendingUp className="text-gray-400 text-3xl" />
        </div>
        <h3 className="text-lg font-medium text-gray-300 mb-1">{isEng ? 'No incomes found' : 'ምንም ገቢዎች አልተገኙም'}</h3>
        <p className="text-gray-500 max-w-md mx-auto">
          {isEng
            ? (filters.searchTerm || filters.selectedType !== 'All' || filters.startDate || filters.endDate
              ? 'Try adjusting your filters'
              : 'Add your first income using the form on the left')
            : (filters.searchTerm || filters.selectedType !== 'All' || filters.startDate || filters.endDate
              ? 'ማጣሪያዎችዎን ለማስተካከል ይሞክሩ'
              : 'በግራ በኩል ያለውን ቅጽ በመጠቀም የመጀመሪያውን ገቢዎን ያክሉ')}
        </p>
      </div>
    ) : (
      <div className="space-y-3">
        {filteredIncomes.map((income) => (
          <div
            key={income._id}
            className="bg-gray-750 rounded-lg border border-gray-700 overflow-hidden transition-all hover:border-gray-600"
          >
            <div
              className="p-4 cursor-pointer flex justify-between items-center"
              onClick={() => toggleExpandIncome(income._id)}
            >
              <div className="flex items-center space-x-4">
                <div className="p-2.5 bg-gray-700 rounded-lg">
                  {incomeTypeIcons[income.type] || incomeTypeIcons.Other}
                </div>
                <div>
                  <h3 className="font-medium text-white">{income.type}</h3>
                  <p className="text-sm text-gray-400">
                    {formatDate(income.date)}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className="font-bold text-emerald-400">
                  {formatCurrency(income.amount, income.currency)}
                </span>
                <span className="text-gray-500">
                  {expandedIncome === income._id ? <FiChevronUp /> : <FiChevronDown />}
                </span>
              </div>
            </div>

            {expandedIncome === income._id && (
              <div className="px-4 pb-4 pt-2 border-t border-gray-700 bg-gray-800">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-500">{isEng ? 'Currency' : 'የገንዘብ አይነት'}</p>
                    <p className="text-sm text-gray-300">{income.currency}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">{isEng ? 'Date Added' : 'የተጨመረበት ቀን'}</p>
                    <p className="text-sm text-gray-300">{formatDate(income.date)}</p>
                  </div>
                </div>
                {income.notes && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-500">{isEng ? 'Notes' : 'ማስታወሻዎች'}</p>
                    <p className="text-sm text-gray-300">{income.notes}</p>
                  </div>
                )}
                <div className="flex justify-end space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUpdate(income);
                    }}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-md text-sm flex items-center transition-colors"
                  >
                    <FiEdit className="mr-1" /> {isEng ? 'Edit' : 'አስተካክል'}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(income._id);
                    }}
                    className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-md text-sm flex items-center transition-colors"
                  >
                    <FiTrash2 className="mr-1" /> {isEng ? 'Delete' : 'አጥፋ'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    )}
  </div>
</div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Incomes;