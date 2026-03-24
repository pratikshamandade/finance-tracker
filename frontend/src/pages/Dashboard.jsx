import React, { useState, useEffect } from "react";
import { getExpenses } from "../api";
import { useNavigate } from "react-router-dom";
import { useBudget } from "../context/BudgetContext";
import { useGoals } from "../context/GoalsContext";
import { useNotifications } from '../context/NotificationsContext';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, PieChart as PieChartIcon, Calendar, Wallet, AlertTriangle, Target, Download } from 'lucide-react';
import ExpenseInsights from "../components/ExpenseInsights";
import SavingsOverview from "../components/SavingsOverview";
import NetWorthDashboard from "../components/NetWorthDashboard";
import AIInsights from '../components/AIInsights';

// Category colors and icons
const CATEGORY_CONFIG = {
  'Food & Dining': { color: '#FF6B6B', icon: '🍕' },
  'Transportation': { color: '#4ECDC4', icon: '🚗' },
  'Shopping': { color: '#45B7D1', icon: '🛍️' },
  'Entertainment': { color: '#96CEB4', icon: '🎬' },
  'Bills & Utilities': { color: '#FFEAA7', icon: '💡' },
  'Healthcare': { color: '#DDA0DD', icon: '🏥' },
  'Education': { color: '#98D8C8', icon: '📚' },
  'Travel': { color: '#F7DC6F', icon: '✈️' },
  'Groceries': { color: '#BB8FCE', icon: '🛒' },
  'Personal Care': { color: '#85C1E9', icon: '💅' },
  'Savings & Investments': { color: '#28a745', icon: '💰' },
  'Other': { color: '#F8C471', icon: '📦' }
};

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [stats, setStats] = useState({ 
    total: 0, 
    count: 0, 
    average: 0,
    thisMonthTotal: 0,
    budgetStatus: 'on-track'
  });
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  // Context hooks
  const { getBudget, getBudgetProgress, getRemainingBudget, budgets } = useBudget();
  const { goals } = useGoals();
  const { runSmartChecks } = useNotifications(); // ADDED

  useEffect(() => {
    fetchExpenses();
  }, []);

  // ADD THIS USEEFFECT FOR SMART NOTIFICATIONS
  useEffect(() => {
    if (expenses.length > 0 && !loading) {
      runSmartChecks(expenses, budgets, goals, stats.thisMonthTotal);
    }
  }, [expenses, budgets, goals, stats.thisMonthTotal, loading, runSmartChecks]);

  const fetchExpenses = async () => {
  try {
    setLoading(true);
    const user_id = localStorage.getItem("user_id") || 1;
    const res = await getExpenses(user_id);
    
    // ADD PROPER ERROR HANDLING
    if (res && res.success) {
      const expensesData = res.expenses || [];
      setExpenses(expensesData);
      calculateStats(expensesData);
      checkBudgetAlerts(expensesData);
    } else {
      console.error('API Error:', res?.error || 'Unknown error');
      setExpenses([]);
      calculateStats([]);
    }
  } catch (error) {
    console.error("Error fetching expenses:", error);
    setExpenses([]);
    calculateStats([]);
  } finally {
    setLoading(false);
  }
};

  const calculateStats = (expensesData) => {
    const total = expensesData.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);
    const count = expensesData.length;
    const average = count > 0 ? total / count : 0;
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const thisMonthExpenses = expensesData.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });
    
    const thisMonthTotal = thisMonthExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);

    const totalBudget = Object.keys(CATEGORY_CONFIG).reduce((sum, category) => {
      return sum + getBudget(category);
    }, 0);

    const budgetProgress = totalBudget > 0 ? (thisMonthTotal / totalBudget) * 100 : 0;
    
    let budgetStatus = 'on-track';
    if (budgetProgress >= 100) budgetStatus = 'exceeded';
    else if (budgetProgress >= 80) budgetStatus = 'warning';

    setStats({ 
      total, 
      count, 
      average, 
      thisMonthTotal,
      budgetProgress,
      budgetStatus,
      totalBudget
    });
  };

  const checkBudgetAlerts = (expensesData) => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const thisMonthExpensesByCategory = expensesData
      .filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
      })
      .reduce((acc, expense) => {
        const category = expense.category || 'Other';
        acc[category] = (acc[category] || 0) + parseFloat(expense.amount || 0);
        return acc;
      }, {});

    const newAlerts = [];
    
    Object.entries(thisMonthExpensesByCategory).forEach(([category, spent]) => {
      const budget = getBudget(category);
      if (budget > 0) {
        const progress = getBudgetProgress(category, spent);
        const remaining = getRemainingBudget(category, spent);
        
        if (progress >= 100) {
          newAlerts.push({
            type: 'exceeded',
            category,
            message: `Budget exceeded for ${category} by ₹${Math.abs(remaining).toFixed(2)}`,
            severity: 'high'
          });
        } else if (progress >= 80) {
          newAlerts.push({
            type: 'warning',
            category,
            message: `Approaching budget limit for ${category}. ₹${remaining.toFixed(2)} remaining`,
            severity: 'medium'
          });
        }
      }
    });

    setAlerts(newAlerts);
  };

  const exportData = () => {
    const data = {
      summary: stats,
      expenses: expenses,
      budgets: budgets,
      goals: goals,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finance-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Prepare data for charts
  const categoryData = Object.entries(
    expenses.reduce((acc, expense) => {
      const category = expense.category || 'Other';
      acc[category] = (acc[category] || 0) + parseFloat(expense.amount || 0);
      return acc;
    }, {})
  ).map(([name, value]) => ({
    name,
    value,
    color: CATEGORY_CONFIG[name]?.color || '#CCCCCC',
    icon: CATEGORY_CONFIG[name]?.icon || '📦',
    budget: getBudget(name),
    progress: getBudgetProgress(name, value)
  }));

  // Monthly data for bar chart
  const monthlyData = expenses.reduce((acc, expense) => {
    const date = new Date(expense.date);
    const monthYear = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
    const monthName = date.toLocaleString('default', { month: 'short' });
    
    if (!acc[monthYear]) {
      acc[monthYear] = { month: monthName, total: 0 };
    }
    acc[monthYear].total += parseFloat(expense.amount || 0);
    return acc;
  }, {});

  const monthlyChartData = Object.values(monthlyData).slice(-6);

  if (loading) {
    return (
      <div style={{ 
        padding: "40px 20px", 
        textAlign: "center",
        maxWidth: "1200px",
        margin: "0 auto"
      }}>
        <div style={{ fontSize: "18px", color: "#666" }}>Loading your financial dashboard...</div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: "20px",
      maxWidth: "1200px",
      margin: "0 auto",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
    }}>
      {/* Header */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        marginBottom: "30px",
        flexWrap: "wrap",
        gap: "20px"
      }}>
        <div>
          <h1 style={{ 
            margin: 0, 
            color: "#1a1a1a", 
            fontSize: "2rem",
            fontWeight: "700"
          }}>
            Financial Dashboard
          </h1>
          <p style={{ 
            margin: "5px 0 0 0", 
            color: "#666", 
            fontSize: "1.1rem" 
          }}>
            Track and analyze your expenses
          </p>
        </div>
        
        <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
          <button 
            onClick={exportData}
            style={{
              padding: "12px 24px",
              backgroundColor: "#17a2b8",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <Download size={18} />
            Export Data
          </button>
          <button 
            onClick={() => navigate("/add-expense")}
            style={{
              padding: "12px 24px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <Wallet size={18} />
            Add Expense
          </button>
          <button 
            onClick={() => navigate("/budgets")}
            style={{
              padding: "12px 24px",
              backgroundColor: "#28a745",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <Target size={18} />
            Set Budgets
          </button>
        </div>
      </div>

      {/* Budget Alerts */}
      {alerts.length > 0 && (
        <div style={{ marginBottom: "30px" }}>
          {alerts.map((alert, index) => (
            <div 
              key={index}
              style={{
                backgroundColor: alert.type === 'exceeded' ? '#f8d7da' : '#fff3cd',
                border: `1px solid ${alert.type === 'exceeded' ? '#f5c6cb' : '#ffeaa7'}`,
                color: alert.type === 'exceeded' ? '#721c24' : '#856404',
                padding: "15px 20px",
                borderRadius: "8px",
                marginBottom: "10px",
                display: "flex",
                alignItems: "center",
                gap: "12px"
              }}
            >
              <AlertTriangle size={20} />
              <div>
                <strong>{alert.type === 'exceeded' ? 'Budget Exceeded' : 'Budget Warning'}</strong>
                <div style={{ fontSize: "14px", marginTop: "4px" }}>{alert.message}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Insights */}
      <AIInsights expenses={expenses} />

      {/* Savings Overview */}
      <SavingsOverview expenses={expenses} />

      {/* Net Worth Dashboard */}
      <NetWorthDashboard />

      {/* Smart Insights */}
      <ExpenseInsights expenses={expenses} budgets={budgets} />

      {/* Stats Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: "20px",
        marginBottom: "30px"
      }}>
        <div style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          border: "1px solid #e0e0e0"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "15px" }}>
            <div style={{
              padding: "10px",
              backgroundColor: "#e3f2fd",
              borderRadius: "8px"
            }}>
              <TrendingUp size={20} color="#1976d2" />
            </div>
            <h3 style={{ margin: 0, color: "#666", fontSize: "14px", fontWeight: "600" }}>TOTAL SPENT</h3>
          </div>
          <p style={{ 
            margin: 0, 
            fontSize: "2rem", 
            fontWeight: "700", 
            color: "#1a1a1a" 
          }}>
            ₹{stats?.total?.toFixed(2) || '0.00'}
          </p>
          <p style={{ margin: "5px 0 0 0", color: "#666", fontSize: "14px" }}>
  {stats?.count || 0} expenses • Avg: ₹{stats?.average?.toFixed(2) || '0.00'}
</p>
        </div>

        <div style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          border: "1px solid #e0e0e0"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "15px" }}>
            <div style={{
              padding: "10px",
              backgroundColor: "#f3e5f5",
              borderRadius: "8px"
            }}>
              <Calendar size={20} color="#7b1fa2" />
            </div>
            <h3 style={{ margin: 0, color: "#666", fontSize: "14px", fontWeight: "600" }}>THIS MONTH</h3>
          </div>
          <p style={{ 
  margin: 0, 
  fontSize: "2rem", 
  fontWeight: "700", 
  color: "#1a1a1a" 
}}>
  ₹{stats?.thisMonthTotal?.toFixed(2) || '0.00'}
</p>
          <p style={{ margin: "5px 0 0 0", color: "#666", fontSize: "14px" }}>
  {stats?.totalBudget > 0 && `of ₹${stats?.totalBudget?.toFixed(2) || '0.00'} budget`}
</p>
        </div>

        <div style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          border: "1px solid #e0e0e0",
          borderLeft: `4px solid ${
            stats.budgetStatus === 'exceeded' ? '#dc3545' : 
            stats.budgetStatus === 'warning' ? '#ffc107' : '#28a745'
          }`
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "15px" }}>
            <div style={{
              padding: "10px",
              backgroundColor: "#e8f5e8",
              borderRadius: "8px"
            }}>
              <Target size={20} color="#388e3c" />
            </div>
            <h3 style={{ margin: 0, color: "#666", fontSize: "14px", fontWeight: "600" }}>BUDGET STATUS</h3>
          </div>
         <p style={{ 
  margin: 0, 
  fontSize: "2rem", 
  fontWeight: "700", 
  color: "#1a1a1a" 
}}>
  {stats?.budgetProgress?.toFixed(1) || '0'}%
</p>
          <p style={{ 
            margin: "5px 0 0 0", 
            color: 
              stats.budgetStatus === 'exceeded' ? '#dc3545' : 
              stats.budgetStatus === 'warning' ? '#856404' : '#28a745',
            fontSize: "14px",
            fontWeight: "600"
          }}>
            {stats.budgetStatus === 'exceeded' ? 'Budget Exceeded' : 
             stats.budgetStatus === 'warning' ? 'Approaching Limit' : 'On Track'}
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "30px",
        marginBottom: "30px"
      }}>
        {/* Pie Chart */}
        <div style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          border: "1px solid #e0e0e0"
        }}>
          <h3 style={{ margin: "0 0 20px 0", color: "#1a1a1a" }}>Spending by Category</h3>
          {categoryData.length > 0 ? (
            <div style={{ height: "300px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value, name, props) => [
                      `₹${value.toFixed(2)}`, 
                      props.payload.name
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ 
              height: "300px", 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center",
              color: "#666"
            }}>
              No expense data available for chart
            </div>
          )}
        </div>

        {/* Bar Chart */}
        <div style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          border: "1px solid #e0e0e0"
        }}>
          <h3 style={{ margin: "0 0 20px 0", color: "#1a1a1a" }}>Monthly Spending Trend</h3>
          {monthlyChartData.length > 0 ? (
            <div style={{ height: "300px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`₹${value.toFixed(2)}`, 'Amount']} />
                  <Legend />
                  <Bar dataKey="total" fill="#8884d8" name="Total Spending" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ 
              height: "300px", 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center",
              color: "#666"
            }}>
              No monthly data available for chart
            </div>
          )}
        </div>
      </div>

      {/* Budget Progress Section */}
      {stats.totalBudget > 0 && (
        <div style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          border: "1px solid #e0e0e0",
          marginBottom: "30px"
        }}>
          <h3 style={{ margin: "0 0 20px 0", color: "#1a1a1a" }}>Budget Progress</h3>
          <div style={{ display: "grid", gap: "15px" }}>
            {categoryData
              .filter(item => item.budget > 0)
              .map((category, index) => (
                <div key={category.name} style={{ marginBottom: "15px" }}>
                  <div style={{ 
                    display: "flex", 
                    justifyContent: "space-between", 
                    alignItems: "center",
                    marginBottom: "5px"
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span style={{ fontSize: "18px" }}>{category.icon}</span>
                      <span style={{ fontWeight: "600" }}>{category.name}</span>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: "600" }}>
                        ₹{category.value.toFixed(2)} of ₹{category.budget.toFixed(2)}
                      </div>
                      <div style={{ 
                        fontSize: "12px", 
                        color: category.progress >= 100 ? '#dc3545' : 
                               category.progress >= 80 ? '#856404' : '#28a745',
                        fontWeight: "600"
                      }}>
                        {category.progress.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  <div style={{
                    width: "100%",
                    height: "8px",
                    backgroundColor: "#f0f0f0",
                    borderRadius: "4px",
                    overflow: "hidden"
                  }}>
                    <div 
                      style={{
                        width: `${Math.min(category.progress, 100)}%`,
                        height: "100%",
                        backgroundColor: category.progress >= 100 ? '#dc3545' : 
                                        category.progress >= 80 ? '#ffc107' : '#28a745',
                        borderRadius: "4px",
                        transition: "width 0.3s ease"
                      }}
                    />
                  </div>
                </div>
              ))}
            
            {categoryData.filter(item => item.budget > 0).length === 0 && (
              <div style={{ textAlign: "center", padding: "20px", color: "#666" }}>
                <p>No budgets set yet</p>
                <button 
                  onClick={() => navigate("/budgets")}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#007bff",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    marginTop: "10px"
                  }}
                >
                  Set Your First Budget
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recent Expenses */}
      <div style={{
        backgroundColor: "white",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        border: "1px solid #e0e0e0"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h3 style={{ margin: 0, color: "#1a1a1a" }}>Recent Expenses</h3>
          <button 
            onClick={() => navigate("/expenses")}
            style={{
              padding: "8px 16px",
              backgroundColor: "transparent",
              color: "#007bff",
              border: "1px solid #007bff",
              borderRadius: "6px",
              fontSize: "14px",
              cursor: "pointer"
            }}
          >
            View All
          </button>
        </div>

        {expenses.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
            <p>No expenses yet</p>
            <button 
              onClick={() => navigate("/add-expense")}
              style={{
                padding: "10px 20px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                marginTop: "10px"
              }}
            >
              Add Your First Expense
            </button>
          </div>
        ) : (
          <div>
            {expenses.slice(0, 5).map((expense) => (
              <div 
                key={expense.id} 
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "15px",
                  borderBottom: "1px solid #f0f0f0",
                  transition: "background-color 0.2s"
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = "#f8f9fa"}
                onMouseLeave={(e) => e.target.style.backgroundColor = "transparent"}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "8px",
                    backgroundColor: CATEGORY_CONFIG[expense.category]?.color || "#cccccc",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "16px"
                  }}>
                    {CATEGORY_CONFIG[expense.category]?.icon || '📦'}
                  </div>
                  <div>
                    <div style={{ fontWeight: "600", color: "#1a1a1a" }}>
                      {expense.category || "Uncategorized"}
                    </div>
                    {expense.note && (
                      <div style={{ color: "#666", fontSize: "14px" }}>
                        {expense.note}
                      </div>
                    )}
                    <div style={{ color: "#999", fontSize: "12px" }}>
                      {new Date(expense.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div style={{ 
                  fontSize: "1.1rem", 
                  fontWeight: "700", 
                  color: expense.category === 'Savings & Investments' ? "#28a745" : "#e74c3c" 
                }}>
                  ₹{parseFloat(expense.amount || 0).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}