import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../app/config/axios';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthAndFetch();
    
    // Refresh notifications every 30 seconds only if authenticated
    const interval = setInterval(() => {
      if (isAuthenticated) {
        fetchNotifications();
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const checkAuthAndFetch = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        setIsAuthenticated(true);
        await fetchNotifications();
      } else {
        setIsAuthenticated(false);
        setNotifications([]);
        setUnreadCount(0);
        setLoading(false);
      }
    } catch (error) {
      console.error('Error checking auth:', error);
      setIsAuthenticated(false);
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        setNotifications([]);
        setUnreadCount(0);
        setLoading(false);
        return;
      }

      const response = await api.get('/user/notifications');
      const notificationData = response.data.data || response.data || [];
      const notificationArray = Array.isArray(notificationData) ? notificationData : [];
      
      setNotifications(notificationArray);
      
      // Count unread notifications
      const unread = notificationArray.filter(n => !n.is_read).length;
      setUnreadCount(unread);
    } catch (error) {
      // Only log error if it's not a 401 (unauthenticated)
      if (error.response?.status !== 401) {
        console.error('Error fetching notifications:', error);
      }
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await api.post(`/user/notifications/${notificationId}/mark-read`);
      
      // Update local state immediately
      setNotifications(prevNotifications =>
        prevNotifications.map(notification =>
          notification.id === notificationId
            ? { ...notification, is_read: true }
            : notification
        )
      );
      
      // Update unread count
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.post('/user/notifications/mark-all-read');
      
      // Update local state immediately
      setNotifications(prevNotifications =>
        prevNotifications.map(notification => ({
          ...notification,
          is_read: true
        }))
      );
      
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  // Method to refresh after login/logout
  const refreshAuth = async () => {
    await checkAuthAndFetch();
  };

  const value = {
    notifications,
    unreadCount,
    loading,
    isAuthenticated,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    refreshAuth,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

