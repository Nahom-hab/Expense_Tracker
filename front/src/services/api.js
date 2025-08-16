import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api", // backend URL
  withCredentials: true, // for cookies/JWT
});

// Auth APIs
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const verifyOTP = (data) => API.post("/auth/verify-otp", data);
export const requestOTP = (data) => API.post("/auth/request-otp", data);
export const fetchExpenses = async () => {
  try {
    const res = await fetch('http://localhost:5000/api/expenses', {
      method: 'GET',
      credentials: 'include', // important: sends cookies
    });
    return await res.json();
  } catch (err) {
    console.error(err);
  }
};

// Expense APIs
export const getExpenses = () => API.get("/expenses");
export const createExpense = (data) => API.post("/expenses", data);
export const updateExpense = (id, data) => API.patch(`/expenses/${id}`, data);
export const deleteExpense = (id) => API.delete(`/expenses/${id}`);

// Budget APIs
export const getBudget = () => API.get("/budget");
export const setBudget = (data) => API.post("/budget", data);

export default API;
