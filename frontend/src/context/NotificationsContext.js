import React, { createContext, useState, useContext, useEffect } from 'react';

const NotificationsContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationsProvider');
  }
  return context;
};

export const NotificationsProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [settings, setSettings] = useState({
    budgetAlerts: true,
    billReminders: true,
    weeklySummaries: true,
    spendingAlerts: true,
    goalProgress: true,
    pushEnabled: false
  });

  // Load notifications and settings from localStorage
  useEffect(() => {
    const savedNotifications = localStorage.getItem('finance_notifications');
    const savedSettings = localStorage.getItem('notification_settings');
    
    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    }
    
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('finance_notifications', JSON.stringify(notifications));
    setUnreadCount(notifications.filter(n => !n.read).length);
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('notification_settings', JSON.stringify(settings));
  }, [settings]);

  // Add a new notification
  const addNotification = (notification) => {
    const newNotification = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      read: false,
      ...notification
    };

    setNotifications(prev => [newNotification, ...prev.slice(0, 49)]); // Keep last 50

    // Show browser notification if enabled
    if (settings.pushEnabled && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/icons/icon-192x192.png'
      });
    }

    return newNotification;
  };

  // Mark notification as read
  const markAsRead = (notificationId) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId ? { ...notification, read: true } : notification
      )
    );
  };

  // Mark all as read
  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  // Delete notification
  const deleteNotification = (notificationId) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  // Clear all notifications
  const clearAll = () => {
    setNotifications([]);
  };

  // Update settings
  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  // Request browser notification permission
  const requestPermission = async () => {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      updateSettings({ pushEnabled: true });
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        updateSettings({ pushEnabled: true });
        return true;
      }
    }

    updateSettings({ pushEnabled: false });
    return false;
  };

  // Smart notification generators
  const checkBudgetAlerts = (expenses, budgets, currentMonthTotal) => {
    if (!settings.budgetAlerts) return;

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    // Check category budgets
    Object.entries(budgets).forEach(([category, budgetAmount]) => {
      if (budgetAmount > 0) {
        const categorySpent = expenses
          .filter(expense => {
            const expenseDate = new Date(expense.date);
            return expense.category === category &&
                   expenseDate.getMonth() === currentMonth &&
                   expenseDate.getFullYear() === currentYear;
          })
          .reduce((sum, expense) => sum + parseFloat(expense.amount), 0);

        const progress = (categorySpent / budgetAmount) * 100;

        if (progress >= 100) {
          addNotification({
            type: 'budget_alert',
            title: '💰 Budget Exceeded',
            message: `You've exceeded your ${category} budget by ₹${(categorySpent - budgetAmount).toFixed(2)}`,
            severity: 'high',
            category: category
          });
        } else if (progress >= 80) {
          addNotification({
            type: 'budget_warning',
            title: '⚠️ Budget Warning',
            message: `You've used ${Math.round(progress)}% of your ${category} budget`,
            severity: 'medium',
            category: category
          });
        }
      }
    });

    // Check total monthly budget
    const totalBudget = Object.values(budgets).reduce((sum, budget) => sum + budget, 0);
    if (totalBudget > 0) {
      const totalProgress = (currentMonthTotal / totalBudget) * 100;
      
      if (totalProgress >= 90) {
        addNotification({
          type: 'total_budget_alert',
          title: '📊 Monthly Budget Alert',
          message: `You've used ${Math.round(totalProgress)}% of your monthly budget`,
          severity: totalProgress >= 100 ? 'high' : 'medium'
        });
      }
    }
  };

  const checkBillReminders = (expenses) => {
    if (!settings.billReminders) return;

    const recurringBills = [
      { name: 'Electricity Bill', day: 1, category: 'Bills & Utilities' },
      { name: 'Internet Bill', day: 5, category: 'Bills & Utilities' },
      { name: 'Rent', day: 1, category: 'Bills & Utilities' },
      { name: 'Netflix', day: 15, category: 'Entertainment' },
      { name: 'Phone Bill', day: 10, category: 'Bills & Utilities' }
    ];

    const today = new Date();
    const currentDay = today.getDate();

    recurringBills.forEach(bill => {
      // Check if bill is due in next 3 days
      if (currentDay >= bill.day - 3 && currentDay <= bill.day) {
        // Check if bill was already paid this month
        const paidThisMonth = expenses.some(expense => {
          const expenseDate = new Date(expense.date);
          return expense.category === bill.category &&
                 expenseDate.getMonth() === today.getMonth() &&
                 expenseDate.getFullYear() === today.getFullYear() &&
                 expense.note?.toLowerCase().includes(bill.name.toLowerCase());
        });

        if (!paidThisMonth) {
          const daysUntilDue = bill.day - currentDay;
          let message = '';
          
          if (daysUntilDue === 0) {
            message = `${bill.name} is due today!`;
          } else if (daysUntilDue === 1) {
            message = `${bill.name} is due tomorrow!`;
          } else {
            message = `${bill.name} is due in ${daysUntilDue} days`;
          }

          addNotification({
            type: 'bill_reminder',
            title: '📅 Bill Reminder',
            message: message,
            severity: daysUntilDue === 0 ? 'high' : 'medium',
            category: bill.category
          });
        }
      }
    });
  };

  const checkSpendingPatterns = (expenses) => {
    if (!settings.spendingAlerts) return;

    const today = new Date();
    const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Check for unusual spending
    const recentExpenses = expenses.filter(expense => 
      new Date(expense.date) >= oneWeekAgo
    );

    const totalSpent = recentExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
    const avgDailySpend = totalSpent / 7;

    // If today's spending is 3x average, alert
    const todayExpenses = recentExpenses.filter(expense => 
      new Date(expense.date).toDateString() === today.toDateString()
    );
    const todaySpent = todayExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);

    if (todaySpent > avgDailySpend * 3 && avgDailySpend > 0) {
      addNotification({
        type: 'spending_alert',
        title: '🚨 Unusual Spending',
        message: `You've spent ₹${todaySpent.toFixed(2)} today - significantly higher than your average`,
        severity: 'medium'
      });
    }

    // Check for frequent expenses in same category
    const categoryCounts = {};
    recentExpenses.forEach(expense => {
      categoryCounts[expense.category] = (categoryCounts[expense.category] || 0) + 1;
    });

    Object.entries(categoryCounts).forEach(([category, count]) => {
      if (count >= 5) { // 5+ expenses in same category in a week
        addNotification({
          type: 'frequent_spending',
          title: '📈 Frequent Spending',
          message: `You've made ${count} ${category} expenses this week`,
          severity: 'low',
          category: category
        });
      }
    });
  };

  const checkGoalProgress = (goals) => {
    if (!settings.goalProgress) return;

    goals.forEach(goal => {
      const progress = (goal.currentAmount / goal.targetAmount) * 100;
      
      // Milestone notifications
      const milestones = [25, 50, 75, 90, 100];
      milestones.forEach(milestone => {
        if (progress >= milestone && progress < milestone + 5) {
          // Check if we already notified for this milestone
          const alreadyNotified = notifications.some(n => 
            n.type === 'goal_milestone' && 
            n.goalId === goal.id && 
            n.milestone === milestone
          );

          if (!alreadyNotified) {
            addNotification({
              type: 'goal_milestone',
              title: '🎯 Goal Progress',
              message: `You've reached ${milestone}% of your "${goal.title}" goal!`,
              severity: 'low',
              goalId: goal.id,
              milestone: milestone
            });
          }
        }
      });

      // Goal completion
      if (progress >= 100) {
        const alreadyCompleted = notifications.some(n => 
          n.type === 'goal_completed' && n.goalId === goal.id
        );

        if (!alreadyCompleted) {
          addNotification({
            type: 'goal_completed',
            title: '🎉 Goal Achieved!',
            message: `Congratulations! You've completed your "${goal.title}" goal!`,
            severity: 'high',
            goalId: goal.id
          });
        }
      }
    });
  };

  // Weekly summary (run once per week)
  const sendWeeklySummary = (expenses, budgets) => {
    if (!settings.weeklySummaries) return;

    const lastSummary = localStorage.getItem('last_weekly_summary');
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    if (!lastSummary || new Date(lastSummary) < oneWeekAgo) {
      const weekExpenses = expenses.filter(expense => 
        new Date(expense.date) >= oneWeekAgo
      );

      const totalSpent = weekExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
      const topCategory = Object.entries(
        weekExpenses.reduce((acc, expense) => {
          acc[expense.category] = (acc[expense.category] || 0) + parseFloat(expense.amount);
          return acc;
        }, {})
      ).sort(([,a], [,b]) => b - a)[0];

      if (weekExpenses.length > 0) {
        addNotification({
          type: 'weekly_summary',
          title: '📊 Weekly Summary',
          message: `You spent ₹${totalSpent.toFixed(2)} this week. Top category: ${topCategory ? topCategory[0] : 'N/A'}`,
          severity: 'low'
        });

        localStorage.setItem('last_weekly_summary', new Date().toISOString());
      }
    }
  };

  // Run all smart checks
  const runSmartChecks = (expenses, budgets, goals, currentMonthTotal) => {
    checkBudgetAlerts(expenses, budgets, currentMonthTotal);
    checkBillReminders(expenses);
    checkSpendingPatterns(expenses);
    checkGoalProgress(goals);
    sendWeeklySummary(expenses, budgets);
  };

  const value = {
    notifications,
    unreadCount,
    settings,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    updateSettings,
    requestPermission,
    runSmartChecks
  };

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
};