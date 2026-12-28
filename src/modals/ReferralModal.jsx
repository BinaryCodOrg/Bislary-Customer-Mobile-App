import { useCallback, useEffect, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Surface, Text } from 'react-native-paper';

import { AppBottomSheet } from '../components/AppBottomSheet';
import { referralApi } from '../services/referralApi';
import { palette, radii, spacing } from '../constants/tokens';

export function ReferralModal({
  visible,
  code,
  onClose,
  onCopied,
}) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    try {
      const data = await referralApi.getMyReferrals();
      setSummary(data);
    } catch {
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      loadSummary();
    }
  }, [visible, loadSummary]);

  const copyCode = async () => {
    await Share.share({
      message: `Join HydraLink with my referral code ${code}. Open the app → Scan QR → link the code before your first order.`,
    });
    onCopied();
  };

  const displayCode = summary?.referralCode || code;
  const asReferrer = summary?.asReferrer;
  const asReferred = summary?.asReferred;

  return (
    <AppBottomSheet title="Refer and earn" visible={visible} onClose={onClose}>
      <Text variant="bodyMedium" style={styles.description}>
        Share your code. When a friend links it and their first order is delivered,
        you each earn 50 points. Codes must be linked before their first order.
      </Text>

      <Surface style={styles.codeCard} elevation={0}>
        <View>
          <Text variant="labelMedium" style={styles.label}>
            Your referral code
          </Text>
          <Text variant="headlineSmall" style={styles.code}>
            {displayCode}
          </Text>
        </View>
        <Button mode="outlined" onPress={copyCode} icon="content-copy">
          Share
        </Button>
      </Surface>

      {loading ? (
        <ActivityIndicator style={styles.loader} color={palette.primary} />
      ) : asReferrer ? (
        <Surface style={styles.statsCard} elevation={0}>
          <Text variant="titleSmall" style={styles.statsTitle}>
            Your referrals
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text variant="headlineSmall" style={styles.statValue}>
                {asReferrer.totalLinked}
              </Text>
              <Text variant="labelSmall" style={styles.statLabel}>
                Friends linked
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text variant="headlineSmall" style={styles.statValue}>
                {asReferrer.orderedCount}
              </Text>
              <Text variant="labelSmall" style={styles.statLabel}>
                Ordered in app
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text variant="headlineSmall" style={styles.statValue}>
                {asReferrer.totalPointsEarned}
              </Text>
              <Text variant="labelSmall" style={styles.statLabel}>
                Points earned
              </Text>
            </View>
          </View>
          {asReferrer.pendingCount > 0 ? (
            <Text variant="bodySmall" style={styles.pendingHint}>
              {asReferrer.pendingCount} friend
              {asReferrer.pendingCount > 1 ? 's' : ''} linked — waiting for first delivery
            </Text>
          ) : null}
        </Surface>
      ) : null}

      {asReferred?.linked ? (
        <Surface style={styles.referredCard} elevation={0}>
          <Text variant="titleSmall" style={styles.statsTitle}>
            You were referred
          </Text>
          <Text variant="bodyMedium" style={styles.stepText}>
            Code: <Text style={styles.boldCode}>{asReferred.referralCode}</Text>
            {asReferred.referrerName ? ` · ${asReferred.referrerName}` : ''}
          </Text>
          <Text variant="bodySmall" style={styles.referredMeta}>
            {asReferred.hasOrdered
              ? 'Your first delivered order completed this referral.'
              : 'Place and receive your first order to earn 50 referral points for you and your friend.'}
          </Text>
        </Surface>
      ) : null}

      <View style={styles.steps}>
        <View style={styles.step}>
          <MaterialCommunityIcons name="send-outline" size={20} color={palette.primary} />
          <Text variant="bodyMedium" style={styles.stepText}>
            Friend scans or enters your code
          </Text>
        </View>
        <View style={styles.step}>
          <MaterialCommunityIcons name="cart-outline" size={20} color={palette.primary} />
          <Text variant="bodyMedium" style={styles.stepText}>
            Their first order is delivered
          </Text>
        </View>
        <View style={styles.step}>
          <MaterialCommunityIcons name="gift-outline" size={20} color={palette.primary} />
          <Text variant="bodyMedium" style={styles.stepText}>
            You each receive 50 points (one time per friend)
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
  loader: {
    marginVertical: spacing.md,
  },
  statsCard: {
    backgroundColor: palette.surfaceMuted,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  referredCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: '#E3E6F5',
  },
  statsTitle: {
    color: palette.text,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    color: palette.primary,
    fontWeight: '800',
  },
  statLabel: {
    color: palette.textMuted,
    textAlign: 'center',
  },
  pendingHint: {
    color: palette.textMuted,
    lineHeight: 20,
  },
  boldCode: {
    fontWeight: '700',
    color: palette.primary,
  },
  referredMeta: {
    color: palette.textMuted,
    lineHeight: 20,
  },
  steps: {
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepText: {
    color: palette.text,
    flex: 1,
  },
});