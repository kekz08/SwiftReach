import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import Header from '../../components/Header';
import api from '../config/axios';
import { useNotifications } from '../../contexts/NotificationContext';

const SettingsScreen = ({ navigation }) => {
  const router = useRouter();
  const { refreshAuth } = useNotifications();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({
    full_name: '',
    username: '',
    personal_contact_number: '',
    guardian_contact_person: '',
    guardian_contact_number: '',
    guardian_address: '',
    address: '',
    profile_picture: null,
  });
  const [editLoading, setEditLoading] = useState(false);
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  useEffect(() => {
    fetchUserData();
    requestImagePermissions();
  }, []);
  const requestImagePermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera roll permissions to change your profile picture.');
    }
  };
  const fetchUserData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get('/user/profile');
      
      // Handle different response formats
      const user = response.data.data || response.data.user || response.data;
      
      if (user) {
        // Fix profile_picture_url if it contains localhost (replace with mobile app's base URL)
        if (user.profile_picture_url && user.profile_picture_url.includes('localhost')) {
          user.profile_picture_url = user.profile_picture_url.replace('http://localhost:8000', 'http://192.168.254.200:8000');
        }
        
        setUserData(user);
        // Check if profile is complete (all required fields filled)
        const isComplete = user.full_name && user.username && 
                          user.personal_contact_number && 
                          user.guardian_contact_person && user.guardian_contact_number &&
                          user.guardian_address && user.address;
        setIsProfileComplete(isComplete);
        // If profile is not complete, show the edit modal automatically
        if (!isComplete) {
          // Construct full URL for profile picture if it exists
          let profilePicUrl = null;
          if (user.profile_picture_url) {
            profilePicUrl = user.profile_picture_url;
          } else if (user.profile_picture) {
            profilePicUrl = user.profile_picture.startsWith('http')
              ? user.profile_picture
              : `http://192.168.254.200:8000/${user.profile_picture}`;
          }
          
          setEditData({
            full_name: user.full_name || '',
            username: user.username || '',
            personal_contact_number: user.personal_contact_number || user.contact_number || '',
            guardian_contact_person: user.guardian_contact_person || '',
            guardian_contact_number: user.guardian_contact_number || '',
            guardian_address: user.guardian_address || '',
            address: user.address || '',
            profile_picture: profilePicUrl || null,
          });
          setShowEditModal(true);
        }
      } else {
        setError('Failed to fetch user data');
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
      setError('Unable to load user information');
    } finally {
      setLoading(false);
    }
  };
  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled) {
        setImageUploading(true);
        // Update local state immediately for better UX
        setEditData({ ...editData, profile_picture: result.assets[0].uri });
        setImageUploading(false);
      }
    } catch (err) {
      console.error('Error picking image:', err);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
      setImageUploading(false);
    }
  };
  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: performLogout,
        },
      ]
    );
  };
  const performLogout = async () => {
    try {
      // Try to call the backend logout endpoint
      try {
        await api.post('/user/logout');
      } catch (apiError) {
        // If API call fails, still proceed with local logout
        console.log('API logout failed, proceeding with local logout:', apiError);
      }
      
      // Clear all auth data from storage
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('userInfo');
      
      // Refresh notification context to clear notifications
      await refreshAuth();
      
      // Navigate to Get Started screen
      router.replace('/');
    } catch (err) {
      console.error('Logout error:', err);
      Alert.alert('Error', 'Failed to logout. Please try again.');
    }
  };
  const handleEditProfile = () => {
    // Construct full URL for profile picture if it exists
    let profilePicUrl = null;
    if (userData?.profile_picture_url) {
      profilePicUrl = userData.profile_picture_url;
    } else if (userData?.profile_picture) {
      // If it's already a full URL, use it; otherwise construct from path
      profilePicUrl = userData.profile_picture.startsWith('http')
        ? userData.profile_picture
        : `http://192.168.254.200:8000/${userData.profile_picture}`;
    }
    
    setEditData({
      full_name: userData?.full_name || '',
      username: userData?.username || '',
      personal_contact_number: userData?.personal_contact_number || userData?.contact_number || '',
      guardian_contact_person: userData?.guardian_contact_person || '',
      guardian_contact_number: userData?.guardian_contact_number || '',
      guardian_address: userData?.guardian_address || '',
      address: userData?.address || '',
      profile_picture: profilePicUrl || null,
    });
    setShowEditModal(true);
  };
  const formatPhoneNumber = (text) => {
    // Remove all non-numeric characters
    const cleaned = text.replace(/\D/g, '');
    // Limit to 11 digits
    return cleaned.slice(0, 11);
  };
  const validatePhoneNumber = (phoneNumber) => {
    // Check if it's exactly 11 digits and starts with 09
    const phoneRegex = /^09\d{9}$/;
    return phoneRegex.test(phoneNumber);
  };
  const handleSaveProfile = async () => {
    const { full_name, username, personal_contact_number, guardian_contact_person, guardian_contact_number, guardian_address, address, profile_picture } = editData;
    // Validation
    if (!full_name.trim()) {
      Alert.alert('Error', 'Please enter your full name');
      return;
    }
    if (!username.trim()) {
      Alert.alert('Error', 'Please enter a username');
      return;
    }
    // Username validation (alphanumeric and underscores only, 3-20 characters)
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    if (!usernameRegex.test(username)) {
      Alert.alert('Error', 'Username must be 3-20 characters and can only contain letters, numbers, and underscores');
      return;
    }
    if (!personal_contact_number.trim()) {
      Alert.alert('Error', 'Please enter contact number');
      return;
    }
    // Philippine phone number validation for personal contact
    if (!validatePhoneNumber(personal_contact_number)) {
      Alert.alert('Error', 'Please enter a valid Philippine mobile number (09XXXXXXXXX)');
      return;
    }
    if (!guardian_contact_person.trim()) {
      Alert.alert('Error', 'Please enter guardian contact person');
      return;
    }
    if (!guardian_contact_number.trim()) {
      Alert.alert('Error', 'Please enter guardian contact number');
      return;
    }
    // Philippine phone number validation for guardian contact
    if (!validatePhoneNumber(guardian_contact_number)) {
      Alert.alert('Error', 'Please enter a valid Philippine mobile number for guardian contact (09XXXXXXXXX)');
      return;
    }
    if (!guardian_address.trim()) {
      Alert.alert('Error', 'Please enter guardian address');
      return;
    }
    if (!address.trim()) {
      Alert.alert('Error', 'Please enter your address');
      return;
    }
    try {
      setEditLoading(true);
      
      // Prepare form data for file upload
      const formData = new FormData();
      formData.append('full_name', full_name.trim());
      formData.append('username', username.trim());
      formData.append('personal_contact_number', personal_contact_number.trim());
      formData.append('guardian_contact_person', guardian_contact_person.trim());
      formData.append('guardian_contact_number', guardian_contact_number.trim());
      formData.append('guardian_address', guardian_address.trim());
      formData.append('address', address.trim());
      // Add profile picture if changed
      if (profile_picture && profile_picture !== userData?.profile_picture) {
        const uriParts = profile_picture.split('.');
        const fileType = uriParts[uriParts.length - 1];
        formData.append('profile_picture', {
          uri: profile_picture,
          name: `profile_${Date.now()}.${fileType}`,
          type: `image/${fileType}`,
        });
      }
      
      // Use fetch for FormData - works better than axios in React Native
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('http://192.168.254.200:8000/api/user/update-profile', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          // Don't set Content-Type - fetch will set it automatically with boundary
        },
        body: formData,
      });

      // Check if response is OK
      if (!response.ok) {
        const errorText = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { message: `Server error: ${response.status}` };
        }
        
        // Handle username already taken error
        if (response.status === 422 && errorData.errors?.username) {
          throw new Error('This username is already taken. Please choose another one.');
        } else {
          throw new Error(errorData.message || `Server error: ${response.status}`);
        }
      }

      const responseData = await response.json();
      
      // Handle different response formats
      const user = responseData.data || responseData.user || responseData;
      
      if (user) {
        // Fix profile_picture_url if it contains localhost (replace with mobile app's base URL)
        if (user.profile_picture_url && user.profile_picture_url.includes('localhost')) {
          user.profile_picture_url = user.profile_picture_url.replace('http://localhost:8000', 'http://192.168.254.200:8000');
        }
        
        setUserData(user);
        setIsProfileComplete(true);
        setShowEditModal(false);
        setShowSuccessModal(true);
      } else {
        Alert.alert('Error', 'Failed to update profile');
      }
    } catch (err) {
      console.error('Profile update error:', err);
      Alert.alert('Error', err.message || 'Failed to update profile');
    } finally {
      setEditLoading(false);
    }
  };
  const closeEditModal = () => {
    // Don't allow closing if profile is incomplete
    if (!isProfileComplete) {
      Alert.alert(
        'Complete Your Profile',
        'Please complete your profile information before continuing.',
        [{ text: 'OK' }]
      );
      return;
    }
    setShowEditModal(false);
  };
  if (loading) {
    return (
      <View style={styles.container}>
        <Header title="Profile" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B6B" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.container}>
        <Header title="Profile" />
        <View style={styles.errorContainer}>
          <Image
            source={require('../../assets/images/as.png')}
            style={styles.errorImage}
            resizeMode="contain"
          />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchUserData}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <Header title="Profile" />
      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Incomplete Warning */}
        {!isProfileComplete && (
          <View style={styles.warningBanner}>
            <Ionicons name="warning" size={20} color="#FF6B6B" />
            <Text style={styles.warningText}>
              Please complete your profile information
            </Text>
          </View>
        )}
        {/* User Profile Card */}
        <View style={styles.profileCard}>
          {/* Profile Picture */}
          <View style={styles.profileImageContainer}>
            {(() => {
              // Use profile_picture_url if available, otherwise construct from profile_picture path
              const profilePicUrl = userData?.profile_picture_url || 
                (userData?.profile_picture 
                  ? (userData.profile_picture.startsWith('http') 
                      ? userData.profile_picture 
                      : `http://192.168.254.200:8000/${userData.profile_picture}`)
                  : null);
              
              return profilePicUrl ? (
                <Image 
                  source={{ uri: profilePicUrl }} 
                  style={styles.profileImage}
                  onError={(e) => {
                    console.error('Profile picture load error:', profilePicUrl);
                  }}
                />
              ) : (
                <View style={styles.defaultProfileImage}>
                  <Ionicons name="person" size={40} color="#999" />
                </View>
              );
            })()}
          </View>
          {/* User Name */}
          <Text style={styles.userName}>
            {userData?.full_name || 'Complete Your Profile'}
          </Text>
          {/* Email (Read-only - School Account) */}
          <View style={styles.emailContainer}>
            <Ionicons name="mail" size={16} color="#666" />
            <Text style={styles.emailText}>{userData?.email || 'N/A'}</Text>
            <View style={styles.schoolBadge}>
              <Text style={styles.schoolBadgeText}>SSCT</Text>
            </View>
          </View>
          {/* Separator */}
          <View style={styles.separator} />
          {/* Personal Information Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>Personal Information</Text>
            <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
              <Ionicons name="pencil" size={16} color="#FF6B6B" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>
          {/* Personal Info Fields */}
          <View style={styles.infoContainer}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Full Name</Text>
              <Text style={styles.infoValue}>
                {userData?.full_name || 'Not set'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Username</Text>
              <Text style={styles.infoValue}>
                {userData?.username ? `@${userData.username}` : 'Not set'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>School Email</Text>
              <View style={styles.emailFieldContainer}>
                <Text style={styles.infoValue}>{userData?.email || 'N/A'}</Text>
                <View style={styles.lockedBadge}>
                  <Ionicons name="lock-closed" size={12} color="#666" />
                  <Text style={styles.lockedText}>School Account</Text>
                </View>
              </View>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Contact Number</Text>
              <Text style={styles.infoValue}>
                {userData?.personal_contact_number || userData?.contact_number || 'Not set'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Address</Text>
              <Text style={styles.infoValue}>
                {userData?.address || 'Not set'}
              </Text>
            </View>
          </View>
          {/* Separator */}
          <View style={styles.separator} />
          {/* In Case of Emergency Section */}
          <Text style={styles.sectionLabel}>In Case of Emergency</Text>
          <View style={styles.infoContainer}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Guardian Name</Text>
              <Text style={styles.infoValue}>
                {userData?.guardian_contact_person || 'Not set'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Contact Number</Text>
              <Text style={styles.infoValue}>
                {userData?.guardian_contact_number || 'Not set'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Address</Text>
              <Text style={styles.infoValue}>
                {userData?.guardian_address || 'Not set'}
              </Text>
            </View>
          </View>
          {/* Password Info Note */}
          <View style={styles.passwordNote}>
            <Ionicons name="information-circle" size={18} color="#666" />
            <Text style={styles.passwordNoteText}>
              To change your password, please use the school portal
            </Text>
          </View>
        </View>
        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#fff" />
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
      {/* Edit Profile Modal */}
      <Modal
        visible={showEditModal}
        transparent={true}
        animationType="slide"
        onRequestClose={closeEditModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {isProfileComplete ? 'Edit Profile' : 'Complete Your Profile'}
              </Text>
              {isProfileComplete && (
                <TouchableOpacity onPress={closeEditModal}>
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              )}
            </View>
            <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
              {/* Profile Picture Section */}
              <View style={styles.profilePictureSection}>
                <Text style={styles.inputLabel}>Profile Picture</Text>
                <View style={styles.profilePictureContainer}>
                  {editData.profile_picture ? (
                    <Image 
                      source={{ uri: editData.profile_picture }} 
                      style={styles.modalProfileImage}
                    />
                  ) : (
                    <View style={styles.modalDefaultProfileImage}>
                      <Ionicons name="person" size={40} color="#999" />
                    </View>
                  )}
                  <TouchableOpacity 
                    style={styles.changePhotoButton} 
                    onPress={handlePickImage}
                    disabled={imageUploading}
                  >
                    {imageUploading ? (
                      <ActivityIndicator size="small" color="#FF6B6B" />
                    ) : (
                      <>
                        <Ionicons name="camera" size={18} color="#FF6B6B" />
                        <Text style={styles.changePhotoText}>Change Photo</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>
                  Full Name <Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your full name"
                  value={editData.full_name}
                  onChangeText={(text) =>
                    setEditData({ ...editData, full_name: text })
                  }
                />
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>
                  Username <Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <View style={styles.usernameInputContainer}>
                  <Text style={styles.usernamePrefix}>@</Text>
                  <TextInput
                    style={styles.usernameInput}
                    placeholder="username"
                    value={editData.username}
                    onChangeText={(text) =>
                      setEditData({ ...editData, username: text.toLowerCase().replace(/[^a-z0-9_]/g, '') })
                    }
                    autoCapitalize="none"
                  />
                </View>
                <Text style={styles.inputHint}>
                  Username must be unique (3-20 characters, letters, numbers, and underscores only)
                </Text>
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>School Email</Text>
                <View style={styles.disabledInputContainer}>
                  <TextInput
                    style={[styles.textInput, styles.disabledInput]}
                    value={userData?.email || ''}
                    editable={false}
                  />
                  <Ionicons name="lock-closed" size={18} color="#999" style={styles.lockIcon} />
                </View>
                <Text style={styles.inputHint}>
                  Email cannot be changed (School Account)
                </Text>
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>
                  Contact Number <Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="09XXXXXXXXX (11 digits)"
                  value={editData.personal_contact_number}
                  onChangeText={(text) =>
                    setEditData({ ...editData, personal_contact_number: formatPhoneNumber(text) })
                  }
                  keyboardType="numeric"
                  maxLength={11}
                />
                <Text style={styles.inputHint}>
                  Philippine mobile number (must start with 09 and be 11 digits)
                </Text>
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>
                  Address <Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Enter your complete address"
                  value={editData.address}
                  onChangeText={(text) =>
                    setEditData({ ...editData, address: text })
                  }
                  multiline={true}
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
              <View style={styles.sectionDivider}>
                <Text style={styles.sectionDividerText}>In Case of Emergency</Text>
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>
                  Guardian Name <Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter guardian contact name"
                  value={editData.guardian_contact_person}
                  onChangeText={(text) =>
                    setEditData({ ...editData, guardian_contact_person: text })
                  }
                />
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>
                  Contact Number <Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="09XXXXXXXXX (11 digits)"
                  value={editData.guardian_contact_number}
                  onChangeText={(text) =>
                    setEditData({ ...editData, guardian_contact_number: formatPhoneNumber(text) })
                  }
                  keyboardType="numeric"
                  maxLength={11}
                />
                <Text style={styles.inputHint}>
                  Philippine mobile number (must start with 09 and be 11 digits)
                </Text>
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>
                  Address <Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Enter guardian's complete address"
                  value={editData.guardian_address}
                  onChangeText={(text) =>
                    setEditData({ ...editData, guardian_address: text })
                  }
                  multiline={true}
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              {isProfileComplete && (
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={closeEditModal}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[
                  styles.updateButton,
                  !isProfileComplete && styles.fullWidthButton
                ]}
                onPress={handleSaveProfile}
                disabled={editLoading}
              >
                {editLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.updateButtonText}>
                    {isProfileComplete ? 'Save Changes' : 'Complete Profile'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.successModalOverlay}>
          <View style={styles.successModalContainer}>
            <View style={styles.successIconContainer}>
              <Ionicons name="checkmark-circle" size={64} color="#4CAF50" />
            </View>
            <Text style={styles.successTitle}>Success</Text>
            <Text style={styles.successMessage}>Profile updated successfully</Text>
            <TouchableOpacity
              style={styles.successButton}
              onPress={() => setShowSuccessModal(false)}
            >
              <Text style={styles.successButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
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
  scrollViewContent: {
    padding: 20,
    paddingBottom: 100, // Extra padding for tab bar
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  errorImage: {
    position: 'relative',
    top: 45,
    width: 300,
    height: 300,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginVertical: 15,
  },
  retryButton: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  warningBanner: {
    backgroundColor: '#FFF0F0',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  warningText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#FF6B6B',
    fontWeight: '500',
    flex: 1,
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  profileImageContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f5f5f5',
  },
  defaultProfileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  emailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 6,
  },
  emailText: {
    fontSize: 14,
    color: '#666',
  },
  schoolBadge: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  schoolBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0F0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  editButtonText: {
    color: '#FF6B6B',
    marginLeft: 5,
    fontSize: 14,
    fontWeight: '500',
  },
  infoContainer: {
    marginBottom: 10,
  },
  infoItem: {
    marginBottom: 15,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  emailFieldContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  lockedText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  passwordNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F9F9F9',
    padding: 12,
    borderRadius: 8,
    marginTop: 15,
    gap: 8,
  },
  passwordNoteText: {
    flex: 1,
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  logoutButton: {
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 5,
    marginBottom: 40,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalContent: {
    maxHeight: 400,
  },
  profilePictureSection: {
    marginBottom: 20,
    alignItems: 'center',
  },
  profilePictureContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  modalProfileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f5f5f5',
    marginBottom: 10,
  },
  modalDefaultProfileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  changePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFF0F0',
    borderRadius: 8,
  },
  changePhotoText: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '500',
  },
  inputContainer: {
    marginBottom: 15,
  },
  requiredAsterisk: {
    color: '#DC2626',
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
  },
  textArea: {
    height: 80,
    paddingTop: 12,
  },
  usernameInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    backgroundColor: '#F9F9F9',
    paddingHorizontal: 15,
  },
  usernamePrefix: {
    fontSize: 16,
    color: '#666',
    marginRight: 4,
  },
  usernameInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  disabledInputContainer: {
    position: 'relative',
  },
  disabledInput: {
    backgroundColor: '#F0F0F0',
    color: '#999',
  },
  lockIcon: {
    position: 'absolute',
    right: 15,
    top: 14,
  },
  inputHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
    fontStyle: 'italic',
  },
  sectionDivider: {
    marginVertical: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  sectionDividerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 10,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  updateButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#DC2626',
    alignItems: 'center',
  },
  fullWidthButton: {
    flex: 1,
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  // Success Modal Styles
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  successModalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  successIconContainer: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  successMessage: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  successButton: {
    backgroundColor: '#DC2626',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  successButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
export default SettingsScreen;