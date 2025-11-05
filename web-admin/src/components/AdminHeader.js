// src/components/AdminHeader.js
// =========================

/*import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminHeader = ({ title = "" }) => {
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  // Fetch notifications from API
  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('/api/admin/notifications');
      setNotifications(response.data.slice(0, 7)); // Limit to 7 notifications
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  const styles = {
    header: {
      backgroundColor: '#ffffff',
      padding: '20px 30px',
      position: 'fixed',
      top: 0,
      left: '250px',
      right: 0,
      zIndex: 100,
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    title: {
      color: '#333',
      margin: 0,
      fontSize: '28px',

      fontWeight: 'bold'
    },
    notificationContainer: {
      position: 'relative'
    },
    bellIcon: {
      marginRight: '20px',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#666',
      transition: 'all 0.3s ease',
      transform: isHovering ? 'rotate(15deg) scale(1.1)' : 'rotate(0deg) scale(1)',
      animation: isHovering ? 'bellRing 0.5s ease-in-out infinite' : 'none'
    },
    notificationDropdown: {
      marginRight: '25px',
      position: 'absolute',
      top: '40px',
      right: '0',
      backgroundColor: '#fff',
      border: '1px solid #ddd',
      borderRadius: '8px',
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
      width: '400px',
      maxHeight: '400px',
      overflowY: 'auto',
      zIndex: 1001,
      display: showNotifications ? 'block' : 'none'
    },
    notificationHeader: {
      padding: '15px',
      borderBottom: '1px solid #eee',
      fontWeight: 'bold',
      color: '#333'
    },
    notificationItem: {
      padding: '12px 15px',
      borderBottom: '1px solid #f0f0f0',
      cursor: 'pointer',
      transition: 'background-color 0.2s ease'
    },
    notificationTitle: {
      fontWeight: '600',
      color: '#333',
      fontSize: '14px',
      marginBottom: '4px'
    },
    notificationText: {
      color: '#666',
      fontSize: '13px',
      marginBottom: '4px'
    },
    notificationTime: {
      color: '#999',
      fontSize: '12px'
    },
    badge: {
      position: 'absolute',
      top: '-8px',
      right: '-8px',
      backgroundColor: '#ff4444',
      color: 'white',
      borderRadius: '50%',
      width: '20px',
      height: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '12px',
      fontWeight: 'bold'
    }
  };

  return (
    <>
      <style>
        {`
          @keyframes bellRing {
            0%, 100% { transform: rotate(15deg) scale(1.1); }
            25% { transform: rotate(-10deg) scale(1.1); }
            75% { transform: rotate(20deg) scale(1.1); }
          }
        `}
      </style>
      <header style={styles.header}>
        <h1 style={styles.title}>{title}</h1>
        <div style={styles.notificationContainer}>
          <div
            style={styles.bellIcon}
            onClick={toggleNotifications}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            🔔
            {notifications.length > 0 && (
              <span style={styles.badge}>{notifications.length}</span>
            )}
          </div>
          {showNotifications && (
            <div style={styles.notificationDropdown}>
              <div style={styles.notificationHeader}>
                Notifications ({notifications.length})
              </div>
              {notifications.length === 0 ? (
                <div style={{...styles.notificationItem, textAlign: 'center', color: '#999'}}>
                  No new notifications
                </div>
              ) : (
                notifications.map((notification, index) => (
                  <div
                    key={index}
                    style={styles.notificationItem}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <div style={styles.notificationTitle}>{notification.title}</div>
                    <div style={styles.notificationText}>{notification.message}</div>
                    <div style={styles.notificationTime}>{notification.time}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </header>
    </>
  );
};

export default AdminHeader; */

// src/components/AdminHeader.js
// =========================

import React, { useState, useEffect } from 'react';
import api from '../config/api';

const AdminHeader = ({ title = "" }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  // Fetch notifications from API
  useEffect(() => {
    fetchNotifications();
    
    // Auto-refresh notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/admin/notifications');
      const notificationData = Array.isArray(response.data) ? response.data : [];
      setNotifications(notificationData.slice(0, 50)); // Show up to 50 notifications
      
      // Count unread notifications
      const unread = notificationData.filter(notification => !notification.is_read).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  const toggleNotifications = () => {
    const wasShown = showNotifications;
    setShowNotifications(!showNotifications);
    
    // Mark notifications as read when dropdown is opened
    if (!wasShown && unreadCount > 0) {
      markNotificationsAsRead();
    }
  };

  const markNotificationsAsRead = async () => {
    try {
      // API call to mark notifications as read
      await api.post('/admin/notifications/mark-read');
      
      // Update local state immediately for better UX
      setUnreadCount(0);
      setNotifications(prevNotifications => 
        prevNotifications.map(notification => ({
          ...notification,
          is_read: true
        }))
      );
    } catch (error) {
      console.error('Error marking notifications as read:', error);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    
    const now = new Date();
    const notificationDate = new Date(timestamp);
    const diffInMs = now - notificationDate;
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return notificationDate.toLocaleDateString();
  };

  const styles = {
    header: {
      backgroundColor: '#ffffff',
      padding: '20px 30px',
      position: 'fixed',
      top: 0,
      left: '250px',
      right: 0,
      zIndex: 100,
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    title: {
      color: '#333',
      margin: 0,
      fontSize: '28px',
      fontWeight: 'bold'
    },
    notificationContainer: {
      position: 'relative'
    },
    bellIcon: {
      marginRight: '20px',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#666',
      transition: 'all 0.3s ease',
      transform: isHovering ? 'rotate(15deg) scale(1.1)' : 'rotate(0deg) scale(1)',
      animation: isHovering ? 'bellRing 0.5s ease-in-out infinite' : 'none',
      position: 'relative'
    },
    notificationDropdown: {
      marginRight: '25px',
      position: 'absolute',
      top: '40px',
      right: '0',
      backgroundColor: '#fff',
      border: '1px solid #ddd',
      borderRadius: '8px',
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
      width: '400px',
      maxHeight: '400px',
      overflowY: 'auto',
      zIndex: 1001,
      display: showNotifications ? 'block' : 'none'
    },
    notificationHeader: {
      padding: '15px',
      borderBottom: '1px solid #eee',
      fontWeight: 'bold',
      color: '#333'
    },
    notificationItem: {
      padding: '12px 15px',
      borderBottom: '1px solid #f0f0f0',
      cursor: 'pointer',
      transition: 'background-color 0.2s ease'
    },
    notificationTitle: {
      fontWeight: '600',
      color: '#333',
      fontSize: '14px',
      marginBottom: '4px'
    },
    notificationText: {
      color: '#666',
      fontSize: '13px',
      marginBottom: '4px'
    },
    notificationTime: {
      color: '#999',
      fontSize: '12px'
    },
    badge: {
      position: 'absolute',
      top: '-8px',
      right: '-8px',
      backgroundColor: '#ff4444',
      color: 'white',
      borderRadius: '50%',
      minWidth: '20px',
      height: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '11px',
      fontWeight: 'bold',
      padding: '0 2px'
    },
    // Red indicator for unread notifications
    redIndicator: {
      position: 'absolute',
      top: '-5px',
      right: '-5px',
      backgroundColor: '#ff4444',
      borderRadius: '50%',
      width: '12px',
      height: '12px',
      border: '2px solid white',
      display: unreadCount > 0 ? 'block' : 'none',
      animation: 'pulse 2s infinite'
    }
  };

  return (
    <>
      <style>
        {`
          @keyframes bellRing {
            0%, 100% { transform: rotate(15deg) scale(1.1); }
            25% { transform: rotate(-10deg) scale(1.1); }
            75% { transform: rotate(20deg) scale(1.1); }
          }
          
          @keyframes pulse {
            0% {
              box-shadow: 0 0 0 0 rgba(255, 68, 68, 0.7);
            }
            70% {
              box-shadow: 0 0 0 10px rgba(255, 68, 68, 0);
            }
            100% {
              box-shadow: 0 0 0 0 rgba(255, 68, 68, 0);
            }
          }
        `}
      </style>
      <header style={styles.header}>
        <h1 style={styles.title}>{title}</h1>
        <div style={styles.notificationContainer}>
          <div
            style={styles.bellIcon}
            onClick={toggleNotifications}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            🔔
            {unreadCount > 0 && (
              <span style={styles.badge}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
          {showNotifications && (
            <div style={styles.notificationDropdown}>
              <div style={styles.notificationHeader}>
                <span style={{fontWeight: 'bold', fontSize: '16px'}}>Notifications</span>
                {notifications.length > 0 && (
                  <span style={{color: '#666', fontSize: '14px', marginLeft: '8px'}}>
                    ({notifications.length})
                  </span>
                )}
              </div>
              {notifications.length === 0 ? (
                <div style={{...styles.notificationItem, textAlign: 'center', color: '#999', padding: '40px 20px'}}>
                  <div style={{fontSize: '48px', marginBottom: '10px'}}>🔔</div>
                  <div style={{fontSize: '14px'}}>No notifications</div>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    style={{
                      ...styles.notificationItem,
                      backgroundColor: !notification.is_read ? '#FEF3F2' : 'transparent',
                      borderLeft: !notification.is_read ? '3px solid #DC2626' : '3px solid transparent'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = !notification.is_read ? '#FEF3F2' : 'transparent'}
                  >
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px'}}>
                      <div style={{
                        ...styles.notificationTitle,
                        fontWeight: !notification.is_read ? '700' : '600'
                      }}>
                        {notification.type === 'admin_notification' ? '📢 ' : '🔔 '}
                        {notification.message.substring(0, 80)}{notification.message.length > 80 ? '...' : ''}
                      </div>
                      {!notification.is_read && (
                        <div style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: '#DC2626',
                          flexShrink: 0,
                          marginLeft: '8px',
                          marginTop: '6px'
                        }}></div>
                      )}
                    </div>
                    <div style={styles.notificationTime}>{formatTime(notification.created_at)}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </header>
    </>
  );
};

export default AdminHeader;