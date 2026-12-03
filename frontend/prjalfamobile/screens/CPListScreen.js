import React, { useEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { commonStyles } from '../theme';
import CPAccordion from '../components/CPAccordion';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';
import Config from '../config/config';

// const SERVER_URL = 'http://192.168.29.112:8000/'; // replace with your mobile-accessible backend IP
const SERVER_URL = 'http://203.112.135.5/api/';
export default function CPListScreen() {
  const [cpList, setCpList] = useState([]);
  const [logindata, setLoginData] = useState(null);

  // Load user login info
  useEffect(() => {
    const fetchUserData = async () => {
      const userStr = await AsyncStorage.getItem('userData');
      if (userStr) {
        setLoginData(JSON.parse(userStr));
      }
    };
    fetchUserData();
  }, []);

  // Fetch CPs once user info is loaded
  useEffect(() => {
    if (logindata) fillCPData();
  }, [logindata]);

  const fillCPData = async () => {
    try {
      let url = '';
      if (logindata.rolename === 'Client') {
        url = `${SERVER_URL}issuance/listissclient?org=${encodeURIComponent(
          logindata.userName
        )}`;
      } else {
        url = `${SERVER_URL}issuance/listissadminappr`;
      }

      const response = await fetch(url, { method: 'GET', headers: { accept: 'application/json' } });
      if (!response.ok) throw new Error(response.statusText);

      const jsondata = await response.json();
      if (jsondata && jsondata.length > 0) {
        const objdata = jsondata.map((prop) => ({
          id: prop.issid,
          cpName: prop.cpId,
          issueDate: moment(prop.cpIssueDate).format('DD/MM/YYYY'),
          maturityDate: moment(prop.cpMaturityDate).format('DD/MM/YYYY'),
          faceValue: prop.cpAmount,
          interestRate: prop.cpDiscountRate,
          totalValue: prop.cptotalvalue,          
          status: prop.cpstatus,
          ...(logindata.rolename !== 'Client' && { cpInvname: prop.invname }),
        }));
        setCpList(objdata);
      }
    } catch (error) {
      console.log('Error loading CPs:', error);
    }
  };

  return (
    <ScrollView style={commonStyles.screen}>
      <Text style={[commonStyles.title, { marginBottom: 15 }]}>
        Available Commercial Papers
      </Text>
      {cpList.map((cp) => (
        <CPAccordion key={cp.id} cp={cp} />
      ))}
    </ScrollView>
  );
}
