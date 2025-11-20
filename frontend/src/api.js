import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000",
});

// AUTH APIs
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);

// EXPENSE APIs
export const addExpense = (data) => API.post("/expenses/add", data);
export const getExpenses = (user_id) => API.get(`/expenses/all/${user_id}`);
export const updateExpense = (id, data) => API.put(`/expenses/update/${id}`, data);
export const deleteExpense = (id) => API.delete(`/expenses/delete/${id}`);
