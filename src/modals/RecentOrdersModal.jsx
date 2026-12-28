import { ScrollView, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

import { AppBottomSheet } from '../components/AppBottomSheet';
import { RecentOrderListItem } from '../components/RecentOrderListItem';
import { spacing } from '../constants/tokens';
import { useAppTheme } from '../theme';

export function RecentOrdersModal({
  visible,
  orders,
  onClose,
  onCancelOrder,
  cancellingOrderId,
}) {
  const { colors } = useAppTheme();

  return (
    <AppBottomSheet title="Recent orders" visible={visible} onClose={onClose}>
      <Text variant="bodyMedium" style={[styles.subtitle, { color: colors.textMuted }]}>
        Track confirmations, deliveries, and cancel orders before they go out.
      </Text>
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator
        nestedScrollEnabled
      >
        {orders.length === 0 ? (
          <Text variant="bodyMedium" style={{ color: colors.textMuted }}>
            No orders yet. Place a refill to see it here.
          </Text>
        ) : (
          orders.map((item, index) => (
            <RecentOrderListItem
              key={item.id?.toString() ?? `order-${index}`}
              item={item}
              onCancel={onCancelOrder}
              cancelling={cancellingOrderId === item.id}
            />
          ))
        )}
      </ScrollView>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    lineHeight: 22,
  },
  list: {
    maxHeight: 420,
  },
  content: {
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
});