import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Collapsible from 'react-native-collapsible';
import { colors } from '../theme';
import { Feather } from '@expo/vector-icons';

export default function CPAccordion({ cp }) {
  const [collapsed, setCollapsed] = useState(true);
  // Define status colors
const statusColors = {
  Issuance: 'green',
  Subscription: '#1E90FF',   // DodgerBlue
  Redemption: 'orange',
  Erroneous: 'red',
  Archived: 'gray',
};

  return (
    <View style={styles.card}>
      <TouchableOpacity onPress={() => setCollapsed(!collapsed)} style={styles.header}>
        <Text style={styles.title}>{cp.cpName}</Text>
        <Feather name={collapsed ? 'chevron-down' : 'chevron-up'} size={20} color={colors.primary} />
      </TouchableOpacity>

      <Collapsible collapsed={collapsed}>
        <View style={styles.details}>
          <Text style={styles.detail}>Issue Date: {cp.issueDate}</Text>
          <Text style={styles.detail}>Maturity Date: {cp.maturityDate}</Text>
          <Text style={styles.detail}>Face Value: ₹{cp.faceValue} {cp.currency || ''}</Text>
          <Text style={styles.detail}>Interest Rate: {cp.interestRate} % </Text>
          <Text style={styles.detail}>Total Value: {cp.totalValue} {cp.currency || ''}</Text>
          <Text style={[styles.detail, { color: statusColors[cp.status] || 'black' }]}>
      Status: {cp.status}
    </Text>
        </View>
      </Collapsible>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: 'gray',//colors.primary,
  },
  details: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
detail: {
  fontWeight: '600',
  marginTop: 4,
},
});
