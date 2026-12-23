import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo } from 'react';
import { Dimensions, Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Text } from 'react-native-paper';

import { palette, radii, spacing } from '../constants/tokens';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PARTICLE_COUNT = 14;
const COLORS = ['#5D69EB', '#41C487', '#F8B84E', '#FF8795', '#8E97FF', '#F56F7F'];

function Particle({ side, index }) {
  const progress = useSharedValue(0);
  const spreadX = useMemo(() => 40 + Math.random() * 120, []);
  const spreadY = useMemo(() => -180 - Math.random() * 220, []);
  const size = useMemo(() => 6 + Math.random() * 8, []);
  const color = COLORS[index % COLORS.length];

  useEffect(() => {
    progress.value = withDelay(
      index * 35,
      withTiming(1, { duration: 900 }),
    );
  }, [index, progress]);

  const style = useAnimatedStyle(() => {
    const direction = side === 'left' ? 1 : -1;
    return {
      opacity: 1 - progress.value * 0.85,
      transform: [
        { translateX: progress.value * spreadX * direction },
        { translateY: progress.value * spreadY },
        { rotate: `${progress.value * 360}deg` },
        { scale: 1 - progress.value * 0.3 },
      ],
    };
  });

  const originStyle =
    side === 'left'
      ? { left: spacing.md, bottom: SCREEN_HEIGHT * 0.42 }
      : { right: spacing.md, bottom: SCREEN_HEIGHT * 0.42 };

  return (
    <Animated.View
      style={[
        styles.particle,
        originStyle,
        { width: size, height: size, backgroundColor: color, borderRadius: size / 2 },
        style,
      ]}
    />
  );
}

function ConfettiSides() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: PARTICLE_COUNT }).map((_, index) => (
        <Particle key={`left-${index}`} side="left" index={index} />
      ))}
      {Array.from({ length: PARTICLE_COUNT }).map((_, index) => (
        <Particle key={`right-${index}`} side="right" index={index} />
      ))}
    </View>
  );
}

export function ReferralLinkedCelebration({
  visible,
  title = 'Referral linked!',
  message,
  onDismiss,
}) {
  const scale = useSharedValue(0.6);

  useEffect(() => {
    if (!visible) {
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    scale.value = withSpring(1, { damping: 12, stiffness: 160 });

    const timer = setTimeout(() => {
      onDismiss?.();
    }, 3200);

    return () => clearTimeout(timer);
  }, [visible, onDismiss, scale]);

  if (!visible) {
    return null;
  }

  return (
    <Modal transparent visible animationType="none" onRequestClose={onDismiss}>
      <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)} style={styles.backdrop}>
        <ConfettiSides />
        <Animated.View entering={ZoomIn.duration(320)} style={styles.card}>
          <View style={styles.checkRing}>
            <MaterialCommunityIcons name="check-circle" size={76} color="#41C487" />
          </View>
          <Text variant="titleLarge" style={styles.title}>
            {title}
          </Text>
          <Text variant="bodyMedium" style={styles.message}>
            {message ||
              'Your referral code is attached. Place your first order to complete it for your friend.'}
          </Text>
          <Pressable onPress={onDismiss} style={styles.okBtn}>
            <Text variant="labelLarge" style={styles.okText}>
              Great
            </Text>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 18, 32, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  particle: {
    position: 'absolute',
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: radii.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    ...{
      shadowColor: '#111533',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.18,
      shadowRadius: 24,
      elevation: 12,
    },
  },
  checkRing: {
    marginBottom: spacing.xs,
  },
  title: {
    fontWeight: '800',
    color: palette.text,
    textAlign: 'center',
  },
  message: {
    color: palette.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  okBtn: {
    marginTop: spacing.sm,
    backgroundColor: palette.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
  },
  okText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});