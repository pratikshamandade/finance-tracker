import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, Trash2, Settings, X } from 'lucide-react';
import { useNotifications } from '../context/NotificationsContext';

const NotificationsBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const dropdownRef = useRef(null);
  
  const {
    notifications,
    unreadCount,
    settings,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    updateSettings,
    requestPermission
  } = useNotifications();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setShowSettings(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return '#dc3545';
      case 'medium': return '#ffc107';
      case 'low': return '#17a2b8';
      default: return '#6c757d';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'high': return '🔴';
      case 'medium': return '🟡';
      case 'low': return '🔵';
      default: return '⚪';
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleEnablePush = async () => {
    const enabled = await requestPermission();
    if (enabled) {
      updateSettings({ pushEnabled: true });
    }
  };

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'relative',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '8px',
          borderRadius: '8px',
          color: '#666',
          transition: 'all 0.2s'
        }}
        onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '0',
            right: '0',
            backgroundColor: '#dc3545',
            color: 'white',
            borderRadius: '50%',
            width: '18px',
            height: '18px',
            fontSize: '10px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: 'translate(25%, -25%)'
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: '0',
          width: '400px',
          maxWidth: '90vw',
          backgroundColor: 'white',
          border: '1px solid #e0e0e0',
          borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          zIndex: 1000,
          marginTop: '10px'
        }}>
          {/* Header */}
          <div style={{
            padding: '15px 20px',
            borderBottom: '1px solid #f0f0f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <h4 style={{ margin: 0, color: '#1a1a1a' }}>Notifications</h4>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#666' }}>
                {unreadCount} unread
              </p>
            </div>
            <div style={{ display: 'flex', gap: '5px' }}>
              <button
                onClick={() => setShowSettings(!showSettings)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '5px',
                  borderRadius: '4px',
                  color: '#666'
                }}
                title="Settings"
              >
                <Settings size={16} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '5px',
                  borderRadius: '4px',
                  color: '#666'
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Settings Panel */}
          {showSettings && (
            <div style={{
              padding: '20px',
              borderBottom: '1px solid #f0f0f0',
              backgroundColor: '#f8f9fa'
            }}>
              <h5 style={{ margin: '0 0 15px 0', color: '#1a1a1a' }}>Notification Settings</h5>
              
              <div style={{ display: 'grid', gap: '12px' }}>
                {Object.entries({
                  budgetAlerts: 'Budget Alerts',
                  billReminders: 'Bill Reminders',
                  weeklySummaries: 'Weekly Summaries',
                  spendingAlerts: 'Spending Alerts',
                  goalProgress: 'Goal Progress'
                }).map(([key, label]) => (
                  <label key={key} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}>
                    <input
                      type="checkbox"
                      checked={settings[key]}
                      onChange={(e) => updateSettings({ [key]: e.target.checked })}
                      style={{ cursor: 'pointer' }}
                    />
                    {label}
                  </label>
                ))}
              </div>

              {/* Push Notifications */}
              <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #e9ecef' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}>
                  <span>Browser Push Notifications</span>
                  {!settings.pushEnabled ? (
                    <button
                      onClick={handleEnablePush}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '12px',
                        cursor: 'pointer'
                      }}
                    >
                      Enable
                    </button>
                  ) : (
                    <span style={{ color: '#28a745', fontSize: '12px', fontWeight: '600' }}>
                      Enabled
                    </span>
                  )}
                </label>
              </div>
            </div>
          )}

          {/* Notifications List */}
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{
                padding: '40px 20px',
                textAlign: 'center',
                color: '#666'
              }}>
                <Bell size={32} color="#ddd" style={{ marginBottom: '10px' }} />
                <p style={{ margin: 0 }}>No notifications yet</p>
                <p style={{ margin: '5px 0 0 0', fontSize: '12px' }}>
                  You'll get alerts for budgets, bills, and goals here
                </p>
              </div>
            ) : (
              <div>
                {/* Actions */}
                <div style={{
                  padding: '10px 20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px solid #f0f0f0',
                  backgroundColor: '#f8f9fa'
                }}>
                  <span style={{ fontSize: '12px', color: '#666' }}>
                    {notifications.length} total
                  </span>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={markAllAsRead}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#007bff',
                        fontSize: '12px',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                      }}
                    >
                      Mark all read
                    </button>
                  </div>
                </div>

                {/* Notifications */}
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    style={{
                      padding: '15px 20px',
                      borderBottom: '1px solid #f8f9fa',
                      backgroundColor: notification.read ? 'white' : '#f8f9fa',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                    onClick={() => markAsRead(notification.id)}
                    onMouseEnter={(e) => e.target.style.backgroundColor = notification.read ? '#f8f9fa' : '#e9ecef'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = notification.read ? 'white' : '#f8f9fa'}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: getSeverityColor(notification.severity),
                        marginTop: '6px',
                        flexShrink: 0
                      }} />
                      
                      <div style={{ flex: 1 }}>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'flex-start',
                          marginBottom: '5px'
                        }}>
                          <h5 style={{ 
                            margin: 0, 
                            fontSize: '14px',
                            color: notification.read ? '#666' : '#1a1a1a',
                            fontWeight: notification.read ? 'normal' : '600'
                          }}>
                            {notification.title}
                          </h5>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              padding: '2px',
                              borderRadius: '3px',
                              color: '#666',
                              opacity: 0.6
                            }}
                            onMouseEnter={(e) => e.target.style.opacity = '1'}
                            onMouseLeave={(e) => e.target.style.opacity = '0.6'}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                        
                        <p style={{ 
                          margin: '0 0 8px 0', 
                          fontSize: '13px', 
                          color: '#666',
                          lineHeight: '1.4'
                        }}>
                          {notification.message}
                        </p>
                        
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center'
                        }}>
                          <span style={{ 
                            fontSize: '11px', 
                            color: '#999' 
                          }}>
                            {formatTime(notification.timestamp)}
                          </span>
                          
                          {!notification.read && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(notification.id);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '2px 6px',
                                borderRadius: '3px',
                                color: '#007bff',
                                fontSize: '11px',
                                fontWeight: '600'
                              }}
                            >
                              <Check size={10} style={{ marginRight: '3px' }} />
                              Mark read
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div style={{
              padding: '12px 20px',
              borderTop: '1px solid #f0f0f0',
              textAlign: 'center'
            }}>
              <button
                onClick={() => {
                  // Clear all logic would go here
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#dc3545',
                  fontSize: '12px',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Clear all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationsBell;