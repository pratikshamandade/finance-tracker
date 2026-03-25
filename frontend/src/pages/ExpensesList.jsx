import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getExpenses, deleteExpense } from "../api"; // ✅ IMPORTANT

export default function ExpensesList() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      setLoading(true);

      const userId = localStorage.getItem("user_id");
      const data = await getExpenses(userId);

      if (data.success) {
        setExpenses(data.expenses || []);
      } else {
        throw new Error(data.error);
      }

    } catch (err) {
      setError("Failed to load expenses");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this expense?")) {
      try {
        const data = await deleteExpense(id);

        if (data.success) {
          loadExpenses();
        } else {
          throw new Error(data.error);
        }

      } catch (err) {
        setError("Failed to delete expense");
        console.error(err);
      }
    }
  };

  const totalAmount = expenses.reduce(
    (sum, e) => sum + parseFloat(e.amount || 0),
    0
  );

  if (loading) return <p>Loading...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Your Expenses</h2>
        <Link to="/add-expense">+ Add Expense</Link>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h3>Total: ₹{totalAmount.toFixed(2)}</h3>

      {expenses.length === 0 ? (
        <p>No expenses found</p>
      ) : (
        expenses.map((e) => (
          <div key={e.id} style={{ border: "1px solid #ccc", margin: "10px", padding: "10px" }}>
            <h4>{e.category}</h4>
            <p>₹{e.amount}</p>
            <p>{e.note}</p>

            <button onClick={() => handleDelete(e.id)}>Delete</button>
          </div>
        ))
      )}
    </div>
  );
}