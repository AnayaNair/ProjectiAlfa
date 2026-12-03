import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, ActivityIndicator, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { commonStyles, colors } from '../theme';
import Config from '../config/config';

// const SERVER_URL = 'http://192.168.29.112:8000/'; // replace with mobile-accessible backend IP
const SERVER_URL = 'http://203.112.135.5/api/';
export default function OrgDetailsScreen({ route }) {
  const { orgid } = route.params || {};
  const [logindata, setLoginData] = useState(null);
  const [orgData, setOrgData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDisabled, setIsCreateDisabled] = useState(false);

  useEffect(() => {
    const fetchLoginData = async () => {
      const userStr = await AsyncStorage.getItem('userData');
      if (userStr) setLoginData(JSON.parse(userStr));
    };
    fetchLoginData();
  }, []);

  useEffect(() => {
    if (logindata) fetchOrgData();
  }, [logindata]);

  const fetchOrgData = async () => {
    try {
      let url = '';
      if (logindata.rolename === 'Client') {
        url = `${SERVER_URL}organization/listorgclient?org=${encodeURIComponent(logindata.userName)}`;
      } else if (orgid != null) {
        url = `${SERVER_URL}organization/getorg?orgid=${encodeURIComponent(orgid)}`;
      } else {
        url = `${SERVER_URL}organization/listorg`;
      }

      const response = await fetch(url, { method: 'GET', headers: { accept: 'application/json' } });
      if (!response.ok) throw new Error(response.statusText);

      const jsondata = await response.json();
      if (jsondata && jsondata.length > 0) {
        setOrgData(jsondata);
        if (jsondata[0].prvkeystatus === 'UPDATED') setIsCreateDisabled(true);
      }
    } catch (error) {
      console.log('Error fetching org data:', error);
      Alert.alert('Error', 'Failed to load organization data.');
    } finally {
      setLoading(false);
    }
  };

  

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color={colors.primary} />;

  if (orgData.length === 0) return <Text style={[commonStyles.screen, { textAlign: 'center' }]}>No organization data found.</Text>;

  const org = orgData[0];

  return (
    <ScrollView style={commonStyles.screen}>
      {/* Organization Profile Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Organization Profile</Text>
      </View>

      {/* Organization Details */}
      <View style={styles.section}>
        <Text style={styles.label}>Organization ID</Text>
        <Text style={styles.value}>{org.orgid}</Text>

        <Text style={styles.label}>Name</Text>
        <Text style={styles.value}>{org.orgname}</Text>

        <Text style={styles.label}>Trading Name</Text>
        <Text style={styles.value}>{org.tradingnm}</Text>

        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{org.email}</Text>

        <Text style={styles.label}>Address</Text>
        <Text style={styles.value}>{org.address}</Text>

        <Text style={styles.label}>City</Text>
        <Text style={styles.value}>{org.city}</Text>

        <Text style={styles.label}>State</Text>
        <Text style={styles.value}>{org.state}</Text>

        <Text style={styles.label}>Country</Text>
        <Text style={styles.value}>{org.country}</Text>

        <Text style={styles.label}>Pincode</Text>
        <Text style={styles.value}>{org.pincode}</Text>

        <Text style={styles.label}>Phone Number</Text>
        <Text style={styles.value}>{org.phoneno}</Text>

        <Text style={styles.label}>Website</Text>
        <Text style={styles.value}>{org.compwebsite}</Text>

        <Text style={styles.label}>Registered Number</Text>
        <Text style={styles.value}>{org.regno}</Text>

        <Text style={styles.label}>KYC Status</Text>
        <Text style={styles.value}>{org.orgkycstatus}</Text>

        <Text style={styles.label}>Account Number</Text>
        <Text style={styles.value}>{org.orgaccountnumber}</Text>

        <Text style={styles.label}>Bank Name</Text>
        <Text style={styles.value}>{org.orgbankname}</Text>

        <Text style={styles.label}>IFSC Code</Text>
        <Text style={styles.value}>{org.orgifsccode}</Text>
      </View>

      {/* Financial Information */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Financial Information</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>Annual Revenue</Text>
        <Text style={styles.value}>{org.annualrev}</Text>

        <Text style={styles.label}>Core Sector of Operation</Text>
        <Text style={styles.value}>{org.coresector}</Text>

        <Text style={styles.label}>Gross Value of Loans Disbursed</Text>
        <Text style={styles.value}>{org.grossvalloandis}</Text>

        <Text style={styles.label}>Gross Non-Performing Loans</Text>
        <Text style={styles.value}>{org.grossperfloand}</Text>

        <Text style={styles.label}>Current Size of Loan Book Outstanding</Text>
        <Text style={styles.value}>{org.currsizeloan}</Text>

        <Text style={styles.label}>Expected Funding Amount</Text>
        <Text style={styles.value}>{org.expfundingamt}</Text>
      </View>

      {/* Generate Key Button */}
      <View style={{ margin: 20 }}>
       
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.info,
    padding: 10,
    marginVertical: 5,
    borderRadius: 8,
  },
  headerText: {
    fontWeight: 'bold',
    color: '#060606ff',
    fontSize: 18,
  },
  section: {
    padding: 10,
    marginVertical: 5,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 10,
  },
  value: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
});
