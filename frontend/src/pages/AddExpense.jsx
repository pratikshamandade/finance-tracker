import React, { useState } from "react";
import { addExpense } from "../api";
import { useNavigate } from "react-router-dom";
import { useGoals } from "../context/GoalsContext";
import { PiggyBank, Wallet, Target } from 'lucide-react';

export default function AddExpense() {
  const navigate = useNavigate();
  const { goals, addToGoal, getActiveGoals } = useGoals();
  
  const [form, setForm] = useState({
    amount: "",
    category: "",
    note: "",
    date: new Date().toISOString().split('T')[0],
    user_id: localStorage.getItem("user_id") || "1",
    isSavings: false, // NEW: Track if this is savings
    goalId: "" // NEW: Which goal to contribute to
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const categories = [
    "Food & Dining",
    "Transportation", 
    "Shopping",
    "Entertainment",
    "Bills & Utilities",
    "Healthcare",
    "Education",
    "Travel",
    "Groceries",
    "Personal Care",
    "Savings & Investments", // NEW CATEGORY
    "Other"
  ];

  const activeGoals = getActiveGoals();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSavingsToggle = (isSavings) => {
    setForm({
      ...form,
      isSavings,
      goalId: isSavings ? (activeGoals[0]?.id || "") : ""
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    // Validation
    if (!form.amount || form.amount <= 0) {
      setError("Please enter a valid amount");
      setLoading(false);
      return;
    }

    if (!form.category) {
      setError("Please select a category");
      setLoading(false);
      return;
    }

    if (!form.date) {
      setError("Please select a date");
      setLoading(false);
      return;
    }

    // If it's savings but no goal selected
    if (form.isSavings && !form.goalId) {
      setError("Please select a goal for your savings");
      setLoading(false);
      return;
    }

    try {
      const expenseData = {
        amount: parseFloat(form.amount),
        category: form.category,
        note: form.note + (form.isSavings ? " 💰 Savings" : ""),
        date: form.date,
        user_id: form.user_id,
        is_savings: form.isSavings // Send to backend
      };

      // Add the expense
      await addExpense(expenseData);

      // If it's savings, also add to the selected goal
      if (form.isSavings && form.goalId) {
        await addToGoal(form.goalId, parseFloat(form.amount));
        setSuccess(`Expense added and ₹${form.amount} contributed to your goal! 🎉`);
      } else {
        setSuccess("Expense added successfully!");
      }
      
      // Reset form
      setForm({
        amount: "",
        category: "",
        note: "",
        date: new Date().toISOString().split('T')[0],
        user_id: localStorage.getItem("user_id") || "1",
        isSavings: false,
        goalId: ""
      });

      // Redirect to expenses list after 1.5 seconds
      setTimeout(() => {
        navigate("/expenses");
      }, 1500);

    } catch (err) {
      console.error("Error adding expense:", err);
      setError(err.response?.data?.error || "Failed to add expense. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      maxWidth: "500px", 
      margin: "0 auto", 
      padding: "20px",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{ display: "flex", alignItems: "center", marginBottom: "30px" }}>
        <button 
          onClick={() => navigate("/expenses")}
          style={{
            background: "none",
            border: "none",
            fontSize: "24px",
            cursor: "pointer",
            marginRight: "15px",
            color: "#007bff"
          }}
        >
          ←
        </button>
        <h1 style={{ margin: 0, color: "#333" }}>Add Expense</h1>
      </div>

      {error && (
        <div style={{
          backgroundColor: "#fee",
          border: "1px solid #f5c6cb",
          color: "#721c24",
          padding: "12px",
          borderRadius: "6px",
          marginBottom: "20px"
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          backgroundColor: "#d4edda",
          border: "1px solid #c3e6cb",
          color: "#155724",
          padding: "12px",
          borderRadius: "6px",
          marginBottom: "20px"
        }}>
          {success}
        </div>
      )}

      {/* Savings vs Expense Toggle */}
      <div style={{
        display: "flex",
        gap: "10px",
        marginBottom: "25px",
        backgroundColor: "#f8f9fa",
        padding: "15px",
        borderRadius: "10px",
        border: "1px solid #dee2e6"
      }}>
        <button
          type="button"
          onClick={() => handleSavingsToggle(false)}
          style={{
            flex: 1,
            padding: "12px",
            backgroundColor: form.isSavings ? "#e9ecef" : "#007bff",
            color: form.isSavings ? "#666" : "white",
            border: "none",
            borderRadius: "6px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px"
          }}
        >
          <Wallet size={18} />
          Expense
        </button>
        <button
          type="button"
          onClick={() => handleSavingsToggle(true)}
          style={{
            flex: 1,
            padding: "12px",
            backgroundColor: form.isSavings ? "#28a745" : "#e9ecef",
            color: form.isSavings ? "white" : "#666",
            border: "none",
            borderRadius: "6px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px"
          }}
        >
          <PiggyBank size={18} />
          Savings
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{
        backgroundColor: "#f8f9fa",
        padding: "25px",
        borderRadius: "10px",
        border: "1px solid #dee2e6"
      }}>
        {/* Amount Field */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{
            display: "block",
            marginBottom: "8px",
            fontWeight: "600",
            color: "#495057"
          }}>
            Amount (₹) *
          </label>
          <input
            type="number"
            name="amount"
            placeholder="Enter amount"
            value={form.amount}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            style={{
              width: "100%",
              padding: "12px",
              border: "1px solid #ced4da",
              borderRadius: "6px",
              fontSize: "16px",
              boxSizing: "border-box"
            }}
          />
        </div>

        {/* Category Field */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{
            display: "block",
            marginBottom: "8px",
            fontWeight: "600",
            color: "#495057"
          }}>
            Category *
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
            style={{
              width: "100%",
              padding: "12px",
              border: "1px solid #ced4da",
              borderRadius: "6px",
              fontSize: "16px",
              backgroundColor: "white",
              boxSizing: "border-box"
            }}
          >
            <option value="">Select a category</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Goal Selection (Only for Savings) */}
        {form.isSavings && activeGoals.length > 0 && (
          <div style={{ marginBottom: "20px" }}>
            <label style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: "600",
              color: "#495057"
            }}>
              Contribute to Goal *
            </label>
            <select
              name="goalId"
              value={form.goalId}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "12px",
                border: "1px solid #ced4da",
                borderRadius: "6px",
                fontSize: "16px",
                backgroundColor: "white",
                boxSizing: "border-box"
              }}
            >
              <option value="">Select a goal</option>
              {activeGoals.map(goal => (
                <option key={goal.id} value={goal.id}>
                  {goal.title} (₹{goal.currentAmount.toFixed(2)}/₹{goal.targetAmount.toFixed(2)})
                </option>
              ))}
            </select>
          </div>
        )}

        {form.isSavings && activeGoals.length === 0 && (
          <div style={{
            backgroundColor: "#fff3cd",
            border: "1px solid #ffeaa7",
            color: "#856404",
            padding: "12px",
            borderRadius: "6px",
            marginBottom: "20px",
            textAlign: "center"
          }}>
            <Target size={18} style={{ marginBottom: "5px" }} />
            <div>No active goals found.</div>
            <button 
              type="button"
              onClick={() => navigate("/goals")}
              style={{
                marginTop: "8px",
                padding: "8px 16px",
                backgroundColor: "#28a745",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              Create Your First Goal
            </button>
          </div>
        )}

        {/* Date Field */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{
            display: "block",
            marginBottom: "8px",
            fontWeight: "600",
            color: "#495057"
          }}>
            Date *
          </label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
            style={{
              width: "100%",
              padding: "12px",
              border: "1px solid #ced4da",
              borderRadius: "6px",
              fontSize: "16px",
              boxSizing: "border-box"
            }}
          />
        </div>

        {/* Note Field */}
        <div style={{ marginBottom: "25px" }}>
          <label style={{
            display: "block",
            marginBottom: "8px",
            fontWeight: "600",
            color: "#495057"
          }}>
            Note (Optional)
          </label>
          <textarea
            name="note"
            placeholder={form.isSavings ? "What are you saving for?" : "Add a note about this expense..."}
            value={form.note}
            onChange={handleChange}
            rows="3"
            style={{
              width: "100%",
              padding: "12px",
              border: "1px solid #ced4da",
              borderRadius: "6px",
              fontSize: "16px",
              resize: "vertical",
              boxSizing: "border-box",
              fontFamily: "Arial, sans-serif"
            }}
          />
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", gap: "15px" }}>
          <button 
            type="submit"
            disabled={loading}
            style={{
              flex: 1,
              padding: "14px",
              backgroundColor: loading ? "#6c757d" : (form.isSavings ? "#28a745" : "#007bff"),
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Adding..." : (form.isSavings ? "Add Savings" : "Add Expense")}
          </button>
          
          <button 
            type="button"
            onClick={() => navigate("/expenses")}
            style={{
              padding: "14px 25px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            Cancel
          </button>
        </div>
      </form>

      {/* Quick Amount Buttons */}
      <div style={{ marginTop: "20px" }}>
        <p style={{ marginBottom: "10px", color: "#666" }}>Quick Amounts:</p>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {[100, 200, 500, 1000, 2000].map(amount => (
            <button
              key={amount}
              type="button"
              onClick={() => setForm({ ...form, amount: amount.toString() })}
              style={{
                padding: "8px 15px",
                backgroundColor: "#e9ecef",
                border: "1px solid #ced4da",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px"
              }}
            >
              ₹{amount}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}