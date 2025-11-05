import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import api from './config/axios';

const { width } = Dimensions.get('window');

const SignupScreen = () => {
  const router = useRouter();
  const [form, setForm] = useState({
    username: '',
    fullName: '',
    email: '',
    password: '',
    contactPerson: '',
    contactNumber: '',
    address: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const errorFadeAnim = useRef(new Animated.Value(0)).current;
  const errorScaleAnim = useRef(new Animated.Value(0.8)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  // Check if user is already logged in
  useEffect(() => {
    checkIfLoggedIn();
  }, []);

  const checkIfLoggedIn = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        // User is already logged in, redirect to main screen
        router.replace('/ReportEmergencyScreen');
      }
    } catch (error) {
      console.error('Error checking login status:', error);
    }
  };

  const animateModal = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const animateErrorModal = () => {
    Animated.parallel([
      Animated.timing(errorFadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(errorScaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const animateShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 100, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 100, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 100, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
    ]).start();
  };

  const showError = (message) => {
    setErrorMessage(message);
    setShowErrorModal(true);
    animateShake();
  };

  const hideErrorModal = () => {
    Animated.parallel([
      Animated.timing(errorFadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(errorScaleAnim, {
        toValue: 0.8,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowErrorModal(false);
      errorFadeAnim.setValue(0);
      errorScaleAnim.setValue(0.8);
    });
  };

  useEffect(() => {
    if (showSuccessModal) {
      animateModal();
    }
  }, [showSuccessModal]);

  useEffect(() => {
    if (showErrorModal) {
      animateErrorModal();
    }
  }, [showErrorModal]);

  const ensurePhilippineMsisdn = (input) => {
    const onlyDigits = (input || '').replace(/\D/g, '');
    let rest = onlyDigits;
    if (rest.startsWith('63')) {
      rest = rest.slice(2);
    }
    if (rest.startsWith('0')) {
      rest = rest.slice(1);
    }
    // Limit to 10 digits after country code
    rest = rest.slice(0, 10);
    return '+63' + rest;
  };

  const handleInputChange = (field, value) => {
    if (field === 'contactNumber') {
      const formatted = ensurePhilippineMsisdn(value);
      setForm({ ...form, contactNumber: formatted });
      return;
    }
    setForm({ ...form, [field]: value });
  };

  const validateForm = () => {
    const { username, fullName, email, password, contactPerson, contactNumber, address } = form;
    
    if (!username.trim()) {
      showError('Please enter a username to get started');
      return false;
    }
    if (username.length < 3) {
      showError('Username must be at least 3 characters long');
      return false;
    }
    if (!fullName.trim()) {
      showError('Please enter your full name');
      return false;
    }
    if (!email.trim()) {
      showError('Please enter your email address');
      return false;
    }
    // Enhanced email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showError('Please enter a valid email address');
      return false;
    }
    if (!password.trim()) {
      showError('Please create a password');
      return false;
    }
    if (password.length < 6) {
      showError('Password must be at least 6 characters long');
      return false;
    }
    if (!contactPerson.trim()) {
      showError('Please enter emergency contact person');
      return false;
    }
    if (!contactNumber.trim()) {
      showError('Please enter emergency contact number');
      return false;
    }
    // Basic phone number validation
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!phoneRegex.test(contactNumber.replace(/[\s\-\(\)]/g, ''))) {
      showError('Please enter a valid contact number');
      return false;
    }
    if (!address.trim()) {
      showError('Please enter your complete address');
      return false;
    }
    
    return true;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      // Prepare user data for registration
      const userData = {
        username: form.username.trim(),
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        contactPerson: form.contactPerson.trim(),
        contactNumber: form.contactNumber.trim(),
        address: form.address.trim(),
        role: 'user', // Specify role as user (not admin)
      };

      console.log('Attempting to register user with data:', { ...userData, password: '[REDACTED]' });

      // Make API call to register user using the configured axios instance
      const response = await api.post('/register', userData);

      console.log('Registration response:', response.data);

      // Check if registration was successful
      if (response.status === 201 || response.status === 200) {
        console.log('Registration successful:', response.data);
        
        // Show success modal
        setShowSuccessModal(true);
        
        // Clear form
        setForm({
          username: '',
          fullName: '',
          email: '',
          password: '',
          contactPerson: '',
          contactNumber: '',
          address: '',
        });
        
        // Redirect to login after showing success message
        setTimeout(() => {
          setShowSuccessModal(false);
          router.push('/LoginScreen');
        }, 2500);
      }
      
    } catch (error) {
      console.error('Registration error:', error);
      
      let errorMessage = 'Failed to create account. Please try again.';
      
      if (error.response) {
        // Server responded with error status
        const status = error.response.status;
        const data = error.response.data;
        
        console.log('Error response:', { status, data });
        
        switch (status) {
          case 400:
            errorMessage = data.message || 'Invalid input. Please check your information.';
            break;
          case 409:
            errorMessage = 'Username or email already exists. Please choose different ones.';
            break;
          case 422:
            errorMessage = data.message || 'Please fill in all required fields correctly.';
            break;
          case 500:
            errorMessage = 'Server error. Please try again later.';
            break;
          default:
            errorMessage = data.message || errorMessage;
        }
      } else if (error.request) {
        // Network error
        console.log('Network error:', error.request);
        errorMessage = 'Network error. Please check your internet connection.';
      }
      
      showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getErrorConfig = (message = '') => {
    const msg = (message || '').toLowerCase();
    if (msg.includes('password')) return { icon: 'lock-outline', gradient: ['#FF1744', '#D50000'] };
    if (msg.includes('email')) return { icon: 'mail-outline', gradient: ['#007AFF', '#0056D6'] };
    if (msg.includes('full name')) return { icon: 'face', gradient: ['#8E24AA', '#5E35B1'] };
    if (msg.includes('username')) return { icon: 'person', gradient: ['#8E24AA', '#5E35B1'] };
    if (msg.includes('contact')) return { icon: 'contact-phone', gradient: ['#00C853', '#00BFA5'] };
    if (msg.includes('address')) return { icon: 'location-on', gradient: ['#FF6D00', '#FF3D00'] };
    if (msg.includes('connection') || msg.includes('network')) return { icon: 'wifi-off', gradient: ['#455A64', '#263238'] };
    if (msg.includes('server')) return { icon: 'dns', gradient: ['#616161', '#212121'] };
    return { icon: 'warning', gradient: ['#FF3B30', '#C81D25'] };
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <LinearGradient
          colors={['#2C76FF', '#89CEFF', '#66ADFF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity onPress={() => router.push('/')}>
            <Image
              source={require('../assets/images/alogo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </LinearGradient>

        <Animated.View
          style={[
            styles.card,
            {
              transform: [{ translateX: shakeAnim }],
            },
          ]}
        >
          <Text style={styles.title}>Signup to get started</Text>

          <InputField
            iconName="person"
            placeholder="Username"
            value={form.username}
            onChangeText={(val) => handleInputChange('username', val)}
            autoCapitalize="none"
          />

          <InputField
            iconName="face"
            placeholder="Full name"
            value={form.fullName}
            onChangeText={(val) => handleInputChange('fullName', val)}
            autoCapitalize="words"
          />

          <InputField
            iconName="mail-outline"
            placeholder="Email"
            keyboardType="email-address"
            value={form.email}
            onChangeText={(val) => handleInputChange('email', val)}
            autoCapitalize="none"
          />

          <View style={styles.inputWrapper}>
            <MaterialIcons
              name="lock-outline"
              size={20}
              color="#007aff"
              style={styles.icon}
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#999"
              secureTextEntry={!showPassword}
              value={form.password}
              onChangeText={(val) => handleInputChange('password', val)}
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={() => setShowPassword((prev) => !prev)}
              style={styles.eyeIconContainer}
            >
              <MaterialIcons
                name={showPassword ? 'visibility' : 'visibility-off'}
                size={22}
                color="#007aff"
              />
            </TouchableOpacity>
          </View>

          <InputField
            iconName="people"
            placeholder="Contact Person"
            value={form.contactPerson}
            onChangeText={(val) => handleInputChange('contactPerson', val)}
            autoCapitalize="words"
          />

          <InputField
            iconName="call"
            placeholder="Contact Number"
            keyboardType="phone-pad"
            value={form.contactNumber}
            onChangeText={(val) => handleInputChange('contactNumber', val)}
            onFocus={() => {
              if (!form.contactNumber) {
                setForm({ ...form, contactNumber: '+63' });
              }
            }}
          />

          <InputField
            iconName="location-on"
            placeholder="Address"
            value={form.address}
            onChangeText={(val) => handleInputChange('address', val)}
            multiline={true}
            numberOfLines={3}
            autoCapitalize="words"
          />

          <TouchableOpacity 
            style={[styles.signupButton, isLoading && styles.disabledButton]} 
            onPress={handleSignup}
            disabled={isLoading}
          >
            <Text style={styles.signupButtonText}>
              {isLoading ? 'CREATING ACCOUNT...' : 'CREATE AN ACCOUNT'}
            </Text>
          </TouchableOpacity>

          <View style={styles.separatorContainer}>
            <View style={styles.line} />
            <Text style={styles.orText}>OR</Text>
            <View style={styles.line} />
          </View>

          <View style={styles.loginLink}>
            <Text style={styles.loginText}>Already have an Account? </Text>
            <TouchableOpacity onPress={() => router.replace('/LoginScreen')}>
              <Text style={styles.loginButtonText}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="none"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[
              styles.modalContent,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <LinearGradient
              colors={['#2C76FF', '#89CEFF']}
              style={styles.modalGradient}
            >
              <View style={styles.successIconContainer}>
                <MaterialIcons name="check-circle" size={50} color="#fff" />
              </View>
              <Text style={styles.successTitle}>Success!</Text>
              <Text style={styles.successMessage}>Account created successfully</Text>
              <Text style={styles.successSubMessage}>Redirecting to login...</Text>
            </LinearGradient>
          </Animated.View>
        </View>
      </Modal>

      {/* Error Modal */}
      <Modal
        visible={showErrorModal}
        transparent
        animationType="none"
        onRequestClose={hideErrorModal}
        statusBarTranslucent={true}
      >
        <View style={styles.errorModalOverlay}>
          <Animated.View
            style={[
              styles.errorModalContent,
              {
                opacity: errorFadeAnim,
                transform: [{ scale: errorScaleAnim }],
              },
            ]}
          >
            <LinearGradient
              colors={['#007AFF', '#0056D6']}
              style={styles.errorModalGradient}
            >
              <View style={styles.errorIconContainer}>
                <MaterialIcons name={getErrorConfig(errorMessage).icon} size={45} color="#fff" />
              </View>
              <Text style={styles.errorTitle}>Hold on!</Text>
              <Text style={styles.errorMessage}>{errorMessage}</Text>
              <TouchableOpacity
                style={styles.errorButton}
                onPress={hideErrorModal}
                activeOpacity={0.8}
              >
                <Text style={styles.errorButtonText}>Got it</Text>
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

const InputField = ({ iconName, multiline, numberOfLines, ...props }) => (
  <View style={[styles.inputWrapper, multiline && styles.multilineInputWrapper]}>
    <MaterialIcons
      name={iconName}
      size={20}
      color="#007aff"
      style={[styles.icon, multiline && styles.multilineIcon]}
    />
    <TextInput
      style={[styles.input, multiline && styles.multilineInput]}
      placeholderTextColor="#999"
      multiline={multiline}
      numberOfLines={numberOfLines}
      textAlignVertical={multiline ? 'top' : 'center'}
      {...props}
    />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FEFDFB',
  },
  header: {
    height: 350,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    height: 180,
    width: 180,
    position: 'relative',
    bottom: 70,
  },
  card: {
    marginTop: -160,
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 5,
    marginBottom: 120,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#008CF7',
    textAlign: 'center',
    marginBottom: 20,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 15,
  },
  multilineInputWrapper: {
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  icon: {
    marginRight: 8,
  },
  multilineIcon: {
    marginTop: 5,
  },
  input: {
    flex: 1,
    height: 40,
    color: '#333',
  },
  multilineInput: {
    height: 60,
    textAlignVertical: 'top',
  },
  eyeIconContainer: {
    padding: 4,
  },
  signupButton: {
    backgroundColor: '#2C76FF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  disabledButton: {
    backgroundColor: '#A0A0A0',
  },
  signupButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  separatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#ccc',
  },
  orText: {
    marginHorizontal: 8,
    color: '#999',
  },
  loginLink: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  loginText: {
    color: '#555',
  },
  loginButtonText: {
    color: '#008CF7',
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: width * 0.8,
    maxWidth: 400,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalGradient: {
    padding: 20,
    alignItems: 'center',
  },
  successIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  successMessage: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
  },
  successSubMessage: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    opacity: 0.8,
    marginTop: 5,
  },
  // New Error Modal Styles
  errorModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 9999,
    elevation: 9999,
  },
  errorModalContent: {
    width: width * 0.85,
    maxWidth: 350,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 10000,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    zIndex: 10000,
  },
  errorModalGradient: {
    padding: 25,
    alignItems: 'center',
  },
  errorIconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
    opacity: 0.9,
  },
  errorButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    marginTop: 5,
  },
  errorButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default SignupScreen;