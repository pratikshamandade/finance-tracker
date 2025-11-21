import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000",
});

// Add token to all requests automatically
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// AUTH APIs
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);

// EXPENSE APIs - CORRECTED TO MATCH YOUR BACKEND ROUTES
export const addExpense = (data) => API.post("/expenses/add", data);
export const getExpenses = (user_id) => API.get(`/expenses/all/${user_id}`);
export const updateExpense = (id, data) =>
  API.put(`/expenses/update/${id}`, data);
export const deleteExpense = (id) => API.delete(`/expenses/delete/${id}`);

// Get specific expense by ID (if needed)
export const getExpenseById = (id) => API.get(`/expenses/${id}`);
