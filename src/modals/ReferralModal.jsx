import { Share, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, Surface, Text } from 'react-native-paper';

import { AppBottomSheet } from '../components/AppBottomSheet';
import { palette, radii, spacing } from '../constants/tokens';

export function ReferralModal({
  visible,
  code,
  onClose,
  onCopied,
}) {
  const copyCode = async () => {
    await Share.share({
      message: `Join Bislary Rewards with my referral code ${code} and unlock bonus loyalty points on your first order.`,
    });
    onCopied();
  };

  return (
    <AppBottomSheet title="Refer and earn" visible={visible} onClose={onClose}>
      <Text variant="bodyMedium" style={styles.description}>
        Invite a friend to their first bottle order and both of you can unlock extra loyalty points.
      </Text>
      <Surface style={styles.codeCard} elevation={0}>
        <View>
          <Text variant="labelMedium" style={styles.label}>
            Your referral code
          </Text>
          <Text variant="headlineSmall" style={styles.code}>
            {code}
          </Text>
        </View>
        <Button mode="outlined" onPress={copyCode} icon="content-copy">
          Copy
        </Button>
      </Surface>
      <View style={styles.steps}>
        <View style={styles.step}>
          <MaterialCommunityIcons name="send-outline" size={20} color={palette.primary} />
          <Text variant="bodyMedium" style={styles.stepText}>
            Share your referral code
          </Text>
        </View>
        <View style={styles.step}>
          <MaterialCommunityIcons name="account-check-outline" size={20} color={palette.primary} />
          <Text variant="bodyMedium" style={styles.stepText}>
            Friend places first order
          </Text>
        </View>
        <View style={styles.step}>
          <MaterialCommunityIcons name="gift-outline" size={20} color={palette.primary} />
          <Text variant="bodyMedium" style={styles.stepText}>
            Earn 50 bonus points automatically
          </Text>
        </View>
      </View>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  description: {
    color: palette.textMuted,
    lineHeight: 22,
  },
  codeCard: {
    backgroundColor: palette.surfaceMuted,
    borderRadius: radii.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  label: {
    color: palette.textMuted,
  },
  code: {
    color: palette.primary,
    fontWeight: '800',
    marginTop: 4,
  },
  steps: {
    gap: spacing.md,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepText: {
    color: palette.text,
  },
});
