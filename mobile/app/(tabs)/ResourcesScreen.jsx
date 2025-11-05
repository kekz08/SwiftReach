import { FontAwesome5, Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Linking,
  Modal,
  PanResponder,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Header from '../../components/Header';

const { width, height } = Dimensions.get('window');

const ResourcesScreen = () => {
  const [selectedEmergency, setSelectedEmergency] = useState(null);
  const [selectedContact, setSelectedContact] = useState(null);
  const [isContactModalVisible, setIsContactModalVisible] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isMapVisible, setIsMapVisible] = useState(false);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const scaleValue = useRef(new Animated.Value(1)).current;
  const rotationValue = useRef(new Animated.Value(0)).current;
  const [isDownloadModalVisible, setIsDownloadModalVisible] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [imageAsset, setImageAsset] = useState(null);

  const emergencyContacts = [
    { name: 'Prime Water', number: '09483634850', color: '#2196F3' },
    { name: 'SURNECO', number: '09195206025', color: '#F44336' },
    { name: 'Caraga Regional Hospital', number: '09467453022', color: '#F44336' },
    { name: 'Caraga Regional Hospital (Landline)', number: '0868262459', color: '#F44336' },
    { name: 'Rescue', number: '09294209511', color: '#4CAF50' },
    { name: 'BFP (Bureau of Fire Protection)', number: '09317218790', color: '#FF5722' },
    { name: 'Surigao City Police Station', number: '09985398568', color: '#4CAF50' },
    { name: 'Surigao City Police Station (Alt)', number: '09985987328', color: '#4CAF50' },
    { name: 'Provincial Police Station', number: '09985580966', color: '#4CAF50' },
    { name: 'Surigao Doctor\'s Hospital Inc.', number: '09485797348', color: '#F44336' },
    { name: 'Saint Paul Surigao University Hospital', number: '09339108117', color: '#F44336' },
    { name: 'Surigao Medical Center', number: '0862316900', color: '#F44336' },
    { name: 'PDRRM Office', number: '0868261293', color: '#FF9800' },
    { name: 'CDRRM Office', number: '09515176419', color: '#FF9800' },
    { name: 'SNSU-UDRRM', number: '09108934394', color: '#FF9800' },
    { name: 'DSWD', number: '09094826552', color: '#9C27B0' },
    { name: 'City Health Office', number: '0868268522', color: '#F44336' },
    { name: 'Maintenance Team', number: '09303571721', color: '#4CAF50' },
  ];

  const emergencyGuides = [
    {
      id: 1,
      title: 'Medical Emergency',
      icon: 'medical',
      iconType: 'Ionicons',
      color: '#F44336',
      examples: 'Heart attack, injury, mental health crisis',
      whatToDo: [
        'Call the campus emergency hotline or tap the emergency button in the app',
        'Stay with the person and keep them calm and comfortable',
        'Provide first aid or CPR if you are trained',
        'Report the exact location and nature of the emergency to responders'
      ]
    },
    {
      id: 2,
      title: 'Fire & Emergency',
       icon: 'fire',
      iconType: 'MaterialCommunityIcons',
      color: '#FF9800',
      examples: 'Building fire, smoke detection, gas leak',
      whatToDo: [
        'Activate the nearest fire alarm',
        'Evacuate the building immediately using the nearest exit',
        'Do not use elevators',
        'Call 911 and report the location and nature of the fire',
        'Meet at the designated assembly point'
      ]
    },
    {
      id: 3,
      title: 'Security Threats',
      icon: 'shield-checkmark',
      iconType: 'Ionicons',
      color: '#9C27B0',
      examples: 'Suspicious person, theft, vandalism, threats',
      whatToDo: [
        'Do not confront the threat directly',
        'Move to a safe location immediately',
        'Call campus security or 911',
        'Report detailed description of the threat',
        'Follow instructions from security personnel'
      ]
    },
    {
      id: 4,
      title: 'Natural Disaster',
      icon: 'weather-hurricane',
      iconType: 'MaterialCommunityIcons',
      color: '#607D8B',
      examples: 'Earthquake, tornado, severe weather, flooding',
      whatToDo: [
        'Take immediate protective action (Drop, Cover, Hold for earthquakes)',
        'Move to designated safe areas or shelters',
        'Stay away from windows and heavy objects',
        'Listen for emergency announcements',
        'Do not leave safe areas until all-clear is given'
      ]
    },
    {
      id: 5,
      title: 'Public Safety Hazard',
      icon: 'warning',
      iconType: 'Ionicons',
      color: '#FF5722',
      examples: 'Chemical spill, power outage, structural damage',
      whatToDo: [
        'Avoid the hazardous area',
        'Report the hazard to campus security immediately',
        'Follow evacuation procedures if instructed',
        'Do not attempt to fix or handle the hazard yourself',
        'Wait for professional emergency responders'
      ]
    },
    {
      id: 6,
      title: 'Sexual Assault & Harassment',
       icon: 'hand-paper',
      iconType: 'FontAwesome5',
      color: '#E91E63',
      examples: 'Sexual assault, harassment, stalking, unwanted contact',
      whatToDo: [
        'Get to a safe location immediately',
        'Contact campus security or local police',
        'Preserve evidence (do not shower or change clothes)',
        'Seek medical attention if needed',
        'Contact campus counseling services for support'
      ]
    },
    {
      id: 7,
      title: 'Laboratory & Chemical Hazards',
      icon: 'flask',
      iconType: 'Ionicons',
      color: '#4CAF50',
      examples: 'Chemical spill, exposure, equipment malfunction, fume exposure',
      whatToDo: [
        'Stop work immediately and alert others in the area',
        'Use safety shower or eyewash if exposed to chemicals',
        'Evacuate the laboratory if necessary',
        'Call campus emergency services',
        'Report to supervisor and complete incident report'
      ]
    },
    {
      id: 8,
      title: 'Student Unrest',
      icon: 'people',
      iconType: 'Ionicons',
      color: '#795548',
      examples: 'Violent protests, riots, large disturbances, aggressive crowds',
      whatToDo: [
        'Avoid the area of unrest',
        'Seek shelter in a secure building',
        'Lock doors and stay away from windows',
        'Monitor official communications for updates',
        'Do not attempt to photograph or engage with the situation'
      ]
    },
    {
      id: 9,
      title: 'Missing Persons & Kidnapping',
      icon: 'person-search',
      iconType: 'MaterialIcons',
      color: '#3F51B5',
      examples: 'Missing student/staff, suspected abduction, welfare check needed',
      whatToDo: [
        'Contact campus security and local police immediately',
        'Provide last known location and description',
        'Share recent photos and contact information',
        'Coordinate with family members and friends',
        'Do not conduct independent searches'
      ]
    }
  ];

  const handleContactPress = (contact) => {
    setSelectedContact(contact);
    setIsContactModalVisible(true);
  };

  const handleEmergencyPress = (emergency) => {
    setSelectedEmergency(emergency);
    setIsModalVisible(true);
  };

  const handleRotate = () => {
    // Rotate in sequence: normal (0°) → right (90°) → bottom (180°) → left (270°) → normal (0°)
    let newRotation;
    switch (rotation) {
      case 0:
        newRotation = 90; // right
        break;
      case 90:
        newRotation = 180; // bottom
        break;
      case 180:
        newRotation = 270; // left
        break;
      case 270:
        newRotation = 0; // normal
        break;
      default:
        newRotation = 0; // normal
    }
    setRotation(newRotation);
    Animated.spring(rotationValue, {
      toValue: newRotation,
      useNativeDriver: true,
    }).start();
  };

  const handleZoom = (scale) => {
    // Limit zoom between 0.5x and 5x (50% to 500%)
    const newScale = Math.min(Math.max(scale, 0.5), 5);
    setScale(newScale);
    Animated.spring(scaleValue, {
      toValue: newScale,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    const loadAsset = async () => {
      try {
        const asset = Asset.fromModule(require('../../assets/images/map.jpg'));
        await asset.downloadAsync();
        setImageAsset(asset);
      } catch (error) {
        console.error('Error loading asset:', error);
      }
    };
    loadAsset();
  }, []);

  const handleDownloadMap = async () => {
    try {
      // 1. Request MediaLibrary permission first
      const { status: mediaStatus } = await MediaLibrary.requestPermissionsAsync();
      if (mediaStatus !== 'granted') {
        Alert.alert('Permission Denied', 'Media library permission is required to save the map.');
        setIsDownloadModalVisible(false);
        return;
      }

      // 2. Get the asset and download it to a local file
      const asset = Asset.fromModule(require('../../assets/images/map.jpg'));
      await asset.downloadAsync();
      
      // 3. Copy the asset to a temporary file location
      const fileUri = FileSystem.cacheDirectory + 'campus_map_download.jpg';
      
      // Download the asset URI to a local file
      if (asset.uri) {
        const downloadResult = await FileSystem.downloadAsync(asset.uri, fileUri);
        
        if (downloadResult.status === 200) {
          // 4. Save to gallery
          try {
            const savedAsset = await MediaLibrary.createAssetAsync(downloadResult.uri);
            
            // Try to create album (may fail if album exists, that's okay)
            try {
              await MediaLibrary.createAlbumAsync('SwiftReach', savedAsset, false);
            } catch (albumError) {
              // Album might already exist, try to add to existing album
              const albums = await MediaLibrary.getAlbumsAsync();
              const swiftReachAlbum = albums.find(album => album.title === 'SwiftReach');
              if (swiftReachAlbum) {
                await MediaLibrary.addAssetsToAlbumAsync([savedAsset], swiftReachAlbum, false);
              }
            }
            
            setShowSuccessModal(true);
            return;
          } catch (galleryError) {
            console.log('Gallery save failed, trying share fallback:', galleryError);
            // Fallback to sharing
            if (await Sharing.isAvailableAsync()) {
              await Sharing.shareAsync(downloadResult.uri, {
                mimeType: 'image/jpeg',
                dialogTitle: 'Save or share campus map',
              });
              setShowSuccessModal(true);
              return;
            }
          }
        }
      }
      
      throw new Error('Could not download the map image');
      
    } catch (error) {
      Alert.alert(
        'Download Failed',
        'Unable to download the map. Please check your permissions and try again.',
        [{ text: 'OK' }]
      );
      console.error('Download error:', error);
    } finally {
      setIsDownloadModalVisible(false);
    }
  };
  
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {},
      onPanResponderMove: (_, gestureState) => {
        // Handle panning if needed
      },
      onPanResponderRelease: () => {},
    })
  ).current;

  const renderIcon = (iconName, iconType, color, size = 24) => {
    const iconProps = { name: iconName, size, color };
   
    switch (iconType) {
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

  return (
    <View style={styles.container}>
      <Header title="Emergency Resources" />
     
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
         {/* <Text style={styles.sectionTitle}>Emergency Resources</Text> 
       
        {/* Emergency Contacts Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="call" size={24} color="#2196F3" />
            <Text style={styles.cardTitle}>Emergency Contacts</Text>
          </View>
          
          <View style={styles.contactsContainer}>
            <ScrollView
              style={[styles.contactsScrollView]}
              showsVerticalScrollIndicator={false}
              scrollEnabled={true}
              nestedScrollEnabled={true}
              contentContainerStyle={styles.contactsContent}
            >
              {emergencyContacts.map((contact, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.contactItem,
                    index === emergencyContacts.length - 1 && styles.lastContactItem
                  ]}
                  onPress={() => handleContactPress(contact)}
                >
                  <Text style={styles.contactName} numberOfLines={1} ellipsizeMode="tail">
                    {contact.name}
                  </Text>
                  <Text style={[styles.contactNumber, { color: contact.color }]}>
                    {contact.number}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        {/* Emergency Guides Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="document-text" size={24} color="#4CAF50" />
            <Text style={styles.cardTitle}>Emergency Guides</Text>
          </View>
         
          <View style={styles.guidesGrid}>
            {emergencyGuides.map((guide, index) => (
              <TouchableOpacity
                key={guide.id}
                style={[
                  styles.guideItem,
                  index === emergencyGuides.length - 1 && emergencyGuides.length % 2 === 1 && { marginLeft: '26%' }
                ]}
                onPress={() => handleEmergencyPress(guide)}
              >
                <View style={[styles.guideIcon, { backgroundColor: guide.color + '20' }]}>
                  {renderIcon(guide.icon, guide.iconType, guide.color, 28)}
                </View>
                <Text style={styles.guideTitle}>{guide.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Campus Resources */}
        <View style={styles.card1}>
          <View style={styles.cardHeader}>
            <Ionicons name="map" size={24} color="#FF9800" />
            <Text style={styles.cardTitle}>Campus Resources</Text>
          </View>
         
          <TouchableOpacity
            style={styles.mapContainer}
            onPress={() => setIsMapVisible(true)}
          >
            <Animated.View
              style={[
                styles.mapPreviewContainer,
                {
                  transform: [
                    { scale: scaleValue },
                    { rotate: rotationValue.interpolate({
                      inputRange: [0, 360],
                      outputRange: ['0deg', '360deg']
                    })}
                  ]
                }
              ]}
              {...panResponder.panHandlers}
            >
              <Image
                source={require('../../assets/images/map.jpg')}
                style={styles.mapPreview}
                resizeMode="contain"
              />
            </Animated.View>
            <View style={styles.mapOverlay}>
              <Text style={styles.mapText}>Campus Map</Text>
              <Text style={styles.mapSubtext}>Tap to view full map</Text>
              <View style={styles.mapControls}>
                <TouchableOpacity
                  style={styles.zoomButton}
                  onPress={() => handleZoom(scale * 1.2)}
                  disabled={scale >= 5}
                >
                  <Ionicons name="add" size={24} color={scale >= 5 ? '#666' : '#FFFFFF'} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.zoomButton}
                  onPress={() => handleZoom(scale * 0.8)}
                  disabled={scale <= 0.5}
                >
                  <Ionicons name="remove" size={24} color={scale <= 0.5 ? '#666' : '#FFFFFF'} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.rotateButton}
                  onPress={handleRotate}
                >
                  <Ionicons name="refresh" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Emergency Guide Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={[styles.modalHeader, { backgroundColor: '#4992F9' }]}>
              <Text style={styles.modalTitle}>
                {selectedEmergency?.title}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setIsModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
           
            <ScrollView style={styles.modalContent}>
              <View style={styles.examplesSection}>
                <Text style={styles.examplesTitle}>Examples:</Text>
                <Text style={styles.examplesText}>{selectedEmergency?.examples}</Text>
              </View>
             
              <View style={styles.whatToDoSection}>
                <Text style={styles.whatToDoTitle}>What to Do:</Text>
                {selectedEmergency?.whatToDo.map((step, index) => (
                  <View key={index} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.bulletText}>{step}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Campus Map Modal */}
      <Modal
        visible={isMapVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setIsMapVisible(false)}
      >
        <View style={styles.mapModalOverlay}>
          <View style={styles.mapModalTopControls}>
            <TouchableOpacity
              style={styles.mapModalClose}
              onPress={() => setIsMapVisible(false)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={30} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.mapModalDownload}
              onPress={() => setIsDownloadModalVisible(true)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="download" size={30} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.fullMapWrapper}>
            <Animated.View
              style={[
                styles.fullMapContainer,
                {
                  transform: [
                    { scale: scaleValue },
                    { rotate: rotationValue.interpolate({
                      inputRange: [0, 360],
                      outputRange: ['0deg', '360deg']
                    })}
                  ]
                }
              ]}
              {...panResponder.panHandlers}
            >
              <Image
                source={require('../../assets/images/map.jpg')}
                style={styles.fullMap}
                resizeMode="contain"
              />
            </Animated.View>
          </View>

          <View style={styles.modalControls}>
            <TouchableOpacity
              style={styles.modalControlButton}
              onPress={() => handleZoom(scale * 1.2)}
              disabled={scale >= 5}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="add" size={24} color={scale >= 5 ? '#666' : '#FFFFFF'} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalControlButton}
              onPress={() => handleZoom(scale * 0.8)}
              disabled={scale <= 0.5}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="remove" size={24} color={scale <= 0.5 ? '#666' : '#FFFFFF'} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalControlButton}
              onPress={handleRotate}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="refresh" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Download Confirmation Modal */}
      <Modal
        visible={isDownloadModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsDownloadModalVisible(false)}
      >
        <View style={styles.downloadModalOverlay}>
          <View style={styles.downloadModalContent}>
            <View style={styles.downloadModalHeader}>
              <View style={styles.downloadIconContainer}>
                <Ionicons name="download" size={32} color="#4CAF50" />
              </View>
              <Text style={styles.downloadModalTitle}>Download Map</Text>
            </View>
            <Text style={styles.downloadModalText}>
              Would you like to download this campus map to your gallery?
            </Text>
            <View style={styles.downloadModalButtons}>
              <TouchableOpacity
                style={[styles.downloadModalButton, styles.downloadModalButtonCancel]}
                onPress={() => setIsDownloadModalVisible(false)}
              >
                <View style={styles.downloadButtonContent}>
                  <Ionicons name="close-circle" size={24} color="#666" />
                  <Text style={styles.downloadModalButtonTextCancel}>Cancel</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.downloadModalButton, styles.downloadModalButtonConfirm]}
                onPress={handleDownloadMap}
              >
                <View style={styles.downloadButtonContent}>
                  <Ionicons name="download" size={24} color="#FFFFFF" />
                  <Text style={styles.downloadModalButtonTextConfirm}>Download</Text>
                </View>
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
          <View style={styles.successModalContent}>
            <View style={styles.successIconContainer}>
              <Ionicons name="checkmark-circle" size={64} color="#4CAF50" />
            </View>
            <Text style={styles.successModalTitle}>Download Complete!</Text>
            <Text style={styles.successModalText}>
              {Platform.OS === 'web' 
                ? 'The campus map has been shared successfully!'
                : 'The campus map has been saved to your gallery in the SwiftReach album.'}
            </Text>
            <TouchableOpacity
              style={styles.successModalButton}
              onPress={() => setShowSuccessModal(false)}
            >
              <Text style={styles.successModalButtonText}>Great!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Emergency Contact Details Modal */}
      <Modal
        visible={isContactModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsContactModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { maxHeight: height * 0.3 }]}>
            <View style={[styles.modalHeader, { backgroundColor: selectedContact?.color || '#4992F9' }]}>
              <View style={styles.modalHeaderContent}>
                <Ionicons name="person" size={24} color="#FFFFFF" style={styles.modalHeaderIcon} />
                <Text style={styles.modalTitle}>Contact Details</Text>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setIsContactModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.contactModalContent}>
              <View style={styles.contactDetailRow}>
                <Ionicons name="business" size={24} color="#666" />
                <Text style={styles.contactDetailText}>{selectedContact?.name}</Text>
              </View>
              
              <TouchableOpacity 
                style={styles.contactDetailRow}
                onPress={() => {
                  if (selectedContact?.number) {
                    Linking.openURL(`tel:${selectedContact.number}`);
                  }
                }}
              >
                <Ionicons name="call" size={24} color="#4CAF50" />
                <Text style={[styles.contactDetailText, styles.contactDetailPhone]}>
                  {selectedContact?.number}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
   card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
   card1: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
   // marginBottom: 45,
   marginBottom: 170,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginLeft: 10,
  },  contactsContainer: {
    maxHeight: 300,
    marginRight: -20,
    paddingRight: 22,
  },
  contactsScrollView: {
    flexGrow: 0,
  },
  contactsContent: {
    paddingRight: 10,
  },
  contactItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  contactName: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
    flex: 1,
    marginRight: 10,
  },
  contactNumber: {
    fontSize: 15,
    fontWeight: '600',
    minWidth: 120,
    textAlign: 'right',
  },
  guidesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  guideItem: {
    width: '48%',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    marginBottom: 15,
    borderRadius: 10,
    backgroundColor: '#F8F9FA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.07)',
    transform: [{ translateY: -2 }],
  },
  guideIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  guideTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
    lineHeight: 16,
  },
  mapContainer: {
    position: 'relative',
    height: 200,
    borderRadius: 10,
    overflow: 'hidden',
  },
  mapPreviewContainer: {
    width: '100%',
    height: '100%',
  },
  mapPreview: {
    width: '100%',
    height: '100%',
  },
  mapOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  mapSubtext: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 5,
  },
  mapControls: {
    position: 'absolute',
    bottom: 15,
    right: 15,
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 25,
    padding: 5,
  },
  zoomButton: {
    padding: 8,
    marginHorizontal: 4,
  },
  rotateButton: {
    padding: 8,
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    minWidth: '100%',
    minHeight: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  }, 
   modalContainer: {
    width: width * 0.90,
    maxHeight: height * 0.9,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    overflow: 'hidden',
    marginTop: 20,
    marginBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
  },
  closeButton: {
    padding: 5,
  },
  modalContent: {
    padding: 20,
  },
  examplesSection: {
    marginBottom: 20,
  },
  examplesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  examplesText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  whatToDoSection: {
    marginBottom: 10,
  },
  whatToDoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingRight: 10,
  },
  bullet: {
    fontSize: 16,
    color: '#4992F9',
    fontWeight: 'bold',
    marginRight: 10,
    marginTop: 2,
  },
  bulletText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    lineHeight: 20,
  }, 
   mapModalOverlay: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullMapWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullMapContainer: {
    width: width,
    height: height,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullMap: {
    width: width,
    height: height,
  },
  modalControls: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 25,
    padding: 10,
    zIndex: 2,
  },
  modalControlButton: {
    padding: 10,
    marginHorizontal: 5,
  },
  mapModalTopControls: {
    position: 'absolute',
    top: 50,
    right: 20,
    flexDirection: 'row',
    gap: 15,
    zIndex: 2,
  },
  mapModalClose: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 10,
  },
  mapModalDownload: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 10,
  },
  modalHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  modalHeaderIcon: {
    marginRight: 10,
  },
  contactModalContent: {
    padding: 20,
  },
  contactDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  contactDetailText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 15,
    flex: 1,
  },
  contactDetailPhone: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  downloadModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  downloadModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: width * 0.85,
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  downloadModalHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  downloadIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  downloadModalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  downloadModalText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  downloadModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
   // width: '100%',
   width: '290',
    paddingHorizontal: 10,
    gap: 20,
  },
  downloadModalButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  downloadButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  downloadModalButtonCancel: {
    backgroundColor: '#F5F5F5',
  },
  downloadModalButtonConfirm: {
    backgroundColor: '#4CAF50',
  },
  downloadModalButtonTextCancel: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  downloadModalButtonTextConfirm: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },

  // Success Modal Styles
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    width: width * 0.85,
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  successIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successModalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  successModalText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  successModalButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 160,
  },
  successModalButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default ResourcesScreen;
