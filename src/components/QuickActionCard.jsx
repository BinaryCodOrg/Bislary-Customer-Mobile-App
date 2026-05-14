import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';

import { AnimatedScalePressable } from './AnimatedScalePressable';
import { palette, radii, shadows, spacing } from '../constants/tokens';

export function QuickActionCard({
  icon,
  label,
  accent = palette.surfaceMuted,
  onPress,
}) {
  return (
    <AnimatedScalePressable style={styles.card} onPress={onPress}>
      <View style={[styles.iconWrap, { backgroundColor: accent }]}>
        <MaterialCommunityIcons name={icon} size={22} color={palette.primary} />
      </View>
      <Text variant="labelLarge" style={styles.label}>
        {label}
      </Text>
    </AnimatedScalePressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: palette.surface,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    gap: spacing.sm,
    ...shadows.card,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: palette.text,
    fontWeight: '600',
  },
});
