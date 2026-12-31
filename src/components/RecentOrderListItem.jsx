import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, Text } from 'react-native-paper';

import { radii, shadows, spacing } from '../constants/tokens';
import { useAppTheme } from '../theme';
import { canCancelOrder } from '../utils/orderStatus';

const STATUS_LABELS = {
  confirmed: 'Pending',
  in_transit: 'In transit',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export function RecentOrderListItem({ item, onCancel, cancelling = false }) {
  const { colors } = useAppTheme();
  const statusLabel = STATUS_LABELS[item.status] || item.status;
  const showCancel = canCancelOrder(item) && typeof onCancel === 'function';

  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      <View style={styles.row}>
        <View style={styles.leading}>
          <View style={[styles.iconWrap, { backgroundColor: colors.surfaceMuted }]}>
            <MaterialCommunityIcons name="water" size={24} color={colors.primary} />
          </View>
          <View style={styles.textWrap}>
            <Text variant="titleSmall" style={[styles.title, { color: colors.text }]}>
              {item.quantity}x {item.productType}
            </Text>
            <Text variant="bodySmall" style={{ color: colors.textMuted }}>
              {item.date} · {item.eta}
            </Text>
            {item.pointsPending ? (
              <Text variant="labelSmall" style={{ color: colors.textMuted }}>
                Points added on delivery
              </Text>
            ) : null}
          </View>
        </View>
        <Chip
          compact
          style={{
            backgroundColor:
              item.status === 'delivered'
                ? colors.success + '22'
                : item.status === 'cancelled'
                  ? colors.danger + '22'
                  : item.status === 'in_transit'
                    ? colors.primary + '22'
                    : colors.surfaceMuted,
          }}
        >
          {statusLabel}
        </Chip>
      </View>

      {showCancel ? (
        <Button
          mode="outlined"
          icon="close-circle-outline"
          loading={cancelling}
          disabled={cancelling}
          onPress={() => onCancel(item)}
          textColor={colors.danger}
          style={[styles.cancelBtn, { borderColor: colors.danger + '66' }]}
          contentStyle={styles.cancelBtnContent}
        >
          Cancel order
        </Button>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadows.card,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  leading: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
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
  cancelBtn: {
    borderRadius: radii.sm,
  },
  cancelBtnContent: {
    minHeight: 40,
  },
});