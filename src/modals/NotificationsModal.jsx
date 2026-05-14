import { ScrollView, StyleSheet, View } from 'react-native';
import { Badge, Surface, Text } from 'react-native-paper';

import { AppBottomSheet } from '../components/AppBottomSheet';
import { palette, radii, spacing } from '../constants/tokens';

export function NotificationsModal({
  visible,
  notifications,
  onClose,
}) {
  return (
    <AppBottomSheet title="Notifications" visible={visible} onClose={onClose}>
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {notifications.map((item) => (
          <Surface key={item.id} style={styles.card} elevation={0}>
            <View style={styles.header}>
              <Text variant="titleSmall" style={styles.title}>
                {item.title}
              </Text>
              {!item.read ? <Badge size={8} style={styles.badge} /> : null}
            </View>
            <Text variant="bodyMedium" style={styles.body}>
              {item.body}
            </Text>
            <Text variant="labelSmall" style={styles.time}>
              {item.time}
            </Text>
          </Surface>
        ))}
      </ScrollView>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  card: {
    backgroundColor: palette.surfaceMuted,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.xs,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    color: palette.text,
    fontWeight: '700',
  },
  badge: {
    backgroundColor: palette.primary,
  },
  body: {
    color: palette.textMuted,
    lineHeight: 22,
  },
  time: {
    color: palette.primary,
  },
});
