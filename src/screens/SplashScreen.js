import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Text } from 'react-native-paper';

import { palette, radii, spacing } from '../constants/tokens';

export function SplashScreen() {
  return (
    <LinearGradient
      colors={['#F7F8FD', '#EEF1FF', '#FFFFFF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <Animated.View entering={FadeIn.duration(500)} style={styles.logoWrap}>
        <View style={styles.logoCircle}>
          <MaterialCommunityIcons name="water-opacity" size={46} color="#FFFFFF" />
        </View>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(120).duration(500)} style={styles.textWrap}>
        <Text variant="headlineMedium" style={styles.title}>
          Bislary Rewards
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Premium hydration loyalty for every refill, bottle, and referral.
        </Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.xl,
  },
  logoWrap: {
    padding: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  logoCircle: {
    width: 110,
    height: 110,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.primary,
  },
  textWrap: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    color: palette.text,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: palette.textMuted,
    textAlign: 'center',
    lineHeight: 24,
  },
});
