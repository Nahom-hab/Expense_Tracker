import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import OTPVerificationPage from './page/OTPPage';
import RegisterPage from './page/RegisterPage';
import LoginPage from './page/LoginPage';
import Dashboard from './page/Dashboard';
import Expenses from './page/Expense';
import NotFound from './page/NotFound';
import Incomes from './page/Income';
import Budgets from './page/Budgets';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<OTPVerificationPage />} />
        <Route path="/" element={<LoginPage />} />
        <Route path="/incomes" element={<Incomes />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/budgets" element={<Budgets />} />

        <Route path="*" element={<NotFound />} />

      </Routes>
    </Router>
  );
}

export default App;



// function HeaderConditional() {
//   const location = useLocation();



//   const isSupperadmin = location.pathname.startsWith("/admin")
//   const IsComapanyAdmin = location.pathname.startsWith("/company")


//   if (isSupperadmin) {
//     return <AdminNav />
//   }
//   if (IsComapanyAdmin) {
//     return <ComapnyNav />
//   }



// }
