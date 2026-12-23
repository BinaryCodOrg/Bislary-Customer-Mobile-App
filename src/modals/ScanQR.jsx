import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useState } from 'react';
import { Alert, Linking as RNLinking, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Button,
  SegmentedButtons,
  Text,
  TextInput,
} from 'react-native-paper';
import QRCode from 'react-native-qrcode-svg';

import { AppBottomSheet } from '../components/AppBottomSheet';
import { palette, spacing } from '../constants/tokens';

const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.hydralink.app';

const SCANNER_HEIGHT = 280;

export function ScanQR({ visible, onClose, referralCode, onRegisterReferral }) {
  const [mode, setMode] = useState('share');
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [submittingManual, setSubmittingManual] = useState(false);

  const qrPayload = `${PLAY_STORE_URL}&referrer=${referralCode}`;

  useEffect(() => {
    if (!visible) {
      setMode('share');
      setScanned(false);
      setCameraReady(false);
      setManualCode('');
      setSubmittingManual(false);
    }
  }, [visible]);

  useEffect(() => {
    if (!visible || mode !== 'scan') {
      return;
    }

    (async () => {
      const result = await requestPermission();
      if (!result?.granted) {
        Alert.alert(
          'Camera permission',
          'Allow camera access to scan referral QR codes.',
          [
            { text: 'Not now', style: 'cancel' },
            { text: 'Settings', onPress: () => RNLinking.openSettings() },
          ],
        );
      }
    })();
  }, [visible, mode, requestPermission]);

  const submitReferralCode = async (rawCode) => {
    if (!rawCode || !onRegisterReferral) {
      return;
    }

    setScanned(true);
    const ok = await onRegisterReferral(rawCode);
    if (!ok) {
      setScanned(false);
    }
  };

  const handleBarCodeScanned = ({ data }) => {
    let extractedCode = null;

    if (data.includes('referrer=')) {
      extractedCode = data.split('referrer=')[1]?.split(/[&?#]/)[0];
    } else if (data.includes('code=')) {
      extractedCode = data.split('code=')[1]?.split(/[&?#]/)[0];
    } else {
      extractedCode = data;
    }

    if (extractedCode) {
      submitReferralCode(extractedCode);
    }
  };

  const applyManualCode = async () => {
    const code = manualCode.trim();
    if (!code || !onRegisterReferral) {
      return;
    }

    setSubmittingManual(true);
    try {
      await submitReferralCode(code);
    } finally {
      setSubmittingManual(false);
    }
  };

  const showScanner = visible && mode === 'scan';

  return (
    <AppBottomSheet title="Referral & Scan" visible={visible} onClose={onClose}>
      <View style={styles.root}>
        <SegmentedButtons
          value={mode}
          onValueChange={(val) => {
            setMode(val);
            setScanned(false);
            setCameraReady(false);
          }}
          buttons={[
            { value: 'share', label: 'My QR Code', icon: 'qrcode' },
            { value: 'scan', label: 'Scan Code', icon: 'camera' },
          ]}
          style={styles.segmentedBtn}
        />

        {mode === 'share' ? (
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
              Friends scan to link your code in the app before their first order.
            </Text>
          </View>
        ) : (
          <View style={styles.scannerSection}>
            {!permission ? (
              <View style={styles.scannerPlaceholder}>
                <ActivityIndicator color={palette.primary} />
              </View>
            ) : !permission.granted ? (
              <View style={styles.scannerPlaceholder}>
                <Text variant="bodyMedium" style={styles.permText}>
                  Camera access is required to scan referral codes.
                </Text>
                <Button mode="contained-tonal" onPress={requestPermission}>
                  Grant permission
                </Button>
              </View>
            ) : (
              <View style={styles.cameraFrame}>
                {showScanner ? (
                  <CameraView
                    key="referral-scanner"
                    style={styles.camera}
                    facing="back"
                    active={showScanner}
                    onCameraReady={() => setCameraReady(true)}
                    onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                    barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                  />
                ) : null}
                {!cameraReady && showScanner && !scanned ? (
                  <View style={styles.cameraLoading}>
                    <ActivityIndicator color="#FFF" size="large" />
                    <Text variant="bodySmall" style={styles.cameraLoadingText}>
                      Starting camera…
                    </Text>
                  </View>
                ) : null}
                {scanned ? (
                  <View style={styles.scannedOverlay}>
                    <MaterialCommunityIcons
                      name="check-circle"
                      size={48}
                      color={palette.primary}
                    />
                    <Text variant="titleMedium" style={{ marginTop: 8 }}>
                      Referral captured!
                    </Text>
                    <Button
                      mode="contained"
                      compact
                      style={{ marginTop: 12 }}
                      onPress={() => setScanned(false)}
                    >
                      Scan again
                    </Button>
                  </View>
                ) : null}
              </View>
            )}

            <View style={styles.manualEntry}>
              <Text variant="labelLarge" style={styles.manualLabel}>
                Or enter code manually
              </Text>
              <TextInput
                mode="outlined"
                label="Referral code"
                placeholder="e.g. REF3ABJD"
                value={manualCode}
                onChangeText={(text) => setManualCode(text.toUpperCase())}
                autoCapitalize="characters"
                autoCorrect={false}
                style={styles.manualInput}
                disabled={submittingManual}
              />
              <Button
                mode="contained"
                icon="ticket-confirmation-outline"
                onPress={applyManualCode}
                loading={submittingManual}
                disabled={!manualCode.trim() || submittingManual}
                style={styles.manualBtn}
              >
                Apply referral code
              </Button>
            </View>
          </View>
        )}

        <Button mode="outlined" onPress={onClose} style={styles.closeBtn}>
          Close
        </Button>
      </View>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    paddingBottom: spacing.xs,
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
  scannerSection: {
    width: '100%',
    marginBottom: spacing.md,
  },
  scannerPlaceholder: {
    height: SCANNER_HEIGHT,
    borderRadius: 16,
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  cameraFrame: {
    width: '100%',
    height: SCANNER_HEIGHT,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
    position: 'relative',
  },
  camera: {
    width: '100%',
    height: SCANNER_HEIGHT,
  },
  cameraLoading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  cameraLoadingText: {
    color: '#FFF',
  },
  permText: {
    color: '#FFF',
    textAlign: 'center',
  },
  scannedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  manualEntry: {
    width: '100%',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  manualLabel: {
    color: palette.text,
    fontWeight: '600',
  },
  manualInput: {
    backgroundColor: '#FFF',
  },
  manualBtn: {
    borderRadius: 12,
  },
  closeBtn: {
    width: '100%',
    marginTop: spacing.sm,
  },
});