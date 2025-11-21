import React from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, Lightbulb } from 'lucide-react';

export default function ExpenseInsights({ expenses, budgets }) {
  const getMonthlySpending = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    return expenses
      .filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
      })
      .reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);
  };

  const getTopCategories = () => {
    const categoryTotals = expenses.reduce((acc, expense) => {
      const category = expense.category || 'Other';
      acc[category] = (acc[category] || 0) + parseFloat(expense.amount || 0);
      return acc;
    }, {});

    return Object.entries(categoryTotals)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([name, amount]) => ({ name, amount }));
  };

  const getSpendingTrend = () => {
    const monthlyData = expenses.reduce((acc, expense) => {
      const date = new Date(expense.date);
      const monthYear = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      
      if (!acc[monthYear]) {
        acc[monthYear] = 0;
      }
      acc[monthYear] += parseFloat(expense.amount || 0);
      return acc;
    }, {});

    const monthlyValues = Object.values(monthlyData);
    if (monthlyValues.length < 2) return 'stable';

    const current = monthlyValues[monthlyValues.length - 1];
    const previous = monthlyValues[monthlyValues.length - 2];
    
    if (current > previous * 1.1) return 'increasing';
    if (current < previous * 0.9) return 'decreasing';
    return 'stable';
  };

  const monthlySpending = getMonthlySpending();
  const topCategories = getTopCategories();
  const spendingTrend = getSpendingTrend();

  const insights = [];

  // Budget insights
  Object.entries(budgets).forEach(([category, budget]) => {
    if (budget > 0) {
      const spent = expenses
        .filter(expense => expense.category === category)
        .reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);
      
      const progress = (spent / budget) * 100;
      
      if (progress >= 100) {
        insights.push({
          type: 'warning',
          icon: AlertTriangle,
          message: `You've exceeded your ${category} budget by ₹${(spent - budget).toFixed(2)}`,
          color: '#dc3545'
        });
      } else if (progress >= 80) {
        insights.push({
          type: 'info',
          icon: AlertTriangle,
          message: `You're approaching your ${category} budget limit`,
          color: '#ffc107'
        });
      }
    }
  });

  // Spending trend insight
  if (spendingTrend === 'increasing') {
    insights.push({
      type: 'info',
      icon: TrendingUp,
      message: 'Your spending has increased compared to last month',
      color: '#dc3545'
    });
  } else if (spendingTrend === 'decreasing') {
    insights.push({
      type: 'success',
      icon: TrendingDown,
      message: 'Great! Your spending has decreased compared to last month',
      color: '#28a745'
    });
  }

  // Top categories insight
  if (topCategories.length > 0) {
    const topCategory = topCategories[0];
    if (topCategory.amount > monthlySpending * 0.5) {
      insights.push({
        type: 'info',
        icon: Lightbulb,
        message: `Over 50% of your spending is on ${topCategory.name}. Consider diversifying.`,
        color: '#17a2b8'
      });
    }
  }

  if (insights.length === 0) {
    insights.push({
      type: 'success',
      icon: Lightbulb,
      message: 'Your spending patterns look healthy! Keep tracking your expenses.',
      color: '#28a745'
    });
  }

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '25px',
      borderRadius: '12px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      border: '1px solid #e0e0e0',
      marginBottom: '30px'
    }}>
      <h3 style={{ 
        margin: '0 0 20px 0', 
        color: '#1a1a1a',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        <Lightbulb size={20} color="#ffc107" />
        Smart Insights
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {insights.slice(0, 3).map((insight, index) => {
          const Icon = insight.icon;
          return (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '15px',
                backgroundColor: `${insight.color}15`,
                border: `1px solid ${insight.color}30`,
                borderRadius: '8px'
              }}
            >
              <Icon size={18} color={insight.color} />
              <div style={{ flex: 1, color: insight.color, fontSize: '14px', lineHeight: '1.4' }}>
                {insight.message}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        marginTop: '20px',
        paddingTop: '20px',
        borderTop: '1px solid #f0f0f0'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>Monthly Spend</div>
          <div style={{ fontSize: '1.2rem', fontWeight: '700', color: '#1a1a1a' }}>
            ₹{monthlySpending.toFixed(2)}
          </div>
        </div>
        
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>Top Category</div>
          <div style={{ fontSize: '1.2rem', fontWeight: '700', color: '#1a1a1a' }}>
            {topCategories[0]?.name || 'N/A'}
          </div>
        </div>
        
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>Trend</div>
          <div style={{ 
            fontSize: '1.2rem', 
            fontWeight: '700', 
            color: spendingTrend === 'increasing' ? '#dc3545' : 
                   spendingTrend === 'decreasing' ? '#28a745' : '#6c757d'
          }}>
            {spendingTrend === 'increasing' ? '↑' : 
             spendingTrend === 'decreasing' ? '↓' : '→'}
          </div>
        </div>
      </div>
    </div>
  );
}