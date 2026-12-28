import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { radii, spacing } from '../constants/tokens';
import { useAppTheme } from '../theme';
import { AnimatedScalePressable } from './AnimatedScalePressable';

export function RewardCard({ item, onPress }) {
  const { colors, colorScheme } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const iconBackground =
    colorScheme === 'dark' ? colors.surfaceMuted : item.accent;

  return (
    <AnimatedScalePressable style={styles.card} onPress={onPress}>
      <View style={[styles.iconWrap, { backgroundColor: iconBackground }]}>
        <MaterialCommunityIcons
          name={item.icon}
          size={28}
          color={colors.primary}
        />
      </View>
      <Text variant="titleSmall" style={styles.title}>
        {item.title}
      </Text>
      <Text variant="bodySmall" style={styles.subtitle}>
        {item.subtitle}
      </Text>
      <View style={styles.footer}>
        <MaterialCommunityIcons name="star-circle" size={16} color={colors.warning} />
        <Text variant="labelLarge" style={styles.points}>
          {item.pointsCost} Points
        </Text>
      </View>
    </AnimatedScalePressable>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    card: {
      width: 170,
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      padding: spacing.md,
      gap: spacing.sm,
      marginRight: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    iconWrap: {
      width: 58,
      height: 58,
      borderRadius: radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      color: colors.text,
      fontWeight: '700',
    },
    subtitle: {
      color: colors.textMuted,
      minHeight: 38,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    points: {
      color: colors.text,
      fontWeight: '700',
    },
  });
}