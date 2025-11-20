
import React, { useEffect, useState } from "react";
import { getExpenses, deleteExpense } from "../api";

export default function ExpensesList({ onEdit }) {
  const [expenses, setExpenses] = useState([]);

  const user_id = localStorage.getItem("user_id");

  // Load expenses when page loads
  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const res = await getExpenses(user_id);
      setExpenses(res.data.expenses);
    } catch (err) {
      console.error(err);
    }
  };

  // Delete expense
  const handleDelete = async (id) => {
    await deleteExpense(id);
    loadExpenses(); // refresh list
  };

  return (
    <div>
      <h2>Your Expenses</h2>

      {expenses.length === 0 && <p>No expenses found</p>}

      <ul>
        {expenses.map((exp) => (
          <li key={exp.id}>
            <strong>{exp.category}</strong> — ₹{exp.amount}  
            <br />
            {exp.note}
            <br />
            <button onClick={() => onEdit(exp)}>Edit</button>
            <button onClick={() => handleDelete(exp.id)}>Delete</button>
            <hr />
          </li>
        ))}
      </ul>
    </div>
  );
}
