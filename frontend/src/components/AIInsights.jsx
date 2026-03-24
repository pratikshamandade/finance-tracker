import React, { useState, useEffect } from 'react';
import { Brain, TrendingUp, Zap, RefreshCw } from 'lucide-react';
import aiCategorizer from '../utils/aiCategorization';

const AIInsights = ({ expenses }) => {
  const [aiStats, setAiStats] = useState(null);
  const [accuracy, setAccuracy] = useState(0);

  useEffect(() => {
    updateAIStats();
    calculateAccuracy();
  }, [expenses]);

  const updateAIStats = () => {
    setAiStats(aiCategorizer.getStats());
  };

  const calculateAccuracy = () => {
    if (expenses.length === 0) {
      setAccuracy(0);
      return;
    }

    // Simulate accuracy calculation based on expense history
    let correctPredictions = 0;
    let totalChecked = 0;

    expenses.slice(0, 50).forEach(expense => {
      if (expense.description) {
        const predictions = aiCategorizer.categorizeExpense(expense.description, expense.amount);
        if (predictions.length > 0 && predictions[0].category === expense.category) {
          correctPredictions++;
        }
        totalChecked++;
      }
    });

    setAccuracy(totalChecked > 0 ? Math.round((correctPredictions / totalChecked) * 100) : 0);
  };

  const getAccuracyColor = (acc) => {
    if (acc >= 80) return '#28a745';
    if (acc >= 60) return '#ffc107';
    return '#dc3545';
  };

  if (!aiStats) return null;

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '20px',
      borderRadius: '12px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      border: '1px solid #e0e0e0',
      marginBottom: '20px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
        <Brain size={20} color="#007bff" />
        <h3 style={{ margin: 0, color: '#1a1a1a' }}>AI Assistant</h3>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '15px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', marginBottom: '5px' }}>
            <Zap size={16} color="#007bff" />
            <div style={{ fontSize: '12px', color: '#666' }}>Patterns Learned</div>
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1a1a1a' }}>
            {aiStats.totalLearned}
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>Accuracy</div>
          <div style={{ 
            fontSize: '1.5rem', 
            fontWeight: '700', 
            color: getAccuracyColor(accuracy)
          }}>
            {accuracy}%
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>Status</div>
          <div style={{ 
            fontSize: '1rem', 
            fontWeight: '700', 
            color: aiStats.totalLearned > 10 ? '#28a745' : '#ffc107'
          }}>
            {aiStats.totalLearned > 10 ? 'Active' : 'Learning'}
          </div>
        </div>
      </div>

      <div style={{
        marginTop: '15px',
        padding: '12px',
        backgroundColor: '#f8f9fa',
        borderRadius: '6px',
        fontSize: '12px',
        color: '#666',
        textAlign: 'center'
      }}>
        <TrendingUp size={12} style={{ display: 'inline', marginRight: '5px' }} />
        AI gets smarter as you use it more
      </div>
    </div>
  );
};

export default AIInsights;