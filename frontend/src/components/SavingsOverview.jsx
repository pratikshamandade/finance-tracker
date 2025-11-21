import React from 'react';
import { useGoals } from '../context/GoalsContext';
import { TrendingUp, Target, PiggyBank, Award } from 'lucide-react';

export default function SavingsOverview({ expenses }) {
  const { goals, getActiveGoals, getCompletedGoals } = useGoals();

  // Calculate savings metrics
  const calculateSavingsMetrics = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    // Monthly expenses vs savings
    const monthlyData = expenses.reduce((acc, expense) => {
      const date = new Date(expense.date);
      const monthYear = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      const amount = parseFloat(expense.amount || 0);
      
      if (!acc[monthYear]) {
        acc[monthYear] = { expenses: 0, savings: 0 };
      }
      
      if (expense.category === 'Savings & Investments' || expense.is_savings) {
        acc[monthYear].savings += amount;
      } else {
        acc[monthYear].expenses += amount;
      }
      
      return acc;
    }, {});

    // Current month data
    const currentMonthKey = `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}`;
    const currentMonthData = monthlyData[currentMonthKey] || { expenses: 0, savings: 0 };
    
    // Total savings rate
    const totalExpenses = expenses.reduce((sum, expense) => {
      if (expense.category !== 'Savings & Investments' && !expense.is_savings) {
        return sum + parseFloat(expense.amount || 0);
      }
      return sum;
    }, 0);
    
    const totalSavings = expenses.reduce((sum, expense) => {
      if (expense.category === 'Savings & Investments' || expense.is_savings) {
        return sum + parseFloat(expense.amount || 0);
      }
      return sum;
    }, 0);

    const savingsRate = totalExpenses + totalSavings > 0 ? 
      (totalSavings / (totalExpenses + totalSavings)) * 100 : 0;

    return {
      monthlySavings: currentMonthData.savings,
      monthlyExpenses: currentMonthData.expenses,
      totalSavings,
      totalExpenses,
      savingsRate,
      monthlySavingsRate: currentMonthData.expenses + currentMonthData.savings > 0 ?
        (currentMonthData.savings / (currentMonthData.expenses + currentMonthData.savings)) * 100 : 0
    };
  };

  const metrics = calculateSavingsMetrics();
  const activeGoals = getActiveGoals();
  const completedGoals = getCompletedGoals();

  const getSavingsHealth = (rate) => {
    if (rate >= 20) return { level: 'Excellent', color: '#28a745', emoji: '🎉' };
    if (rate >= 15) return { level: 'Good', color: '#17a2b8', emoji: '👍' };
    if (rate >= 10) return { level: 'Fair', color: '#ffc107', emoji: '💪' };
    return { level: 'Needs Improvement', color: '#dc3545', emoji: '📈' };
  };

  const health = getSavingsHealth(metrics.savingsRate);

  return (
    <div style={{
      backgroundColor: "white",
      padding: "25px",
      borderRadius: "12px",
      boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
      border: "1px solid #e0e0e0",
      marginBottom: "30px"
    }}>
      <h3 style={{ 
        margin: "0 0 20px 0", 
        color: "#1a1a1a",
        display: "flex",
        alignItems: "center",
        gap: "10px"
      }}>
        <PiggyBank size={20} color="#28a745" />
        Savings Overview
      </h3>

      {/* Savings Rate */}
      <div style={{
        backgroundColor: `${health.color}15`,
        border: `1px solid ${health.color}30`,
        padding: "20px",
        borderRadius: "8px",
        marginBottom: "20px",
        textAlign: "center"
      }}>
        <div style={{ fontSize: "14px", color: "#666", marginBottom: "5px" }}>
          Your Savings Rate
        </div>
        <div style={{ 
          fontSize: "2.5rem", 
          fontWeight: "700", 
          color: health.color,
          marginBottom: "5px"
        }}>
          {metrics.savingsRate.toFixed(1)}%
        </div>
        <div style={{ 
          fontSize: "16px", 
          color: health.color,
          fontWeight: "600"
        }}>
          {health.emoji} {health.level}
        </div>
        <div style={{ fontSize: "12px", color: "#666", marginTop: "8px" }}>
          {metrics.savingsRate >= 20 
            ? "Amazing! You're saving more than 20% of your income"
            : metrics.savingsRate >= 15
            ? "Good job! Consider increasing to 20% for better financial health"
            : "Try to save at least 15-20% of your income for financial security"
          }
        </div>
      </div>

      {/* Savings Stats */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: "15px",
        marginBottom: "20px"
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "5px", marginBottom: "5px" }}>
            <TrendingUp size={16} color="#28a745" />
            <div style={{ fontSize: "12px", color: "#666" }}>This Month</div>
          </div>
          <div style={{ fontSize: "1.2rem", fontWeight: "700", color: "#1a1a1a" }}>
            ₹{metrics.monthlySavings.toFixed(2)}
          </div>
        </div>

        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "12px", color: "#666", marginBottom: "5px" }}>Total Saved</div>
          <div style={{ fontSize: "1.2rem", fontWeight: "700", color: "#1a1a1a" }}>
            ₹{metrics.totalSavings.toFixed(2)}
          </div>
        </div>

        <div style={{ textAlign: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "5px", marginBottom: "5px" }}>
            <Target size={16} color="#007bff" />
            <div style={{ fontSize: "12px", color: "#666" }}>Active Goals</div>
          </div>
          <div style={{ fontSize: "1.2rem", fontWeight: "700", color: "#1a1a1a" }}>
            {activeGoals.length}
          </div>
        </div>

        <div style={{ textAlign: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "5px", marginBottom: "5px" }}>
            <Award size={16} color="#28a745" />
            <div style={{ fontSize: "12px", color: "#666" }}>Completed</div>
          </div>
          <div style={{ fontSize: "1.2rem", fontWeight: "700", color: "#1a1a1a" }}>
            {completedGoals.length}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "10px"
      }}>
        <button 
          onClick={() => window.location.href = '/add-expense'}
          style={{
            padding: "10px",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "6px",
            fontSize: "14px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "5px"
          }}
        >
          <PiggyBank size={14} />
          Add Savings
        </button>
        <button 
          onClick={() => window.location.href = '/goals'}
          style={{
            padding: "10px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "6px",
            fontSize: "14px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "5px"
          }}
        >
          <Target size={14} />
          View Goals
        </button>
      </div>

      {/* Savings Tips */}
      {metrics.savingsRate < 15 && (
        <div style={{
          backgroundColor: "#fff3cd",
          border: "1px solid #ffeaa7",
          color: "#856404",
          padding: "15px",
          borderRadius: "6px",
          marginTop: "15px",
          fontSize: "14px"
        }}>
          <strong>💡 Savings Tip:</strong> Try the 50/30/20 rule - 50% needs, 30% wants, 20% savings. 
          Even small increases in your savings rate can make a big difference over time!
        </div>
      )}
    </div>
  );
}