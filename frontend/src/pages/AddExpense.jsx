import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; // ✅ IMPORT AT TOP
import AIExpenseForm from "../components/AIExpenseForm";
import { ArrowLeft } from "lucide-react";

const AddExpense = () => {
  const navigate = useNavigate();
  const { authFetch } = useAuth(); // ✅ useAuth inside component

  const handleSubmit = async (expenseData) => {
    try {
      const response = await authFetch(
        "http://localhost:5000/api/expenses/add",
        {
          method: "POST",
          body: JSON.stringify({
            ...expenseData,
            is_savings: expenseData.category === "Savings & Investments",
          }),
        },
      );

      const data = await response.json();

      if (data.success) {
        alert("Expense added successfully!");
        navigate("/expenses");
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error("Error adding expense:", error);
      alert("Failed to add expense: " + error.message);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "15px",
          marginBottom: "30px",
        }}
      >
        <button
          onClick={() => navigate("/expenses")}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "8px",
            borderRadius: "6px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ArrowLeft size={20} color="#666" />
        </button>
        <div>
          <h1 style={{ margin: 0, color: "#1a1a1a" }}>Add New Expense</h1>
          <p style={{ margin: "5px 0 0 0", color: "#666" }}>
            AI-powered smart categorization
          </p>
        </div>
      </div>

      {/* AI Expense Form */}
      <AIExpenseForm onSubmit={handleSubmit} />
    </div>
  );
};

export default AddExpense;
