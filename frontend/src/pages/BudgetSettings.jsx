import React, { useState, useEffect } from 'react';
import { useBudget } from '../context/BudgetContext';
import { useNavigate } from 'react-router-dom';
import { Settings, Save, TrendingUp } from 'lucide-react';

const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Groceries',
  'Personal Care',
  'Other'
];

export default function BudgetSettings() {
  const { budgets, setBudget, loading } = useBudget();
  const navigate = useNavigate();
  const [localBudgets, setLocalBudgets] = useState({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setLocalBudgets(budgets);
  }, [budgets]);

  const handleBudgetChange = (category, value) => {
    setLocalBudgets(prev => ({
      ...prev,
      [category]: value === '' ? '' : parseFloat(value)
    }));
  };

  const saveBudgets = () => {
    Object.entries(localBudgets).forEach(([category, amount]) => {
      if (amount !== '' && amount > 0) {
        setBudget(category, amount);
      }
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const getTotalBudget = () => {
    return Object.values(localBudgets).reduce((total, amount) => {
      return total + (typeof amount === 'number' ? amount : 0);
    }, 0);
  };

  if (loading) {
    return (
      <div style={{ padding: "40px 20px", textAlign: "center" }}>
        <div style={{ fontSize: "18px", color: "#666" }}>Loading budget settings...</div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: "20px",
      maxWidth: "800px",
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
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            padding: "10px",
            backgroundColor: "#e3f2fd",
            borderRadius: "8px"
          }}>
            <Settings size={24} color="#1976d2" />
          </div>
          <div>
            <h1 style={{ 
              margin: 0, 
              color: "#1a1a1a", 
              fontSize: "2rem",
              fontWeight: "700"
            }}>
              Budget Settings
            </h1>
            <p style={{ 
              margin: "5px 0 0 0", 
              color: "#666", 
              fontSize: "1.1rem" 
            }}>
              Set monthly budgets for each category
            </p>
          </div>
        </div>
        
        <button 
          onClick={() => navigate("/dashboard")}
          style={{
            padding: "10px 20px",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontSize: "14px",
            cursor: "pointer"
          }}
        >
          Back to Dashboard
        </button>
      </div>

      {/* Total Budget Summary */}
      <div style={{
        backgroundColor: "white",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        border: "1px solid #e0e0e0",
        marginBottom: "30px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "15px" }}>
          <div style={{
            padding: "10px",
            backgroundColor: "#e8f5e8",
            borderRadius: "8px"
          }}>
            <TrendingUp size={20} color="#388e3c" />
          </div>
          <h3 style={{ margin: 0, color: "#666", fontSize: "14px", fontWeight: "600" }}>TOTAL MONTHLY BUDGET</h3>
        </div>
        <p style={{ 
          margin: 0, 
          fontSize: "2rem", 
          fontWeight: "700", 
          color: "#1a1a1a" 
        }}>
          ₹{getTotalBudget().toFixed(2)}
        </p>
        <p style={{ margin: "5px 0 0 0", color: "#666", fontSize: "14px" }}>
          Across {Object.keys(localBudgets).filter(key => localBudgets[key] > 0).length} categories
        </p>
      </div>

      {/* Budget Inputs */}
      <div style={{
        backgroundColor: "white",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        border: "1px solid #e0e0e0"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "25px" }}>
          <h3 style={{ margin: 0, color: "#1a1a1a" }}>Category Budgets</h3>
          {saved && (
            <div style={{
              padding: "8px 16px",
              backgroundColor: "#d4edda",
              color: "#155724",
              borderRadius: "6px",
              fontSize: "14px"
            }}>
              Budgets saved successfully!
            </div>
          )}
        </div>

        <div style={{ display: "grid", gap: "20px" }}>
          {CATEGORIES.map(category => (
            <div key={category} style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr auto",
              gap: "15px",
              alignItems: "center",
              padding: "20px",
              border: "1px solid #f0f0f0",
              borderRadius: "8px",
              backgroundColor: "#fafafa"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ fontSize: "20px" }}>
                  {category === 'Food & Dining' && '🍕'}
                  {category === 'Transportation' && '🚗'}
                  {category === 'Shopping' && '🛍️'}
                  {category === 'Entertainment' && '🎬'}
                  {category === 'Bills & Utilities' && '💡'}
                  {category === 'Healthcare' && '🏥'}
                  {category === 'Education' && '📚'}
                  {category === 'Travel' && '✈️'}
                  {category === 'Groceries' && '🛒'}
                  {category === 'Personal Care' && '💅'}
                  {category === 'Other' && '📦'}
                </span>
                <span style={{ fontWeight: "600", color: "#1a1a1a" }}>{category}</span>
              </div>
              
              <div style={{ position: "relative" }}>
                <span style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#666",
                  fontWeight: "600"
                }}>
                  ₹
                </span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={localBudgets[category] || ''}
                  onChange={(e) => handleBudgetChange(category, e.target.value)}
                  min="0"
                  step="0.01"
                  style={{
                    width: "100%",
                    padding: "12px 12px 12px 30px",
                    border: "1px solid #ced4da",
                    borderRadius: "6px",
                    fontSize: "16px",
                    boxSizing: "border-box"
                  }}
                />
              </div>
              
              <div style={{ textAlign: "right", color: "#666", fontSize: "14px" }}>
                {localBudgets[category] ? `₹${localBudgets[category].toFixed(2)}/month` : 'Not set'}
              </div>
            </div>
          ))}
        </div>

        {/* Save Button */}
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "30px" }}>
          <button 
            onClick={saveBudgets}
            style={{
              padding: "12px 30px",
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
            <Save size={18} />
            Save Budgets
          </button>
        </div>
      </div>

      {/* Tips */}
      <div style={{
        backgroundColor: "#e7f3ff",
        padding: "20px",
        borderRadius: "8px",
        marginTop: "30px",
        border: "1px solid #b3d9ff"
      }}>
        <h4 style={{ margin: "0 0 10px 0", color: "#0066cc" }}>💡 Budgeting Tips</h4>
        <ul style={{ margin: 0, paddingLeft: "20px", color: "#0066cc" }}>
          <li>Start with your essential categories first (Food, Bills, Transportation)</li>
          <li>Review your past spending to set realistic budgets</li>
          <li>Remember to include some budget for entertainment and personal care</li>
          <li>Adjust your budgets as your spending patterns change</li>
        </ul>
      </div>
    </div>
  );
}