import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { BudgetProvider } from './context/BudgetContext';
import { GoalsProvider } from './context/GoalsContext';
import { NetWorthProvider } from './context/NetWorthContext';
import { NotificationsProvider } from './context/NotificationsContext';

// Components
import ProtectedRoute from "./components/ProtectedRoute";
import Navigation from './components/Navigation';
import NotificationsBell from './components/NotificationsBell';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AddExpense from './pages/AddExpense';
import ExpensesList from './pages/ExpensesList';
import EditExpense from './pages/EditExpense';
import BudgetSettings from './pages/BudgetSettings';
import Goals from './pages/Goals';

// ✅ Navigation with Notifications Bell
const NavigationWithNotifications = () => (
  <div style={{ 
    display: 'flex', 
    alignItems: 'center', 
    backgroundColor: '#f8f9fa',
    borderBottom: '1px solid #e0e0e0',
    padding: '0 20px',
    height: '60px'
  }}>
    <Navigation />
    <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '15px' }}>
      <NotificationsBell />
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <BudgetProvider>
        <GoalsProvider>
          <NetWorthProvider>
            <NotificationsProvider>
              <Router>
                <div className="App">
                  {/* ✅ Top Navigation */}
                  <NavigationWithNotifications />

                  {/* ✅ Main Content Area */}
                  <div 
                    className="main-content"
                    style={{ marginLeft: '250px', flex: 1, minHeight: '100vh' }}
                  >
                    <Routes>
                      {/* Public Routes */}
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      
                      {/* Protected Routes */}
                      <Route 
                        path="/dashboard" 
                        element={
                          <ProtectedRoute>
                            <Dashboard />
                          </ProtectedRoute>
                        } 
                      />
                      <Route 
                        path="/add-expense" 
                        element={
                          <ProtectedRoute>
                            <AddExpense />
                          </ProtectedRoute>
                        } 
                      />
                      <Route 
                        path="/expenses" 
                        element={
                          <ProtectedRoute>
                            <ExpensesList />
                          </ProtectedRoute>
                        } 
                      />
                      <Route 
                        path="/edit-expense/:id" 
                        element={
                          <ProtectedRoute>
                            <EditExpense />
                          </ProtectedRoute>
                        } 
                      />
                      <Route 
                        path="/budgets" 
                        element={
                          <ProtectedRoute>
                            <BudgetSettings />
                          </ProtectedRoute>
                        } 
                      />
                      <Route 
                        path="/goals" 
                        element={
                          <ProtectedRoute>
                            <Goals />
                          </ProtectedRoute>
                        } 
                      />
                      
                      {/* Default Route */}
                      <Route path="/" element={<Navigate to="/dashboard" replace />} />
                      
                      {/* 404 Route */}
                      <Route 
                        path="*" 
                        element={<div style={{ padding: '40px', textAlign: 'center' }}>
                          404 - Page Not Found
                        </div>} 
                      />
                    </Routes>
                  </div>

                  {/* ✅ Responsive CSS */}
                  <style>
                    {`
                      @media (max-width: 768px) {
                        .main-content {
                          margin-left: 0 !important;
                          padding-top: 20px;
                        }
                      }
                    `}
                  </style>
                </div>
              </Router>
            </NotificationsProvider>
          </NetWorthProvider>
        </GoalsProvider>
      </BudgetProvider>
    </AuthProvider>
  );
}

export default App;
