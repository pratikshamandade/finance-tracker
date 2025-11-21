import React, { useState } from "react";
import { addExpense } from "../api";
import { useNavigate } from "react-router-dom";

export default function AddExpense() {
  const navigate = useNavigate();
  
  const [form, setForm] = useState({
    amount: "",
    category: "",
    note: "",
    date: new Date().toISOString().split('T')[0],
    user_id: localStorage.getItem("user_id") || "1" // Get from localStorage or default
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
    "Other"
  ];

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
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

    try {
      // Use the API function that matches your backend
      await addExpense({
        amount: parseFloat(form.amount),
        category: form.category,
        note: form.note,
        date: form.date,
        user_id: form.user_id
      });
      
      setSuccess("Expense added successfully!");
      
      // Reset form
      setForm({
        amount: "",
        category: "",
        note: "",
        date: new Date().toISOString().split('T')[0],
        user_id: localStorage.getItem("user_id") || "1"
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
        <h1 style={{ margin: 0, color: "#333" }}>Add New Expense</h1>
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
            placeholder="Add a note about this expense..."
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
              backgroundColor: loading ? "#6c757d" : "#28a745",
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Adding Expense..." : "Add Expense"}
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