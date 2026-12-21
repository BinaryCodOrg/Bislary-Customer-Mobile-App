import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { ProgressBar, Text } from "react-native-paper";
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { palette, radii, shadows, spacing } from "../constants/tokens";
import { AnimatedScalePressable } from "./AnimatedScalePressable";

export function PointsBalanceCard({
  points,
  nextTierPoints,
  monthlyEarned,
  onHistoryPress,
}) {
  const floating = useSharedValue(0);
  const previousPoints = useRef(points);
  const [displayPoints, setDisplayPoints] = useState(points);

  useEffect(() => {
    floating.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 2200, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
  }, [floating]);

  useEffect(() => {
    const from = previousPoints.current;
    const difference = points - from;
    const steps = 24;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep += 1;
      const nextValue = Math.round(from + (difference * currentStep) / steps);
      setDisplayPoints(nextValue);

      if (currentStep >= steps) {
        clearInterval(interval);
        previousPoints.current = points;
      }
    }, 35);

    return () => clearInterval(interval);
  }, [points]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floating.value }],
  }));

  const progress = Math.min(points / nextTierPoints, 1);

  return (
    <Animated.View entering={FadeInDown.duration(400)}>
      <Animated.View style={cardStyle}>
        <LinearGradient
          colors={[palette.primary, "#6C7BFF", "#5160F0"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
        <View style={styles.headerRow}>
          <View style={styles.iconWrap}>
            <MaterialCommunityIcons
              name="wallet-outline"
              size={26}
              color={palette.primary}
            />
          </View>
          <AnimatedScalePressable
            style={styles.historyButton}
            onPress={onHistoryPress}
          >
            <MaterialCommunityIcons
              name="chart-timeline-variant"
              size={18}
              color="#FFFFFF"
            />
            <Text variant="labelMedium" style={styles.historyText}>
              Points History
            </Text>
          </AnimatedScalePressable>
        </View>
        <View style={styles.headerRow}>
          <Text variant="bodyMedium" style={styles.caption}>
            Your Points Balance
          </Text>
          <Text variant="displaySmall" style={styles.points}>
            {displayPoints}
          </Text>
        </View>
        <Text variant="bodyMedium" style={styles.subtleText}>
          Keep earning to unlock more premium rewards.
        </Text>

        <View style={styles.progressWrap}>
          <View style={styles.progressRow}>
            <Text variant="labelMedium" style={styles.progressLabel}>
              {monthlyEarned} pts earned this month
            </Text>
            <Text variant="labelMedium" style={styles.progressLabel}>
              {nextTierPoints - points} to next tier
            </Text>
          </View>
          <ProgressBar
            progress={progress}
            color="#FFFFFF"
            style={styles.progressBar}
          />
        </View>
        </LinearGradient>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    ...shadows.card,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconWrap: {
    width: 54,
    height: 54,
    borderRadius: radii.pill,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  historyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  historyText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  caption: {
    color: "rgba(255,255,255,0.82)",
    marginTop: spacing.sm,
  },
  points: {
    color: "#FFFFFF",
    fontWeight: "800",
    lineHeight: 52,
  },
  subtleText: {
    color: "rgba(255,255,255,0.9)",
  },
  progressWrap: {
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  progressLabel: {
    color: "#FFFFFF",
  },
  progressBar: {
    height: 9,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
});
