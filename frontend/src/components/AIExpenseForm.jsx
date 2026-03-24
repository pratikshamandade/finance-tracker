import React, { useState, useEffect, useRef } from 'react';
import { Brain, Zap, Check, X, Lightbulb } from 'lucide-react';
import aiCategorizer from '../utils/aiCategorization';

const AIExpenseForm = ({ onSubmit, initialData = {} }) => {
  const [formData, setFormData] = useState({
    amount: initialData.amount || '',
    description: initialData.description || '',
    category: initialData.category || '',
    date: initialData.date || new Date().toISOString().split('T')[0],
    note: initialData.note || ''
  });

  const [aiPredictions, setAiPredictions] = useState([]);
  const [showAiSuggestions, setShowAiSuggestions] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiStats, setAiStats] = useState(null);
  
  const descriptionRef = useRef(null);
  const analysisTimeoutRef = useRef(null);

  // Category configuration with emojis
  const categoryConfig = {
    'Food & Dining': { color: '#FF6B6B', emoji: '🍕' },
    'Transportation': { color: '#4ECDC4', emoji: '🚗' },
    'Shopping': { color: '#45B7D1', emoji: '🛍️' },
    'Entertainment': { color: '#96CEB4', emoji: '🎬' },
    'Bills & Utilities': { color: '#FFEAA7', emoji: '💡' },
    'Healthcare': { color: '#DDA0DD', emoji: '🏥' },
    'Education': { color: '#98D8C8', emoji: '📚' },
    'Travel': { color: '#F7DC6F', emoji: '✈️' },
    'Groceries': { color: '#BB8FCE', emoji: '🛒' },
    'Personal Care': { color: '#85C1E9', emoji: '💅' },
    'Savings & Investments': { color: '#28a745', emoji: '💰' },
    'Other': { color: '#F8C471', emoji: '📦' }
  };

  useEffect(() => {
    // Load AI stats
    setAiStats(aiCategorizer.getStats());
  }, []);

  // Analyze description when it changes
  useEffect(() => {
    if (formData.description.trim().length > 2) {
      setIsAnalyzing(true);
      
      // Debounce analysis
      if (analysisTimeoutRef.current) {
        clearTimeout(analysisTimeoutRef.current);
      }
      
      analysisTimeoutRef.current = setTimeout(() => {
        analyzeDescription();
      }, 500);
    } else {
      setAiPredictions([]);
      setShowAiSuggestions(false);
      setIsAnalyzing(false);
    }

    return () => {
      if (analysisTimeoutRef.current) {
        clearTimeout(analysisTimeoutRef.current);
      }
    };
  }, [formData.description]);

  const analyzeDescription = () => {
    if (!formData.description.trim()) return;
    
const predictions = formData.description.trim() ? 
  aiCategorizer.categorizeExpense(formData.description, formData.amount) : [];    setAiPredictions(predictions);
    setShowAiSuggestions(true);
    setIsAnalyzing(false);
    
    // Auto-select highest confidence prediction if no category selected
    if (!formData.category && predictions.length > 0 && predictions[0].confidence > 70) {
      setFormData(prev => ({
        ...prev,
        category: predictions[0].category
      }));
    }
  };

  const handleSuggestionClick = (prediction) => {
    setFormData(prev => ({
      ...prev,
      category: prediction.category
    }));
    setShowAiSuggestions(false);
    
    // Teach AI if user selects a different category than top prediction
    if (aiPredictions.length > 0 && prediction.category !== aiPredictions[0].category) {
      aiCategorizer.learnFromUser(formData.description.toLowerCase(), prediction.category);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.amount || !formData.category || !formData.description) {
      alert('Please fill in all required fields');
      return;
    }

    // Final learning from user's submission
    if (formData.description && formData.category) {
      aiCategorizer.categorizeExpense(formData.description, formData.amount, formData.category);
    }

    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount)
    });

    // Reset form
    setFormData({
      amount: '',
      description: '',
      category: '',
      date: new Date().toISOString().split('T')[0],
      note: ''
    });
    setAiPredictions([]);
    setShowAiSuggestions(false);
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return '#28a745';
    if (confidence >= 60) return '#ffc107';
    return '#dc3545';
  };

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '25px',
      borderRadius: '12px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      border: '1px solid #e0e0e0',
      position: 'relative'
    }}>
      {/* AI Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '20px',
        paddingBottom: '15px',
        borderBottom: '1px solid #f0f0f0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            padding: '8px',
            backgroundColor: '#007bff',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Brain size={20} color="white" />
          </div>
          <div>
            <h3 style={{ margin: 0, color: '#1a1a1a' }}>Add Expense</h3>
            <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
              AI-powered smart categorization
            </p>
          </div>
        </div>

        {aiStats && (
          <div style={{
            backgroundColor: '#f8f9fa',
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            color: '#666'
          }}>
            <Zap size={12} style={{ display: 'inline', marginRight: '4px' }} />
            Learned {aiStats.totalLearned} patterns
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gap: '20px' }}>
          {/* Amount */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Amount (₹) *
            </label>
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
              placeholder="0.00"
              step="0.01"
              min="0"
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ced4da',
                borderRadius: '6px',
                fontSize: '16px'
              }}
            />
          </div>

          {/* Description with AI Analysis */}
          <div style={{ position: 'relative' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Description *
              {isAnalyzing && (
                <span style={{ 
                  marginLeft: '10px', 
                  fontSize: '12px', 
                  color: '#007bff',
                  fontWeight: 'normal'
                }}>
                  <Brain size={12} style={{ display: 'inline', marginRight: '4px' }} />
                  AI is analyzing...
                </span>
              )}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                ref={descriptionRef}
                type="text"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Lunch at McDonald's, Uber ride, Netflix subscription..."
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ced4da',
                  borderRadius: '6px',
                  fontSize: '16px',
                  paddingRight: '40px'
                }}
              />
              {formData.description && (
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, description: '' }))}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '5px'
                  }}
                >
                  <X size={16} color="#666" />
                </button>
              )}
            </div>

            {/* AI Suggestions */}
            {showAiSuggestions && aiPredictions.length > 0 && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                backgroundColor: 'white',
                border: '1px solid #e0e0e0',
                borderRadius: '0 0 6px 6px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                zIndex: 1000,
                marginTop: '2px'
              }}>
                <div style={{
                  padding: '10px 15px',
                  backgroundColor: '#f8f9fa',
                  borderBottom: '1px solid #e9ecef',
                  fontSize: '12px',
                  color: '#666',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}>
                  <Lightbulb size={12} />
                  AI Category Suggestions
                </div>
                
                {aiPredictions.map((prediction, index) => (
                  <button
                    key={prediction.category}
                    type="button"
                    onClick={() => handleSuggestionClick(prediction)}
                    style={{
                      width: '100%',
                      padding: '12px 15px',
                      backgroundColor: formData.category === prediction.category ? '#e7f3ff' : 'transparent',
                      border: 'none',
                      borderBottom: index < aiPredictions.length - 1 ? '1px solid #f0f0f0' : 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 
                      formData.category === prediction.category ? '#e7f3ff' : 'transparent'
                    }
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '18px' }}>
                        {categoryConfig[prediction.category]?.emoji || '📦'}
                      </span>
                      <div>
                        <div style={{ fontWeight: '600', color: '#1a1a1a' }}>
                          {prediction.category}
                        </div>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          {prediction.reason}
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        padding: '4px 8px',
                        backgroundColor: getConfidenceColor(prediction.confidence) + '20',
                        color: getConfidenceColor(prediction.confidence),
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: '600'
                      }}>
                        {prediction.confidence}%
                      </div>
                      {formData.category === prediction.category && (
                        <Check size={16} color="#28a745" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Category Selection */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Category *
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ced4da',
                borderRadius: '6px',
                fontSize: '16px',
                backgroundColor: 'white'
              }}
            >
              <option value="">Select a category</option>
              {Object.keys(categoryConfig).map(category => (
                <option key={category} value={category}>
                  {categoryConfig[category].emoji} {category}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Date *
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ced4da',
                borderRadius: '6px',
                fontSize: '16px'
              }}
            />
          </div>

          {/* Note */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Note (Optional)
            </label>
            <textarea
              value={formData.note}
              onChange={(e) => setFormData(prev => ({ ...prev, note: e.target.value }))}
              placeholder="Additional details..."
              rows="3"
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ced4da',
                borderRadius: '6px',
                fontSize: '16px',
                resize: 'vertical'
              }}
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          style={{
            width: '100%',
            padding: '15px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            marginTop: '25px',
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#0056b3'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#007bff'}
        >
          Add Expense
        </button>
      </form>

      {/* AI Learning Info */}
      <div style={{
        marginTop: '20px',
        padding: '15px',
        backgroundColor: '#f8f9fa',
        borderRadius: '6px',
        border: '1px solid #e9ecef'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <Brain size={16} color="#007bff" />
          <span style={{ fontSize: '14px', fontWeight: '600', color: '#1a1a1a' }}>
            How AI Learning Works
          </span>
        </div>
        <p style={{ margin: 0, fontSize: '12px', color: '#666', lineHeight: '1.4' }}>
          The AI learns from your categorizations and gets smarter over time. 
          When you select a category different from the AI's suggestion, it learns your preference for next time.
        </p>
      </div>
    </div>
  );
};

export default AIExpenseForm;