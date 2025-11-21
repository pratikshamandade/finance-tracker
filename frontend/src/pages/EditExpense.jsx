import React, { useState, useEffect } from "react";
import { updateExpense } from "../api";
import { useParams, useNavigate } from "react-router-dom";

export default function EditExpense() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [form, setForm] = useState({
    amount: "",
    category: "",
    note: "",
    date: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load expense data when component mounts
  useEffect(() => {
    loadExpenseData();
  }, [id]);

  const loadExpenseData = async () => {
    try {
      // You'll need to implement getExpenseById in your api.js
      // const res = await getExpenseById(id);
      // setForm(res.data);
      
      // For now, we'll set some default values
      setForm({
        amount: "",
        category: "",
        note: "",
        date: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      setError("Failed to load expense data");
    }
  };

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

    try {
      await updateExpense(id, form);
      navigate("/expenses"); // Redirect to expenses list after update
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update expense");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "500px", margin: "0 auto" }}>
      <h2>Edit Expense</h2>
      
      {error && (
        <div style={{ color: "red", marginBottom: "15px" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "15px" }}>
          <label>Amount (₹)</label>
          <input
            type="number"
            name="amount"
            placeholder="Enter amount"
            value={form.amount}
            onChange={handleChange}
            required
            style={{ width: "100%", padding: "8px", marginTop: "5px" }}
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Category</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
            style={{ width: "100%", padding: "8px", marginTop: "5px" }}
          >
            <option value="">Select Category</option>
            <option value="Food">Food</option>
            <option value="Transport">Transport</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Shopping">Shopping</option>
            <option value="Bills">Bills</option>
            <option value="Healthcare">Healthcare</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Date</label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
            style={{ width: "100%", padding: "8px", marginTop: "5px" }}
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Note (Optional)</label>
          <textarea
            name="note"
            placeholder="Add a note..."
            value={form.note}
            onChange={handleChange}
            style={{ width: "100%", padding: "8px", marginTop: "5px", minHeight: "60px" }}
          />
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button 
            type="submit" 
            disabled={loading}
            style={{
              padding: "10px 20px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Updating..." : "Update Expense"}
          </button>
          
          <button 
            type="button"
            onClick={() => navigate("/expenses")}
            style={{
              padding: "10px 20px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}