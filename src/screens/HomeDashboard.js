import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAtom } from "jotai";
import { useMemo, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Button,
  Dialog,
  IconButton,
  Portal,
  Snackbar,
  Surface,
  Text,
  TextInput,
  TouchableRipple,
} from "react-native-paper";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import ShopLocationCard from "@/components/ShopLocationCard";
import { ScanQR } from "@/modals/ScanQR";
import { AppBottomNav } from "../components/AppBottomNav";
import { PointsBalanceCard } from "../components/PointsBalanceCard";
import { QuickActionCard } from "../components/QuickActionCard";
import { RewardCard } from "../components/RewardCard";
import { SectionTitle } from "../components/SectionTitle";
import { TransactionListItem } from "../components/TransactionListItem";
import { palette, radii, shadows, spacing } from "../constants/tokens";
import { NewBottleOrderModal } from "../modals/NewBottleOrderModal";
import { NotificationsModal } from "../modals/NotificationsModal";
import { ProfileModal } from "../modals/ProfileModal";
import { RedeemModal } from "../modals/RedeemModal";
import { ReferralModal } from "../modals/ReferralModal";
import { RewardsModal } from "../modals/RewardsModal";
import { TransactionHistoryModal } from "../modals/TransactionHistoryModal";
import { orderApi } from "../services/orderApi";
import { rewardsApi } from "../services/rewardsApi";
import { transactionApi } from "../services/transactionApi";
import { userApi } from "../services/userApi";
import {
  loyaltyAtom,
  notificationsAtom,
  profileAtom,
  rewardsAtom,
  transactionsAtom,
} from "../store/atoms";

export function HomeDashboard() {
  const [profile, setProfile] = useAtom(profileAtom);
  const [loyalty, setLoyalty] = useAtom(loyaltyAtom);
  const [rewards, setRewards] = useAtom(rewardsAtom);
  const [transactions, setTransactions] = useAtom(transactionsAtom);
  const [notifications, setNotifications] = useAtom(notificationsAtom);

  const [activeModal, setActiveModal] = useState("none");
  const [selectedReward, setSelectedReward] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [actionLoading, setActionLoading] = useState(false);

  // 1. Add state inside your component
  const [snackbar, setSnackbar] = useState({
    visible: false,
    message: "",
    error: false,
  });
  // Inside your Component:
  const [isProfileModalVisible, setProfileModalVisible] = useState(false);
  const [tempProfile, setTempProfile] = useState({
    name: profile?.name || "",
    address: profile?.address || "",
  });

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  if (!profile) {
    return null;
  }

  const openRedeem = (reward) => {
    setSelectedReward(reward);
    setActiveModal("redeem");
  };

  const decrementQuantity = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const incrementQuantity = () => {
    setQuantity((current) => current + 1);
  };

  const openNewBottleOrder = () => {
    setActiveModal("newBottleOrder");
  };

  const handleScanBonus = async () => {
    setActiveModal("scan");
  };

  const refreshActivityData = async () => {
    const [nextLoyalty, nextTransactions, nextNotifications, nextRewards] =
      await Promise.all([
        userApi.getLoyaltySummary(),
        transactionApi.getTransactions(),
        userApi.getNotifications(),
        rewardsApi.getRewards(),
      ]);

    setLoyalty(nextLoyalty);
    setTransactions(nextTransactions);
    setNotifications(nextNotifications);
    setRewards(nextRewards);
  };

  const handleBottleOrderConfirm = async () => {
    try {
      setActionLoading(true);
      const response = await orderApi.createBottleOrder({
        quantity,
        address: profile.address,
        orderType: "new",
      });
      await refreshActivityData();
      setToastMessage(response.message || "Bottle order created successfully.");
      setActiveModal("none");
    } catch (error) {
      setToastMessage(
        error.response?.data?.message || "Unable to create bottle order.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleRedeemConfirm = async () => {
    if (!selectedReward) {
      return;
    }

    try {
      setActionLoading(true);
      const response = await rewardsApi.redeemReward(selectedReward.id);
      await refreshActivityData();
      setToastMessage(response.message || `${selectedReward.title} redeemed.`);
      setActiveModal("none");
    } catch (error) {
      setToastMessage(
        error.response?.data?.message || "Unable to redeem this reward.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Check if critical fields exist
  const isProfileComplete = (userProfile) => {
    return Boolean(userProfile?.name && userProfile?.address);
  };

  // Unified Press Handler
  const handleRefillPress = () => {
    if (isProfileComplete(profile)) {
      executeOrder();
    } else {
      setProfileModalVisible(true);
    }
  };

  const executeOrder = async () => {
    try {
      const orderPlaced = await orderApi.createBottleOrder({
        quantity,
        address: profile.address,
        orderType: "refill",
      });

      console.log(orderPlaced);

      if (orderPlaced.success) {
        // 1. Update Loyalty Summary
        if (orderPlaced.loyalty) {
          setLoyalty(orderPlaced.loyalty);
        }

        // 2. Prepend new transaction to the top of the list
        if (orderPlaced.transaction) {
          setTransactions((prev) => [orderPlaced.transaction, ...(prev || [])]);
        }

        // 3. Prepend new notification to the top of the list
        if (orderPlaced.notification) {
          setNotifications((prev) => [
            orderPlaced.notification,
            ...(prev || []),
          ]);
        }

        setToastMessage("🎉 Order placed successfully!");
      }
    } catch (error) {
      console.error("Order placement failed:", error);
      setToastMessage("🚨 Failed to place order. Please try again.");
    }
  };

  const handleSaveProfileAndOrder = async () => {
    try {
      let payload = {
        ...profile,
        ...tempProfile,
      };
      // console.log("---------------", payload, "------------------");
      // 1. Update Profile API
      const updatedProfile = await userApi.updateProfile(payload);

      setProfile(updatedProfile.profile); // Update global state/atom

      // 2. Close Modal & Execute Order
      setProfileModalVisible(false);
      await executeOrder();
    } catch (error) {
      console.error("Failed to update profile & order:", error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container}>
        <ScrollView
          key="dashboard-scroll"
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            entering={FadeInDown.duration(350)}
            style={styles.headerRow}
          >
            <View style={styles.headerLeft}>
              {/* <IconButton
                mode="contained-tonal"
                icon="menu"
                containerColor="#FFFFFF"
                iconColor={palette.text}
                onPress={() =>
                  Alert.alert(
                    "Menu",
                    "Drawer navigation can be attached later without changing the dashboard UX.",
                  )
                }
              /> */}
              <View>
                <Text variant="bodyMedium" style={styles.greetingLabel}>
                  Good Morning,
                </Text>
                <Text variant="headlineSmall" style={styles.greetingName}>
                  {profile.name || "Hello, User"} 👋
                </Text>
              </View>
            </View>

            <View>
              <IconButton
                mode="contained-tonal"
                icon="bell-outline"
                containerColor="#FFFFFF"
                iconColor={palette.text}
                onPress={() => setActiveModal("notifications")}
              />
              {unreadCount ? <View style={styles.notificationDot} /> : null}
            </View>
          </Animated.View>

          <PointsBalanceCard
            points={loyalty.pointsBalance}
            nextTierPoints={loyalty.nextTierPoints}
            monthlyEarned={loyalty.monthlyEarned}
            onHistoryPress={() => setActiveModal("history")}
          />

          <Animated.View entering={FadeInDown.delay(120).duration(360)}>
            <Surface style={styles.orderCard} elevation={0}>
              <View style={styles.orderHeader}>
                <View style={styles.bottleArtwork}>
                  {/* <MaterialCommunityIcons
                    name="bottle-wine-outline"
                    size={58}
                    color={palette.primary}
                  /> */}
                  <Image
                    source={require("../../assets/Product-images/Bottle (1).png")}
                    style={styles.bottleImage}
                  />
                </View>
                <View style={styles.orderInfo}>
                  <Text variant="labelMedium" style={styles.orderBadge}>
                    Most Popular
                  </Text>
                  <Text variant="headlineSmall" style={styles.orderTitle}>
                    19L Bottle Refill
                  </Text>

                  <Text variant="bodyMedium" style={styles.orderMeta}>
                    {profile.address} •
                  </Text>
                  <View style={styles.quantityRow}>
                    <Text variant="bodyMedium" style={styles.orderMeta}>
                      Qty:
                    </Text>
                    <View style={styles.quantityControl}>
                      <TouchableOpacity
                        onPress={decrementQuantity}
                        style={{
                          ...styles.quantityButton,
                          borderBottomLeftRadius: radii.sm,
                          borderTopLeftRadius: radii.sm,
                        }}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityLabel="Decrease quantity"
                      >
                        <MaterialCommunityIcons
                          name="minus"
                          size={22}
                          color={palette.primary}
                        />
                      </TouchableOpacity>
                      <Text variant="titleMedium" style={styles.quantityValue}>
                        {quantity}
                      </Text>
                      <TouchableOpacity
                        onPress={incrementQuantity}
                        style={{
                          ...styles.quantityButton,
                          borderBottomRightRadius: radii.sm,
                          borderTopRightRadius: radii.sm,
                        }}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityLabel="Increase quantity"
                      >
                        <MaterialCommunityIcons
                          name="plus"
                          size={22}
                          color={palette.primary}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <Text variant="bodySmall" style={styles.orderMeta}>
                    12 May, 2024 • 10:30 AM
                  </Text>
                </View>
              </View>
              {/* Touchable Wrapper around Surface */}
              <TouchableOpacity onPress={handleRefillPress} activeOpacity={0.8}>
                <Surface style={styles.refillButton} elevation={0}>
                  <MaterialCommunityIcons
                    name="water-sync"
                    size={35}
                    color="#FFFFFF"
                  />
                  <View>
                    <Text variant="titleMedium" style={styles.refillTitle}>
                      REFILL NOW
                    </Text>
                    <Text variant="bodySmall" style={styles.refillSubtitle}>
                      One click refill
                    </Text>
                  </View>
                </Surface>
              </TouchableOpacity>
            </Surface>
          </Animated.View>

          {/* Profile Details Dialog (React Native Paper) */}
          <Portal>
            <Dialog
              visible={isProfileModalVisible}
              onDismiss={() => setProfileModalVisible(false)}
              style={{ borderRadius: 15, backgroundColor: "#FFFFFF" }}
            >
              <Dialog.Title>Complete Your Profile</Dialog.Title>
              <Dialog.Content>
                <Text variant="bodyMedium" style={{ marginBottom: 12 }}>
                  Please provide your delivery details to proceed with the
                  refill.
                </Text>
                <TextInput
                  label="Full Name"
                  value={tempProfile.name}
                  onChangeText={(text) =>
                    setTempProfile((prev) => ({ ...prev, name: text }))
                  }
                  mode="outlined"
                  style={{ marginBottom: 10 }}
                />
                <TextInput
                  label="Delivery Address"
                  value={tempProfile.address}
                  onChangeText={(text) =>
                    setTempProfile((prev) => ({ ...prev, address: text }))
                  }
                  mode="outlined"
                  multiline
                />
              </Dialog.Content>
              <Dialog.Actions>
                <Button onPress={() => setProfileModalVisible(false)}>
                  Cancel
                </Button>
                <Button
                  mode="contained"
                  onPress={handleSaveProfileAndOrder}
                  disabled={!tempProfile.name || !tempProfile.address}
                  style={{ borderRadius: 15 }}
                >
                  Save & Order
                </Button>
              </Dialog.Actions>
            </Dialog>
          </Portal>

          <Animated.View
            entering={FadeInDown.delay(80).duration(360)}
            style={styles.quickActionsWrap}
          >
            <QuickActionCard
              key="quick-scan"
              icon="qrcode-scan"
              label="Scan QR"
              accent="#EEF1FF"
              onPress={() => setActiveModal("scanQR")}
            />
            <QuickActionCard
              key="quick-redeem"
              icon="gift-outline"
              label="Redeem"
              accent="#FFF1E8"
              onPress={() => openRedeem(rewards[0])}
            />
            <QuickActionCard
              key="quick-refer"
              icon="account-multiple-outline"
              label="Refer"
              accent="#EFFBF4"
              onPress={() => setActiveModal("refer")}
            />
            <QuickActionCard
              key="quick-history"
              icon="history"
              label="History"
              accent="#F5F2FF"
              onPress={() => setActiveModal("history")}
            />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(160).duration(360)}>
            <SectionTitle
              title="Rewards You Can Redeem"
              actionLabel="View All"
              onPressAction={() => setActiveModal("rewards")}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {rewards.map((reward, index) => (
                <RewardCard
                  key={reward.id?.toString() ?? `reward-${index}`}
                  item={reward}
                  onPress={() => openRedeem(reward)}
                />
              ))}
            </ScrollView>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(360)}>
            <Surface style={styles.referralCard} elevation={0}>
              <View style={styles.referralIcon}>
                <MaterialCommunityIcons
                  name="account-group-outline"
                  size={28}
                  color={palette.primary}
                />
              </View>
              <View style={styles.referralText}>
                <Text variant="titleMedium" style={styles.referralTitle}>
                  Refer & Earn
                </Text>
                <Text variant="bodyMedium" style={styles.referralSubtitle}>
                  Refer a friend and earn 50 points when they place their first
                  order.
                </Text>
              </View>
              <TouchableRipple
                onPress={() => setActiveModal("refer")}
                borderless
              >
                <IconButton
                  icon="share-variant-outline"
                  size={22}
                  iconColor={palette.textMuted}
                />
              </TouchableRipple>
            </Surface>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(240).duration(360)}>
            <SectionTitle
              title="Recent Orders"
              actionLabel="View All"
              onPressAction={() => setActiveModal("history")}
            />
            <View style={styles.transactionsList}>
              {transactions.slice(0, 2).map((item, index) => (
                <TransactionListItem
                  key={item.id?.toString() ?? `transaction-${index}`}
                  item={item}
                />
              ))}
            </View>
          </Animated.View>

          <ShopLocationCard />
        </ScrollView>
        <AppBottomNav
          key="dashboard-nav"
          items={[
            { key: "home", label: "Home", icon: "home-variant", active: true },
            { key: "rewards", label: "Rewards", icon: "gift-outline" },
            {
              key: "refill",
              label: "Refill",
              icon: "water-plus",
              accent: true,
            },
            { key: "refer", label: "Refer", icon: "account-multiple-outline" },
            { key: "profile", label: "Profile", icon: "account-outline" },
          ]}
          onSelect={(key) => {
            if (key === "home") {
              return;
            }
            if (key === "refill") {
              openNewBottleOrder();
              return;
            }
            if (key === "rewards") {
              setActiveModal("rewards");
              return;
            }
            if (key === "refer") {
              setActiveModal("refer");
              return;
            }
            setActiveModal("profile");
          }}
        />
        <ScanQR
          key="modal-scan"
          visible={activeModal === "scanQR"}
          onClose={() => setActiveModal("")}
          referralCode={profile.referralCode}
          onRegisterReferral={(scannedCode) => {
            console.log("Registering referral:", scannedCode);
            // Trigger API call to register the referral on your backend
          }}
        />

        <RewardsModal
          key="modal-rewards"
          visible={activeModal === "rewards"}
          rewards={rewards}
          onClose={() => setActiveModal("none")}
          onRedeem={openRedeem}
        />

        <NewBottleOrderModal
          key="modal-new-bottle"
          visible={activeModal === "newBottleOrder"}
          quantity={quantity}
          onDecrease={decrementQuantity}
          onIncrease={incrementQuantity}
          onClose={() => setActiveModal("none")}
          onConfirm={handleBottleOrderConfirm}
          loading={actionLoading}
        />
        <RedeemModal
          key="modal-redeem"
          visible={activeModal === "redeem"}
          reward={selectedReward}
          pointsBalance={loyalty.pointsBalance}
          onClose={() => setActiveModal("none")}
          onConfirm={handleRedeemConfirm}
          loading={actionLoading}
        />
        <ReferralModal
          key="modal-referral"
          visible={activeModal === "refer"}
          code={profile.referralCode}
          onClose={() => setActiveModal("none")}
          onCopied={() => setToastMessage("Referral code copied to clipboard.")}
        />
        <TransactionHistoryModal
          key="modal-history"
          visible={activeModal === "history"}
          transactions={transactions}
          onClose={() => setActiveModal("none")}
        />
        <ProfileModal
          key="modal-profile"
          visible={activeModal === "profile"}
          onClose={() => setActiveModal("none")}
        />
        <NotificationsModal
          key="modal-notifications"
          visible={activeModal === "notifications"}
          notifications={notifications}
          onClose={() => setActiveModal("none")}
        />

        <Snackbar
          key="dashboard-snackbar"
          visible={Boolean(toastMessage)}
          onDismiss={() => setToastMessage("")}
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
  iconButton: {
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 5,
    paddingRight: 5,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  greetingLabel: {
    color: palette.textMuted,
  },
  greetingName: {
    color: palette.text,
    fontWeight: "800",
  },
  notificationDot: {
    position: "absolute",
    top: 14,
    right: 12,
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: palette.primary,
  },
  quickActionsWrap: {
    flexDirection: "row",
    gap: spacing.sm,
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.lg,
    ...shadows.card,
  },
  orderHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  bottleArtwork: {
    width: 100,
    height: 110,
    borderRadius: radii.lg,
    alignItems: "center",
    justifyContent: "center",
    // backgroundColor: "#EEF1FF",
  },
  orderInfo: {
    flex: 1,
    gap: 6,
  },
  orderBadge: {
    alignSelf: "flex-start",
    color: palette.primary,
    backgroundColor: "#EEF1FF",
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    overflow: "hidden",
  },
  orderTitle: {
    color: palette.text,
    fontWeight: "800",
  },
  orderMeta: {
    color: palette.textMuted,
  },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "start",
    gap: spacing.sm,
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityButton: {
    width: 26,
    height: 26,
    backgroundColor: "#EEF1FF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#EEF1FF",
  },
  quantityValue: {
    minWidth: 40,
    textAlign: "center",
    color: palette.text,
    fontWeight: "700",
    borderColor: "#EEF1FF",
    borderWidth: 1,
  },
  refillButton: {
    borderRadius: radii.md,
    backgroundColor: palette.primary,
    paddingVertical: spacing.md,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  refillTitle: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  refillSubtitle: {
    color: "rgba(255,255,255,0.84)",
  },
  referralCard: {
    backgroundColor: "#EEF0FF",
    borderRadius: radii.lg,
    padding: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    ...shadows.card,
  },
  referralIcon: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  referralText: {
    flex: 1,
    gap: 4,
  },
  referralTitle: {
    color: palette.primary,
    fontWeight: "700",
  },
  referralSubtitle: {
    color: palette.textMuted,
    lineHeight: 21,
  },
  codePill: {
    backgroundColor: "#EEF0FF",
    borderRadius: radii.md,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  codeLabel: {
    color: palette.primary,
    fontWeight: "800",
  },
  transactionsList: {
    gap: spacing.md,
  },
  bottleImage: {
    width: 100,
    height: 110,
    borderRadius: radii.lg,
    alignItems: "center",
    justifyContent: "center",
    // backgroundColor: "#EEF1FF",
  },
});
