import { FontAwesome5, Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Linking,
} from 'react-native';
import DetailsHeader from '../components/detailsHeader';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './config/axios';

const EmergencyDetailsScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [gdriveLink, setGdriveLink] = useState('');
  const [uploadMethod, setUploadMethod] = useState('image'); // 'image' or 'gdrive'
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isUploadMethodModalVisible, setIsUploadMethodModalVisible] = useState(false);
  const [isDescriptionModalVisible, setIsDescriptionModalVisible] = useState(false);
  const [isLocationModalVisible, setIsLocationModalVisible] = useState(false);
  const [isInvalidLinkModalVisible, setIsInvalidLinkModalVisible] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

  // Image compression function
  const compressImage = async (imageUri) => {
    try {
      setIsProcessingImage(true);
      
      // First, get image info to check current size
      const imageInfo = await ImageManipulator.manipulateAsync(
        imageUri,
        [],
        { format: ImageManipulator.SaveFormat.JPEG }
      );

      let compressionQuality = 0.8;
      let maxWidth = 1024;
      let maxHeight = 1024;
      
      // Adjust compression based on device capabilities and desired file size
      const targetSizeKB = 500; // Target 500KB
      
      const manipulateActions = [];
      
      // Resize image if it's too large
      manipulateActions.push({
        resize: {
          width: maxWidth,
          height: maxHeight,
        }
      });

      let compressedImage = await ImageManipulator.manipulateAsync(
        imageUri,
        manipulateActions,
        {
          compress: compressionQuality,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      // If still too large, reduce quality further
      if (compressedImage.width * compressedImage.height > targetSizeKB * 1000) {
        compressedImage = await ImageManipulator.manipulateAsync(
          imageUri,
          manipulateActions,
          {
            compress: 0.5,
            format: ImageManipulator.SaveFormat.JPEG,
          }
        );
      }

      console.log('Image compressed successfully');
      return compressedImage;
    } catch (error) {
      console.error('Error compressing image:', error);
      Alert.alert('Error', 'Failed to process image. Please try again.');
      return null;
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleImageMethodSelection = () => {
    setIsUploadMethodModalVisible(true);
  };

  const selectImageUpload = () => {
    setUploadMethod('image');
    setGdriveLink('');
    setIsUploadMethodModalVisible(false);
    setIsModalVisible(true);
  };

  const selectGdriveUpload = () => {
    setUploadMethod('gdrive');
    setSelectedImage(null);
    setIsUploadMethodModalVisible(false);
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permission is required to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      const compressedImage = await compressImage(result.assets[0].uri);
      if (compressedImage) {
        setSelectedImage({
          ...result.assets[0],
          uri: compressedImage.uri,
          width: compressedImage.width,
          height: compressedImage.height,
        });
      }
    }
    setIsModalVisible(false);
  };

  const chooseFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Gallery permission is required to select photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      const compressedImage = await compressImage(result.assets[0].uri);
      if (compressedImage) {
        setSelectedImage({
          ...result.assets[0],
          uri: compressedImage.uri,
          width: compressedImage.width,
          height: compressedImage.height,
        });
      }
    }
    setIsModalVisible(false);
  };

  const removeImage = () => {
    setSelectedImage(null);
  };

  const removeGdriveLink = () => {
    setGdriveLink('');
  };

  const validateGdriveLink = (link) => {
    // Enhanced Google Drive link validation supporting both files and folders
    const gdrivePatterns = [
      // File links
      /https:\/\/drive\.google\.com\/file\/d\//,
      /https:\/\/drive\.google\.com\/open\?id=/,
      /https:\/\/docs\.google\.com\/document\/d\//,
      /https:\/\/docs\.google\.com\/spreadsheets\/d\//,
      /https:\/\/docs\.google\.com\/presentation\/d\//,
      // Folder links
      /https:\/\/drive\.google\.com\/drive\/folders\//,
      /https:\/\/drive\.google\.com\/drive\/u\/\d+\/folders\//,
      /https:\/\/drive\.google\.com\/drive\/u\/0\/folders\//,
      // Shared folder links
      /https:\/\/drive\.google\.com\/drive\/folders\/[a-zA-Z0-9_-]+/,
      // Folder sharing links
      /https:\/\/drive\.google\.com\/drive\/u\/\d+\/folders\/[a-zA-Z0-9_-]+/,
    ];
    
    return gdrivePatterns.some(pattern => pattern.test(link));
  };

  const testGdriveLink = async () => {
    if (!gdriveLink.trim()) {
      Alert.alert('Error', 'Please enter a Google Drive link first.');
      return;
    }

    if (!validateGdriveLink(gdriveLink)) {
      setIsInvalidLinkModalVisible(true);
      return;
    }

    try {
      const supported = await Linking.canOpenURL(gdriveLink);
      if (supported) {
        await Linking.openURL(gdriveLink);
      } else {
        Alert.alert('Error', 'Cannot open this link.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open the link.');
    }
  };

  const handleSubmitReport = async () => {
    if (!description.trim()) {
      setIsDescriptionModalVisible(true);
      return;
    }

    if (!location.trim()) {
      setIsLocationModalVisible(true);
      return;
    }

    // Validate upload method
    if (uploadMethod === 'gdrive' && !gdriveLink.trim()) {
      Alert.alert('Missing Information', 'Please provide a Google Drive link or switch to image upload.');
      return;
    }

    if (uploadMethod === 'gdrive' && !validateGdriveLink(gdriveLink)) {
      setIsInvalidLinkModalVisible(true);
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('emergency_type_id', String(params.emergencyId)); // Convert to string
      formData.append('description', description.trim());
      formData.append('location', location.trim());
      
      // Only append image if using image upload method and image exists
      if (uploadMethod === 'image' && selectedImage && selectedImage.uri) {
        const imageUri = selectedImage.uri;
        const imageType = selectedImage.type === 'image' ? 'image/jpeg' : selectedImage.type || 'image/jpeg';
        const imageName = selectedImage.fileName || `emergency_photo_${Date.now()}.jpg`;

        // Append image to FormData - React Native fetch handles file URIs correctly
        formData.append('image', {
          uri: imageUri,
          type: imageType,
          name: imageName,
        });
      }

      // Append Google Drive link if using gdrive upload method
      if (uploadMethod === 'gdrive' && gdriveLink && gdriveLink.trim()) {
        formData.append('gdrive_link', gdriveLink.trim());
      }

      console.log('Submitting report with data:', {
        emergency_type_id: params.emergencyId,
        emergency_title: params.emergencyTitle,
        description: description.trim(),
        location: location.trim(),
        upload_method: uploadMethod,
        hasImage: uploadMethod === 'image' ? !!selectedImage : false,
        hasGdriveLink: uploadMethod === 'gdrive' ? !!gdriveLink.trim() : false,
      });

      // Use React Native fetch for FormData (works better than axios in RN)
      const token = await AsyncStorage.getItem('token');
      console.log('Submitting with fetch, token present:', !!token);
      
      const response = await fetch('http://192.168.254.200:8000/api/user/emergency-reports', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          // Don't set Content-Type - fetch will set multipart/form-data with boundary
        },
        body: formData,
      });

      console.log('Fetch response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server error:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { message: `Server error: ${response.status}` };
        }
        throw new Error(errorData.message || `Server error: ${response.status}`);
      }

      const responseData = await response.json();
      console.log('Response data:', responseData);

      Alert.alert(
        'Success',
        'Emergency report submitted successfully. Authorities have been notified.',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/(tabs)/MyReportsScreen'),
          },
        ]
      );
    } catch (error) {
      console.error('Error submitting report:', error);
      let errorMessage = 'Failed to submit emergency report. Please try again.';
      
      if (error.message.includes('Network') || error.message.includes('fetch')) {
        errorMessage = 'Network error. Please check your internet connection and try again.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <DetailsHeader title="Emergency Details" />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Emergency Type Card */}
        <View style={styles.emergencyCard}>
          <View style={[styles.iconContainer, { backgroundColor: params.emergencyColor + '20' }]}>
            {getIcon(params.emergencyIconFamily, params.emergencyIcon, params.emergencyColor, 32)}
          </View>
          <Text style={styles.emergencyTitle}>{params.emergencyTitle}</Text>
        </View>

        {/* Description Section */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>
            What's happening? <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.textArea}
            placeholder="Briefly describe the situation..."
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
            textAlignVertical="top"
          />
        </View>

        {/* Location Section */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>
            Location <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter the location of the emergency"
            value={location}
            onChangeText={setLocation}
          />
        </View>

        {/* Upload Method Section */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>Add Evidence (Optional)</Text>
          <Text style={styles.subLabel}>Choose how you want to share photos or documents</Text>
          
          {uploadMethod === 'image' ? (
            <>
              {selectedImage ? (
                <View style={styles.imageContainer}>
                  <Image 
                    source={{ uri: selectedImage.uri }} 
                    style={styles.selectedImage}
                    resizeMode="cover"
                  />
                  <TouchableOpacity style={styles.removeImageButton} onPress={removeImage}>
                    <Ionicons name="close" size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                  <View style={styles.imageInfo}>
                    <Text style={styles.imageInfoText}>
                      📱 Image optimized for upload
                    </Text>
                  </View>
                </View>
              ) : (
                <TouchableOpacity style={styles.imagePickerButton} onPress={() => setIsModalVisible(true)}>
                  {isProcessingImage ? (
                    <View style={styles.processingContainer}>
                      <ActivityIndicator size="large" color="#666666" />
                      <Text style={styles.processingText}>Processing image...</Text>
                    </View>
                  ) : (
                    <>
                      <Ionicons name="camera" size={32} color="#666666" />
                      <Text style={styles.imagePickerText}>Tap to add photo</Text>
                      <Text style={styles.imagePickerSubText}>Photos will be compressed automatically</Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </>
          ) : (
            <View style={styles.gdriveSection}>
              <TextInput
                style={styles.gdriveInput}
                placeholder="Paste Google Drive file or folder link here..."
                value={gdriveLink}
                onChangeText={setGdriveLink}
                multiline
              />
              {gdriveLink.trim() && (
                <View style={styles.gdriveActions}>
                  <TouchableOpacity style={styles.testLinkButton} onPress={testGdriveLink}>
                    <Ionicons name="link" size={16} color="#0066CC" />
                    <Text style={styles.testLinkText}>Test Link</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.removeGdriveButton} onPress={removeGdriveLink}>
                    <Ionicons name="close" size={16} color="#DC2626" />
                    <Text style={styles.removeGdriveText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              )}
              <Text style={styles.gdriveHint}>
                💡 Make sure your Google Drive file or folder is shared publicly or with specific people
              </Text>
            </View>
          )}
          
          <TouchableOpacity style={styles.switchMethodButton} onPress={handleImageMethodSelection}>
            <Ionicons 
              name={uploadMethod === 'image' ? 'cloud-upload' : 'camera'} 
              size={20} 
              color="#0066CC" 
            />
            <Text style={styles.switchMethodText}>
              Switch to {uploadMethod === 'image' ? 'Google Drive Link' : 'Photo Upload'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
          onPress={handleSubmitReport}
          disabled={isLoading}
        >
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={styles.loadingText}>Submitting Report...</Text>
            </View>
          ) : (
            <Text style={styles.submitButtonText}>Report Emergency</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Upload Method Selection Modal */}
      <Modal
        visible={isUploadMethodModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsUploadMethodModalVisible(false)}
      >
        <View style={styles.centerModalOverlay}>
          <View style={styles.uploadMethodModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Upload Method</Text>
              <TouchableOpacity onPress={() => setIsUploadMethodModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333333" />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity style={styles.methodOption} onPress={selectImageUpload}>
              <View style={styles.methodOptionContent}>
                <Ionicons name="camera" size={24} color="#D90808" />
                <View style={styles.methodTexts}>
                  <Text style={styles.methodTitle}>Upload Photo</Text>
                  <Text style={styles.methodDescription}>
                    Take or select photos from your device. Images will be compressed automatically.
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.methodOption} onPress={selectGdriveUpload}>
              <View style={styles.methodOptionContent}>
                <Ionicons name="cloud-upload" size={24} color="#4285F4" />
                <View style={styles.methodTexts}>
                  <Text style={styles.methodTitle}>Google Drive Link</Text>
                  <Text style={styles.methodDescription}>
                    Share a Google Drive link to photos, documents, videos, or entire folders.
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Image Picker Modal */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.centerModalOverlay}>
          <View style={styles.imagePickerModal}>
            <View style={styles.imagePickerHeader}>
              <Text style={styles.modalTitle}>Select Photo</Text>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333333" />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity style={styles.modalButton} onPress={takePhoto}>
              <Ionicons name="camera" size={24} color="#D90808" />
              <Text style={styles.modalButtonText}>Take Photo</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.modalButton} onPress={chooseFromGallery}>
              <Ionicons name="images" size={24} color="#D90808" />
              <Text style={styles.modalButtonText}>Choose from Gallery</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setIsModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Description Required Modal */}
      <Modal
        visible={isDescriptionModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsDescriptionModalVisible(false)}
      >
        <View style={styles.centerModalOverlay}>
          <View style={styles.validationModal}>
            <Image 
              source={require('../assets/images/31.png')} 
              style={styles.alertImage}
            />
            <Text style={styles.validationTitle}>Description Required</Text>
            <Text style={styles.validationMessage}>
              Please describe what's happening so we can help you better.
            </Text>
            <TouchableOpacity
              style={styles.validationButton}
              onPress={() => setIsDescriptionModalVisible(false)}
            >
              <Text style={styles.validationButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Location Required Modal */}
      <Modal
        visible={isLocationModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsLocationModalVisible(false)}
      >
        <View style={styles.centerModalOverlay}>
          <View style={styles.validationModal}>
            <Image 
              source={require('../assets/images/map.jpg')} 
              style={styles.validationImage}
            />
            <Text style={styles.validationTitle}>Location Required</Text>
            <Text style={styles.validationMessage}>
              Please provide the location of the emergency so help can reach you quickly.
            </Text>
            <TouchableOpacity
              style={styles.validationButton}
              onPress={() => setIsLocationModalVisible(false)}
            >
              <Text style={styles.validationButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Invalid Link Modal */}
      <Modal
        visible={isInvalidLinkModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsInvalidLinkModalVisible(false)}
      >
        <View style={styles.centerModalOverlay}>
          <View style={styles.invalidLinkModal}>
            <View style={styles.invalidLinkIconContainer}>
              <Ionicons name="link-outline" size={60} color="#DC2626" />
              <View style={styles.invalidLinkIconBadge}>
                <Ionicons name="close" size={20} color="#FFFFFF" />
              </View>
            </View>
            <Text style={styles.invalidLinkTitle}>Invalid Google Drive Link</Text>
            <Text style={styles.invalidLinkMessage}>
              The link you provided is not a valid Google Drive file or folder link. Please check the link and try again.
            </Text>
            <View style={styles.invalidLinkExamples}>
              <Text style={styles.invalidLinkExamplesTitle}>Valid link formats:</Text>
              <Text style={styles.invalidLinkExample}>• drive.google.com/file/d/...</Text>
              <Text style={styles.invalidLinkExample}>• drive.google.com/drive/folders/...</Text>
              <Text style={styles.invalidLinkExample}>• docs.google.com/document/d/...</Text>
            </View>
            <TouchableOpacity
              style={styles.invalidLinkButton}
              onPress={() => setIsInvalidLinkModalVisible(false)}
            >
              <Text style={styles.invalidLinkButtonText}>Got it</Text>
            </TouchableOpacity>
          </View>
        </View>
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
    padding: 20,
  },
  emergencyCard: {
    backgroundColor: '#FFDADA',
    borderRadius: 16,
    padding: 15,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
  },
  inputSection: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  subLabel: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 12,
  },
  required: {
    color: '#DC2626',
  },
  textArea: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333333',
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333333',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  imageContainer: {
    width: '100%',
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 8,
    position: 'relative',
  },
  selectedImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  removeImageButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 8,
  },
  imageInfoText: {
    color: '#FFFFFF',
    fontSize: 12,
    textAlign: 'center',
  },
  imagePickerButton: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: '#F9F9F9',
  },
  processingContainer: {
    alignItems: 'center',
  },
  processingText: {
    fontSize: 16,
    color: '#666666',
    marginTop: 12,
  },
  imagePickerText: {
    fontSize: 16,
    color: '#666666',
    marginTop: 8,
  },
  imagePickerSubText: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4,
  },
  gdriveSection: {
    marginTop: 8,
  },
  gdriveInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333333',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  gdriveActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  testLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F3FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  testLinkText: {
    marginLeft: 6,
    color: '#0066CC',
    fontSize: 14,
    fontWeight: '500',
  },
  removeGdriveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  removeGdriveText: {
    marginLeft: 6,
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '500',
  },
  gdriveHint: {
    fontSize: 12,
    color: '#666666',
    marginTop: 8,
    fontStyle: 'italic',
  },
  switchMethodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    padding: 12,
    backgroundColor: '#F0F8FF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#B3D9FF',
  },
  switchMethodText: {
    marginLeft: 8,
    color: '#0066CC',
    fontSize: 14,
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: '#DC2626',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 0,
    marginBottom: 75,
  },
  submitButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  centerModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadMethodModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '90%',
    maxWidth: 400,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  methodOption: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  methodOptionContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  methodTexts: {
    marginLeft: 16,
    flex: 1,
  },
  methodTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  methodDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  imagePickerModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '85%',
    maxWidth: 400,
    padding: 20,
  },
  imagePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    flex: 1,
  },
  modalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    marginBottom: 12,
  },
  cancelButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    marginTop: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
    textAlign: 'center',
    flex: 1,
  },
  modalButtonText: {
    fontSize: 16,
    color: '#333333',
    marginLeft: 12,
    fontWeight: '500',
  },
  validationModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '85%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  validationImage: {
    width: 130,
    height: 130,
    marginBottom: 10,
  },
  alertImage: {
    width: 130,
    height: 130,
    marginBottom: 10,
  },
  validationTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 12,
    textAlign: 'center',
  },
  validationMessage: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  validationButton: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
  },
  validationButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  // Invalid Link Modal Styles
  invalidLinkModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    width: '90%',
    maxWidth: 420,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  invalidLinkIconContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  invalidLinkIconBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#DC2626',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  invalidLinkTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#DC2626',
    marginBottom: 12,
    textAlign: 'center',
  },
  invalidLinkMessage: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  invalidLinkExamples: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#DC2626',
  },
  invalidLinkExamplesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  invalidLinkExample: {
    fontSize: 13,
    color: '#666666',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  invalidLinkButton: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#DC2626',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  invalidLinkButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default EmergencyDetailsScreen;