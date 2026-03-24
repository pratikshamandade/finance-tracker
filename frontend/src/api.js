// TEMPORARY - Basic API functions
export const getExpenses = async (user_id) => {
  const response = await fetch(`http://localhost:5000/expenses/all/${user_id}`);
  return response.json();
};

export const addExpense = async (expenseData) => {
  const response = await fetch('http://localhost:5000/expenses/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(expenseData),
  });
  return response.json();
};

export const updateExpense = async (id, expenseData) => {
  const response = await fetch(`http://localhost:5000/expenses/update/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(expenseData),
  });
  return response.json();
};

export const deleteExpense = async (id) => {
  const response = await fetch(`http://localhost:5000/expenses/delete/${id}`, {
    method: 'DELETE',
  });
  return response.json();
};

export const useSecureAPI = () => {
  return {
    getExpenses,
    addExpense,
    updateExpense,
    deleteExpense
  };
};