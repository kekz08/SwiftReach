import { FontAwesome5, Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
} from 'react-native';
import Header from '../../components/Header';

const ReportEmergencyScreen = () => {
  const router = useRouter();
  const [showLegalModal, setShowLegalModal] = useState(false);

  useEffect(() => {
    checkLegalWarningStatus();
  }, []);

  const checkLegalWarningStatus = async () => {
    try {
      const hasShownWarning = await AsyncStorage.getItem('hasShownLegalWarning');
      if (!hasShownWarning) {
        setShowLegalModal(true);
      }
    } catch (error) {
      console.error('Error checking legal warning status:', error);
    }
  };

  const handleUnderstand = async () => {
    try {
      await AsyncStorage.setItem('hasShownLegalWarning', 'true');
      setShowLegalModal(false);
    } catch (error) {
      console.error('Error saving legal warning status:', error);
    }
  };

  const emergencies = [
    {
      id: 1,
      title: 'Medical Emergency',
      icon: 'medical',
      iconFamily: 'Ionicons',
      color: '#F44336',
    },
    {
      id: 2,
      title: 'Fire & Emergency',
      icon: 'fire',
      iconFamily: 'MaterialCommunityIcons',
      color: '#FF9800',
    },
    {
      id: 3,
      title: 'Security Threats',
      icon: 'shield-checkmark',
      iconFamily: 'Ionicons',
      color: '#9C27B0',
    },
    {
      id: 4,
      title: 'Natural Disaster',
      icon: 'weather-hurricane',
      iconFamily: 'MaterialCommunityIcons',
      color: '#607D8B',
    },
    {
      id: 5,
      title: 'Public Safety Hazard',
      icon: 'warning',
      iconFamily: 'Ionicons',
      color: '#FF5722',
    },
    {
      id: 6,
      title: 'Sexual Assault & Harassment',
      icon: 'hand-paper',
      iconFamily: 'FontAwesome5',
      color: '#E91E63',
    },
    {
      id: 7,
      title: 'Laboratory & Chemical Hazards',
      icon: 'flask',
      iconFamily: 'Ionicons',
      color: '#4CAF50',
    },
    {
      id: 8,
      title: 'Student Unrest',
      icon: 'people',
      iconFamily: 'Ionicons',
      color: '#795548',
    },
    {
      id: 9,
      title: 'Missing Persons & Kidnapping',
      icon: 'person-search',
      iconFamily: 'MaterialIcons',
      color: '#3F51B5',
    },
  ];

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

  const handleEmergencyPress = (emergency) => {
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

  return (
    <SafeAreaView style={styles.container}>
      {/* Upgraded Legal Warning Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showLegalModal}
        onRequestClose={() => setShowLegalModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.upgradedModalContent}>
            {/* Header with Gradient Effect */}
            <View style={styles.modalHeader}>
              <View style={styles.iconCircle}>
                <Ionicons name="warning" size={40} color="white" />
              </View>
              <Text style={styles.upgradedModalTitle}>LEGAL WARNING</Text>
              <View style={styles.headerDivider} />
            </View>

            {/* Content Section */}
            <View style={styles.modalBody}>
              {/* Main Warning */}
              <View style={styles.warningSection}>
                <Text style={styles.mainWarningText}>
                  This application is strictly for <Text style={styles.emphasizedText}>REAL EMERGENCIES</Text> only.
                </Text>
                <Text style={styles.subWarningText}>
                  False reporting is a serious criminal offense.
                </Text>
              </View>

              {/* Legal Consequences Section */}
              <View style={styles.legalSection}>
                <View style={styles.sectionHeader}>
                  <View style={styles.legalIconContainer}>
                    <MaterialIcons name="gavel" size={20} color="#F59E0B" />
                  </View>
                  <Text style={styles.sectionTitle}>Legal Consequences</Text>
                </View>
                
                <View style={styles.legalTextContainer}>
                  <Text style={styles.legalText}>
                    Prank calls and false emergency reports are punishable under{' '}
                    <Text style={styles.lawText}>Republic Act No. 8484</Text> and other applicable laws.
                  </Text>
                  <Text style={styles.penaltyText}>
                    Violators may face imprisonment and hefty fines.
                  </Text>
                </View>
              </View>

              {/* Additional Info */}
              <View style={styles.infoSection}>
                <View style={styles.infoItem}>
                  <Ionicons name="eye" size={16} color="#3B82F6" />
                  <Text style={styles.infoText}>All reports are tracked and monitored</Text>
                </View>
                <View style={styles.infoItem}>
                  <Ionicons name="warning-outline" size={16} color="#EF4444" />
                  <Text style={styles.infoText}>Misuse will be prosecuted to the full extent of law</Text>
                </View>
              </View>

              {/* Action Button */}
              <TouchableOpacity
                style={styles.upgradedUnderstandButton}
                onPress={handleUnderstand}
                activeOpacity={0.8}
              >
                <Ionicons name="checkmark-circle" size={20} color="white" style={styles.buttonIcon} />
                <Text style={styles.upgradedButtonText}>I Understand & Agree</Text>
              </TouchableOpacity>

              {/* Disclaimer */}
              <Text style={styles.disclaimer}>
                By proceeding, you acknowledge that you understand the legal implications 
                and will only use this app for genuine emergencies.
              </Text>
            </View>
          </View>
        </View>
      </Modal>

      <Header title="Report Emergency" />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Emergency Alert Card */}
        <View style={styles.alertCard}>
          <View style={styles.lightningContainer}>
            <Ionicons name="flash" size={32} color="#DC2626" />
          </View>
          <Text style={styles.alertTitle}>Emergency? Tap Below</Text>
          <Text style={styles.alertSubtitle}>Select emergency type for immediate help</Text>
        </View>

        {/* Emergency Types Grid */}
        <View style={styles.emergencyContainer}>
          <View style={styles.emergencyGrid}>
            {emergencies.map((emergency, index) => (
              <TouchableOpacity
                key={emergency.id}
                style={[
                  styles.emergencyCard,
                  index === emergencies.length - 1 && styles.lastCard
                ]}
                onPress={() => handleEmergencyPress(emergency)}
                activeOpacity={0.7}
              >
                <View style={[styles.iconContainer, { backgroundColor: emergency.color + '20' }]}>
                  {getIcon(emergency.iconFamily, emergency.icon, emergency.color, 28)}
                </View>
                <Text style={styles.emergencyTitle}>{emergency.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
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
    padding: 15,
  },
  alertCard: {
    backgroundColor: '#FFDADA',
    borderRadius: 16,
    padding: 15,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lightningContainer: {
    marginBottom: 12,
  },
  alertTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#DC2626',
    marginBottom: 8,
    textAlign: 'center',
  },
  alertSubtitle: {
    fontSize: 14,
    color: '#5B5B5B',
    textAlign: 'center',
  },
  emergencyContainer: {
    backgroundColor: '#C8EEFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 160,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  emergencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emergencyCard: {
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
  lastCard: {
    marginLeft: '26%',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emergencyTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
    lineHeight: 16,
  },
  
  // Upgraded Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  upgradedModalContent: {
    backgroundColor: 'white',
    borderRadius: 24,
    width: '100%',
    maxWidth: 380,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    overflow: 'hidden',
  },
  modalHeader: {
    backgroundColor: '#DC2626',
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
    position: 'relative',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  upgradedModalTitle: {
    fontSize: 22, // Reduced from 24
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10, // Reduced from 12
  },
  headerDivider: {
    width: 60,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
  },
  modalBody: {
    padding: 20, // Reduced from 24
  },
  warningSection: {
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    padding: 14, // Reduced from 16
    marginBottom: 16, // Reduced from 20
    borderLeftWidth: 4,
    borderLeftColor: '#DC2626',
  },
  mainWarningText: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'left', // Changed from 'center' to 'left'
    lineHeight: 20,
    marginBottom: 6,
    paddingHorizontal: 4, // Added padding for better spacing
  },
  emphasizedText: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
  subWarningText: {
    fontSize: 13, // Reduced from 14
    color: '#6B7280',
    textAlign: 'center',
    fontWeight: '500',
  },
  legalSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  legalIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 16, // Reduced from 18
    fontWeight: 'bold',
    color: '#374151',
  },
  legalTextContainer: {
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  legalText: {
    fontSize: 13, // Reduced from 14
    color: '#374151',
    lineHeight: 18, // Reduced from 20
    marginBottom: 6, // Reduced from 8
  },
  lawText: {
    fontWeight: 'bold',
    color: '#92400E',
  },
  penaltyText: {
    fontSize: 13, // Reduced from 14
    color: '#DC2626',
    fontWeight: '600',
  },
  infoSection: {
    marginBottom: 20, // Reduced from 24
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 8,
    flex: 1,
  },
  upgradedUnderstandButton: {
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14, // Reduced from 16
    paddingHorizontal: 24,
    borderRadius: 16,
    marginBottom: 12, // Reduced from 16
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonIcon: {
    marginRight: 8,
  },
  upgradedButtonText: {
    color: 'white',
    fontSize: 15, // Reduced from 16
    fontWeight: 'bold',
  },
  disclaimer: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default ReportEmergencyScreen;