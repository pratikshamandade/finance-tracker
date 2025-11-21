import React, { useEffect, useState } from "react";
import { getExpenses, deleteExpense } from "../api";
import { useNavigate, Link } from "react-router-dom";

export default function ExpensesList() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Load expenses when page loads
  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
  try {
    setLoading(true);
    const user_id = localStorage.getItem("user_id") || 1;
    const res = await getExpenses(user_id); // Pass user_id parameter
    setExpenses(res.data.expenses || []);
  } catch (err) {
    setError("Failed to load expenses");
    console.error("Error loading expenses:", err);
  } finally {
    setLoading(false);
  }
};

  // Delete expense
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      try {
        await deleteExpense(id);
        loadExpenses(); // refresh list
      } catch (err) {
        setError("Failed to delete expense");
        console.error("Error deleting expense:", err);
      }
    }
  };

  // Calculate total amount
  const totalAmount = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);

  if (loading) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <p>Loading expenses...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2>Your Expenses</h2>
        <Link 
          to="/add-expense"
          style={{
            padding: "10px 20px",
            backgroundColor: "#28a745",
            color: "white",
            textDecoration: "none",
            borderRadius: "4px"
          }}
        >
          + Add New Expense
        </Link>
      </div>

      {error && (
        <div style={{ color: "red", marginBottom: "15px" }}>
          {error}
        </div>
      )}

      {/* Total Expenses Summary */}
      <div style={{
        backgroundColor: "#f8f9fa",
        padding: "15px",
        borderRadius: "8px",
        marginBottom: "20px",
        border: "1px solid #dee2e6"
      }}>
        <h3>Summary</h3>
        <p><strong>Total Expenses:</strong> ₹{totalAmount.toFixed(2)}</p>
        <p><strong>Number of Expenses:</strong> {expenses.length}</p>
      </div>

      {expenses.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px" }}>
          <p>No expenses found</p>
          <p>Start by adding your first expense!</p>
          <Link 
            to="/add-expense"
            style={{
              padding: "10px 20px",
              backgroundColor: "#007bff",
              color: "white",
              textDecoration: "none",
              borderRadius: "4px",
              display: "inline-block",
              marginTop: "10px"
            }}
          >
            Add Your First Expense
          </Link>
        </div>
      ) : (
        <div>
          {expenses.map((expense) => (
            <div 
              key={expense.id} 
              style={{
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "15px",
                marginBottom: "15px",
                backgroundColor: "white"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: "0 0 5px 0", color: "#333" }}>
                    {expense.category || "Uncategorized"}
                  </h3>
                  <p style={{ margin: "0 0 5px 0", fontSize: "1.2em", fontWeight: "bold", color: "#e74c3c" }}>
                    ₹{parseFloat(expense.amount || 0).toFixed(2)}
                  </p>
                  {expense.note && (
                    <p style={{ margin: "0 0 5px 0", color: "#666" }}>
                      {expense.note}
                    </p>
                  )}
                  {expense.date && (
                    <p style={{ margin: "0", fontSize: "0.9em", color: "#999" }}>
                      Date: {new Date(expense.date).toLocaleDateString()}
                    </p>
                  )}
                </div>
                
                <div style={{ display: "flex", gap: "10px" }}>
                  <button 
                    onClick={() => navigate(`/edit-expense/${expense.id}`)}
                    style={{
                      padding: "5px 10px",
                      backgroundColor: "#ffc107",
                      color: "black",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(expense.id)}
                    style={{
                      padding: "5px 10px",
                      backgroundColor: "#dc3545",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}