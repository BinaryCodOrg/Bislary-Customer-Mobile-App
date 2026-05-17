import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

import { palette, radii, shadows, spacing } from "../constants/tokens";
import { AnimatedScalePressable } from "./AnimatedScalePressable";

export function AppBottomNav({ items, onSelect }) {
  return (
    <View style={styles.container}>
      {items.map((item) => {
        const content = item.accent ? (
          <LinearGradient
            colors={[palette.primary, "#4D5AF0"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.accentButton}
          >
            <MaterialCommunityIcons
              name={item.icon}
              size={32}
              color="#FFFFFF"
            />
          </LinearGradient>
        ) : (
          <View style={styles.item}>
            <MaterialCommunityIcons
              name={item.icon}
              size={24}
              color={item.active ? palette.primary : "#8F95B2"}
            />
            <Text
              variant="labelSmall"
              style={[styles.label, item.active && styles.activeLabel]}
            >
              {item.label}
            </Text>
          </View>
        );

        return (
          <AnimatedScalePressable
            key={item.key}
            onPress={() => onSelect(item.key)}
          >
            {content}
          </AnimatedScalePressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    backgroundColor: palette.surface,
    borderRadius: radii.xl,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    ...shadows.card,
  },
  item: {
    minWidth: 60,
    alignItems: "center",
    gap: 4,
  },
  label: {
    color: "#8F95B2",
  },
  activeLabel: {
    color: palette.primary,
    fontWeight: "700",
  },
  accentButton: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -34,
    ...shadows.card,
  },
});
