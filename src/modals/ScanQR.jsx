import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Linking from 'expo-linking';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, SegmentedButtons, Text } from 'react-native-paper';
import QRCode from 'react-native-qrcode-svg';

import { AppBottomSheet } from '../components/AppBottomSheet';
import { palette, spacing } from '../constants/tokens';

// Replace with your Play Store URL scheme or Universal Link
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.yourapp.package';

export function ScanQR({ visible, onClose, referralCode, onRegisterReferral }) {
  const [mode, setMode] = useState('share'); // 'share' | 'scan'
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  // Deep Link URL embedded inside the QR Code
  const deepLinkUrl = Linking.createURL('referral', {
    queryParams: { code: referralCode },
  });

  // Target URL for scanning outside the app (Fallback to Play Store)
  const qrPayload = `${PLAY_STORE_URL}&referrer=${referralCode}`;

  const handleBarCodeScanned = ({ data }) => {
    setScanned(true);

    // Extract referral code from URL/DeepLink
    let extractedCode = null;

    if (data.includes('referrer=')) {
      extractedCode = data.split('referrer=')[1];
    } else if (data.includes('code=')) {
      extractedCode = data.split('code=')[1];
    } else {
      extractedCode = data;
    }

    if (extractedCode && onRegisterReferral) {
      onRegisterReferral(extractedCode);
    }
  };

  return (
    <AppBottomSheet title="Referral & Scan" visible={visible} onClose={onClose}>
      <ScrollView contentContainerStyle={styles.container}>

        {/* Mode Selector */}
        <SegmentedButtons
          value={mode}
          onValueChange={(val) => {
            setMode(val);
            setScanned(false);
          }}
          buttons={[
            { value: 'share', label: 'My QR Code', icon: 'qrcode' },
            { value: 'scan', label: 'Scan Code', icon: 'camera' },
          ]}
          style={styles.segmentedBtn}
        />

        {mode === 'share' ? (
          /* SHARE MODE: Show User's Referral QR */
          <View style={styles.qrContainer}>
            <View style={styles.qrWrapper}>
              <QRCode
                value={qrPayload}
                size={200}
                color={palette.primary}
                backgroundColor="white"
              />
            </View>

            <Text variant="titleMedium" style={styles.codeText}>
              Code: <Text style={styles.boldCode}>{referralCode}</Text>
            </Text>

            <Text variant="bodySmall" style={styles.subtitle}>
              Let friends scan this QR to download the app from the Play Store and register under your referral.
            </Text>
          </View>
        ) : (
          /* SCAN MODE: Scanner to Register Referral */
          <View style={styles.scannerContainer}>
            {!permission ? (
              <ActivityIndicator style={{ marginVertical: 20 }} />
            ) : !permission.granted ? (
              <View style={styles.permContainer}>
                <Text variant="bodyMedium" style={styles.permText}>
                  Camera access is required to scan referral codes.
                </Text>
                <Button mode="contained-tonal" onPress={requestPermission}>
                  Grant Permission
                </Button>
              </View>
            ) : (
              <View style={styles.cameraWrapper}>
                <CameraView
                  style={StyleSheet.absoluteFillObject}
                  facing="back"
                  onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                />

                {scanned && (
                  <View style={styles.scannedOverlay}>
                    <MaterialCommunityIcons name="check-circle" size={48} color={palette.primary} />
                    <Text variant="titleMedium" style={{ marginTop: 8 }}>Referral Captured!</Text>
                    <Button
                      mode="contained"
                      compact
                      style={{ marginTop: 12 }}
                      onPress={() => setScanned(false)}
                    >
                      Scan Again
                    </Button>
                  </View>
                )}
              </View>
            )}
          </View>
        )}

        <Button mode="outlined" onPress={onClose} style={styles.closeBtn}>
          Close
        </Button>
      </ScrollView>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingBottom: spacing.md,
  },
  segmentedBtn: {
    marginBottom: spacing.md,
    width: '100%',
  },
  qrContainer: {
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  qrWrapper: {
    padding: spacing.md,
    backgroundColor: '#FFF',
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  codeText: {
    marginTop: spacing.md,
    color: palette.text,
  },
  boldCode: {
    fontWeight: 'bold',
    color: palette.primary,
  },
  subtitle: {
    color: palette.textMuted,
    textAlign: 'center',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  scannerContainer: {
    width: '100%',
    height: 260,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  cameraWrapper: {
    flex: 1,
    position: 'relative',
  },
  permContainer: {
    padding: spacing.md,
    alignItems: 'center',
  },
  permText: {
    color: '#FFF',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  scannedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtn: {
    width: '100%',
    marginTop: spacing.sm,
  },
});