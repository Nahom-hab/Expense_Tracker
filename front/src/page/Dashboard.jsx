import { 
    FiDollarSign, 
    FiTrendingUp, 
    FiTrendingDown, 
    FiPieChart,
    FiRefreshCw,
    FiAlertCircle,
    FiCalendar,
    FiCreditCard,
    FiShoppingBag,
    FiHome,
    FiWifi,
    FiHeart
} from 'react-icons/fi';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import Layout from '../components/Layout';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
} from 'chart.js';
import useCart from '../zustand/useCart';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
);

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalIncome: 0,
        totalExpenses: 0,
        balance: 0,
        budgetUsage: 0,
        activeBudgets: 0,
        overdueBudgets: 0
    });

    const [recentTransactions, setRecentTransactions] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState('month');
    const [chartData, setChartData] = useState({
        incomeExpenseData: null,
        netCashFlowData: null,
        categoryData: null,
        budgetStatusData: null
    });
  const {isEng}=useCart()


    const categoryIcons = {
        'Food': <FiShoppingBag className="text-yellow-400" />,
        'Transport': <FiCreditCard className="text-blue-400" />,
        'Utilities': <FiWifi className="text-purple-400" />,
        'Entertainment': <FiHeart className="text-pink-400" />,
        'Healthcare': <FiHeart className="text-red-400" />,
        'Education': <FiHome className="text-indigo-400" />,
        'Other': <FiDollarSign className="text-gray-400" />
    };

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            
            // Fetch all data in parallel
            const [statsRes, transactionsRes, budgetsRes, expensesRes, incomesRes] = await Promise.all([
                axios.get('/api/expenses/get/dashboardStats'),
                axios.get('/api/expenses?limit=5&sort=-date'),
                axios.get('/api/budget'),
                axios.get('/api/expenses'),
                axios.get('/api/incomes')
            ]);

            setStats(statsRes.data);
            setRecentTransactions(transactionsRes.data);
            setBudgets(budgetsRes.data);
            
            // Process data for charts
            processChartData(expensesRes.data, incomesRes.data, budgetsRes.data);
            setLoading(false);
        } catch (error) {
            toast.error('Failed to load dashboard data');
            console.error(error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, [timeRange]);

    // Process real data for charts
    const processChartData = (expenses, incomes, budgets) => {
        // Group data by month for income vs expenses chart
        const monthlyData = {};
        
        // Process expenses
        expenses.forEach(expense => {
            const monthYear = new Date(expense.date).toLocaleString('default', { month: 'short', year: 'numeric' });
            if (!monthlyData[monthYear]) {
                monthlyData[monthYear] = { expenses: 0, incomes: 0 };
            }
            monthlyData[monthYear].expenses += expense.amount;
        });
        
        // Process incomes
        incomes.forEach(income => {
            const monthYear = new Date(income.date).toLocaleString('default', { month: 'short', year: 'numeric' });
            if (!monthlyData[monthYear]) {
                monthlyData[monthYear] = { expenses: 0, incomes: 0 };
            }
            monthlyData[monthYear].incomes += income.amount;
        });
        
        // Sort months chronologically
        const sortedMonths = Object.keys(monthlyData).sort((a, b) => {
            return new Date(a) - new Date(b);
        });
        
        // Prepare data for income vs expenses chart
        const incomeExpenseData = {
            labels: sortedMonths,
            datasets: [
                {
                    label: 'Income',
                    data: sortedMonths.map(month => monthlyData[month].incomes),
                    backgroundColor: 'rgba(74, 222, 128, 0.8)',
                    borderColor: 'rgba(74, 222, 128, 1)',
                    borderWidth: 1,
                    borderRadius: 4,
                },
                {
                    label: 'Expenses',
                    data: sortedMonths.map(month => monthlyData[month].expenses),
                    backgroundColor: 'rgba(248, 113, 113, 0.8)',
                    borderColor: 'rgba(248, 113, 113, 1)',
                    borderWidth: 1,
                    borderRadius: 4,
                },
            ],
        };
        
        // Prepare data for net cash flow chart
        const netCashFlowData = {
            labels: sortedMonths,
            datasets: [
                {
                    label: 'Net Cash Flow',
                    data: sortedMonths.map(month => monthlyData[month].incomes - monthlyData[month].expenses),
                    borderColor: 'rgba(96, 165, 250, 1)',
                    backgroundColor: 'rgba(96, 165, 250, 0.2)',
                    borderWidth: 2,
                    tension: 0.3,
                    fill: true,
                },
            ],
        };
        
        // Prepare data for category breakdown chart
        const categoryTotals = {};
        expenses.forEach(expense => {
            if (!categoryTotals[expense.category]) {
                categoryTotals[expense.category] = 0;
            }
            categoryTotals[expense.category] += expense.amount;
        });
        
        const categoryData = {
            labels: Object.keys(categoryTotals),
            datasets: [
                {
                    data: Object.values(categoryTotals),
                    backgroundColor: [
                        'rgba(234, 179, 8, 0.8)',
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(139, 92, 246, 0.8)',
                        'rgba(236, 72, 153, 0.8)',
                        'rgba(239, 68, 68, 0.8)',
                        'rgba(99, 102, 241, 0.8)',
                        'rgba(156, 163, 175, 0.8)',
                    ],
                    borderColor: [
                        'rgba(234, 179, 8, 1)',
                        'rgba(59, 130, 246, 1)',
                        'rgba(139, 92, 246, 1)',
                        'rgba(236, 72, 153, 1)',
                        'rgba(239, 68, 68, 1)',
                        'rgba(99, 102, 241, 1)',
                        'rgba(156, 163, 175, 1)',
                    ],
                    borderWidth: 1,
                },
            ],
        };
        
        // Prepare data for budget status chart
        const budgetStatusData = {
            labels: budgets.map(b => b.title),
            datasets: [
                {
                    label: 'Allocated',
                    data: budgets.map(b => b.totalAllocated),
                    backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 1,
                },
                {
                    label: 'Spent',
                    data: budgets.map(b => b.totalSpent),
                    backgroundColor: 'rgba(248, 113, 113, 0.8)',
                    borderColor: 'rgba(248, 113, 113, 1)',
                    borderWidth: 1,
                },
            ],
        };
        
        setChartData({
            incomeExpenseData,
            netCashFlowData,
            categoryData,
            budgetStatusData
        });
    };

    return (
        <Layout>
            <div className="dark:bg-gray-900 min-h-screen p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Financial Dashboard</h1>
                    <div className="flex space-x-2">
                        <select 
                            className="bg-gray-800 text-white px-3 py-2 rounded-md text-sm"
                            value={timeRange}
                            onChange={(e) => setTimeRange(e.target.value)}
                        >
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                            <option value="quarter">This Quarter</option>
                            <option value="year">This Year</option>
                        </select>
                        <button 
                            onClick={fetchDashboardData}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-md text-sm flex items-center"
                        >
                            <FiRefreshCw className="mr-1" /> Refresh
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                    </div>
                ) : (
                    <>
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                            <div className="bg-gray-800 rounded-lg shadow p-6 flex items-center border-l-4 border-green-500">
                                <div className="p-3 rounded-full bg-green-900/30 text-green-400 mr-4">
                                    <FiTrendingUp className="text-2xl" />
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm">Total Income</p>
                                    <p className="text-2xl font-bold text-white">${stats.totalIncome.toLocaleString()}</p>
                                    <p className="text-green-400 text-xs mt-1">Current month</p>
                                </div>
                            </div>

                            <div className="bg-gray-800 rounded-lg shadow p-6 flex items-center border-l-4 border-red-500">
                                <div className="p-3 rounded-full bg-red-900/30 text-red-400 mr-4">
                                    <FiTrendingDown className="text-2xl" />
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm">Total Expenses</p>
                                    <p className="text-2xl font-bold text-white">${stats.totalExpenses.toLocaleString()}</p>
                                    <p className="text-red-400 text-xs mt-1">Current month</p>
                                </div>
                            </div>

                            <div className="bg-gray-800 rounded-lg shadow p-6 flex items-center border-l-4 border-blue-500">
                                <div className="p-3 rounded-full bg-blue-900/30 text-blue-400 mr-4">
                                    <FiDollarSign className="text-2xl" />
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm">Balance</p>
                                    <p className={`text-2xl font-bold ${stats.balance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                        ${stats.balance.toLocaleString()}
                                    </p>
                                    <p className="text-blue-400 text-xs mt-1">Current available</p>
                                </div>
                            </div>

                            <div className="bg-gray-800 rounded-lg shadow p-6 flex items-center border-l-4 border-purple-500">
                                <div className="p-3 rounded-full bg-purple-900/30 text-purple-400 mr-4">
                                    <FiPieChart className="text-2xl" />
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm">Budget Usage</p>
                                    <div className="flex items-center">
                                        <p className="text-2xl font-bold text-white mr-2">{stats.budgetUsage}%</p>
                                        {stats.budgetUsage > 90 && (
                                            <FiAlertCircle className="text-yellow-400" />
                                        )}
                                    </div>
                                    <div className="w-full bg-gray-700 rounded-full h-1.5 mt-2">
                                        <div 
                                            className={`h-1.5 rounded-full ${stats.budgetUsage > 90 ? 'bg-red-400' : stats.budgetUsage > 75 ? 'bg-yellow-400' : 'bg-green-400'}`} 
                                            style={{ width: `${Math.min(stats.budgetUsage, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Main Charts */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                            <div className="bg-gray-800 rounded-lg shadow p-6">
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-xl font-semibold text-white">Income vs Expenses</h2>
                                    <div className="flex space-x-2">
                                        <button className="text-xs bg-gray-700 text-white px-2 py-1 rounded">Monthly</button>
                                        <button className="text-xs bg-gray-700 text-white px-2 py-1 rounded">Weekly</button>
                                    </div>
                                </div>
                                <div className="h-[300px]">
                                    {chartData.incomeExpenseData ? (
                                        <Bar
                                            data={chartData.incomeExpenseData}
                                            options={{
                                                responsive: true,
                                                maintainAspectRatio: false,
                                                plugins: {
                                                    legend: {
                                                        position: 'top',
                                                        labels: {
                                                            color: '#fff'
                                                        }
                                                    },
                                                    tooltip: {
                                                        mode: 'index',
                                                        intersect: false,
                                                    },
                                                },
                                                scales: {
                                                    x: {
                                                        grid: {
                                                            color: 'rgba(255, 255, 255, 0.1)'
                                                        },
                                                        ticks: {
                                                            color: '#fff'
                                                        }
                                                    },
                                                    y: {
                                                        grid: {
                                                            color: 'rgba(255, 255, 255, 0.1)'
                                                        },
                                                        ticks: {
                                                            color: '#fff'
                                                        }
                                                    },
                                                },
                                            }}
                                        />
                                    ) : (
                                        <div className="flex justify-center items-center h-full">
                                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="bg-gray-800 rounded-lg shadow p-6">
                                <h2 className="text-xl font-semibold text-white mb-4">Net Cash Flow</h2>
                                <div className="h-[300px]">
                                    {chartData.netCashFlowData ? (
                                        <Line
                                            data={chartData.netCashFlowData}
                                            options={{
                                                responsive: true,
                                                maintainAspectRatio: false,
                                                plugins: {
                                                    legend: {
                                                        position: 'top',
                                                        labels: {
                                                            color: '#fff'
                                                        }
                                                    },
                                                },
                                                scales: {
                                                    x: {
                                                        grid: {
                                                            color: 'rgba(255, 255, 255, 0.1)'
                                                        },
                                                        ticks: {
                                                            color: '#fff'
                                                        }
                                                    },
                                                    y: {
                                                        grid: {
                                                            color: 'rgba(255, 255, 255, 0.1)'
                                                        },
                                                        ticks: {
                                                            color: '#fff'
                                                        }
                                                    },
                                                },
                                            }}
                                        />
                                    ) : (
                                        <div className="flex justify-center items-center h-full">
                                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Secondary Charts */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                            <div className="bg-gray-800 rounded-lg shadow p-6">
                                <h2 className="text-xl font-semibold text-white mb-4">Expense Categories</h2>
                                <div className="h-[300px]">
                                    {chartData.categoryData ? (
                                        <Pie
                                            data={chartData.categoryData}
                                            options={{
                                                responsive: true,
                                                maintainAspectRatio: false,
                                                plugins: {
                                                    legend: {
                                                        position: 'right',
                                                        labels: {
                                                            color: '#fff'
                                                        }
                                                    },
                                                },
                                            }}
                                        />
                                    ) : (
                                        <div className="flex justify-center items-center h-full">
                                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="bg-gray-800 rounded-lg shadow p-6">
                                <h2 className="text-xl font-semibold text-white mb-4">Budget Status</h2>
                                <div className="h-[300px]">
                                    {chartData.budgetStatusData ? (
                                        <Bar
                                            data={chartData.budgetStatusData}
                                            options={{
                                                responsive: true,
                                                maintainAspectRatio: false,
                                                plugins: {
                                                    legend: {
                                                        position: 'top',
                                                        labels: {
                                                            color: '#fff'
                                                        }
                                                    },
                                                },
                                                scales: {
                                                    x: {
                                                        grid: {
                                                            color: 'rgba(255, 255, 255, 0.1)'
                                                        },
                                                        ticks: {
                                                            color: '#fff'
                                                        }
                                                    },
                                                    y: {
                                                        grid: {
                                                            color: 'rgba(255, 255, 255, 0.1)'
                                                        },
                                                        ticks: {
                                                            color: '#fff'
                                                        }
                                                    },
                                                },
                                            }}
                                        />
                                    ) : (
                                        <div className="flex justify-center items-center h-full">
                                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Recent Transactions and Budget Alerts */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gray-800 rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-white">
                    {isEng ? 'Recent Transactions' : 'የቅርብ ጊዜ ግብይቶች'}
                </h2>
                <button className="text-sm text-indigo-400 hover:text-indigo-300">
                    {isEng ? 'View All' : 'ሁሉንም ይመልከቱ'}
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                {isEng ? 'Description' : 'መግለጫ'}
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                {isEng ? 'Category' : 'ምድብ'}
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                {isEng ? 'Amount' : 'መጠን'}
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                {isEng ? 'Date' : 'ቀን'}
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {recentTransactions.map((transaction) => (
                            <tr key={transaction._id} className="hover:bg-gray-700/50">
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-8 w-8 flex items-center justify-center bg-gray-700 rounded-md mr-3">
                                            {categoryIcons[transaction.category] || <FiDollarSign />}
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-white">{transaction.description}</div>
                                            <div className="text-xs text-gray-400">
                                                {transaction.paymentMethod}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-700 text-gray-300">
                                        {transaction.category}
                                    </span>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <span className={`text-sm font-medium text-red-400`}>
                                        -${transaction.amount.toFixed(2)}
                                    </span>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-400">
                                    {new Date(transaction.date).toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        <div className="bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-white mb-4">
                {isEng ? 'Budget Alerts' : 'የበጀት ማንቂያዎች'}
            </h2>
            <div className="space-y-4">
                {budgets.filter(b => b.status === 'overdue').length > 0 ? (
                    budgets.filter(b => b.status === 'overdue').map(budget => (
                        <div key={budget._id} className="p-4 bg-red-900/20 rounded-lg border border-red-900/50">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-medium text-white">{budget.title}</h3>
                                    <p className="text-sm text-red-300">
                                        {isEng
                                            ? `Over budget by $${(budget.totalSpent - budget.totalAllocated).toFixed(2)}`
                                            : `ከበጀት በላይ በ$${(budget.totalSpent - budget.totalAllocated).toFixed(2)}`}
                                    </p>
                                </div>
                                <span className="px-2 py-1 text-xs rounded-full bg-red-900/50 text-red-300">
                                    {isEng ? 'Overdue' : 'ያለፈበት'}
                                </span>
                            </div>
                            <div className="mt-2">
                                <div className="flex justify-between text-xs text-gray-400 mb-1">
                                    <span>{isEng ? 'Spent:' : 'የወጣው:'} ${budget.totalSpent.toFixed(2)}</span>
                                    <span>{isEng ? 'Budget:' : 'በጀት:'} ${budget.totalAllocated.toFixed(2)}</span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-1.5">
                                    <div
                                        className="h-1.5 rounded-full bg-red-500"
                                        style={{ width: `${Math.min((budget.totalSpent / budget.totalAllocated) * 100, 100)}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="p-4 bg-green-900/20 rounded-lg border border-green-900/50">
                        <div className="flex items-center">
                            <FiAlertCircle className="text-green-400 mr-2" />
                            <span className="text-white">
                                {isEng ? 'No overdue budgets' : 'ያለፈባቸው በጀቶች የሉም'}
                            </span>
                        </div>
                        <p className="text-sm text-green-300 mt-1">
                            {isEng ? 'All budgets are within limits' : 'ሁሉም በጀቶች ገደቡ ውስጥ ናቸው'}
                        </p>
                    </div>
                )}

                <div className="p-4 bg-gray-700 rounded-lg">
                    <h3 className="font-medium text-white mb-2">
                        {isEng ? 'Quick Stats' : 'ፈጣን ስታቲስቲክስ'}
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gray-800 p-3 rounded-lg">
                            <p className="text-xs text-gray-400">
                                {isEng ? 'Active Budgets' : 'ንቁ በጀቶች'}
                            </p>
                            <p className="text-xl font-bold text-white">{stats.activeBudgets}</p>
                        </div>
                        <div className="bg-gray-800 p-3 rounded-lg">
                            <p className="text-xs text-gray-400">
                                {isEng ? 'Overdue' : 'ያለፈበት'}
                            </p>
                            <p className="text-xl font-bold text-red-400">{stats.overdueBudgets}</p>
                        </div>
                    </div>
                </div>

                <div className="p-4 bg-indigo-900/20 rounded-lg border border-indigo-900/50">
                    <h3 className="font-medium text-white mb-2">
                        {isEng ? 'Upcoming Bills' : 'የሚመጡ ሂሳቦች'}
                    </h3>
                    <div className="space-y-3">
                        {recentTransactions
                            .filter(t => t.recurring)
                            .slice(0, 2)
                            .map(transaction => (
                                <div key={transaction._id} className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        {categoryIcons[transaction.category] || <FiDollarSign className="text-indigo-400 mr-2" />}
                                        <span className="text-white text-sm">{transaction.description}</span>
                                    </div>
                                    <span className="text-xs text-indigo-300">
                                        {isEng ? 'Due' : 'የሚከፈልበት'}{' '}
                                        {new Date(transaction.date).toLocaleDateString()}
                                    </span>
                                </div>
                            ))}
                        {recentTransactions.filter(t => t.recurring).length === 0 && (
                            <p className="text-sm text-gray-400">
                                {isEng ? 'No upcoming recurring bills' : 'የሚመጡ ተደጋጋሚ ሂሳቦች የሉም'}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    </div>
                    </>
                )}
            </div>
        </Layout>
    );
};

export default Dashboard;