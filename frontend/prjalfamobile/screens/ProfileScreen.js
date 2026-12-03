import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { colors, commonStyles } from '../theme';
import { MaterialCommunityIcons, Ionicons, Feather, FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import { CommonActions } from '@react-navigation/native';
import { StyleSheet } from 'react-native'; // add at the top if not already
import Config from '../config/config';

export default function ProfileScreen({ navigation }) {
   const [username, setUsername] = useState('');
   // Load username from AsyncStorage
  useEffect(() => {
    const loadUserData = async () => {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        setUsername(userData.username);
      }
    };
    loadUserData();
  }, []);

 

  const handleLogout = async () => {
  Alert.alert('Logout', 'Are you sure you want to logout?', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Logout',
      onPress: async () => {
        await SecureStore.deleteItemAsync('userToken');
        await AsyncStorage.removeItem('userData');
        setLoggedIn(false);  // 🔹 triggers App.js to show Login screen
      },
    },
  ]);
};

  return (
    <View style={commonStyles.screen}>
       <Text style={commonStyles.title}>Welcome, {username}!</Text>

      <View style={commonStyles.tileContainer}>
        {/* PROFILE BUTTON */}
        <TouchableOpacity
          style={commonStyles.tile}
          onPress={() => navigation.navigate('OrgDetails')}
        >
          <FontAwesome name="building-o" size={36} color={colors.primaryDark} />
          <Text style={commonStyles.tileText}>Profile</Text>
        </TouchableOpacity>

        {/* CPs BUTTON */}
        <TouchableOpacity
          style={commonStyles.tile}
          onPress={() => navigation.navigate('CPList')}
        >
          <MaterialCommunityIcons
            name="file-document-outline"
            size={36}
            color={colors.primaryDark}
          />
          <Text style={commonStyles.tileText}>CPs</Text>
        </TouchableOpacity>

        {/* WALLET BUTTON */}
        <TouchableOpacity
          style={commonStyles.tile}
          onPress={() => Alert.alert('Wallet feature coming soon')}
        >
          <Ionicons name="wallet-outline" size={36} color={colors.primaryDark} />
          <Text style={commonStyles.tileText}>Wallet</Text>
        </TouchableOpacity>

        {/* INVESTMENT BUTTON */}
        <TouchableOpacity
          style={commonStyles.tile}
          onPress={() => Alert.alert('Investment feature coming soon')}
        >
          <Feather name="trending-up" size={36} color={colors.primaryDark} />
          <Text style={commonStyles.tileText}>Investment</Text>
        </TouchableOpacity>

        {/* LOGOUT BUTTON */}
        {/* <TouchableOpacity style={commonStyles.tile} onPress={handleLogout}>
          <Feather name="log-out" size={36} color="#E53935" />
          <Text style={[commonStyles.tileText, { color: '#E53935' }]}>Logout</Text>
        </TouchableOpacity> */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  logoutButton: {
    backgroundColor: '#fff',
    borderColor: '#000',
    borderWidth: 1.5,
    width: '100%',
    height: 80,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 16,
  },
});