import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Chip, Text } from 'react-native-paper';

import { palette, radii, shadows, spacing } from '../constants/tokens';

export function TransactionListItem({ item }) {
  const isPositive = item.points > 0;

  return (
    <View style={styles.card}>
      <View style={styles.leading}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons name="water" size={24} color={palette.primary} />
        </View>
        <View style={styles.textWrap}>
          <Text variant="titleSmall" style={styles.title}>
            {item.title}
          </Text>
          <Text variant="bodySmall" style={styles.meta}>
            {item.date}
          </Text>
        </View>
      </View>
      <View style={styles.trailing}>
        <Chip compact style={item.status === 'redeemed' ? styles.redeemedChip : styles.earnedChip}>
          {item.status === 'redeemed' ? 'Redeemed' : 'Delivered'}
        </Chip>
        <Text variant="titleSmall" style={[styles.points, isPositive ? styles.positive : styles.negative]}>
          {isPositive ? '+' : ''}
          {item.points}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.md,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...shadows.card,
  },
  leading: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: palette.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: palette.text,
    fontWeight: '700',
  },
  meta: {
    color: palette.textMuted,
  },
  trailing: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  earnedChip: {
    backgroundColor: '#E8FAF0',
  },
  redeemedChip: {
    backgroundColor: '#FFF0F2',
  },
  points: {
    fontWeight: '800',
  },
  positive: {
    color: palette.success,
  },
  negative: {
    color: palette.danger,
  },
});
