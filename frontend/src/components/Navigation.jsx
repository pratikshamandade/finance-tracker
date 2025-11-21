import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, PieChart, PlusCircle, List, LogOut, Menu, X, Target } from 'lucide-react';

export default function Navigation() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Home },
    { path: '/add-expense', label: 'Add Expense', icon: PlusCircle },
    { path: '/expenses', label: 'All Expenses', icon: List },
    { path: '/budgets', label: 'Budgets', icon: PieChart },
    { path: '/goals', label: 'Goals', icon: Target }, // ADD THIS LINE
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 1001,
          padding: '10px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          display: 'none',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        className="mobile-menu-btn"
      >
        {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 999,
            display: 'none'
          }}
          className="mobile-overlay"
        />
      )}

      {/* Navigation */}
      <nav style={{
        backgroundColor: 'white',
        padding: '20px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        borderRight: '1px solid #e0e0e0',
        minHeight: '100vh',
        width: '250px',
        position: 'fixed',
        left: 0,
        top: 0,
        zIndex: 1000
      }}
      className="desktop-nav"
      >
        {/* Logo */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '40px',
          padding: '0 10px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            backgroundColor: '#007bff',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '18px'
          }}>
            ₹
          </div>
          <div>
            <h2 style={{ margin: 0, color: '#1a1a1a', fontSize: '1.2rem' }}>Finance Tracker</h2>
            <p style={{ margin: 0, color: '#666', fontSize: '0.8rem' }}>Hello, {user?.name || 'User'}</p>
          </div>
        </div>

        {/* Navigation Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: isActive(item.path) ? '#007bff' : '#666',
                  backgroundColor: isActive(item.path) ? '#e3f2fd' : 'transparent',
                  fontWeight: isActive(item.path) ? '600' : '400',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (!isActive(item.path)) {
                    e.target.style.backgroundColor = '#f8f9fa';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive(item.path)) {
                    e.target.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: 'transparent',
            color: '#dc3545',
            cursor: 'pointer',
            marginTop: 'auto',
            width: '100%',
            textAlign: 'left',
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#fee'}
          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </nav>

      {/* Mobile Navigation */}
      <nav style={{
        backgroundColor: 'white',
        padding: '20px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        position: 'fixed',
        top: 0,
        left: isMobileMenuOpen ? 0 : '-100%',
        bottom: 0,
        width: '280px',
        zIndex: 1000,
        transition: 'left 0.3s ease',
        display: 'none'
      }}
      className="mobile-nav"
      >
        {/* Mobile menu content same as desktop */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '40px',
          padding: '0 10px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            backgroundColor: '#007bff',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '18px'
          }}>
            ₹
          </div>
          <div>
            <h2 style={{ margin: 0, color: '#1a1a1a', fontSize: '1.2rem' }}>Finance Tracker</h2>
            <p style={{ margin: 0, color: '#666', fontSize: '0.8rem' }}>Hello, {user?.name || 'User'}</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: isActive(item.path) ? '#007bff' : '#666',
                  backgroundColor: isActive(item.path) ? '#e3f2fd' : 'transparent',
                  fontWeight: isActive(item.path) ? '600' : '400'
                }}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: 'transparent',
            color: '#dc3545',
            cursor: 'pointer',
            marginTop: 'auto',
            width: '100%',
            textAlign: 'left'
          }}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </nav>

      {/* Add CSS for responsive behavior */}
      <style>
        {`
          @media (max-width: 768px) {
            .desktop-nav { display: none !important; }
            .mobile-menu-btn { display: flex !important; }
            .mobile-overlay { display: block !important; }
            .mobile-nav { display: block !important; }
          }
          
          @media (min-width: 769px) {
            .desktop-nav { display: block !important; }
            .mobile-menu-btn { display: none !important; }
            .mobile-overlay { display: none !important; }
            .mobile-nav { display: none !important; }
          }
        `}
      </style>
    </>
  );
}