import AsyncStorage from '@react-native-async-storage/async-storage';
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
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import Constants from 'expo-constants';
import api from './config/axios';
import { useNotifications } from '../contexts/NotificationContext';

// Complete the auth session
WebBrowser.maybeCompleteAuthSession();

const { width } = Dimensions.get('window');

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const router = useRouter();
  const { refreshAuth } = useNotifications();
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

  // Check if we're in Expo Go or development build
  const isExpoGo = Constants.appOwnership === 'expo';
  
  // Google Sign-In configuration
  // In Expo Go, Google Sign-In has limitations due to redirect URI restrictions
  // For production, use a development build where it works properly
  const [request, response, promptAsync] = Google.useAuthRequest({
    // expoClientId works in both Expo Go and development builds
    expoClientId: '13236928397-52f12bmj23t46u83vrnsctvmfsm61bjs.apps.googleusercontent.com',
    // androidClientId for development builds (native flow)
    androidClientId: '13236928397-514n12joemtdqah6rs1tmp648pgukoog.apps.googleusercontent.com',
    
    scopes: ['profile', 'email'],
    additionalParameters: {
      hd: 'ssct.edu.ph', // Domain restriction
    },
  });
  
  // Log the request to see what redirect URI is actually being used
  useEffect(() => {
    if (request) {
      // Extract redirect_uri from the request URL
      try {
        const url = new URL(request.url);
        const redirectUri = url.searchParams.get('redirect_uri');
        console.log('=== AUTH REQUEST DEBUG ===');
        console.log('Full Request URL:', request.url);
        console.log('Redirect URI in request:', redirectUri);
        console.log('=========================');
        
        // Alert user about adding this URI to Google Cloud Console
        if (redirectUri && !redirectUri.includes('auth.expo.io')) {
          console.warn('⚠️ WARNING: Using non-auth-proxy redirect URI:', redirectUri);
          console.warn('⚠️ Add this URI to Google Cloud Console redirect URIs!');
        }
      } catch (e) {
        console.log('Request object:', request);
      }
    }
  }, [request]);

  // Handle Google Sign-In response
  useEffect(() => {
    console.log('Google Auth Response:', response);
    
    if (response?.type === 'success') {
      const { authentication } = response;
      console.log('Google Auth Success:', authentication);
      handleGoogleSignIn(authentication);
    } else if (response?.type === 'error') {
      console.log('Google Auth Error:', response.error);
      showError('Google Sign-In was cancelled or failed');
    } else if (response?.type === 'cancel') {
      console.log('Google Auth Cancelled');
    }
  }, [response]);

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

  // Handle Google Sign-In
  const handleGoogleSignIn = async (authentication) => {
    try {
      setIsGoogleLoading(true);

      // Get user info from Google
      const userInfoResponse = await fetch(
        `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${authentication.accessToken}`,
        {
          headers: { Authorization: `Bearer ${authentication.accessToken}` },
        }
      );

      const userInfo = await userInfoResponse.json();

      // Check if email is from SSCT domain
      if (!userInfo.email || !userInfo.email.endsWith('@ssct.edu.ph')) {
        showError('Only SSCT accounts (@ssct.edu.ph) are allowed to access this app');
        return;
      }

      // Send to your backend for verification/registration
      const response = await api.post('/auth/google', {
        googleToken: authentication.accessToken,
        userInfo: userInfo,
      });

      // Backend returns: { status: "success", data: { token, user }, message }
      const token = response.data.data?.token || response.data.token;
      const user = response.data.data?.user || response.data.user;

      if (token) {
        // Store the token and user info
        await AsyncStorage.setItem('token', token);
        await AsyncStorage.setItem('userInfo', JSON.stringify(user || userInfo));
        
        // Refresh notifications after login
        await refreshAuth();
        
        setShowSuccessModal(true);
        setTimeout(() => {
          setShowSuccessModal(false);
          router.replace('/ReportEmergencyScreen');
        }, 2000);
      } else {
        showError('Authentication failed. Please try again.');
      }
    } catch (error) {
      console.error('Google Sign-In error:', error);
      let errorMessage = 'Google Sign-In failed. Please try again.';
      
      if (error.response) {
        errorMessage = error.response.data.message || errorMessage;
      } else if (error.request) {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      showError(errorMessage);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  // Regular login (for existing users)
  const handleLogin = async () => {
    if (!email.trim()) {
      showError('Please enter your email address');
      return;
    }
    if (!password.trim()) {
      showError('Please enter your password');
      return;
    }

    // Check if email is from SSCT domain
    if (!email.toLowerCase().includes('@ssct.edu.ph')) {
      showError('Only SSCT accounts (@ssct.edu.ph) are allowed');
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.post('/login', {
        email: email.trim(),
        password: password.trim(),
      });

      // Backend returns: { status: "success", data: { token, user }, message }
      const token = response.data.data?.token || response.data.token;
      const user = response.data.data?.user || response.data.user;

      if (token) {
        // Store the token and user info
        await AsyncStorage.setItem('token', token);
        if (user) {
          await AsyncStorage.setItem('userInfo', JSON.stringify(user));
        }
        
        // Refresh notifications after login
        await refreshAuth();
        
        setShowSuccessModal(true);
        setTimeout(() => {
          setShowSuccessModal(false);
          router.replace('/ReportEmergencyScreen');
        }, 2000);
      } else {
        showError('Invalid response from server');
      }
    } catch (error) {
      console.error('Login error:', error);
      let errorMessage = 'Login failed. Please try again.';
      
      if (error.response) {
        errorMessage = error.response.data.message || errorMessage;
      } else if (error.request) {
        errorMessage = 'Network error. Please check your connection.';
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
    if (msg.includes('google') || msg.includes('ssct')) return { icon: 'account-circle', gradient: ['#4285f4', '#34a853'] };
    return { icon: 'error-outline', gradient: ['#FF3B30', '#C81D25'] };
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <LinearGradient
          colors={['#2C76FF', '#89CEFF', '#66ADFF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.topCard}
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
            styles.loginCard,
            {
              transform: [{ translateX: shakeAnim }],
            },
          ]}
        >
          <Text style={styles.title}>Sign in to Continue</Text>
        {/*  <Text style={styles.subtitle}>Use your SSCT account to access the emergency app</Text> */}

          {/* Email Field */}
          <View style={styles.inputWrapper}>
            <MaterialIcons
              name="mail-outline"
              size={20}
              color="#007aff"
              style={styles.icon}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* Password Field with Toggle */}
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
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(prev => !prev)}
              style={styles.eyeIconContainer}
            >
              <MaterialIcons
                name={showPassword ? 'visibility' : 'visibility-off'}
                size={22}
                color="#007aff"
              />
            </TouchableOpacity>
          </View>

          {/* Login Button */}
          <TouchableOpacity 
            style={[styles.loginButton, isLoading && styles.disabledButton]} 
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.loginButtonText}>
              {isLoading ? 'SIGNING IN...' : 'SIGN IN'}
            </Text>
          </TouchableOpacity>

          {/* Separator */}
          <View style={styles.separatorContainer}>
            <View style={styles.line} />
            <Text style={styles.orText}>OR</Text>
            <View style={styles.line} />
          </View>

          {/* Google Sign-In Button */}
          <TouchableOpacity 
            style={[styles.googleButton, isGoogleLoading && styles.disabledButton]}
            onPress={async () => {
              try {
                console.log('Starting Google Sign-In...');
                const result = await promptAsync();
                console.log('Prompt result:', result);
              } catch (error) {
                console.error('Error starting Google Sign-In:', error);
                showError('Failed to start Google Sign-In');
              }
            }}
            disabled={!request || isGoogleLoading}
          >
            <View style={styles.googleButtonContent}>
              <Image
                source={{
                  uri: 'https://developers.google.com/identity/images/g-logo.png'
                }}
                style={styles.googleIcon}
              />
              <Text style={styles.googleButtonText}>
                {isGoogleLoading ? 'Signing in...' : 'Sign in with Google'}
              </Text>
            </View>
          </TouchableOpacity>

          {/* SSCT Domain Notice */}
          <View style={styles.noticeContainer}>
            <MaterialIcons name="info-outline" size={16} color="#007aff" />
            <Text style={styles.noticeText}>
              Only @ssct.edu.ph accounts are allowed
            </Text>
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
              <Text style={styles.successTitle}>Welcome Back!</Text>
              <Text style={styles.successMessage}>Sign in successful</Text>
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
              <Text style={styles.errorTitle}>Oops!</Text>
              <Text style={styles.errorMessage}>{errorMessage}</Text>
              <TouchableOpacity
                style={styles.errorButton}
                onPress={hideErrorModal}
                activeOpacity={0.8}
              >
                <Text style={styles.errorButtonText}>Try Again</Text>
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>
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
  topCard: {
    height: 350,
    width: '100%',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },

 /* logo: {
    height: 185,
    width: 185,
    position: 'relative',
   // marginTop: 160,
    bottom: 50,
  },*/

  logo: {
    height: 200,
    width: 200,
    position: 'relative',
   // marginTop: 160,
    bottom: 50,
  },
  loginCard: {
   // marginTop: -160,
   marginTop: -135,
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 5,
    //marginBottom: 120,
    marginBottom: 120,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#008CF7',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
    lineHeight: 20,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 40,
    color: '#333',
  },
  eyeIconContainer: {
    padding: 4,
  },
  loginButton: {
    backgroundColor: '#2C76FF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  disabledButton: {
    backgroundColor: '#A0A0A0',
  },
  loginButtonText: {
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
  googleButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
  },
  googleButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  googleButtonText: {
    color: '#333',
    fontWeight: '600',
    fontSize: 16,
  },
  noticeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f8ff',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0f0ff',
  },
  noticeText: {
    color: '#007aff',
    fontSize: 12,
    marginLeft: 5,
    fontWeight: '500',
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
  // Error Modal Styles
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

export default LoginScreen;