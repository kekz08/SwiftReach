import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, Modal, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNotifications } from '../contexts/NotificationContext';

const Header = ({ title }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotifications();

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  const getTimeDifference = (timestamp) => {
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

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'report_status_update':
        return 'assignment';
      case 'campus_alert':
        return 'warning';
      default:
        return 'notifications';
    }
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <LinearGradient
          colors={['#ECBDBE', '#C11316']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.headerContainer}
        >
        <View style={styles.headerContent}>
          <Image 
            source={require('../assets/images/alogo.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.headerTitle}>{title}</Text>
          <TouchableOpacity onPress={toggleNotifications} style={styles.notificationButton}>
            <MaterialIcons name="notifications" size={28} color="#FFFFFF" />
            {unreadCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        </LinearGradient>
      </SafeAreaView>

      {/* Notification Dropdown */}
      <Modal
        visible={showNotifications}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setShowNotifications(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowNotifications(false)}
        >
          <View style={styles.notificationContainer}>
            <View style={styles.notificationHeader}>
              <Text style={styles.notificationTitle}>Notifications</Text>
              <View style={styles.notificationHeaderActions}>
                {unreadCount > 0 && (
                  <TouchableOpacity onPress={markAllAsRead} style={styles.markAllButton}>
                    <Text style={styles.markAllText}>Mark all read</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => setShowNotifications(false)}>
                  <MaterialIcons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
            </View>
            <ScrollView style={styles.notificationList}>
              {loading ? (
                <Text style={styles.loadingText}>Loading notifications...</Text>
              ) : notifications.length === 0 ? (
                <Text style={styles.noNotificationsText}>No notifications</Text>
              ) : (
                notifications.map((notification) => (
                  <TouchableOpacity 
                    key={notification.id} 
                    style={[
                      styles.notificationItem,
                      !notification.is_read && styles.unreadNotification
                    ]}
                    onPress={() => !notification.is_read && markAsRead(notification.id)}
                  >
                    <MaterialIcons 
                      name={getNotificationIcon(notification.type)} 
                      size={24} 
                      color={notification.is_read ? '#999' : '#DC2626'} 
                    />
                    <View style={styles.notificationContent}>
                      <Text style={[
                        styles.notificationText,
                        !notification.is_read && styles.unreadText
                      ]}>
                        {notification.message}
                      </Text>
                      <Text style={styles.notificationTime}>
                        {getTimeDifference(notification.created_at)}
                      </Text>
                    </View>
                    {!notification.is_read && (
                      <View style={styles.unreadDot} />
                    )}
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#C11316',
  },
  headerContainer: {
    paddingTop: -2,
    paddingBottom: -2,
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    width: 75,
    height: 75,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 21, // was 22
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
  },
  notificationButton: {
    padding: 20,
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#FF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#C11316',
  },
  notificationBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 9999,
    elevation: 9999,
  },
  notificationContainer: {
    position: 'absolute',
    top: 102,
    right: 28,
    width: 320,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    maxHeight: 400,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  notificationHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  markAllButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  markAllText: {
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '600',
  },
  notificationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  notificationList: {
    maxHeight: 300,
  },
  notificationItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
  },
  unreadNotification: {
    backgroundColor: '#FEF3F2',
  },
  notificationContent: {
    marginLeft: 12,
    flex: 1,
  },
  notificationText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    lineHeight: 20,
  },
  unreadText: {
    color: '#333',
    fontWeight: '600',
  },
  notificationTime: {
    fontSize: 12,
    color: '#999',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#DC2626',
    marginLeft: 8,
    marginTop: 6,
  },
  loadingText: {
    padding: 16,
    textAlign: 'center',
    color: '#666',
  },
  noNotificationsText: {
    padding: 16,
    textAlign: 'center',
    color: '#666',
  },
});

export default Header;