import { useState } from 'react';
import { FiHome, FiDollarSign, FiTrendingUp, FiPieChart, FiLogOut, FiMenu, FiGlobe } from 'react-icons/fi';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useCart from '../zustand/useCart';
import axios from 'axios';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false); // closed by default on mobile
  const location = useLocation();
  const { isEng, setIsEng } = useCart();

  const toggleLanguage = () => setIsEng(!isEng);

  const navItems = [
    { name: isEng ? 'Dashboard' : 'ዳሽቦርድ', icon: <FiHome />, path: '/dashboard' },
    { name: isEng ? 'Incomes' : 'ገቢዎች', icon: <FiTrendingUp />, path: '/incomes' },
    { name: isEng ? 'Expenses' : 'ወጪዎች', icon: <FiDollarSign />, path: '/expenses' },
    { name: isEng ? 'Budgets' : 'በጀቶች', icon: <FiPieChart />, path: '/budgets' },
  ];

  const navigate = useNavigate();
  const Logout = () => {
    navigate('/login');
    axios.post('/api/auth/logout');
    window.location.reload();
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100">

      {/* Sidebar Overlay for mobile */}
      <div
        className={`fixed inset-0 z-40 bg-black bg-opacity-50 transition-opacity md:hidden ${sidebarOpen ? 'block' : 'hidden'}`}
        onClick={() => setSidebarOpen(false)}
      ></div>

      {/* Sidebar */}
      <div
        className={`fixed md:relative z-50 top-0 left-0 h-full bg-gray-800 shadow-lg transform transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 w-64`}
      >
        <div className="p-4 flex items-center justify-between border-b border-gray-700">
          <h1 className="text-2xl font-bold tracking-wide">FinTrack</h1>
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-700 transition-colors"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <FiMenu />
          </button>
        </div>

        <nav className="mt-8">
          {navItems.map((item) => (
            <Link to={item.path} key={item.name}>
              <div
                className={`flex items-center p-4 mb-1 rounded-lg cursor-pointer transition-all 
                  ${location.pathname === item.path ? 'bg-indigo-600 shadow-md' : 'hover:bg-gray-700'}`}
              >
                <span className="text-2xl">{item.icon}</span>
                <span className="ml-4 font-medium">{item.name}</span>
              </div>
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-4">
          <button
            onClick={toggleLanguage}
            className="flex items-center w-full text-gray-100 hover:text-white hover:bg-gray-700 p-2 rounded-lg transition-colors mb-2"
          >
            <FiGlobe className="text-2xl" />
            <span className="ml-4 font-medium">{isEng ? 'Amharic' : 'English'}</span>
          </button>
          <button
            onClick={Logout}
            className="flex items-center w-full text-gray-100 hover:text-white hover:bg-gray-700 p-2 rounded-lg transition-colors"
          >
            <FiLogOut className="text-2xl" />
            <span className="ml-4 font-medium">{isEng ? 'Logout' : 'ውጣ'}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:ml-64 overflow-auto bg-gray-900 transition-all duration-300">
        {/* Mobile Topbar */}
        <div className="md:hidden flex items-center p-4 border-b border-gray-700">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <FiMenu />
          </button>
          <h1 className="ml-4 text-xl font-bold">FinTrack</h1>
        </div>

        <div className="p-6 min-h-screen">{children}</div>
        <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      </div>
    </div>
  );
};

export default Layout;
