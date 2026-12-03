// navigation/AppNavigator.js
import React, { useEffect, useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { Image } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import LoginScreen from '../screens/LoginScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CPListScreen from '../screens/CPListScreen';
import OrgDetailsScreen from '../screens/OrgDetailsScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const [loggedIn, setLoggedIn] = useState(null);

  useEffect(() => {
    const checkLogin = async () => {
      const token = await SecureStore.getItemAsync('userToken');
      setLoggedIn(!!token);
    };
    checkLogin();
  }, []);

  if (loggedIn === null) return null;

  // Logo component
  const LogoHeader = () => (
    <Image
      source={require('../assets/logo.png')}
      style={{ width: 40, height: 40, marginLeft: 10, borderRadius: 8 }}
      resizeMode="contain"
    />
  );

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerTitle: '',
        headerLeft: () => <LogoHeader />,
        headerStyle: { backgroundColor: '#f8f9fa', shadowColor: 'transparent' },
      }}
    >
      {!loggedIn ? (
        <Stack.Screen name="Login" options={{ headerShown: false }}>
          {props => <LoginScreen {...props} setLoggedIn={setLoggedIn} />}
        </Stack.Screen>
      ) : (
        <>
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ title: 'Dashboard' }}
          />
          <Stack.Screen
            name="OrgDetails"
            component={OrgDetailsScreen}
            options={{ title: 'Organization Details' }}
          />
          <Stack.Screen
            name="CPList"
            component={CPListScreen}
            options={{ title: 'Commercial Papers' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
