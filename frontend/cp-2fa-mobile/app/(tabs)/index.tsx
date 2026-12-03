import React from "react";
import { View, Button, StyleSheet } from "react-native";
import { useRouter } from "expo-router";


export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
     <Button title="Go to 2FA Scanner" onPress={() => router.push("/ScanQRScreen")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
});
