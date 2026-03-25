const BASE_URL = "http://localhost:5000/api";

// Helper for auth token
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

// ✅ GET ALL EXPENSES
export const getExpenses = async (userId) => {
  const response = await fetch(`${BASE_URL}/expenses/all/${userId}`, {
    headers: getAuthHeaders(),
  });

  return response.json();
};

// ✅ ADD EXPENSE
export const addExpense = async (data) => {
  const response = await fetch(`${BASE_URL}/expenses/add`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return response.json();
};

// ✅ DELETE
export const deleteExpense = async (id) => {
  const response = await fetch(`${BASE_URL}/expenses/delete/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return response.json();
};

// ✅ UPDATE
export const updateExpense = async (id, data) => {
  const response = await fetch(`${BASE_URL}/expenses/update/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return response.json();
};