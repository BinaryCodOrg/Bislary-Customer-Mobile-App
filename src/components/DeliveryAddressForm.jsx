import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Linking,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import MapView, { Circle, Marker, PROVIDER_GOOGLE } from "react-native-maps";
import {
  Button,
  HelperText,
  IconButton,
  Menu,
  Surface,
  Text,
  TextInput,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { DELIVERY_SOCIETIES, getSocietyById } from "../constants/deliveryAreas";
import { palette, radii, spacing } from "../constants/tokens";
import { isLocationInSociety } from "../utils/deliveryAddress";

const MAP_DELTA = 0.012;

export function DeliveryAddressForm({
  societyId,
  addressLine,
  latitude,
  longitude,
  onSocietyChange,
  onAddressLineChange,
  onLocationChange,
  error,
}) {
  const mapRef = useRef(null);
  const [areaMenuOpen, setAreaMenuOpen] = useState(false);
  const [mapModalVisible, setMapModalVisible] = useState(false);
  const [mapError, setMapError] = useState("");
  const [draftLatitude, setDraftLatitude] = useState(null);
  const [draftLongitude, setDraftLongitude] = useState(null);

  const selectedSociety = useMemo(() => getSocietyById(societyId), [societyId]);

  const hasSavedPin = latitude != null && longitude != null;

  useEffect(() => {
    if (!mapModalVisible || !selectedSociety || !mapRef.current) {
      return;
    }

    const focus = {
      latitude: draftLatitude ?? latitude ?? selectedSociety.center.latitude,
      longitude:
        draftLongitude ?? longitude ?? selectedSociety.center.longitude,
      latitudeDelta: MAP_DELTA,
      longitudeDelta: MAP_DELTA,
    };

    mapRef.current.animateToRegion(focus, 300);
  }, [
    mapModalVisible,
    selectedSociety,
    draftLatitude,
    draftLongitude,
    latitude,
    longitude,
  ]);

  const openMapModal = () => {
    if (!societyId) {
      setMapError("Please select your delivery area first.");
      return;
    }

    setMapError("");
    setDraftLatitude(latitude);
    setDraftLongitude(longitude);
    setMapModalVisible(true);
  };

  const handleDraftMapPress = (event) => {
    const { latitude: lat, longitude: lng } = event.nativeEvent.coordinate;

    if (!isLocationInSociety(societyId, lat, lng)) {
      setMapError(
        `This point is outside ${selectedSociety?.label ?? "your area"}. Tap inside the blue circle.`,
      );
      return;
    }

    setMapError("");
    setDraftLatitude(lat);
    setDraftLongitude(lng);
  };

  const confirmDraftPin = () => {
    if (draftLatitude == null || draftLongitude == null) {
      setMapError("Tap on the map inside the circle to set your pin.");
      return;
    }

    if (!isLocationInSociety(societyId, draftLatitude, draftLongitude)) {
      setMapError("Selected pin is outside the allowed delivery area.");
      return;
    }

    onLocationChange(draftLatitude, draftLongitude);
    setMapModalVisible(false);
    setMapError("");
  };

  const clearPin = () => {
    onLocationChange(null, null);
    setMapError("");
    setDraftLatitude(null);
    setDraftLongitude(null);
  };

  const requestLocationAccess = async () => {
    const servicesEnabled = await Location.hasServicesEnabledAsync();
    if (!servicesEnabled) {
      Alert.alert(
        "Location is off",
        "Turn on device location (GPS) to use your current position.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Open settings",
            onPress: () => Linking.openSettings(),
          },
        ],
      );
      return null;
    }

    const existing = await Location.getForegroundPermissionsAsync();
    let status = existing.status;

    if (status !== "granted") {
      const requested = await Location.requestForegroundPermissionsAsync();
      status = requested.status;
    }

    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "HydraLink needs location access to place your delivery pin.",
        [
          { text: "Not now", style: "cancel" },
          {
            text: "Open settings",
            onPress: () => Linking.openSettings(),
          },
        ],
      );
      return null;
    }

    return Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
  };

  const applyGpsCoords = async (setDraft) => {
    if (!societyId) {
      setMapError("Please select your delivery area first.");
      return;
    }

    setMapError("");

    try {
      const position = await requestLocationAccess();
      if (!position) {
        return;
      }

      const { latitude: lat, longitude: lng } = position.coords;

      if (!isLocationInSociety(societyId, lat, lng)) {
        setMapError(
          "Your current location is outside the selected delivery area. Pick your society first or set the pin manually on the map.",
        );
        return;
      }

      if (setDraft) {
        setDraftLatitude(lat);
        setDraftLongitude(lng);
        mapRef.current?.animateToRegion(
          {
            latitude: lat,
            longitude: lng,
            latitudeDelta: MAP_DELTA,
            longitudeDelta: MAP_DELTA,
          },
          350,
        );
      } else {
        onLocationChange(lat, lng);
      }
    } catch {
      setMapError("Could not read GPS location. Try again or set the pin on the map.");
    }
  };

  const useCurrentLocationInModal = () => applyGpsCoords(true);
  const useCurrentLocationOnForm = () => applyGpsCoords(false);

  const initialRegion = selectedSociety
    ? {
        ...selectedSociety.center,
        latitudeDelta: MAP_DELTA,
        longitudeDelta: MAP_DELTA,
      }
    : {
        latitude: 31.4128,
        longitude: 74.2826,
        latitudeDelta: 0.08,
        longitudeDelta: 0.08,
      };

  const draftMarker =
    draftLatitude != null && draftLongitude != null
      ? { latitude: draftLatitude, longitude: draftLongitude }
      : null;

  return (
    <View style={styles.wrap}>
      <Text variant="labelLarge" style={styles.label}>
        Delivery area
      </Text>
      <Menu
        visible={areaMenuOpen}
        onDismiss={() => setAreaMenuOpen(false)}
        anchor={
          <Pressable onPress={() => setAreaMenuOpen(true)}>
            <View pointerEvents="none">
              <TextInput
                mode="outlined"
                label="Select society"
                value={selectedSociety?.label ?? ""}
                placeholder="Pak Arab, Shadab, or Vital"
                editable={false}
                right={
                  <TextInput.Icon
                    icon={() => (
                      <MaterialCommunityIcons
                        name="chevron-down"
                        size={24}
                        color={palette.textMuted}
                      />
                    )}
                  />
                }
                style={styles.input}
              />
            </View>
          </Pressable>
        }
      >
        {DELIVERY_SOCIETIES.map((society) => (
          <Menu.Item
            key={society.id}
            title={society.label}
            leadingIcon={
              societyId === society.id ? "check" : "map-marker-outline"
            }
            onPress={() => {
              setAreaMenuOpen(false);
              setMapError("");
              onSocietyChange(society.id);
              onLocationChange(null, null);
            }}
          />
        ))}
      </Menu>

      <TextInput
        label="House / block / street / floor"
        placeholder="e.g. House 12, Street 4"
        value={addressLine}
        onChangeText={onAddressLineChange}
        mode="outlined"
        style={styles.input}
      />

      <Text variant="labelLarge" style={styles.label}>
        Delivery pin (optional)
      </Text>
      <Surface style={styles.pinCard} elevation={0}>
        <View style={styles.pinCardText}>
          <Text variant="bodyMedium" style={styles.pinTitle}>
            {hasSavedPin
              ? "Delivery pin saved"
              : "Skip or add a pin for drivers"}
          </Text>
          <Text variant="bodySmall" style={styles.pinHint}>
            {hasSavedPin
              ? `Lat ${latitude.toFixed(5)}, Lng ${longitude.toFixed(5)}`
              : "Optional GPS pin inside your selected society."}
          </Text>
        </View>
        <View style={styles.pinActions}>
          <Button
            mode="outlined"
            icon="crosshairs-gps"
            onPress={useCurrentLocationOnForm}
            disabled={!societyId}
            style={styles.pinActionBtn}
          >
            Use my location
          </Button>
          <Button
            mode="contained-tonal"
            icon="google-maps"
            onPress={openMapModal}
            disabled={!societyId}
            style={styles.pinActionBtn}
          >
            {hasSavedPin ? "Change pin" : "Map"}
          </Button>
          {hasSavedPin ? (
            <Button mode="text" onPress={clearPin} style={styles.pinActionBtn}>
              Remove pin
            </Button>
          ) : null}
        </View>
      </Surface>

      {mapError && !mapModalVisible ? (
        <HelperText type="error" visible>
          {mapError}
        </HelperText>
      ) : null}
      {error ? (
        <HelperText type="error" visible>
          {error}
        </HelperText>
      ) : null}

      <Modal
        visible={mapModalVisible}
        animationType="slide"
        onRequestClose={() => setMapModalVisible(false)}
      >
        <SafeAreaView style={styles.mapModal} edges={["top", "bottom"]}>
          <View style={styles.mapModalHeader}>
            <View style={styles.mapModalHeaderText}>
              <Text variant="titleLarge" style={styles.mapModalTitle}>
                Set delivery pin
              </Text>
              <Text variant="bodyMedium" style={styles.mapModalSubtitle}>
                {selectedSociety?.label} — tap inside the highlighted circle
              </Text>
            </View>
            <IconButton
              icon="close"
              onPress={() => {
                setMapModalVisible(false);
                setMapError("");
              }}
            />
          </View>

          <View style={styles.mapModalBody}>
            <MapView
              ref={mapRef}
              style={styles.fullMap}
              provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
              initialRegion={initialRegion}
              onPress={handleDraftMapPress}
            >
              {selectedSociety ? (
                <Circle
                  center={selectedSociety.center}
                  radius={selectedSociety.radiusKm * 1000}
                  strokeColor={`${palette.primary}CC`}
                  fillColor={`${palette.primary}28`}
                />
              ) : null}
              {draftMarker ? <Marker coordinate={draftMarker} /> : null}
            </MapView>
          </View>

          {mapError ? (
            <HelperText type="error" visible style={styles.mapModalError}>
              {mapError}
            </HelperText>
          ) : null}

          <View style={styles.mapModalActions}>
            <Button mode="outlined" onPress={useCurrentLocationInModal}>
              Use my location
            </Button>
            <Button mode="contained" onPress={confirmDraftPin}>
              Confirm pin
            </Button>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  label: {
    color: palette.text,
    fontWeight: "600",
    marginTop: spacing.xs,
  },
  input: {
    backgroundColor: palette.surface,
  },
  pinCard: {
    backgroundColor: palette.surfaceMuted,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  pinCardText: {
    gap: 4,
  },
  pinTitle: {
    color: palette.text,
    fontWeight: "600",
  },
  pinHint: {
    color: palette.textMuted,
    lineHeight: 20,
  },
  pinActions: {
    gap: spacing.xs,
    alignSelf: "stretch",
  },
  pinActionBtn: {
    borderRadius: radii.md,
  },
  mapModal: {
    flex: 1,
    backgroundColor: palette.surface,
  },
  mapModalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  mapModalHeaderText: {
    flex: 1,
    gap: 4,
  },
  mapModalTitle: {
    fontWeight: "800",
    color: palette.text,
  },
  mapModalSubtitle: {
    color: palette.textMuted,
    lineHeight: 21,
  },
  mapModalBody: {
    flex: 1,
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    borderRadius: radii.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E3E6F5",
  },
  fullMap: {
    flex: 1,
  },
  mapModalError: {
    marginHorizontal: spacing.md,
    marginTop: spacing.xs,
  },
  mapModalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
    padding: spacing.md,
  },
});
