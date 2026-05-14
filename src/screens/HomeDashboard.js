import { useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAtomValue, useSetAtom } from 'jotai';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  IconButton,
  Snackbar,
  Surface,
  Text,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppBottomNav } from '../components/AppBottomNav';
import { PointsBalanceCard } from '../components/PointsBalanceCard';
import { QuickActionCard } from '../components/QuickActionCard';
import { RewardCard } from '../components/RewardCard';
import { SectionTitle } from '../components/SectionTitle';
import { TransactionListItem } from '../components/TransactionListItem';
import { NotificationsModal } from '../modals/NotificationsModal';
import { ProfileModal } from '../modals/ProfileModal';
import { RedeemModal } from '../modals/RedeemModal';
import { ReferralModal } from '../modals/ReferralModal';
import { RewardsModal } from '../modals/RewardsModal';
import { TransactionHistoryModal } from '../modals/TransactionHistoryModal';
import { loyaltyAtom, notificationsAtom, profileAtom, rewardsAtom, transactionsAtom } from '../store/atoms';
import { palette, radii, shadows, spacing } from '../constants/tokens';

export function HomeDashboard() {
  const profile = useAtomValue(profileAtom);
  const loyalty = useAtomValue(loyaltyAtom);
  const rewards = useAtomValue(rewardsAtom);
  const transactions = useAtomValue(transactionsAtom);
  const notifications = useAtomValue(notificationsAtom);
  const setLoyalty = useSetAtom(loyaltyAtom);
  const [activeModal, setActiveModal] = useState('none');
  const [selectedReward, setSelectedReward] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  if (!profile) {
    return null;
  }

  const openRedeem = (reward) => {
    setSelectedReward(reward);
    setActiveModal('redeem');
  };

  const handleRedeemConfirm = () => {
    if (!selectedReward) {
      return;
    }

    setLoyalty((current) => ({
      ...current,
      pointsBalance: Math.max(0, current.pointsBalance - selectedReward.pointsCost),
    }));
    setToastMessage(`${selectedReward.title} redeemed successfully.`);
    setActiveModal('none');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.duration(350)} style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <IconButton
                mode="contained-tonal"
                icon="menu"
                containerColor="#FFFFFF"
                iconColor={palette.text}
                onPress={() => Alert.alert('Menu', 'Drawer navigation can be attached later without changing the dashboard UX.')}
              />
              <View>
                <Text variant="bodyMedium" style={styles.greetingLabel}>
                  Good Morning,
                </Text>
                <Text variant="headlineSmall" style={styles.greetingName}>
                  {profile.name} 👋
                </Text>
              </View>
            </View>

            <View>
              <IconButton
                mode="contained-tonal"
                icon="bell-outline"
                containerColor="#FFFFFF"
                iconColor={palette.text}
                onPress={() => setActiveModal('notifications')}
              />
              {unreadCount ? <View style={styles.notificationDot} /> : null}
            </View>
          </Animated.View>

          <PointsBalanceCard
            points={loyalty.pointsBalance}
            nextTierPoints={loyalty.nextTierPoints}
            monthlyEarned={loyalty.monthlyEarned}
            onHistoryPress={() => setActiveModal('history')}
          />

          <Animated.View entering={FadeInDown.delay(80).duration(360)} style={styles.quickActionsWrap}>
            <QuickActionCard
              icon="qrcode-scan"
              label="Scan QR"
              accent="#EEF1FF"
              onPress={() => setToastMessage(`Scan a plant QR to earn ${loyalty.scanBonus} bonus points.`)}
            />
            <QuickActionCard
              icon="gift-outline"
              label="Redeem"
              accent="#FFF1E8"
              onPress={() => openRedeem(rewards[0])}
            />
            <QuickActionCard
              icon="account-multiple-outline"
              label="Refer"
              accent="#EFFBF4"
              onPress={() => setActiveModal('refer')}
            />
            <QuickActionCard
              icon="history"
              label="History"
              accent="#F5F2FF"
              onPress={() => setActiveModal('history')}
            />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(120).duration(360)}>
            <Surface style={styles.orderCard} elevation={0}>
              <View style={styles.orderHeader}>
                <View style={styles.bottleArtwork}>
                  <MaterialCommunityIcons name="water" size={58} color={palette.primary} />
                </View>
                <View style={styles.orderInfo}>
                  <Text variant="labelMedium" style={styles.orderBadge}>
                    Last Order
                  </Text>
                  <Text variant="headlineSmall" style={styles.orderTitle}>
                    19L Bottle
                  </Text>
                  <Text variant="bodyMedium" style={styles.orderMeta}>
                    {profile.address} • Qty: 1
                  </Text>
                  <Text variant="bodySmall" style={styles.orderMeta}>
                    12 May, 2024 • 10:30 AM
                  </Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={28} color={palette.textMuted} />
              </View>
              <Surface style={styles.refillButton} elevation={0}>
                <MaterialCommunityIcons name="water-sync" size={22} color="#FFFFFF" />
                <View>
                  <Text variant="titleMedium" style={styles.refillTitle}>
                    REFILL NOW
                  </Text>
                  <Text variant="bodySmall" style={styles.refillSubtitle}>
                    One click refill
                  </Text>
                </View>
              </Surface>
            </Surface>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(160).duration(360)}>
            <SectionTitle title="Rewards You Can Redeem" actionLabel="View All" onPressAction={() => setActiveModal('rewards')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {rewards.map((reward) => (
                <RewardCard key={reward.id} item={reward} onPress={() => openRedeem(reward)} />
              ))}
            </ScrollView>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(360)}>
            <Surface style={styles.referralCard} elevation={0}>
              <View style={styles.referralIcon}>
                <MaterialCommunityIcons name="account-group-outline" size={28} color={palette.primary} />
              </View>
              <View style={styles.referralText}>
                <Text variant="titleMedium" style={styles.referralTitle}>
                  Refer & Earn
                </Text>
                <Text variant="bodyMedium" style={styles.referralSubtitle}>
                  Refer a friend and earn 50 points when they place their first order.
                </Text>
              </View>
              <View style={styles.codePill}>
                <Text variant="labelLarge" style={styles.codeLabel}>
                  {profile.referralCode}
                </Text>
              </View>
            </Surface>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(240).duration(360)}>
            <SectionTitle title="Recent Orders" actionLabel="View All" onPressAction={() => setActiveModal('history')} />
            <View style={styles.transactionsList}>
              {transactions.slice(0, 2).map((item) => (
                <TransactionListItem key={item.id} item={item} />
              ))}
            </View>
          </Animated.View>

          <AppBottomNav
            items={[
              { key: 'home', label: 'Home', icon: 'home-variant', active: true },
              { key: 'rewards', label: 'Rewards', icon: 'gift-outline' },
              { key: 'refill', label: 'Refill', icon: 'water-opacity', accent: true },
              { key: 'refer', label: 'Refer', icon: 'account-multiple-outline' },
              { key: 'profile', label: 'Profile', icon: 'account-outline' },
            ]}
            onSelect={(key) => {
              if (key === 'home') {
                return;
              }
              if (key === 'refill') {
                setToastMessage('Refill CTA is ready to connect to plant ordering APIs.');
                return;
              }
              if (key === 'rewards') {
                setActiveModal('rewards');
                return;
              }
              if (key === 'refer') {
                setActiveModal('refer');
                return;
              }
              setActiveModal('profile');
            }}
          />
        </ScrollView>

        <RewardsModal
          visible={activeModal === 'rewards'}
          rewards={rewards}
          onClose={() => setActiveModal('none')}
          onRedeem={openRedeem}
        />
        <RedeemModal
          visible={activeModal === 'redeem'}
          reward={selectedReward}
          pointsBalance={loyalty.pointsBalance}
          onClose={() => setActiveModal('none')}
          onConfirm={handleRedeemConfirm}
        />
        <ReferralModal
          visible={activeModal === 'refer'}
          code={profile.referralCode}
          onClose={() => setActiveModal('none')}
          onCopied={() => setToastMessage('Referral code copied to clipboard.')}
        />
        <TransactionHistoryModal
          visible={activeModal === 'history'}
          transactions={transactions}
          onClose={() => setActiveModal('none')}
        />
        <ProfileModal visible={activeModal === 'profile'} onClose={() => setActiveModal('none')} />
        <NotificationsModal
          visible={activeModal === 'notifications'}
          notifications={notifications}
          onClose={() => setActiveModal('none')}
        />

        <Snackbar
          visible={Boolean(toastMessage)}
          onDismiss={() => setToastMessage('')}
          duration={2500}
        >
          {toastMessage}
        </Snackbar>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  greetingLabel: {
    color: palette.textMuted,
  },
  greetingName: {
    color: palette.text,
    fontWeight: '800',
  },
  notificationDot: {
    position: 'absolute',
    top: 14,
    right: 12,
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: palette.primary,
  },
  quickActionsWrap: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.lg,
    ...shadows.card,
  },
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  bottleArtwork: {
    width: 76,
    height: 104,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF1FF',
  },
  orderInfo: {
    flex: 1,
    gap: 6,
  },
  orderBadge: {
    alignSelf: 'flex-start',
    color: palette.primary,
    backgroundColor: '#EEF1FF',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  orderTitle: {
    color: palette.text,
    fontWeight: '800',
  },
  orderMeta: {
    color: palette.textMuted,
  },
  refillButton: {
    borderRadius: radii.md,
    backgroundColor: palette.primary,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  refillTitle: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  refillSubtitle: {
    color: 'rgba(255,255,255,0.84)',
  },
  referralCard: {
    backgroundColor: '#EEF0FF',
    borderRadius: radii.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    ...shadows.card,
  },
  referralIcon: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  referralText: {
    flex: 1,
    gap: 4,
  },
  referralTitle: {
    color: palette.primary,
    fontWeight: '700',
  },
  referralSubtitle: {
    color: palette.textMuted,
    lineHeight: 21,
  },
  codePill: {
    backgroundColor: '#FFFFFF',
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  codeLabel: {
    color: palette.primary,
    fontWeight: '800',
  },
  transactionsList: {
    gap: spacing.md,
  },
});
