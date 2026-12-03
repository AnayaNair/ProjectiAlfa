import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Button, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as SecureStore from "expo-secure-store";
import * as Crypto from "expo-crypto";
import base32Decode from "base32-decode";

import CryptoJS from "crypto-js";


import { useRouter } from "expo-router";

export default function ScanQRScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [secret, setSecret] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [code, setCode] = useState<string>("");
  const router = useRouter();

  // ask for camera permission
  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  // when QR is scanned
  const handleBarcodeScanned = async (barcode: any) => {
    if (scanned) return;
    setScanned(true);

    try {
      const data = barcode.data;
      console.log("QR Data:", data);

      // expected format: otpauth://totp/MyApp:user@example.com?secret=ABCDEF123456&issuer=MyApp
      const secretMatch = data.match(/[?&]secret=([A-Za-z0-9]+)/);
      const emailMatch = data.match(/otpauth:\/\/totp\/[^:]+:([^?]+)/);

      const extractedSecret = secretMatch ? secretMatch[1] : null;
      const extractedEmail = emailMatch ? decodeURIComponent(emailMatch[1]) : null;

      if (!extractedSecret || !extractedEmail) {
        Alert.alert("Invalid QR", "Could not parse QR properly.");
        setScanned(false);
        return;
      }

      await SecureStore.setItemAsync("totp_secret", extractedSecret);
      await SecureStore.setItemAsync("user_email", extractedEmail);
      setSecret(extractedSecret);
      setEmail(extractedEmail);

      Alert.alert("✅ QR scanned successfully!");
    } catch (err) {
      console.error("QR Error:", err);
      Alert.alert("Error", "Failed to scan QR code.");
      setScanned(false);
    }
  };



  // helper: convert hex string to Uint8Array
const hexToBytes = (hex: string): Uint8Array =>
  new Uint8Array(hex.match(/.{1,2}/g)!.map((b) => parseInt(b, 16)));

// helper: convert Uint8Array to hex string
const bytesToHex = (bytes: Uint8Array): string =>
  Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");

async function generateCode() {
  const storedSecret = await SecureStore.getItemAsync("totp_secret");
  if (!storedSecret) {
    Alert.alert("No secret", "Please scan the QR first.");
    return;
  }

  try {
    const timeStep = 30;
    const currentTime = Math.floor(Date.now() / 1000);
    const counter = Math.floor(currentTime / timeStep);

    // Decode Base32 secret -> Uint8Array
    const keyArrayBuffer = base32Decode(storedSecret, "RFC4648");
    const keyBytes: Uint8Array = new Uint8Array(keyArrayBuffer); // ✅ wrap ArrayBuffer

    // 8-byte big-endian counter
    const buffer = new ArrayBuffer(8);
    const view = new DataView(buffer);
    view.setUint32(4, counter, false);
    const counterBytes: Uint8Array = new Uint8Array(buffer);

    // Convert to hex for CryptoJS
    const counterHex = Array.from(counterBytes).map(b => b.toString(16).padStart(2,"0")).join("");
    const keyHex = Array.from(keyBytes).map(b => b.toString(16).padStart(2,"0")).join("");

    const hmac = CryptoJS.HmacSHA1(
      CryptoJS.enc.Hex.parse(counterHex),
      CryptoJS.enc.Hex.parse(keyHex)
    );
    const hmacHex = hmac.toString(CryptoJS.enc.Hex);

    const hmacBytes: Uint8Array = new Uint8Array(hmacHex.match(/.{1,2}/g)!.map(b => parseInt(b,16)));
    const offset = hmacBytes[hmacBytes.length - 1] & 0x0f;
    const binary =
      ((hmacBytes[offset] & 0x7f) << 24) |
      ((hmacBytes[offset + 1] & 0xff) << 16) |
      ((hmacBytes[offset + 2] & 0xff) << 8) |
      (hmacBytes[offset + 3] & 0xff);

    const otp = (binary % 10 ** 6).toString().padStart(6, "0");

    setCode(otp);
  } catch (err) {
    console.error("TOTP generation error:", err);
    Alert.alert("Error generating TOTP", String(err));
  }
}




  if (!permission) {
    return <Text style={styles.info}>Requesting camera permission...</Text>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text>No access to camera</Text>
        <Button title="Grant Permission" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!secret ? (
        <>
          <Text style={styles.title}>Scan QR from your web app</Text>
          <View style={styles.cameraBox}>
            <CameraView
              style={StyleSheet.absoluteFillObject}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
              onBarcodeScanned={handleBarcodeScanned}
            />
          </View>
          {scanned && <Button title="Scan Again" onPress={() => setScanned(false)} />}
        </>
      ) : (
        <View style={styles.centered}>
          <Text style={styles.title}>Welcome, {email}</Text>
          <Button title="Generate 6-Digit Code" onPress={generateCode} />
          {code ? <Text style={styles.code}>{code}</Text> : null}
          <View style={{ height: 12 }} />
          <Button
            title="Scan New QR"
            onPress={() => {
              setSecret(null);
              setScanned(false);
              setCode("");
            }}
          />
          <View style={{ height: 12 }} />
          <Button title="Back" onPress={() => router.back()} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  cameraBox: { flex: 1, margin: 20, borderRadius: 10, overflow: "hidden" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  title: { textAlign: "center", fontSize: 18, marginVertical: 10 },
  code: { fontSize: 48, fontWeight: "bold", marginTop: 20 },
  info: { textAlign: "center", marginTop: 50 },
});
