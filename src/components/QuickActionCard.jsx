import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

import { radii, shadows, spacing } from "../constants/tokens";
import { useAppTheme } from "../theme";
import { AnimatedScalePressable } from "./AnimatedScalePressable";

export function QuickActionCard({
  icon,
  label,
  accent,
  onPress,
}) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const iconBackground = accent ?? colors.surfaceMuted;

  return (
    <AnimatedScalePressable style={styles.card} onPress={onPress}>
      <View style={[styles.iconWrap, { backgroundColor: iconBackground }]}>
        <MaterialCommunityIcons name={icon} size={22} color={colors.primary} />
      </View>
      <Text variant="labelLarge" style={styles.label}>
        {label}
      </Text>
    </AnimatedScalePressable>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    card: {
      width: "48%",
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.sm,
      alignItems: "center",
      gap: spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
      ...shadows.card,
    },
    iconWrap: {
      width: 48,
      height: 48,
      borderRadius: radii.pill,
      alignItems: "center",
      justifyContent: "center",
    },
    label: {
      color: colors.text,
      fontWeight: "600",
    },
  });
}