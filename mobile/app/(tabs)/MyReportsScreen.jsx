import { FontAwesome5, Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Linking,
  Modal,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Header from '../../components/Header';
import Searchbar from '../../components/Searchbar';
import api from '../config/axios';

const MyReportsScreen = () => {
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isCancelModalVisible, setIsCancelModalVisible] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const emergencies = [
    { id: 1, title: 'Medical Emergency', icon: 'medical', iconFamily: 'Ionicons', color: '#F44336' },
    { id: 2, title: 'Fire & Emergency', icon: 'fire', iconFamily: 'MaterialCommunityIcons', color: '#FF9800' },
    { id: 3, title: 'Security Threats', icon: 'shield-checkmark', iconFamily: 'Ionicons', color: '#9C27B0' },
    { id: 4, title: 'Natural Disaster', icon: 'weather-hurricane', iconFamily: 'MaterialCommunityIcons', color: '#607D8B' },
    { id: 5, title: 'Public Safety Hazard', icon: 'warning', iconFamily: 'Ionicons', color: '#FF5722' },
    { id: 6, title: 'Sexual Assault & Harassment', icon: 'hand-paper', iconFamily: 'FontAwesome5', color: '#E91E63' },
    { id: 7, title: 'Laboratory & Chemical Hazards', icon: 'flask', iconFamily: 'Ionicons', color: '#4CAF50' },
    { id: 8, title: 'Student Unrest', icon: 'people', iconFamily: 'Ionicons', color: '#795548' },
    { id: 9, title: 'Missing Persons & Kidnapping', icon: 'person-search', iconFamily: 'MaterialIcons', color: '#3F51B5' },
  ];

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'resolved', label: 'Resolved' },
    { key: 'rejected', label: 'Rejected' },
  ];

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    filterReports();
  }, [reports, activeFilter, searchQuery]);

  const fetchReports = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/user/emergency-reports');
      // Handle different response formats
      const reportsData = response.data.data || response.data.reports || response.data || [];
      
      // Transform the data to flatten emergencyType object
      const transformedReports = Array.isArray(reportsData) 
        ? reportsData.map(report => {
            // Fix image URL - handle localhost and relative paths
            let fixedImageUrl = report.image_url;
            if (fixedImageUrl) {
              if (fixedImageUrl.includes('localhost')) {
                // Replace localhost with actual IP
                fixedImageUrl = fixedImageUrl.replace('http://localhost:8000', 'http://192.168.254.200:8000');
              } else if (!fixedImageUrl.startsWith('http')) {
                // If it's a relative path, prepend the base URL
                fixedImageUrl = `http://192.168.254.200:8000/${fixedImageUrl.startsWith('/') ? fixedImageUrl.substring(1) : fixedImageUrl}`;
              }
              
              // Log for debugging
              console.log('Report ID:', report.id, 'Fixed Image URL:', fixedImageUrl);
            }
            
            return {
            ...report,
            image_url: fixedImageUrl,
            // Check if emergency_type is an object and extract the name
            emergency_type: typeof report.emergency_type === 'object' && report.emergency_type !== null
              ? report.emergency_type.name || 'Unknown'
              : report.emergency_type || 'Unknown',
            emergency_type_id: typeof report.emergency_type === 'object' && report.emergency_type !== null
              ? report.emergency_type.id
              : report.emergency_type_id,
            // Also flatten user object if it's there
            user_name: typeof report.user === 'object' && report.user !== null
              ? report.user.full_name || report.user.username || 'Unknown User'
              : report.user || 'Unknown User',
          };
          })
        : [];
      
      setReports(transformedReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      // Don't show alert if it's just empty data
      if (error.response?.status !== 404) {
      Alert.alert('Error', 'Failed to fetch reports. Please try again.');
      }
      setReports([]);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchReports();
    setRefreshing(false);
  };

  const filterReports = () => {
    let filtered = reports;

    if (activeFilter !== 'all') {
      filtered = filtered.filter(report => report.status === activeFilter);
    }

    if (searchQuery.trim()) {
      filtered = filtered.filter(report =>
        report.emergency_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredReports(filtered);
  };

  const getIcon = (iconFamily, iconName, color, size = 24) => {
    const iconProps = { name: iconName, size, color };
    
    switch (iconFamily) {
      case 'Ionicons':
        return <Ionicons {...iconProps} />;
      case 'MaterialIcons':
        return <MaterialIcons {...iconProps} />;
      case 'FontAwesome5':
        return <FontAwesome5 {...iconProps} />;
      case 'MaterialCommunityIcons':
        return <MaterialCommunityIcons {...iconProps} />;
      default:
        return <Ionicons {...iconProps} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#FFA500';
      case 'in_progress':
        return '#2196F3';
      case 'resolved':
        return '#4CAF50';
      case 'rejected':
        return '#F44336';
      default:
        return '#9E9E9E';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'in_progress':
        return 'In Progress';
      case 'resolved':
        return 'Resolved';
      case 'rejected':
        return 'Rejected';
      default:
        return 'Unknown';
    }
  };

  const getTimestamp = (dateString) => {
    const now = new Date();
    const reportDate = new Date(dateString);
    const diffInMs = now - reportDate;
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    if (diffInDays < 30) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    return reportDate.toLocaleDateString();
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const formattedHours = String(hours).padStart(2, '0');
    return `${month}/${day}/${year} - ${formattedHours}:${minutes} ${ampm}`;
  };

  const handleOpenGdriveLink = async (link) => {
    try {
      const supported = await Linking.canOpenURL(link);
      if (supported) {
        await Linking.openURL(link);
      } else {
        Alert.alert('Error', 'Cannot open this link.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open the link.');
    }
  };

  const getGdriveLinkType = (link) => {
    if (link.includes('/file/d/')) return 'file';
    if (link.includes('/folders/')) return 'folder';
    if (link.includes('/document/d/')) return 'document';
    if (link.includes('/spreadsheets/d/')) return 'spreadsheet';
    if (link.includes('/presentation/d/')) return 'presentation';
    return 'file';
  };

  const getGdriveIcon = (linkType) => {
    switch (linkType) {
      case 'folder':
        return 'folder';
      case 'document':
        return 'document-text';
      case 'spreadsheet':
        return 'grid';
      case 'presentation':
        return 'easel';
      default:
        return 'attach';
    }
  };

  const handleEmergencySelect = (emergency) => {
    setIsModalVisible(false);
    router.push({
      pathname: '/EmergencyDetailsScreen',
      params: {
        emergencyId: emergency.id,
        emergencyTitle: emergency.title,
        emergencyIcon: emergency.icon,
        emergencyIconFamily: emergency.iconFamily,
        emergencyColor: emergency.color,
      },
    });
  };

  const handleActionPress = (report, action) => {
    setSelectedReport(report);
    if (action === 'cancel') {
      setIsCancelModalVisible(true);
    } else if (action === 'delete') {
      handleDeleteReport(report.id);
    }
  };

  const handleCancelReport = async () => {
    try {
      await api.put(`/user/emergency-reports/${selectedReport.id}/cancel`);
      setIsCancelModalVisible(false);
      setSelectedReport(null);
      fetchReports();
      Alert.alert('Success', 'Report has been cancelled.');
    } catch (error) {
      console.error('Error cancelling report:', error);
      Alert.alert('Error', 'Failed to cancel report. Please try again.');
    }
  };

  const handleDeleteReport = async (reportId) => {
    Alert.alert(
      'Delete Report',
      'Are you sure you want to delete this report?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/user/emergency-reports/${reportId}`);
              fetchReports();
              Alert.alert('Success', 'Report has been deleted.');
            } catch (error) {
              console.error('Error deleting report:', error);
              Alert.alert('Error', 'Failed to delete report. Please try again.');
            }
          },
        },
      ]
    );
  };

  const renderReportCard = ({ item }) => {
    const emergency = emergencies.find(e => e.title === item.emergency_type);
    const showCancelButton = item.status === 'pending';
    const showDeleteButton = item.status === 'resolved' || item.status === 'rejected';

    return (
      <View style={styles.reportCard}>
        {/* Header Row: Icon + Title */}
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            {emergency && (
              <View style={[styles.iconCircle, { backgroundColor: emergency.color + '15' }]}>
                {getIcon(emergency.iconFamily, emergency.icon, emergency.color, 20)}
              </View>
            )}
            <View style={styles.titleContainer}>
              <Text style={styles.emergencyTitle}>{item.emergency_type}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                  {getStatusText(item.status)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Description */}
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>

        {/* Google Drive Link */}
        {item.gdrive_link && (
          <TouchableOpacity 
            style={styles.driveLink}
            onPress={() => handleOpenGdriveLink(item.gdrive_link)}
            activeOpacity={0.7}
          >
            <View style={styles.driveLinkContent}>
              <View style={styles.gdriveIconContainer}>
                <Svg width="20" height="20" viewBox="0 0 24 24">
                  <Path d="M7.71 10.5L12 2.5L16.29 10.5H7.71Z" fill="#4285F4"/>
                  <Path d="M16.29 10.5L12 18.5L7.71 10.5H16.29Z" fill="#34A853"/>
                  <Path d="M12 18.5L7.71 10.5L2.43 18.5H12Z" fill="#FBBC04"/>
                  <Path d="M12 18.5L16.29 10.5L21.57 18.5H12Z" fill="#EA4335"/>
                </Svg>
              </View>
              <View style={styles.driveLinkTextContainer}>
                <Text style={styles.driveLinkTitle}>Google Drive File</Text>
                <Text style={styles.driveLinkSubtitle}>Tap to open in browser</Text>
              </View>
              <Ionicons name="open-outline" size={18} color="#4285F4" />
            </View>
          </TouchableOpacity>
        )}

        {/* Image */}
        {item.image_url && (
          <TouchableOpacity
            onPress={() => {
              setSelectedImageUrl(item.image_url);
              setShowImageModal(true);
            }}
            activeOpacity={0.8}
          >
            <Image 
              source={{ uri: item.image_url }} 
              style={styles.reportImage}
              onError={(e) => {
                console.error('Image load error for report', item.id, ':', item.image_url);
                console.error('Original image field:', item.image);
              }}
              onLoad={() => {
                console.log('Image loaded successfully:', item.image_url);
              }}
            />
          </TouchableOpacity>
        )}

        {/* Location */}
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.locationText} numberOfLines={1}>{item.location}</Text>
        </View>

        {/* Timestamp */}
        <View style={styles.timestampRow}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.timestampText}>{formatDateTime(item.created_at)}</Text>
        </View>

        {/* Action Button */}
        {showCancelButton && (
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => handleActionPress(item, 'cancel')}
            activeOpacity={0.8}
          >
            <Ionicons name="close-circle-outline" size={18} color="#FFFFFF" />
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        )}
        
        {showDeleteButton && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => handleActionPress(item, 'delete')}
            activeOpacity={0.8}
          >
            <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
            <Text style={styles.deleteBtnText}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="My Reports" />
      
      <View style={styles.content}>
        {/* Search and Filter Section */}
        <View style={styles.searchFilterContainer}>
          <View style={styles.searchContainer}>
            <View style={styles.searchRow}>
              <View style={styles.searchBarWrapper}>
                <Searchbar
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search reports..."
                />
              </View>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setIsModalVisible(true)}
              >
                <Ionicons name="add" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
          
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterContainer}
          >
            {filters.map((filter) => (
              <TouchableOpacity
                key={filter.key}
                style={[
                  styles.filterButton,
                  activeFilter === filter.key && styles.activeFilterButton,
                ]}
                onPress={() => setActiveFilter(filter.key)}
              >
                <Text
                  style={[
                    styles.filterText,
                    activeFilter === filter.key && styles.activeFilterText,
                  ]}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Reports List */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#DC2626" />
            <Text style={styles.loadingText}>Loading reports...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredReports}
            renderItem={renderReportCard}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="document-text-outline" size={64} color="#CCCCCC" />
                <Text style={styles.emptyText}>No reports found</Text>
                <Text style={styles.emptySubtext}>
                  {activeFilter === 'all' 
                    ? 'You haven\'t submitted any emergency reports yet.'
                    : `No ${activeFilter.replace('_', ' ')} reports found.`}
                </Text>
              </View>
            }
            contentContainerStyle={styles.listContainer}
          />
        )}
      </View>

      {/* Emergency Type Selection Modal */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Emergency Type</Text>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333333" />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={emergencies}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.emergencyOption}
                  onPress={() => handleEmergencySelect(item)}
                >
                  <View style={[styles.emergencyIconContainer, { backgroundColor: item.color + '20' }]}>
                    {getIcon(item.iconFamily, item.icon, item.color, 24)}
                  </View>
                  <Text style={styles.emergencyOptionText}>{item.title}</Text>
                  <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.id.toString()}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>

      {/* Cancel Confirmation Modal */}
      <Modal
        visible={isCancelModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsCancelModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmationModal}>
            <View style={styles.confirmationIcon}>
              <Ionicons name="warning" size={48} color="#FF9800" />
            </View>
            
            <Text style={styles.confirmationTitle}>Cancel Report?</Text>
            <Text style={styles.confirmationMessage}>
              Are you sure you want to cancel this emergency report? This action cannot be undone.
            </Text>
            
            <View style={styles.confirmationButtons}>
              <TouchableOpacity
                style={[styles.confirmationButton, styles.confirmationCancelButton]}
                onPress={() => setIsCancelModalVisible(false)}
              >
                <Text style={styles.confirmationCancelText}>Keep Report</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.confirmationButton, styles.confirmationConfirmButton]}
                onPress={handleCancelReport}
              >
                <Text style={styles.confirmationConfirmText}>Cancel Report</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Full-screen Image Modal */}
      <Modal
        visible={showImageModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowImageModal(false)}
      >
        <TouchableOpacity
          style={styles.imageModalOverlay}
          activeOpacity={1}
          onPress={() => setShowImageModal(false)}
        >
          <View style={styles.imageModalContent}>
            <TouchableOpacity
              style={styles.imageModalClose}
              onPress={() => setShowImageModal(false)}
            >
              <Ionicons name="close" size={32} color="#FFFFFF" />
            </TouchableOpacity>
            {selectedImageUrl && (
              <Image
                source={{ uri: selectedImageUrl }}
                style={styles.fullScreenImage}
                resizeMode="contain"
              />
            )}
          </View>
        </TouchableOpacity>
      </Modal>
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
    padding: 15,
  },
  searchFilterContainer: {
    marginBottom: 20,
  },
  searchContainer: {
    marginBottom: 12,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchBarWrapper: {
    flex: 1,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#DC2626',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  filterContainer: {
    flexDirection: 'row',
    
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  activeFilterButton: {
    backgroundColor: '#D90808',
    borderColor: '#D90808',
  },
  filterText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  activeFilterText: {
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666666',
    marginTop: 12,
  },
  listContainer: {
    paddingBottom: 20,
  },
  reportCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  emergencyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  timeAgo: {
    fontSize: 11,
    color: '#9CA3AF',
    marginLeft: 8,
  },
  description: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 19,
    marginBottom: 12,
  },
  reportImage: {
    width: '100%',
    height: 160,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#F3F4F6',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 6,
    flex: 1,
  },
  timestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  timestampText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 6,
  },
  driveLink: {
    backgroundColor: '#F8F9FB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginTop: 4,
    marginBottom: 12,
  },
  driveLinkContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  gdriveIconContainer: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  driveLinkTextContainer: {
    flex: 1,
    marginLeft: 10,
  },
  driveLinkTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  driveLinkSubtitle: {
    fontSize: 11,
    color: '#6B7280',
  },
  cancelBtn: {
    backgroundColor: '#F97316',
    borderRadius: 6,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  cancelBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteBtn: {
    backgroundColor: '#DC2626',
    borderRadius: 6,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  deleteBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
  },
  emergencyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  emergencyIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  emergencyOptionText: {
    fontSize: 16,
    color: '#333333',
    flex: 1,
  },
  confirmationModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    margin: 20,
    alignItems: 'center',
  },
  confirmationIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF3E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  confirmationTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 12,
  },
  confirmationMessage: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  confirmationButtons: {
    flexDirection: 'row',
    width: '100%',
  },
  confirmationButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmationCancelButton: {
    backgroundColor: '#F5F5F5',
    marginRight: 8,
  },
  confirmationConfirmButton: {
    backgroundColor: '#FF9800',
    marginLeft: 8,
  },
  confirmationCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
  },
  confirmationConfirmText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // Full-screen Image Modal Styles
  imageModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageModalContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  imageModalClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 8,
  },
  fullScreenImage: {
    width: '100%',
    height: '100%',
  },
});

export default MyReportsScreen;