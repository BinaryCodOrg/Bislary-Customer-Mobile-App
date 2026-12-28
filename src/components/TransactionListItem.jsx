import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Chip, Text } from 'react-native-paper';

import { radii, shadows, spacing } from '../constants/tokens';
import { useAppTheme } from '../theme';

export function TransactionListItem({ item }) {
  const { colors, colorScheme } = useAppTheme();
  const isPositive = item.points > 0;

  const earnedChipBg =
    colorScheme === 'dark' ? 'rgba(88, 214, 152, 0.18)' : '#E8FAF0';
  const redeemedChipBg =
    colorScheme === 'dark' ? 'rgba(255, 135, 149, 0.18)' : '#FFF0F2';

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.leading}>
        <View style={[styles.iconWrap, { backgroundColor: colors.surfaceMuted }]}>
          <MaterialCommunityIcons name="water" size={24} color={colors.primary} />
        </View>
        <View style={styles.textWrap}>
          <Text variant="titleSmall" style={[styles.title, { color: colors.text }]}>
            {item.title}
          </Text>
          <Text variant="bodySmall" style={{ color: colors.textMuted }}>
            {item.date}
          </Text>
        </View>
      </View>
      <View style={styles.trailing}>
        <Chip
          compact
          style={{
            backgroundColor:
              item.status === 'redeemed' ? redeemedChipBg : earnedChipBg,
          }}
        >
          {item.status === 'redeemed' ? 'Redeemed' : 'Delivered'}
        </Chip>
        <Text
          variant="titleSmall"
          style={[
            styles.points,
            { color: isPositive ? colors.success : colors.danger },
          ]}
        >
          {isPositive ? '+' : ''}
          {item.points}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.md,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontWeight: '700',
  },
  trailing: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  points: {
    fontWeight: '800',
  },
});