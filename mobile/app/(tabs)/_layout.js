/*
// app/(tabs)/_layout.js or app/(tabs)/_layout.tsx
import { Ionicons, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#D90808',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: '#FEFDFB',
          borderTopWidth: 0.7,
          borderTopColor: '#E5E5E5',
          height: Platform.OS === 'android' ? 60 + insets.bottom : 60,
          paddingBottom: Platform.OS === 'android' ? insets.bottom : 0,
          paddingTop: Platform.OS === 'android' ? 5 : 0,
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          marginBottom: Platform.OS === 'android' ? 5 : 0,
          marginTop: -5,
        },
        tabBarIconStyle: {
          marginTop: 2,
          marginBottom: 6,
        },
        tabBarItemStyle: {
          padding: 0,
        },
        // Remove all press effects
        tabBarPressColor: 'rgba(0,0,0,0)', // Completely transparent
        tabBarPressOpacity: 1, // No opacity change
        tabBarRipple: { color: 'transparent' }, // Remove ripple effect
        tabBarButton: (props) => (
          <TouchableOpacity
            {...props}
            activeOpacity={1} // Disable opacity change
            style={props.style}
          />
        ),
      }}
    >
      <Tabs.Screen
        name="ReportEmergencyScreen"
        options={{
          title: 'Report',
          tabBarIcon: ({ focused, color }) => (
            <MaterialIcons name="warning" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="MyReportsScreen"
        options={{
          title: 'My Reports',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name={focused ? "document-text" : "document-text-outline"} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="AlertsScreen"
        options={{
          title: 'Alerts',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name={focused ? "notifications" : "notifications-outline"} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="ResourcesScreen"
        options={{
          title: 'Resources',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name={focused ? "folder" : "folder-outline"} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="SettingsScreen"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons 
              name={focused ? "person" : "person-outline"} 
              size={22} 
              color={color} 
            />
          ),
        }}
      />
    </Tabs>
  );
} */

 // app/(tabs)/_layout.js or app/(tabs)/_layout.tsx
import { Ionicons, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import { Platform, TouchableOpacity, View, Text, BackHandler, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Custom integrated button component for the center tab (Shein style)
const IntegratedTabButton = (props) => {
  const { onPress, style } = props;
  const segments = useSegments();
  
  // Check if the current route is AlertsScreen
  const focused = segments[segments.length - 1] === 'AlertsScreen';
  
  const red = '#D90808';
  const gray = '#8E8E93';
  const white = '#FFFFFF';
  const borderColor = focused ? red : gray;
  const iconColor = focused ? red : gray;
  const textColor = focused ? red : gray;
  
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <TouchableOpacity
        {...props}
        onPress={onPress}
        activeOpacity={0.8}
        style={[
          {
            alignItems: 'center',
            justifyContent: 'center',
            position: 'absolute',
            top: -40,
            zIndex: 10,
          },
          style,
        ]}
      >
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: white,
            justifyContent: 'center',
            alignItems: 'center',
            shadowColor: borderColor,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: focused ? 0.13 : 0.08, // Milder shadow when active
            shadowRadius: focused ? 4 : 9, // Milder shadow when active
            elevation: focused ? 3 : 6,
            borderWidth: 4,
            borderColor: borderColor,
          }}
        >
          <MaterialCommunityIcons
            name={focused ? 'alarm-light' : 'alarm-light-outline'}
            size={24}
            color={iconColor}
            style={{
              marginBottom: 3,
              transform: focused ? [{ scale: 1.1 }] : [{ scale: 1 }],
            }}
          />
          <Text
            style={{
              color: textColor,
              fontSize: 9,
              fontWeight: focused ? '700' : '600',
              textAlign: 'center',
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              ...(focused && {
                textShadowColor: 'rgba(255, 255, 255, 0.3)',
                textShadowOffset: { width: 0, height: 0 },
                textShadowRadius: 2,
              }),
            }}
          >
            ALERTS
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    checkAuthentication();
  }, []);

  // Handle Android back button press
  useEffect(() => {
    const backAction = () => {
      Alert.alert(
        'Exit App',
        'Are you sure you want to exit?',
        [
          {
            text: 'Cancel',
            onPress: () => null,
            style: 'cancel',
          },
          {
            text: 'Exit',
            onPress: () => BackHandler.exitApp(),
          },
        ],
        { cancelable: false }
      );
      return true; // Prevent default behavior
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, []);

  const checkAuthentication = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        console.log('No token found, redirecting to Get Started page');
        router.replace('/');
      } else {
        console.log('Token found, user is authenticated');
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error checking authentication:', error);
      router.replace('/');
    } finally {
      setIsChecking(false);
    }
  };

  // Show nothing while checking authentication
  if (isChecking || !isAuthenticated) {
    return null;
  }

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#D90808',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#F0F0F0',
          height: Platform.OS === 'android' ? 60 + insets.bottom : 60,
          paddingBottom: Platform.OS === 'android' ? insets.bottom : 0,
          paddingTop: Platform.OS === 'android' ? 8 : 8, // Consistent padding
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          elevation: 4,
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.08,
          shadowRadius: 6,
          // Ensure stable layout
          overflow: 'visible', // Allow the button to extend above
        },
        tabBarLabelStyle: {
          fontSize: 10,
          marginBottom: Platform.OS === 'android' ? 5 : 0,
          marginTop: -2,
          fontWeight: '500',
        },
        tabBarIconStyle: {
          marginTop: 4,
          marginBottom: 2,
        },
        tabBarItemStyle: {
          padding: 0,
          // Ensure consistent height for all tabs
          minHeight: 50,
        },
        // Remove all press effects to prevent layout shifts
        tabBarPressColor: 'rgba(0,0,0,0)',
        tabBarPressOpacity: 1,
        tabBarRipple: { color: 'transparent' },
        tabBarButton: (props) => (
          <TouchableOpacity
            {...props}
            activeOpacity={1}
            style={[
              props.style,
              {
                // Ensure consistent dimensions
                minHeight: 50,
                justifyContent: 'center',
                alignItems: 'center',
              }
            ]}
          />
        ),
      })}
    >
      <Tabs.Screen
        name="ReportEmergencyScreen"
        options={{
          title: 'Report',
          tabBarIcon: ({ focused, color }) => (
            <MaterialIcons name="warning" size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="MyReportsScreen"
        options={{
          title: 'My Reports',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons 
              name={focused ? "document-text" : "document-text-outline"} 
              size={22} 
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="AlertsScreen"
        options={{
          title: '', // Hide default title since we have custom button
          tabBarIcon: () => null, // Hide default icon since we have custom button
          tabBarButton: (props) => (
            <IntegratedTabButton {...props} />
          ),
        }}
      />
      <Tabs.Screen
        name="ResourcesScreen"
        options={{
          title: 'Resources',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons 
              name={focused ? "folder" : "folder-outline"} 
              size={22} 
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="SettingsScreen"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons 
              name={focused ? "person" : "person-outline"} 
              size={22} 
              color={color} 
            />
          ),
        }}
      />
    </Tabs>
  );
}