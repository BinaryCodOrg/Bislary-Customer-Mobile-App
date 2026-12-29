import { Image, StyleSheet, TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button, Surface, Text } from "react-native-paper";

import { AppBottomSheet } from "../components/AppBottomSheet";
import { palette, radii, spacing } from "../constants/tokens";

export function NewBottleOrderModal({
  visible,
  quantity,
  unitPriceRs = 800,
  onDecrease,
  onIncrease,
  onClose,
  onConfirm,
  loading = false,
}) {
  const formatRs = (value) => `Rs ${Number(value || 0).toLocaleString("en-PK")}`;
  const lineTotal = Number(unitPriceRs) * (Number(quantity) || 1);
  return (
    <AppBottomSheet
      title="Order a new 19L bottle"
      visible={visible}
      onClose={onClose}
    >
      <Surface style={styles.heroCard} elevation={0}>
        {/* <View style={styles.artworkWrap}> */}
          <Image
            source={require("../../assets/Product-images/Bottle (1).png")}
            style={styles.bottleImage}
          />
        {/* </View> */}
        <View style={styles.heroText}>
          <Text variant="titleLarge" style={styles.title}>
            19L Bottle
          </Text>
          <Text variant="titleMedium" style={styles.priceLine}>
            {formatRs(unitPriceRs)} <Text style={styles.priceEach}>each</Text>
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Place a fresh bottle order for your home delivery address with one
            quick confirmation.
          </Text>
        </View>
      </Surface>

      <View style={styles.statCard}>
        <View style={styles.statItem}>
          <Text variant="labelMedium" style={styles.label}>
            Delivery to
          </Text>
          <Text variant="titleMedium" style={styles.value}>
            Home Address
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text variant="labelMedium" style={styles.label}>
            ETA
          </Text>
          <Text variant="titleMedium" style={styles.value}>
            Today
          </Text>
        </View>
      </View>

      <View style={styles.quantitySection}>
        <View>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Quantity
          </Text>
          <Text variant="bodySmall" style={styles.sectionSubtitle}>
            Adjust how many new bottles you want delivered.
          </Text>
        </View>

        <View style={styles.quantityControl}>
          <TouchableOpacity
            onPress={onDecrease}
            style={[styles.quantityButton, styles.leftButton]}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Decrease bottle quantity"
          >
            <MaterialCommunityIcons
              name="minus"
              size={20}
              color={palette.primary}
            />
          </TouchableOpacity>
          <Text variant="titleMedium" style={styles.quantityValue}>
            {quantity}
          </Text>
          <TouchableOpacity
            onPress={onIncrease}
            style={[styles.quantityButton, styles.rightButton]}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Increase bottle quantity"
          >
            <MaterialCommunityIcons
              name="plus"
              size={20}
              color={palette.primary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <Button mode="contained" onPress={onConfirm} loading={loading} disabled={loading}>
        Confirm order · {formatRs(lineTotal)}
      </Button>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: palette.surfaceMuted,
    borderRadius: radii.lg,
    padding: spacing.lg,
    flexDirection: "row",
    gap: spacing.md,
  },
  artworkWrap: {
    width: 84,
    height: 94,
    borderRadius: radii.lg,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  bottleImage: {
    width: 100,
    height: 110,
    resizeMode: "contain",
  },
  heroText: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: palette.text,
    fontWeight: "800",
  },
  priceLine: {
    color: palette.primary,
    fontWeight: "800",
    marginTop: 2,
  },
  priceEach: {
    color: palette.textMuted,
    fontWeight: "600",
    fontSize: 13,
  },
  subtitle: {
    color: palette.textMuted,
    lineHeight: 21,
  },
  statCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    backgroundColor: "#F8F9FF",
    borderRadius: radii.md,
    padding: spacing.md,
  },
  statItem: {
    flex: 1,
    gap: 4,
  },
  label: {
    color: palette.textMuted,
  },
  value: {
    color: palette.text,
    fontWeight: "700",
  },
  quantitySection: {
    flexDirection: "column",
    alignItems: "start",
    justifyContent: "start",
    gap: spacing.md,
  },
  sectionTitle: {
    color: palette.text,
    fontWeight: "700",
  },
  sectionSubtitle: {
    color: palette.textMuted,
    marginTop: 4,
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EEF1FF",
    borderWidth: 1,
    borderColor: "#D7DBF2",
  },
  leftButton: {
    borderTopLeftRadius: radii.sm,
    borderBottomLeftRadius: radii.sm,
  },
  rightButton: {
    borderTopRightRadius: radii.sm,
    borderBottomRightRadius: radii.sm,
  },
  quantityValue: {
    minWidth: 52,
    textAlign: "center",
    paddingVertical: 7,
    color: palette.text,
    fontWeight: "700",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#D7DBF2",
    backgroundColor: "#FFFFFF",
  },
});
