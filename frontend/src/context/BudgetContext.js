import React, { createContext, useState, useContext, useEffect } from 'react';

const BudgetContext = createContext();

export const useBudget = () => {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error('useBudget must be used within a BudgetProvider');
  }
  return context;
};

export const BudgetProvider = ({ children }) => {
  const [budgets, setBudgets] = useState({});
  const [loading, setLoading] = useState(true);

  // Load budgets from localStorage on app start
  useEffect(() => {
    const savedBudgets = localStorage.getItem('budgets');
    if (savedBudgets) {
      setBudgets(JSON.parse(savedBudgets));
    }
    setLoading(false);
  }, []);

  // Save budgets to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('budgets', JSON.stringify(budgets));
  }, [budgets]);

  const setBudget = (category, amount) => {
    setBudgets(prev => ({
      ...prev,
      [category]: parseFloat(amount)
    }));
  };

  const getBudget = (category) => {
    return budgets[category] || 0;
  };

  const getRemainingBudget = (category, spentAmount) => {
    const budget = getBudget(category);
    return budget - spentAmount;
  };

  const getBudgetProgress = (category, spentAmount) => {
    const budget = getBudget(category);
    if (budget === 0) return 0;
    return (spentAmount / budget) * 100;
  };

  const value = {
    budgets,
    setBudget,
    getBudget,
    getRemainingBudget,
    getBudgetProgress,
    loading
  };

  return (
    <BudgetContext.Provider value={value}>
      {children}
    </BudgetContext.Provider>
  );
};