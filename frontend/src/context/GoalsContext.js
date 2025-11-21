import React, { createContext, useState, useContext, useEffect } from 'react';

const GoalsContext = createContext();

export const useGoals = () => {
  const context = useContext(GoalsContext);
  if (!context) {
    throw new Error('useGoals must be used within a GoalsProvider');
  }
  return context;
};

export const GoalsProvider = ({ children }) => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load goals from localStorage
  useEffect(() => {
    const savedGoals = localStorage.getItem('financialGoals');
    if (savedGoals) {
      setGoals(JSON.parse(savedGoals));
    }
    setLoading(false);
  }, []);

  // Save goals to localStorage
  useEffect(() => {
    localStorage.setItem('financialGoals', JSON.stringify(goals));
  }, [goals]);

  const addGoal = (goal) => {
    const newGoal = {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      progress: 0,
      currentAmount: 0,
      ...goal
    };
    setGoals(prev => [...prev, newGoal]);
    return newGoal;
  };

  const updateGoal = (id, updates) => {
    setGoals(prev => prev.map(goal => 
      goal.id === id ? { ...goal, ...updates } : goal
    ));
  };

  const deleteGoal = (id) => {
    setGoals(prev => prev.filter(goal => goal.id !== id));
  };

  const addToGoal = (id, amount) => {
    setGoals(prev => prev.map(goal => {
      if (goal.id === id) {
        const newAmount = goal.currentAmount + amount;
        const newProgress = (newAmount / goal.targetAmount) * 100;
        return {
          ...goal,
          currentAmount: newAmount,
          progress: Math.min(newProgress, 100),
          lastContribution: new Date().toISOString(),
          completedAt: newProgress >= 100 ? new Date().toISOString() : goal.completedAt
        };
      }
      return goal;
    }));
  };

  const getGoalProgress = (id) => {
    const goal = goals.find(g => g.id === id);
    return goal ? goal.progress : 0;
  };

  const getCompletedGoals = () => goals.filter(goal => goal.progress >= 100);
  const getActiveGoals = () => goals.filter(goal => goal.progress < 100);

  const value = {
    goals,
    addGoal,
    updateGoal,
    deleteGoal,
    addToGoal,
    getGoalProgress,
    getCompletedGoals,
    getActiveGoals,
    loading
  };

  return (
    <GoalsContext.Provider value={value}>
      {children}
    </GoalsContext.Provider>
  );
};