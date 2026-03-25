import React from "react";
import { useNavigate } from "react-router-dom";
import AIExpenseForm from "../components/AIExpenseForm";
import { ArrowLeft } from "lucide-react";
import { addExpense } from "../api"; // ✅ IMPORTANT

const AddExpense = () => {
  const navigate = useNavigate();

  const handleSubmit = async (expenseData) => {
    try {
      const data = await addExpense(expenseData);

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
      
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "15px",
        marginBottom: "30px",
      }}>
        <button onClick={() => navigate("/expenses")}>
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1>Add New Expense</h1>
          <p>AI-powered smart categorization</p>
        </div>
      </div>

      <AIExpenseForm onSubmit={handleSubmit} />
    </div>
  );
};

export default AddExpense;