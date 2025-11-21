import React, { useState } from 'react';
import { useGoals } from '../context/GoalsContext';
import { useNavigate } from 'react-router-dom';
import { Target, Plus, TrendingUp, Award, Calendar, IndianRupee } from 'lucide-react';

const GOAL_CATEGORIES = [
  'Emergency Fund',
  'Vacation',
  'New Vehicle',
  'Home Purchase',
  'Education',
  'Retirement',
  'Wedding',
  'Gadgets',
  'Health',
  'Investment',
  'Other'
];

const GOAL_TIMEFRAMES = [
  { label: 'Short Term (1-6 months)', months: 3 },
  { label: 'Medium Term (6-12 months)', months: 9 },
  { label: 'Long Term (1-2 years)', months: 18 },
  { label: 'Very Long Term (2+ years)', months: 36 }
];

export default function Goals() {
  const { goals, addGoal, deleteGoal, addToGoal, getActiveGoals, getCompletedGoals } = useGoals();
  const navigate = useNavigate();
  const [showAddForm, setShowAddForm] = useState(false);
  const [contributionAmount, setContributionAmount] = useState('');
  const [selectedGoal, setSelectedGoal] = useState(null);

  const [newGoal, setNewGoal] = useState({
    title: '',
    category: '',
    targetAmount: '',
    timeframe: '',
    description: '',
    targetDate: ''
  });

  const handleAddGoal = (e) => {
    e.preventDefault();
    
    const goalData = {
      title: newGoal.title,
      category: newGoal.category,
      targetAmount: parseFloat(newGoal.targetAmount),
      timeframe: newGoal.timeframe,
      description: newGoal.description,
      targetDate: newGoal.targetDate || calculateTargetDate(newGoal.timeframe)
    };

    addGoal(goalData);
    setNewGoal({
      title: '',
      category: '',
      targetAmount: '',
      timeframe: '',
      description: '',
      targetDate: ''
    });
    setShowAddForm(false);
  };

  const calculateTargetDate = (timeframeLabel) => {
    const timeframe = GOAL_TIMEFRAMES.find(t => t.label === timeframeLabel);
    if (!timeframe) return '';
    
    const date = new Date();
    date.setMonth(date.getMonth() + timeframe.months);
    return date.toISOString().split('T')[0];
  };

  const handleContribution = (goalId) => {
    const amount = parseFloat(contributionAmount);
    if (amount > 0) {
      addToGoal(goalId, amount);
      setContributionAmount('');
      setSelectedGoal(null);
    }
  };

  const calculateMonthlySavings = (goal) => {
    const targetDate = new Date(goal.targetDate);
    const today = new Date();
    const monthsRemaining = (targetDate.getFullYear() - today.getFullYear()) * 12 + 
                           (targetDate.getMonth() - today.getMonth());
    
    if (monthsRemaining <= 0) return goal.targetAmount - goal.currentAmount;
    
    return (goal.targetAmount - goal.currentAmount) / monthsRemaining;
  };

  const activeGoals = getActiveGoals();
  const completedGoals = getCompletedGoals();

  return (
    <div style={{ 
      padding: "20px",
      maxWidth: "1000px",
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
            <Target size={24} color="#1976d2" />
          </div>
          <div>
            <h1 style={{ 
              margin: 0, 
              color: "#1a1a1a", 
              fontSize: "2rem",
              fontWeight: "700"
            }}>
              Financial Goals
            </h1>
            <p style={{ 
              margin: "5px 0 0 0", 
              color: "#666", 
              fontSize: "1.1rem" 
            }}>
              Set and track your savings targets
            </p>
          </div>
        </div>
        
        <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
          <button 
            onClick={() => setShowAddForm(true)}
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
            <Plus size={18} />
            New Goal
          </button>
          <button 
            onClick={() => navigate("/dashboard")}
            style={{
              padding: "12px 24px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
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
            <Target size={20} color="#1976d2" />
            <h3 style={{ margin: 0, color: "#666", fontSize: "14px", fontWeight: "600" }}>ACTIVE GOALS</h3>
          </div>
          <p style={{ 
            margin: 0, 
            fontSize: "2rem", 
            fontWeight: "700", 
            color: "#1a1a1a" 
          }}>
            {activeGoals.length}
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
            <Award size={20} color="#28a745" />
            <h3 style={{ margin: 0, color: "#666", fontSize: "14px", fontWeight: "600" }}>COMPLETED</h3>
          </div>
          <p style={{ 
            margin: 0, 
            fontSize: "2rem", 
            fontWeight: "700", 
            color: "#1a1a1a" 
          }}>
            {completedGoals.length}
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
            <TrendingUp size={20} color="#ffc107" />
            <h3 style={{ margin: 0, color: "#666", fontSize: "14px", fontWeight: "600" }}>TOTAL TARGET</h3>
          </div>
          <p style={{ 
            margin: 0, 
            fontSize: "2rem", 
            fontWeight: "700", 
            color: "#1a1a1a" 
          }}>
            ₹{goals.reduce((sum, goal) => sum + goal.targetAmount, 0).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Add Goal Form */}
      {showAddForm && (
        <div style={{
          backgroundColor: "white",
          padding: "30px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          border: "1px solid #e0e0e0",
          marginBottom: "30px"
        }}>
          <h3 style={{ margin: "0 0 20px 0", color: "#1a1a1a" }}>Create New Goal</h3>
          
          <form onSubmit={handleAddGoal}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Goal Title *</label>
                <input
                  type="text"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                  placeholder="e.g., Emergency Fund, Vacation to Goa"
                  required
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #ced4da",
                    borderRadius: "6px",
                    fontSize: "16px"
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Category *</label>
                <select
                  value={newGoal.category}
                  onChange={(e) => setNewGoal({...newGoal, category: e.target.value})}
                  required
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #ced4da",
                    borderRadius: "6px",
                    fontSize: "16px"
                  }}
                >
                  <option value="">Select Category</option>
                  {GOAL_CATEGORIES.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Target Amount (₹) *</label>
                <input
                  type="number"
                  value={newGoal.targetAmount}
                  onChange={(e) => setNewGoal({...newGoal, targetAmount: e.target.value})}
                  placeholder="10000"
                  min="1"
                  required
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #ced4da",
                    borderRadius: "6px",
                    fontSize: "16px"
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Timeframe *</label>
                <select
                  value={newGoal.timeframe}
                  onChange={(e) => setNewGoal({...newGoal, timeframe: e.target.value})}
                  required
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #ced4da",
                    borderRadius: "6px",
                    fontSize: "16px"
                  }}
                >
                  <option value="">Select Timeframe</option>
                  {GOAL_TIMEFRAMES.map(timeframe => (
                    <option key={timeframe.label} value={timeframe.label}>{timeframe.label}</option>
                  ))}
                </select>
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Description</label>
                <textarea
                  value={newGoal.description}
                  onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                  placeholder="Describe your goal and why it's important..."
                  rows="3"
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #ced4da",
                    borderRadius: "6px",
                    fontSize: "16px",
                    resize: "vertical"
                  }}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: "15px", justifyContent: "flex-end" }}>
              <button 
                type="button"
                onClick={() => setShowAddForm(false)}
                style={{
                  padding: "12px 24px",
                  backgroundColor: "#6c757d",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "16px",
                  cursor: "pointer"
                }}
              >
                Cancel
              </button>
              <button 
                type="submit"
                style={{
                  padding: "12px 24px",
                  backgroundColor: "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "16px",
                  fontWeight: "600",
                  cursor: "pointer"
                }}
              >
                Create Goal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Active Goals */}
      <div style={{
        backgroundColor: "white",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        border: "1px solid #e0e0e0",
        marginBottom: "30px"
      }}>
        <h3 style={{ margin: "0 0 20px 0", color: "#1a1a1a" }}>Active Goals</h3>
        
        {activeGoals.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
            <Target size={48} color="#ddd" style={{ marginBottom: "15px" }} />
            <p>No active goals yet</p>
            <p>Create your first financial goal to get started!</p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "20px" }}>
            {activeGoals.map(goal => (
              <div key={goal.id} style={{
                padding: "20px",
                border: "1px solid #e0e0e0",
                borderRadius: "8px",
                backgroundColor: "#fafafa"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "15px" }}>
                  <div>
                    <h4 style={{ margin: "0 0 5px 0", color: "#1a1a1a" }}>{goal.title}</h4>
                    <p style={{ margin: "0 0 5px 0", color: "#666" }}>{goal.category}</p>
                    {goal.description && (
                      <p style={{ margin: 0, color: "#666", fontSize: "14px" }}>{goal.description}</p>
                    )}
                  </div>
                  
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button 
                      onClick={() => setSelectedGoal(goal.id)}
                      style={{
                        padding: "8px 16px",
                        backgroundColor: "#007bff",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "14px",
                        cursor: "pointer"
                      }}
                    >
                      Add Money
                    </button>
                    <button 
                      onClick={() => deleteGoal(goal.id)}
                      style={{
                        padding: "8px 16px",
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "14px",
                        cursor: "pointer"
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div style={{ marginBottom: "15px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                    <span style={{ fontWeight: "600" }}>
                      ₹{goal.currentAmount.toFixed(2)} of ₹{goal.targetAmount.toFixed(2)}
                    </span>
                    <span style={{ 
                      color: goal.progress >= 100 ? "#28a745" : "#666",
                      fontWeight: "600"
                    }}>
                      {goal.progress.toFixed(1)}%
                    </span>
                  </div>
                  <div style={{
                    width: "100%",
                    height: "10px",
                    backgroundColor: "#e0e0e0",
                    borderRadius: "5px",
                    overflow: "hidden"
                  }}>
                    <div 
                      style={{
                        width: `${goal.progress}%`,
                        height: "100%",
                        backgroundColor: goal.progress >= 100 ? "#28a745" : "#007bff",
                        borderRadius: "5px",
                        transition: "width 0.3s ease"
                      }}
                    />
                  </div>
                </div>

                {/* Goal Details */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "15px", fontSize: "14px", color: "#666" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                    <Calendar size={14} />
                    <span>Target: {new Date(goal.targetDate).toLocaleDateString()}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                    <IndianRupee size={14} />
                    <span>Monthly: ₹{calculateMonthlySavings(goal).toFixed(2)}</span>
                  </div>
                  <div>
                    <span>Remaining: ₹{(goal.targetAmount - goal.currentAmount).toFixed(2)}</span>
                  </div>
                </div>

                {/* Contribution Form */}
                {selectedGoal === goal.id && (
                  <div style={{ 
                    marginTop: "15px", 
                    padding: "15px", 
                    backgroundColor: "#e7f3ff", 
                    borderRadius: "6px",
                    border: "1px solid #b3d9ff"
                  }}>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                      <input
                        type="number"
                        value={contributionAmount}
                        onChange={(e) => setContributionAmount(e.target.value)}
                        placeholder="Amount to add"
                        min="1"
                        style={{
                          flex: 1,
                          padding: "8px",
                          border: "1px solid #ced4da",
                          borderRadius: "4px",
                          fontSize: "14px"
                        }}
                      />
                      <button 
                        onClick={() => handleContribution(goal.id)}
                        style={{
                          padding: "8px 16px",
                          backgroundColor: "#28a745",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          fontSize: "14px",
                          cursor: "pointer"
                        }}
                      >
                        Add
                      </button>
                      <button 
                        onClick={() => setSelectedGoal(null)}
                        style={{
                          padding: "8px 16px",
                          backgroundColor: "#6c757d",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          fontSize: "14px",
                          cursor: "pointer"
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          border: "1px solid #e0e0e0"
        }}>
          <h3 style={{ margin: "0 0 20px 0", color: "#1a1a1a" }}>Completed Goals 🎉</h3>
          <div style={{ display: "grid", gap: "15px" }}>
            {completedGoals.map(goal => (
              <div key={goal.id} style={{
                padding: "15px",
                border: "1px solid #28a745",
                borderRadius: "8px",
                backgroundColor: "#d4edda"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h4 style={{ margin: "0 0 5px 0", color: "#155724" }}>{goal.title}</h4>
                    <p style={{ margin: 0, color: "#155724", fontSize: "14px" }}>
                      Completed on {new Date(goal.completedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Award size={24} color="#28a745" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}