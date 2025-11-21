import React, { useState } from 'react';
import { useNetWorth } from '../context/NetWorthContext';
import { useGoals } from '../context/GoalsContext';
import { TrendingUp, TrendingDown, Plus, Home, Car, CreditCard, School, Building } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ASSET_CATEGORIES = [
  'Cash & Savings',
  'Investments',
  'Real Estate',
  'Vehicle',
  'Retirement Funds',
  'Other Assets'
];

const LIABILITY_CATEGORIES = [
  'Credit Card Debt',
  'Student Loans',
  'Mortgage',
  'Car Loan',
  'Personal Loan',
  'Other Debt'
];

export default function NetWorthDashboard() {
  const { 
    assets, 
    liabilities, 
    addAsset, 
    addLiability, 
    deleteAsset, 
    deleteLiability,
    totalAssets, 
    totalLiabilities, 
    netWorth,
    netWorthHistory 
  } = useNetWorth();
  
  const { goals } = useGoals();
  const [showAssetForm, setShowAssetForm] = useState(false);
  const [showLiabilityForm, setShowLiabilityForm] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const [newAsset, setNewAsset] = useState({
    name: '',
    category: '',
    amount: '',
    description: ''
  });

  const [newLiability, setNewLiability] = useState({
    name: '',
    category: '',
    amount: '',
    interestRate: '',
    description: ''
  });

  const handleAddAsset = (e) => {
    e.preventDefault();
    addAsset({
      ...newAsset,
      amount: parseFloat(newAsset.amount)
    });
    setNewAsset({ name: '', category: '', amount: '', description: '' });
    setShowAssetForm(false);
  };

  const handleAddLiability = (e) => {
    e.preventDefault();
    addLiability({
      ...newLiability,
      amount: parseFloat(newLiability.amount),
      interestRate: newLiability.interestRate ? parseFloat(newLiability.interestRate) : 0
    });
    setNewLiability({ name: '', category: '', amount: '', interestRate: '', description: '' });
    setShowLiabilityForm(false);
  };

  // Calculate financial health score
  const calculateHealthScore = () => {
    let score = 100;

    // Net worth positive/negative
    if (netWorth < 0) score -= 30;
    else if (netWorth > totalAssets * 0.2) score += 20;

    // Debt-to-asset ratio
    const debtRatio = totalLiabilities / totalAssets;
    if (debtRatio > 0.5) score -= 25;
    else if (debtRatio < 0.2) score += 15;

    // Emergency fund (assuming goals include emergency fund)
    const emergencyFund = goals.find(g => g.category === 'Emergency Fund');
    if (emergencyFund && emergencyFund.progress >= 100) score += 20;
    else if (!emergencyFund) score -= 10;

    return Math.max(0, Math.min(100, score));
  };

  const healthScore = calculateHealthScore();

  const getHealthLevel = (score) => {
    if (score >= 80) return { level: 'Excellent', color: '#28a745', emoji: '🎉' };
    if (score >= 70) return { level: 'Good', color: '#17a2b8', emoji: '👍' };
    if (score >= 60) return { level: 'Fair', color: '#ffc107', emoji: '💪' };
    return { level: 'Needs Attention', color: '#dc3545', emoji: '🚨' };
  };

  const health = getHealthLevel(healthScore);

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Real Estate': return <Home size={16} />;
      case 'Vehicle': return <Car size={16} />;
      case 'Credit Card Debt': return <CreditCard size={16} />;
      case 'Student Loans': return <School size={16} />;
      case 'Mortgage': return <Building size={16} />;
      default: return <TrendingUp size={16} />;
    }
  };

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
        <TrendingUp size={20} color="#17a2b8" />
        Net Worth & Financial Health
      </h3>

      {/* Financial Health Score */}
      <div style={{
        backgroundColor: `${health.color}15`,
        border: `1px solid ${health.color}30`,
        padding: "20px",
        borderRadius: "8px",
        marginBottom: "20px",
        textAlign: "center"
      }}>
        <div style={{ fontSize: "14px", color: "#666", marginBottom: "5px" }}>
          Your Financial Health Score
        </div>
        <div style={{ 
          fontSize: "2.5rem", 
          fontWeight: "700", 
          color: health.color,
          marginBottom: "5px"
        }}>
          {healthScore}/100
        </div>
        <div style={{ 
          fontSize: "16px", 
          color: health.color,
          fontWeight: "600",
          marginBottom: "10px"
        }}>
          {health.emoji} {health.level}
        </div>
        <div style={{ fontSize: "12px", color: "#666" }}>
          {healthScore >= 80 
            ? "Excellent! Your finances are in great shape"
            : healthScore >= 70
            ? "Good! You're on the right track"
            : healthScore >= 60
            ? "Fair - Some areas need attention"
            : "Let's work on improving your financial health"
          }
        </div>
      </div>

      {/* Net Worth Summary */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "15px",
        marginBottom: "20px"
      }}>
        <div style={{
          padding: "15px",
          backgroundColor: "#e8f5e8",
          borderRadius: "8px",
          textAlign: "center"
        }}>
          <div style={{ fontSize: "12px", color: "#666", marginBottom: "5px" }}>Total Assets</div>
          <div style={{ fontSize: "1.5rem", fontWeight: "700", color: "#28a745" }}>
            ₹{totalAssets.toFixed(2)}
          </div>
        </div>

        <div style={{
          padding: "15px",
          backgroundColor: "#f8d7da",
          borderRadius: "8px",
          textAlign: "center"
        }}>
          <div style={{ fontSize: "12px", color: "#666", marginBottom: "5px" }}>Total Liabilities</div>
          <div style={{ fontSize: "1.5rem", fontWeight: "700", color: "#dc3545" }}>
            ₹{totalLiabilities.toFixed(2)}
          </div>
        </div>

        <div style={{
          padding: "15px",
          backgroundColor: netWorth >= 0 ? "#e8f5e8" : "#f8d7da",
          borderRadius: "8px",
          textAlign: "center"
        }}>
          <div style={{ fontSize: "12px", color: "#666", marginBottom: "5px" }}>Net Worth</div>
          <div style={{ 
            fontSize: "1.5rem", 
            fontWeight: "700", 
            color: netWorth >= 0 ? "#28a745" : "#dc3545" 
          }}>
            ₹{netWorth.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button
          onClick={() => setActiveTab('overview')}
          style={{
            padding: "10px 20px",
            backgroundColor: activeTab === 'overview' ? "#007bff" : "#f8f9fa",
            color: activeTab === 'overview' ? "white" : "#666",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "14px"
          }}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('assets')}
          style={{
            padding: "10px 20px",
            backgroundColor: activeTab === 'assets' ? "#28a745" : "#f8f9fa",
            color: activeTab === 'assets' ? "white" : "#666",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "14px"
          }}
        >
          Assets ({assets.length})
        </button>
        <button
          onClick={() => setActiveTab('liabilities')}
          style={{
            padding: "10px 20px",
            backgroundColor: activeTab === 'liabilities' ? "#dc3545" : "#f8f9fa",
            color: activeTab === 'liabilities' ? "white" : "#666",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "14px"
          }}
        >
          Liabilities ({liabilities.length})
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div>
          {/* Net Worth Chart */}
          <div style={{ height: "200px", marginBottom: "20px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={netWorthHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`₹${value.toFixed(2)}`, 'Net Worth']} />
                <Legend />
                <Bar dataKey="netWorth" fill="#8884d8" name="Net Worth" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Actions */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <button 
              onClick={() => setShowAssetForm(true)}
              style={{
                padding: "12px",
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
              <Plus size={14} />
              Add Asset
            </button>
            <button 
              onClick={() => setShowLiabilityForm(true)}
              style={{
                padding: "12px",
                backgroundColor: "#dc3545",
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
              <Plus size={14} />
              Add Liability
            </button>
          </div>

          {/* Financial Tips */}
          <div style={{
            backgroundColor: "#e7f3ff",
            padding: "15px",
            borderRadius: "6px",
            marginTop: "15px",
            border: "1px solid #b3d9ff"
          }}>
            <h4 style={{ margin: "0 0 10px 0", color: "#0066cc" }}>💡 Financial Tips</h4>
            {netWorth < 0 ? (
              <p style={{ margin: 0, color: "#0066cc", fontSize: "14px" }}>
                <strong>Focus on debt reduction:</strong> Pay down high-interest debts first and consider consolidating loans to lower your interest rates.
              </p>
            ) : totalLiabilities > totalAssets * 0.4 ? (
              <p style={{ margin: 0, color: "#0066cc", fontSize: "14px" }}>
                <strong>Reduce debt-to-asset ratio:</strong> Aim to keep liabilities below 40% of your total assets for better financial health.
              </p>
            ) : (
              <p style={{ margin: 0, color: "#0066cc", fontSize: "14px" }}>
                <strong>Great job!</strong> Consider investing surplus funds to grow your net worth through compound interest.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Assets Tab */}
      {activeTab === 'assets' && (
        <div>
          {assets.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
              <TrendingUp size={48} color="#ddd" style={{ marginBottom: "15px" }} />
              <p>No assets added yet</p>
              <button 
                onClick={() => setShowAssetForm(true)}
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  marginTop: "10px"
                }}
              >
                Add Your First Asset
              </button>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "10px" }}>
              {assets.map(asset => (
                <div key={asset.id} style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "15px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "6px",
                  backgroundColor: "#fafafa"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    {getCategoryIcon(asset.category)}
                    <div>
                      <div style={{ fontWeight: "600" }}>{asset.name}</div>
                      <div style={{ fontSize: "12px", color: "#666" }}>{asset.category}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ fontWeight: "700", color: "#28a745" }}>
                      ₹{asset.amount.toFixed(2)}
                    </div>
                    <button 
                      onClick={() => deleteAsset(asset.id)}
                      style={{
                        padding: "5px 10px",
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "12px",
                        cursor: "pointer"
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Liabilities Tab */}
      {activeTab === 'liabilities' && (
        <div>
          {liabilities.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
              <TrendingDown size={48} color="#ddd" style={{ marginBottom: "15px" }} />
              <p>No liabilities added yet</p>
              <button 
                onClick={() => setShowLiabilityForm(true)}
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#dc3545",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  marginTop: "10px"
                }}
              >
                Add Liability
              </button>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "10px" }}>
              {liabilities.map(liability => (
                <div key={liability.id} style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "15px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "6px",
                  backgroundColor: "#fafafa"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    {getCategoryIcon(liability.category)}
                    <div>
                      <div style={{ fontWeight: "600" }}>{liability.name}</div>
                      <div style={{ fontSize: "12px", color: "#666" }}>
                        {liability.category}
                        {liability.interestRate > 0 && ` • ${liability.interestRate}% interest`}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ fontWeight: "700", color: "#dc3545" }}>
                      ₹{liability.amount.toFixed(2)}
                    </div>
                    <button 
                      onClick={() => deleteLiability(liability.id)}
                      style={{
                        padding: "5px 10px",
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "12px",
                        cursor: "pointer"
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Asset Form */}
      {showAssetForm && (
        <div style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          backgroundColor: "white",
          padding: "30px",
          borderRadius: "12px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
          zIndex: 1000,
          width: "90%",
          maxWidth: "500px"
        }}>
          <h4 style={{ margin: "0 0 20px 0" }}>Add New Asset</h4>
          <form onSubmit={handleAddAsset}>
            <div style={{ display: "grid", gap: "15px", marginBottom: "20px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>Asset Name</label>
                <input
                  type="text"
                  value={newAsset.name}
                  onChange={(e) => setNewAsset({...newAsset, name: e.target.value})}
                  placeholder="e.g., Savings Account, Car, House"
                  required
                  style={{ width: "100%", padding: "10px", border: "1px solid #ced4da", borderRadius: "4px" }}
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>Category</label>
                <select
                  value={newAsset.category}
                  onChange={(e) => setNewAsset({...newAsset, category: e.target.value})}
                  required
                  style={{ width: "100%", padding: "10px", border: "1px solid #ced4da", borderRadius: "4px" }}
                >
                  <option value="">Select Category</option>
                  {ASSET_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>Value (₹)</label>
                <input
                  type="number"
                  value={newAsset.amount}
                  onChange={(e) => setNewAsset({...newAsset, amount: e.target.value})}
                  placeholder="100000"
                  min="0"
                  required
                  style={{ width: "100%", padding: "10px", border: "1px solid #ced4da", borderRadius: "4px" }}
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>Description (Optional)</label>
                <textarea
                  value={newAsset.description}
                  onChange={(e) => setNewAsset({...newAsset, description: e.target.value})}
                  placeholder="Additional details..."
                  rows="2"
                  style={{ width: "100%", padding: "10px", border: "1px solid #ced4da", borderRadius: "4px" }}
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button 
                type="button"
                onClick={() => setShowAssetForm(false)}
                style={{ padding: "10px 20px", backgroundColor: "#6c757d", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
              >
                Cancel
              </button>
              <button 
                type="submit"
                style={{ padding: "10px 20px", backgroundColor: "#28a745", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
              >
                Add Asset
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Liability Form */}
      {showLiabilityForm && (
        <div style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          backgroundColor: "white",
          padding: "30px",
          borderRadius: "12px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
          zIndex: 1000,
          width: "90%",
          maxWidth: "500px"
        }}>
          <h4 style={{ margin: "0 0 20px 0" }}>Add New Liability</h4>
          <form onSubmit={handleAddLiability}>
            <div style={{ display: "grid", gap: "15px", marginBottom: "20px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>Liability Name</label>
                <input
                  type="text"
                  value={newLiability.name}
                  onChange={(e) => setNewLiability({...newLiability, name: e.target.value})}
                  placeholder="e.g., Credit Card, Student Loan, Mortgage"
                  required
                  style={{ width: "100%", padding: "10px", border: "1px solid #ced4da", borderRadius: "4px" }}
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>Category</label>
                <select
                  value={newLiability.category}
                  onChange={(e) => setNewLiability({...newLiability, category: e.target.value})}
                  required
                  style={{ width: "100%", padding: "10px", border: "1px solid #ced4da", borderRadius: "4px" }}
                >
                  <option value="">Select Category</option>
                  {LIABILITY_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>Amount Owed (₹)</label>
                <input
                  type="number"
                  value={newLiability.amount}
                  onChange={(e) => setNewLiability({...newLiability, amount: e.target.value})}
                  placeholder="50000"
                  min="0"
                  required
                  style={{ width: "100%", padding: "10px", border: "1px solid #ced4da", borderRadius: "4px" }}
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>Interest Rate % (Optional)</label>
                <input
                  type="number"
                  value={newLiability.interestRate}
                  onChange={(e) => setNewLiability({...newLiability, interestRate: e.target.value})}
                  placeholder="15.5"
                  min="0"
                  step="0.1"
                  style={{ width: "100%", padding: "10px", border: "1px solid #ced4da", borderRadius: "4px" }}
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>Description (Optional)</label>
                <textarea
                  value={newLiability.description}
                  onChange={(e) => setNewLiability({...newLiability, description: e.target.value})}
                  placeholder="Additional details..."
                  rows="2"
                  style={{ width: "100%", padding: "10px", border: "1px solid #ced4da", borderRadius: "4px" }}
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button 
                type="button"
                onClick={() => setShowLiabilityForm(false)}
                style={{ padding: "10px 20px", backgroundColor: "#6c757d", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
              >
                Cancel
              </button>
              <button 
                type="submit"
                style={{ padding: "10px 20px", backgroundColor: "#dc3545", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
              >
                Add Liability
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Overlay for modals */}
      {(showAssetForm || showLiabilityForm) && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          zIndex: 999
        }} />
      )}
    </div>
  );
}