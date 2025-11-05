import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Header from '../../components/Header';
import api from '../config/axios';

const STORAGE_KEY = '@campus_alerts_read';
const DELETED_ALERTS_KEY = '@campus_alerts_deleted';

const CampusAlertsScreen = () => {
  const [alerts, setAlerts] = useState([]);
  const [readAlerts, setReadAlerts] = useState([]);
  const [deletedAlerts, setDeletedAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all', 'unread', 'today', 'week'
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedAlerts, setSelectedAlerts] = useState([]);

  // Load read and deleted alerts from AsyncStorage
  useEffect(() => {
    loadReadAlerts();
    loadDeletedAlerts();
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const loadReadAlerts = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setReadAlerts(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading read alerts:', error);
    }
  };

  const loadDeletedAlerts = async () => {
    try {
      const stored = await AsyncStorage.getItem(DELETED_ALERTS_KEY);
      if (stored) {
        setDeletedAlerts(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading deleted alerts:', error);
    }
  };

  const saveReadAlerts = async (readIds) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(readIds));
    } catch (error) {
      console.error('Error saving read alerts:', error);
    }
  };

  const saveDeletedAlerts = async (deletedIds) => {
    try {
      await AsyncStorage.setItem(DELETED_ALERTS_KEY, JSON.stringify(deletedIds));
    } catch (error) {
      console.error('Error saving deleted alerts:', error);
    }
  };

  const markAlertAsRead = async (alertId) => {
    if (!readAlerts.includes(alertId)) {
      const updatedReadAlerts = [...readAlerts, alertId];
      setReadAlerts(updatedReadAlerts);
      await saveReadAlerts(updatedReadAlerts);
    }
  };

  const deleteAlert = async (alertId) => {
    const updatedDeletedAlerts = [...deletedAlerts, alertId];
    setDeletedAlerts(updatedDeletedAlerts);
    await saveDeletedAlerts(updatedDeletedAlerts);
    setSelectedAlerts(selectedAlerts.filter(id => id !== alertId));
  };

  const deleteSelectedAlerts = async () => {
    if (selectedAlerts.length === 0) return;

    Alert.alert(
      'Delete Alerts',
      `Are you sure you want to delete ${selectedAlerts.length} alert${selectedAlerts.length > 1 ? 's' : ''}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedDeletedAlerts = [...deletedAlerts, ...selectedAlerts];
            setDeletedAlerts(updatedDeletedAlerts);
            await saveDeletedAlerts(updatedDeletedAlerts);
            setSelectedAlerts([]);
            setSelectionMode(false);
          },
        },
      ]
    );
  };

  const toggleSelectAlert = (alertId) => {
    if (selectedAlerts.includes(alertId)) {
      setSelectedAlerts(selectedAlerts.filter(id => id !== alertId));
    } else {
      setSelectedAlerts([...selectedAlerts, alertId]);
    }
  };

  const selectAllAlerts = () => {
    const visibleAlerts = getFilteredAlerts();
    setSelectedAlerts(visibleAlerts.map(alert => alert.id));
  };

  const deselectAllAlerts = () => {
    setSelectedAlerts([]);
  };

  const fetchAlerts = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/user/campus-alerts');
      
      // Handle different response formats
      const alertsData = response.data.data || response.data.alerts || response.data || [];
      
      // Filter alerts that include mobile app as delivery method
      // Check for both 'mobile_app' (snake_case) and 'mobileApp' (camelCase) for backward compatibility
      const mobileAlerts = Array.isArray(alertsData) 
        ? alertsData.filter(alert => 
            alert.delivery_methods && (
              alert.delivery_methods.includes('mobile_app') || 
              alert.delivery_methods.includes('mobileApp')
            )
          )
        : [];
      
      setAlerts(mobileAlerts);
    } catch (error) {
      console.error('Error fetching campus alerts:', error);
      // Don't show alert if endpoint doesn't exist yet
      setAlerts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAlerts();
    setRefreshing(false);
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const alertDate = new Date(dateString);
    const diffInMs = now - alertDate;
    const diffInSeconds = Math.floor(diffInMs / 1000);
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const diffInMonths = Math.floor(diffInMs / (1000 * 60 * 60 * 24 * 30));

    if (diffInSeconds < 60) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    if (diffInDays < 30) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    if (diffInMonths < 12) return `${diffInMonths} month${diffInMonths > 1 ? 's' : ''} ago`;
    
    return alertDate.toLocaleDateString();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const isToday = (dateString) => {
    const today = new Date();
    const alertDate = new Date(dateString);
    return today.toDateString() === alertDate.toDateString();
  };

  const isThisWeek = (dateString) => {
    const today = new Date();
    const alertDate = new Date(dateString);
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    return alertDate >= weekAgo;
  };

  // Get non-deleted alerts
  const activeAlerts = alerts.filter(alert => !deletedAlerts.includes(alert.id));

  // Calculate statistics
  const unreadCount = activeAlerts.filter(alert => !readAlerts.includes(alert.id)).length;
  const todayCount = activeAlerts.filter(alert => isToday(alert.created_at)).length;
  const weekCount = activeAlerts.filter(alert => isThisWeek(alert.created_at)).length;

  // Filter alerts based on search and filter mode
  const getFilteredAlerts = () => {
    let filtered = activeAlerts;

    // Apply filter mode
    if (filterMode === 'unread') {
      filtered = filtered.filter(alert => !readAlerts.includes(alert.id));
    } else if (filterMode === 'today') {
      filtered = filtered.filter(alert => isToday(alert.created_at));
    } else if (filterMode === 'week') {
      filtered = filtered.filter(alert => isThisWeek(alert.created_at));
    }

    // Apply search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(alert =>
        alert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.message.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  };

  const filteredAlerts = getFilteredAlerts();

  // Format count with 99+ limit
  const formatCount = (count) => {
    return count > 99 ? '99+' : count.toString();
  };

  const renderAlertCard = (alert) => {
    const isRead = readAlerts.includes(alert.id);
    const isSelected = selectedAlerts.includes(alert.id);
    
    return (
      <TouchableOpacity
        key={alert.id}
        style={[
          styles.alertCard,
          isSelected && styles.alertCardSelected
        ]}
        onPress={() => {
          if (selectionMode) {
            toggleSelectAlert(alert.id);
          } else {
            markAlertAsRead(alert.id);
          }
        }}
        onLongPress={() => {
          if (!selectionMode) {
            setSelectionMode(true);
            setSelectedAlerts([alert.id]);
          }
        }}
        activeOpacity={0.7}
      >
        {selectionMode && (
          <View style={styles.checkboxContainer}>
            <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
              {isSelected && <Ionicons name="checkmark" size={18} color="#FFF" />}
            </View>
          </View>
        )}

        {!isRead && !selectionMode && <View style={styles.unreadDot} />}
        
        <View style={styles.alertHeader}>
          <View style={styles.alertIconContainer}>
            <Ionicons name="alert-circle" size={24} color="#DC2626" />
          </View>
          <View style={styles.alertTitleContainer}>
            <Text style={styles.alertTitle}>{alert.title}</Text>
            <View style={styles.alertMetaContainer}>
              <View style={styles.alertMetaItem}>
                <Ionicons name="time-outline" size={12} color="#999999" />
                <Text style={styles.alertTime}>{getTimeAgo(alert.created_at)}</Text>
              </View>
              <View style={styles.alertMetaItem}>
                <Ionicons name="calendar-outline" size={12} color="#999999" />
                <Text style={styles.alertDate}>{formatDate(alert.created_at)}</Text>
              </View>
            </View>
          </View>
        </View>
        
        <Text style={styles.alertMessage}>{alert.message}</Text>
        
        <View style={styles.alertFooter}>
          {!isRead && !selectionMode && (
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>New Alert</Text>
            </View>
          )}
          {!selectionMode && (
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => {
                Alert.alert(
                  'Delete Alert',
                  'Are you sure you want to delete this alert?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Delete',
                      style: 'destructive',
                      onPress: () => deleteAlert(alert.id),
                    },
                  ]
                );
              }}
            >
              <Ionicons name="trash-outline" size={18} color="#DC2626" />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const FilterButton = ({ mode, icon, label, count }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        filterMode === mode && styles.filterButtonActive
      ]}
      onPress={() => setFilterMode(mode)}
    >
      <Ionicons
        name={icon}
        size={16}
        color={filterMode === mode ? '#DC2626' : '#666'}
      />
      <Text style={[
        styles.filterButtonText,
        filterMode === mode && styles.filterButtonTextActive
      ]}>
        {label} ({formatCount(count)})
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Campus Alerts" />
      
      {selectionMode && (
        <View style={styles.selectionBar}>
          <View style={styles.selectionLeft}>
            <TouchableOpacity
              onPress={() => {
                setSelectionMode(false);
                setSelectedAlerts([]);
              }}
              style={styles.cancelButton}
            >
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.selectionCount}>
              {selectedAlerts.length} selected
            </Text>
          </View>
          <View style={styles.selectionRight}>
            <TouchableOpacity
              onPress={selectedAlerts.length === filteredAlerts.length ? deselectAllAlerts : selectAllAlerts}
              style={styles.selectAllButton}
            >
              <Text style={styles.selectAllText}>
                {selectedAlerts.length === filteredAlerts.length ? 'Deselect All' : 'Select All'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={deleteSelectedAlerts}
              style={[
                styles.deleteSelectedButton,
                selectedAlerts.length === 0 && styles.deleteSelectedButtonDisabled
              ]}
              disabled={selectedAlerts.length === 0}
            >
              <Ionicons name="trash" size={20} color="#FFF" />
              <Text style={styles.deleteSelectedText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#DC2626" />
            <Text style={styles.loadingText}>Loading campus alerts...</Text>
          </View>
        ) : (
          <View style={styles.contentContainer}>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <View style={styles.searchInputContainer}>
                <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search by title or message..."
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholderTextColor="#999"
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Ionicons name="close-circle" size={20} color="#999" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Filter Buttons - Horizontal Scroll */}
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterContainer}
              >
                <FilterButton
                  mode="all"
                  icon="list"
                  label="All"
                  count={activeAlerts.length}
                />
                <FilterButton
                  mode="unread"
                  icon="notifications"
                  label="Unread"
                  count={unreadCount}
                />
                <FilterButton
                  mode="today"
                  icon="today"
                  label="Today"
                  count={todayCount}
                />
                <FilterButton
                  mode="week"
                  icon="calendar"
                  label="This Week"
                  count={weekCount}
                />
              </ScrollView>
            </View>

            {/* Alerts List */}
            <View style={styles.alertsSection}>
              <View style={styles.alertsHeader}>
                <Text style={styles.sectionTitle}>
                  {searchQuery ? 'Search Results' : 
                   filterMode === 'unread' ? 'Unread Alerts' :
                   filterMode === 'today' ? "Today's Alerts" :
                   filterMode === 'week' ? "This Week's Alerts" :
                   'All Alerts'}
                </Text>
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>
                    {formatCount(filteredAlerts.length)}
                  </Text>
                </View>
              </View>

              {filteredAlerts.length > 0 ? (
                filteredAlerts.map(renderAlertCard)
              ) : (
                <View style={styles.emptyContainer}>
                  <View style={styles.emptyIconContainer}>
                    <MaterialCommunityIcons 
                      name={searchQuery ? "magnify-close" : "alarm-light-off-outline"} 
                      size={64} 
                      color="#CCCCCC" 
                    />
                  </View>
                  <Text style={styles.emptyTitle}>
                    {searchQuery ? 'No alerts found' : 'No alerts to display'}
                  </Text>
                  <Text style={styles.emptyMessage}>
                    {searchQuery 
                      ? 'Try adjusting your search terms'
                      : filterMode === 'unread'
                      ? "You're all caught up! No unread alerts."
                      : filterMode === 'today'
                      ? 'No alerts posted today yet.'
                      : filterMode === 'week'
                      ? 'No alerts posted this week yet.'
                      : 'There are currently no campus alerts.'}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FEFDFB',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    fontSize: 16,
    color: '#666666',
    marginTop: 12,
  },

  // Selection Bar
  selectionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  selectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cancelButton: {
    padding: 4,
  },
  selectionCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  selectionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  selectAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  selectAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#DC2626',
  },
  deleteSelectedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DC2626',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  deleteSelectedButtonDisabled: {
    backgroundColor: '#CCC',
  },
  deleteSelectedText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },

  // Search Container
   searchContainer: {
     backgroundColor: '#FFFFFF',
     borderRadius: 16,
     padding: 16,
     marginBottom: 12,
     shadowColor: '#000',
     shadowOffset: { width: 0, height: 2 },
     shadowOpacity: 0.1,
     shadowRadius: 8,
     elevation: 4,
   },
   searchInputContainer: {
     flexDirection: 'row',
     alignItems: 'center',
     backgroundColor: '#FFFFFF',
     borderRadius: 12,
     paddingHorizontal: 12,
     marginBottom: 12,
     borderWidth: 1,
     borderColor: '#E0E0E0',
   },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 16,
  },
   filterButton: {
     flexDirection: 'row',
     alignItems: 'center',
     gap: 6,
     paddingVertical: 10,
     paddingHorizontal: 16,
     borderRadius: 20,
     backgroundColor: '#F5F5F5',
     borderWidth: 1,
     borderColor: '#E0E0E0',
   },
  filterButtonActive: {
    backgroundColor: '#FEE2E2',
    borderColor: '#F5C2C2',
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    whiteSpace: 'nowrap',
  },
  filterButtonTextActive: {
    color: '#DC2626',
  },

  // Alerts Section
  alertsSection: {
    marginTop: 4,
  },
   alertsHeader: {
     flexDirection: 'row',
     justifyContent: 'space-between',
     alignItems: 'center',
     marginBottom: 4,
   },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
   countBadge: {
     backgroundColor: '#F5F5F5',
     paddingHorizontal: 12,
     paddingVertical: 4,
     borderRadius: 12,
     borderWidth: 1,
     borderColor: '#E0E0E0',
   },
   countBadgeText: {
     fontSize: 16,
     fontWeight: '600',
     color: '#DC2626',
   },

  // Alert Cards
  alertCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    marginTop: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#DC2626',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
    position: 'relative',
  },
  alertCardSelected: {
    backgroundColor: '#FEF2F2',
    borderLeftColor: '#DC2626',
  },
  checkboxContainer: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#CCC',
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  unreadDot: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#DC2626',
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  alertIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  alertTitleContainer: {
    flex: 1,
    paddingRight: 20,
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 6,
    lineHeight: 24,
  },
  alertMetaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  alertMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  alertTime: {
    fontSize: 12,
    color: '#999999',
    fontWeight: '500',
  },
  alertDate: {
    fontSize: 12,
    color: '#999999',
    fontWeight: '500',
  },
  alertMessage: {
    fontSize: 16,
    color: '#666666',
    lineHeight: 24,
    marginBottom: 12,
  },
  alertFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  newBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  newBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },
  deleteButton: {
    padding: 8,
  },

  // Empty State
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default CampusAlertsScreen;