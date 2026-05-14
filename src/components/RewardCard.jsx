import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';

import { AnimatedScalePressable } from './AnimatedScalePressable';
import { palette, radii, shadows, spacing } from '../constants/tokens';

export function RewardCard({ item, onPress }) {
  return (
    <AnimatedScalePressable style={styles.card} onPress={onPress}>
      <View style={[styles.iconWrap, { backgroundColor: item.accent }]}>
        <MaterialCommunityIcons
          name={item.icon}
          size={28}
          color={palette.primary}
        />
      </View>
      <Text variant="titleSmall" style={styles.title}>
        {item.title}
      </Text>
      <Text variant="bodySmall" style={styles.subtitle}>
        {item.subtitle}
      </Text>
      <View style={styles.footer}>
        <MaterialCommunityIcons name="star-circle" size={16} color={palette.warning} />
        <Text variant="labelLarge" style={styles.points}>
          {item.pointsCost} Points
        </Text>
      </View>
    </AnimatedScalePressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 170,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.sm,
    marginRight: spacing.md,
    ...shadows.card,
  },
  iconWrap: {
    width: 58,
    height: 58,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: palette.text,
    fontWeight: '700',
  },
  subtitle: {
    color: palette.textMuted,
    minHeight: 38,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  points: {
    color: palette.text,
    fontWeight: '700',
  },
});
