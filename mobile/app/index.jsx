import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StatusBar,
  Platform
} from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';

const { width, height } = Dimensions.get('window');
const screenHeight = Dimensions.get('screen').height;

const IndexScreen = () => {
  const [scaleValue] = useState(new Animated.Value(1));

  useEffect(() => {
    // Configure status bar
    StatusBar.setBarStyle('light-content');
    StatusBar.setBackgroundColor('transparent', true);
    StatusBar.setTranslucent(true);

    // Configure navigation bar for Android
    // Note: setBackgroundColorAsync is not needed with edge-to-edge enabled
    // if (Platform.OS === 'android') {
    //   NavigationBar.setBackgroundColorAsync('#00000000'); // Transparent
    // }

    // Check if user is already logged in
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

  const onPressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.container}>
      {/* Extended background gradient that covers status bar and nav bar */}
      <LinearGradient
        colors={['#FC6969', '#FC6969E3', '#EF1317E3']}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.fullScreenBackground}
      />
      
      {/* Your original content container */}
      <LinearGradient
        colors={['#FC6969', '#FC6969E3', '#EF1317E3']}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.background}
      >
        <View style={styles.ellipse}>
          <Image
            source={require('../assets/images/alogo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.tagline}>
            Respond with Speed, Care with Compassion.
          </Text>
          <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
            <TouchableOpacity
              activeOpacity={1}
              onPressIn={onPressIn}
              onPressOut={onPressOut}
              onPress={() => router.replace('/LoginScreen')}
            >
              <LinearGradient
                colors={['#00F908', '#018C1F']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.button}
              >
                <Text style={styles.buttonText}>GET STARTED</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden', // Prevent side scrolling
  },
  // Extended background that covers status bar and nav bar
  fullScreenBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    height: screenHeight, // Full screen height including system UI
  },
  // Your original background (unchanged)
  background: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  }, 
  ellipse: {
    width: width * 1.5, // Slightly larger than screen, but clipped
    height: height * 0.77, //height: height * 0.65,
    backgroundColor: 'white',
    borderRadius: width,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 8,
  },
  logo: {
    width: width * 0.7,
    height: width * 0.7,
    marginBottom: 15,
    position:'relative',
    bottom: 70,
  },
  tagline: {
    fontSize: 17,
    textAlign: 'center',
    color: '#333',
    paddingHorizontal: 20,
    //marginBottom: 30,
    position:'relative',
    bottom: 112,
    fontWeight:'bold',
  }, 
  button: {
    paddingVertical: 18,
    paddingHorizontal: 45,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ffffff',
    bottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 24,
  },
});

export default IndexScreen;