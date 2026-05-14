import { ScrollView, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, Text } from 'react-native-paper';

import { AppBottomSheet } from '../components/AppBottomSheet';
import { RewardCard } from '../components/RewardCard';
import { palette, spacing } from '../constants/tokens';

export function RewardsModal({
  visible,
  rewards,
  onClose,
  onRedeem,
}) {
  return (
    <AppBottomSheet title="Rewards catalog" visible={visible} onClose={onClose}>
      <Text variant="bodyMedium" style={styles.subtitle}>
        Redeem curated loyalty rewards designed for your regular water deliveries and refills.
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {rewards.map((reward) => (
          <RewardCard key={reward.id} item={reward} onPress={() => onRedeem(reward)} />
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <MaterialCommunityIcons name="star-four-points-outline" size={18} color={palette.primary} />
        <Text variant="bodySmall" style={styles.footerText}>
          New partner rewards can be added without changing the screen flow.
        </Text>
      </View>
      <Button mode="contained" onPress={onClose}>
        Close
      </Button>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    color: palette.textMuted,
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  footerText: {
    flex: 1,
    color: palette.textMuted,
  },
});
