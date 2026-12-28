import { ScrollView, StyleSheet } from "react-native";
import { Text } from "react-native-paper";

import { AppBottomSheet } from "../components/AppBottomSheet";
import { TransactionListItem } from "../components/TransactionListItem";
import { spacing } from "../constants/tokens";
import { useAppTheme } from "../theme";

export function TransactionHistoryModal({ visible, transactions, onClose }) {
  const { colors } = useAppTheme();

  return (
    <AppBottomSheet
      title="Transaction history"
      visible={visible}
      onClose={onClose}
    >
      <Text variant="bodyMedium" style={[styles.subtitle, { color: colors.textMuted }]}>
        A complete view of earned points, redemptions, and recent delivery
        activity.
      </Text>
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator
        nestedScrollEnabled
      >
        {transactions.map((item) => (
          <TransactionListItem key={item.id} item={item} />
        ))}
      </ScrollView>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    lineHeight: 22,
  },
  list: {
    maxHeight: 400,
  },
  content: {
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
});
