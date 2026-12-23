import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, Surface, Text } from 'react-native-paper';

import { AppBottomSheet } from '../components/AppBottomSheet';
import { palette, radii, spacing } from '../constants/tokens';

export function RedeemModal({
  visible,
  reward,
  pointsBalance,
  onClose,
  onConfirm,
  loading = false,
}) {
  if (!reward) {
    return null;
  }

  const canRedeem = pointsBalance >= reward.pointsCost;

  return (
    <AppBottomSheet title="Redeem reward" visible={visible} onClose={onClose}>
      <Surface style={styles.hero} elevation={0}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons
            name={reward.icon}
            size={32}
            color={palette.primary}
          />
        </View>
        <View style={styles.textWrap}>
          <Text variant="titleLarge" style={styles.title}>
            {reward.title}
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            {reward.subtitle}
          </Text>
        </View>
      </Surface>

      <View style={styles.statRow}>
        <View>
          <Text variant="labelMedium" style={styles.label}>
            Required
          </Text>
          <Text variant="headlineSmall" style={styles.value}>
            {reward.pointsCost} pts
          </Text>
        </View>
        <View>
          <Text variant="labelMedium" style={styles.label}>
            Available
          </Text>
          <Text variant="headlineSmall" style={styles.value}>
            {pointsBalance} pts
          </Text>
        </View>
      </View>

      <Text variant="bodyMedium" style={styles.info}>
        {canRedeem
          ? `Confirm to redeem your free 19L refill. ${reward.pointsCost} points will be deducted from your balance automatically.`
          : `Earn ${reward.pointsCost} points to unlock 1 free refill. You need ${reward.pointsCost - pointsBalance} more points.`}
      </Text>

      <Button mode="contained" onPress={onConfirm} disabled={!canRedeem || loading} loading={loading}>
        Confirm redemption
      </Button>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: palette.surfaceMuted,
    borderRadius: radii.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    gap: spacing.md,
  },
  iconWrap: {
    width: 62,
    height: 62,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  textWrap: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: palette.text,
    fontWeight: '800',
  },
  subtitle: {
    color: palette.textMuted,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    color: palette.textMuted,
  },
  value: {
    color: palette.text,
    fontWeight: '800',
  },
  info: {
    color: palette.textMuted,
    lineHeight: 22,
  },
});
