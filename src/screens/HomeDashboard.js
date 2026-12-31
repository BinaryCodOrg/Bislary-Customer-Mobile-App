import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAtom } from "jotai";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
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

import { ScanQR } from "../modals/ScanQR";
import { DeliveryAddressForm } from "../components/DeliveryAddressForm";
import { ReferralLinkedCelebration } from "../components/ReferralLinkedCelebration";
import { AppBottomNav } from "../components/AppBottomNav";
import {
  buildFormattedAddress,
  getDeliveryCoordinates,
  isDeliveryProfileComplete,
  parseDeliveryFromAddress,
  validateDeliveryAddress,
} from "../utils/deliveryAddress";
import { PointsBalanceCard } from "../components/PointsBalanceCard";
import { QuickActionCard } from "../components/QuickActionCard";
import { RewardCard } from "../components/RewardCard";
import { SectionTitle } from "../components/SectionTitle";
import { RecentOrderListItem } from "../components/RecentOrderListItem";
import { TransactionListItem } from "../components/TransactionListItem";
import { radii, shadows, spacing } from "../constants/tokens";
import { useAppTheme } from "../theme";
import { formatApiErrorMessage } from "../utils/apiErrors";
import { extractProfileFromUpdateResponse } from "../utils/profileResponse";
import { NewBottleOrderModal } from "../modals/NewBottleOrderModal";
import { NotificationsModal } from "../modals/NotificationsModal";
import { ProfileModal } from "../modals/ProfileModal";
import { RedeemModal } from "../modals/RedeemModal";
import { ReferralModal } from "../modals/ReferralModal";
import { RewardsModal } from "../modals/RewardsModal";
import { RecentOrdersModal } from "../modals/RecentOrdersModal";
import { TransactionHistoryModal } from "../modals/TransactionHistoryModal";
import { formatRs, pricingApi } from "../services/pricingApi";
import { orderApi } from "../services/orderApi";
import { referralApi } from "../services/referralApi";
import { rewardsApi } from "../services/rewardsApi";
import { transactionApi } from "../services/transactionApi";
import {
  composeProfileAfterDeliverySave,
  loadDeliveryProfileCache,
  mergeDeliveryProfile,
  saveDeliveryProfileCache,
} from "../services/deliveryProfileStorage";
import { userApi } from "../services/userApi";
import {
  addPushNotificationListeners,
  registerForPushNotificationsAsync,
} from "../services/pushNotifications";
import { useCustomerActivitySync } from "../hooks/useCustomerActivitySync";
import {
  loadNotificationsViewedAt,
  mergeNotificationsFromServer,
  saveNotificationsViewedAt,
} from "../utils/notificationInbox";
import {
  authAtom,
  loyaltyAtom,
  notificationsAtom,
  profileAtom,
  recentOrdersAtom,
  rewardsAtom,
  transactionsAtom,
} from "../store/atoms";

export function HomeDashboard() {
  const { colors, quickActionAccents } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [auth] = useAtom(authAtom);
  const [profile, setProfile] = useAtom(profileAtom);
  const [loyalty, setLoyalty] = useAtom(loyaltyAtom);
  const [rewards, setRewards] = useAtom(rewardsAtom);
  const [transactions, setTransactions] = useAtom(transactionsAtom);
  const [notifications, setNotifications] = useAtom(notificationsAtom);
  const [recentOrders, setRecentOrders] = useAtom(recentOrdersAtom);
  const notificationsViewedAtRef = useRef(0);

  useEffect(() => {
    void loadNotificationsViewedAt().then((viewedAt) => {
      notificationsViewedAtRef.current = viewedAt;
    });
  }, []);

  const syncCustomerActivity = useCustomerActivitySync(
    setRecentOrders,
    setNotifications,
    setLoyalty,
    setTransactions,
    notificationsViewedAtRef,
  );

  useEffect(() => {
    void registerForPushNotificationsAsync();
    return addPushNotificationListeners(() => {
      void syncCustomerActivity();
    });
  }, [syncCustomerActivity]);

  const [activeModal, setActiveModal] = useState("none");
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [selectedReward, setSelectedReward] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [actionLoading, setActionLoading] = useState(false);
  const [celebration, setCelebration] = useState({
    visible: false,
    title: "",
    message: "",
  });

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
    societyId: profile?.deliverySociety || "",
    addressLine: profile?.addressLine || "",
    latitude: profile?.latitude ?? null,
    longitude: profile?.longitude ?? null,
  });
  const [profileFormError, setProfileFormError] = useState("");
  const [shopPricing, setShopPricing] = useState({
    refillRs: 100,
    newBottleRs: 800,
  });

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  const openNotifications = useCallback(async () => {
    const viewedAt = await saveNotificationsViewedAt();
    notificationsViewedAtRef.current = viewedAt;

    try {
      const updated = await userApi.markAllNotificationsRead();
      const list = Array.isArray(updated) ? updated : notifications;
      setNotifications(
        mergeNotificationsFromServer(list, notifications, viewedAt).map((item) => ({
          ...item,
          read: true,
        })),
      );
    } catch {
      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          read: true,
        })),
      );
    }

    setActiveModal("notifications");
  }, [notifications, setNotifications]);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const refreshProfile = async () => {
        if (!profile?.email) {
          return;
        }

        try {
          const [serverProfile, cachedProfile] = await Promise.all([
            userApi.getProfile(),
            loadDeliveryProfileCache(),
          ]);

          if (!active) {
            return;
          }

          setProfile((current) => {
            const merged = mergeDeliveryProfile(serverProfile, cachedProfile);

            if (!current?.isDeliveryProfileComplete) {
              return merged;
            }

            return {
              ...merged,
              isDeliveryProfileComplete: true,
              name: current.name || merged?.name,
              address: current.address || merged?.address,
              addressLine: current.addressLine || merged?.addressLine,
              deliverySociety: current.deliverySociety || merged?.deliverySociety,
              latitude: current.latitude ?? merged?.latitude,
              longitude: current.longitude ?? merged?.longitude,
              deliveryPin: current.deliveryPin || merged?.deliveryPin,
            };
          });
        } catch {
          // Keep current profile if refresh fails (offline).
        }
      };

      const refreshPricing = async () => {
        const pricing = await pricingApi.getShopPricing();
        if (active) {
          setShopPricing(pricing);
        }
      };

      refreshProfile();
      refreshPricing();

      return () => {
        active = false;
      };
    }, [profile?.email, setProfile]),
  );

  if (!profile) {
    return null;
  }

  const openRedeem = (reward) => {
    if (!reward?.id) {
      setToastMessage("Rewards are still loading. Try again in a moment.");
      return;
    }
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

  const handleRegisterReferral = async (scannedCode) => {
    const code = decodeURIComponent(String(scannedCode)).split(/[&?#]/)[0].trim();
    if (!code) {
      setToastMessage("Could not read that referral code.");
      return false;
    }

    const alreadyAttachedMessage = "You have already attached a referral code.";

    try {
      const summary = await referralApi.getMyReferrals();
      if (summary?.asReferred?.linked) {
        setToastMessage(alreadyAttachedMessage);
        return false;
      }

      const result = await referralApi.applyReferralCode(code);
      const latestNotifications = await userApi.getNotifications();
      setNotifications((previous) =>
        mergeNotificationsFromServer(
          latestNotifications,
          previous,
          notificationsViewedAtRef.current,
        ),
      );
      setActiveModal("none");
      setCelebration({
        visible: true,
        title: "Referral linked!",
        message:
          result.message ||
          "Referral linked. Place your first order so your friend can earn 50 points.",
      });
      return true;
    } catch (error) {
      const message = formatApiErrorMessage(
        error,
        "This referral code could not be applied.",
      );
      setToastMessage(message);
      return false;
    }
  };

  const refreshActivityData = async () => {
    const [nextLoyalty, nextTransactions, nextNotifications, nextRewards, nextOrders] =
      await Promise.all([
        userApi.getLoyaltySummary(),
        transactionApi.getTransactions(),
        userApi.getNotifications(),
        rewardsApi.getRewards(),
        orderApi.getRecentOrders(),
      ]);

    setLoyalty(nextLoyalty);
    setTransactions(nextTransactions);
    setNotifications((previous) =>
      mergeNotificationsFromServer(
        nextNotifications,
        previous,
        notificationsViewedAtRef.current,
      ),
    );
    setRewards(nextRewards);
    setRecentOrders(nextOrders);
  };

  const handleCancelOrder = (order) => {
    if (!order?.id) {
      return;
    }

    Alert.alert(
      "Cancel order?",
      `Cancel your ${order.quantity}x ${order.productType} order? This cannot be undone.`,
      [
        { text: "Keep order", style: "cancel" },
        {
          text: "Cancel order",
          style: "destructive",
          onPress: async () => {
            try {
              setCancellingOrderId(order.id);
              const result = await orderApi.cancelOrder(order.id);
              setRecentOrders((current) =>
                current.map((item) =>
                  item.id === order.id ? result.order : item,
                ),
              );
              if (result.notification) {
                setNotifications((current) => [
                  result.notification,
                  ...current,
                ]);
              }
              setToastMessage(result.message || "Order cancelled.");
            } catch (error) {
              setToastMessage(
                formatApiErrorMessage(error, "Unable to cancel this order."),
              );
            } finally {
              setCancellingOrderId(null);
            }
          },
        },
      ],
    );
  };

  const handleBottleOrderConfirm = async () => {
    try {
      setActionLoading(true);
      const response = await orderApi.createBottleOrder({
        quantity,
        address: profile.address,
        orderType: "new",
      });
      if (response.order) {
        setRecentOrders((current) => [response.order, ...current]);
      } else {
        const orders = await orderApi.getRecentOrders();
        setRecentOrders(orders);
      }
      if (response.notification) {
        setNotifications((current) => [response.notification, ...current]);
      }
      setToastMessage(
        response.message ||
          "Bottle order created. You can cancel it from Recent Orders while it is confirmed.",
      );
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
      if (response.loyalty) {
        setLoyalty(response.loyalty);
      }
      if (response.transaction) {
        setTransactions((current) => [response.transaction, ...current]);
      }
      if (response.notification) {
        setNotifications((current) => [response.notification, ...current]);
      }
      await refreshActivityData();
      setActiveModal("none");
      setSelectedReward(null);
      setCelebration({
        visible: true,
        title: response.celebrationTitle || "Redeemed!",
        message:
          response.message ||
          "You redeemed 1 free refill. 500 points were deducted from your account.",
      });
    } catch (error) {
      setToastMessage(
        error.response?.data?.message || "Unable to redeem this reward.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Unified Press Handler — profile + pin dialog only once until saved on server
  const handleRefillPress = () => {
    if (isDeliveryProfileComplete(profile)) {
      executeOrder(profile);
      return;
    }

    const parsedAddress = parseDeliveryFromAddress(profile?.address);
    const { latitude, longitude } = getDeliveryCoordinates(profile);
    setTempProfile({
      name: profile?.name || "",
      societyId: profile?.deliverySociety || parsedAddress?.deliverySociety || "",
      addressLine: profile?.addressLine || parsedAddress?.addressLine || "",
      latitude,
      longitude,
    });
    setProfileFormError("");
    setProfileModalVisible(true);
  };

  const executeOrder = async (profileForOrder = profile) => {
    try {
      const orderPlaced = await orderApi.createBottleOrder({
        quantity,
        address: profileForOrder.address,
        orderType: "refill",
      });

      console.log(orderPlaced);

      if (orderPlaced.success) {
        if (orderPlaced.loyalty) {
          setLoyalty(orderPlaced.loyalty);
        }
        if (orderPlaced.transaction) {
          setTransactions((prev) => [orderPlaced.transaction, ...(prev || [])]);
        }
        if (orderPlaced.notification) {
          setNotifications((prev) => [
            orderPlaced.notification,
            ...(prev || []),
          ]);
        }
        if (orderPlaced.order) {
          setRecentOrders((prev) => [orderPlaced.order, ...(prev || [])]);
        } else {
          const orders = await orderApi.getRecentOrders();
          setRecentOrders(orders);
        }

        setToastMessage(
          orderPlaced.message ||
            "Order placed successfully. Points are added on delivery.",
        );
      }
    } catch (error) {
      console.error("Order placement failed:", error);
      setToastMessage("🚨 Failed to place order. Please try again.");
    }
  };

  const handleSaveProfileAndOrder = async () => {
    const validationError = validateDeliveryAddress({
      societyId: tempProfile.societyId,
      addressLine: tempProfile.addressLine,
      latitude: tempProfile.latitude,
      longitude: tempProfile.longitude,
    });

    if (!tempProfile.name?.trim()) {
      setProfileFormError("Full name is required.");
      return;
    }

    if (validationError) {
      setProfileFormError(validationError);
      return;
    }

    const accountEmail = profile?.email || auth.pendingEmail;
    const accountPhone = profile?.phone || auth.pendingPhone;

    if (!accountEmail?.trim()) {
      setProfileFormError(
        "Your account email is missing. Log out and sign in again, then retry.",
      );
      return;
    }

    try {
      const address = buildFormattedAddress({
        societyId: tempProfile.societyId,
        addressLine: tempProfile.addressLine,
        latitude: tempProfile.latitude,
        longitude: tempProfile.longitude,
      });

      const updatedProfile = await userApi.updateProfile({
        email: accountEmail.trim(),
        phone: accountPhone?.trim() || undefined,
        name: tempProfile.name.trim(),
        deliverySociety: tempProfile.societyId,
        addressLine: tempProfile.addressLine.trim(),
        latitude: tempProfile.latitude ?? null,
        longitude: tempProfile.longitude ?? null,
        address,
      });

      const serverProfile = extractProfileFromUpdateResponse(updatedProfile);

      const savedProfile = composeProfileAfterDeliverySave(profile, serverProfile, {
        email: accountEmail.trim(),
        phone: accountPhone?.trim(),
        name: tempProfile.name.trim(),
        societyId: tempProfile.societyId,
        addressLine: tempProfile.addressLine,
        latitude: tempProfile.latitude,
        longitude: tempProfile.longitude,
        formattedAddress: address,
      });

      await saveDeliveryProfileCache(savedProfile);
      setProfile(savedProfile);
      setProfileModalVisible(false);
      setProfileFormError("");
      await executeOrder(savedProfile);
    } catch (error) {
      console.error("Failed to update profile & order:", error);
      setProfileFormError(
        formatApiErrorMessage(error, "Could not save profile. Please try again."),
      );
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
                containerColor={colors.surface}
                iconColor={colors.text}
                onPress={() => void openNotifications()}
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
                  <Text variant="titleSmall" style={styles.orderPrice}>
                    {formatRs(shopPricing.refillRs)}{" "}
                    <Text style={styles.orderPriceUnit}>per bottle</Text>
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
                          color={colors.primary}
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
                          color={colors.primary}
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
                      {formatRs(shopPricing.refillRs * quantity)} · one click
                    </Text>
                  </View>
                </Surface>
              </TouchableOpacity>
            </Surface>
          </Animated.View>

          {/* Profile Details Dialog (React Native Paper) */}
          <Portal>
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              style={styles.dialogKeyboardWrap}
            >
            <Dialog
              visible={isProfileModalVisible}
              onDismiss={() => setProfileModalVisible(false)}
              style={{ borderRadius: 15, backgroundColor: colors.surface }}
            >
              <Dialog.Title>Complete Your Profile</Dialog.Title>
              <Dialog.ScrollArea>
                <ScrollView
                  contentContainerStyle={styles.profileDialogScroll}
                  keyboardShouldPersistTaps="handled"
                >
                  <Text variant="bodyMedium" style={styles.profileDialogIntro}>
                    We deliver to Pak Arab, Shadab, and Vital only. Choose your
                    area and street details. A map pin is optional but helps
                    drivers find you faster.
                  </Text>
                  <TextInput
                    label="Full Name"
                    value={tempProfile.name}
                    onChangeText={(text) =>
                      setTempProfile((prev) => ({ ...prev, name: text }))
                    }
                    mode="outlined"
                    style={styles.profileDialogName}
                  />
                  <DeliveryAddressForm
                    societyId={tempProfile.societyId}
                    addressLine={tempProfile.addressLine}
                    latitude={tempProfile.latitude}
                    longitude={tempProfile.longitude}
                    onSocietyChange={(societyId) =>
                      setTempProfile((prev) => ({
                        ...prev,
                        societyId,
                        latitude: null,
                        longitude: null,
                      }))
                    }
                    onAddressLineChange={(addressLine) =>
                      setTempProfile((prev) => ({ ...prev, addressLine }))
                    }
                    onLocationChange={(latitude, longitude) =>
                      setTempProfile((prev) => ({
                        ...prev,
                        latitude,
                        longitude,
                      }))
                    }
                    error={profileFormError}
                  />
                </ScrollView>
              </Dialog.ScrollArea>
              <Dialog.Actions>
                <Button onPress={() => setProfileModalVisible(false)}>
                  Cancel
                </Button>
                <Button
                  mode="contained"
                  onPress={handleSaveProfileAndOrder}
                  disabled={
                    !tempProfile.name?.trim() ||
                    !tempProfile.societyId ||
                    !tempProfile.addressLine?.trim() ||
                    tempProfile.addressLine.trim().length < 5
                  }
                  style={{ borderRadius: 15 }}
                >
                  Save & Order
                </Button>
              </Dialog.Actions>
            </Dialog>
            </KeyboardAvoidingView>
          </Portal>

          <Animated.View
            entering={FadeInDown.delay(80).duration(360)}
            style={styles.quickActionsWrap}
          >
            <QuickActionCard
              key="quick-scan"
              icon="qrcode-scan"
              label="Scan QR"
              accent={quickActionAccents.scan}
              onPress={() => setActiveModal("scanQR")}
            />
            <QuickActionCard
              key="quick-redeem"
              icon="gift-outline"
              label="Redeem"
              accent={quickActionAccents.redeem}
              onPress={() => openRedeem(rewards[0])}
            />
            <QuickActionCard
              key="quick-refer"
              icon="account-multiple-outline"
              label="Refer"
              accent={quickActionAccents.refer}
              onPress={() => setActiveModal("refer")}
            />
            <QuickActionCard
              key="quick-history"
              icon="history"
              label="History"
              accent={quickActionAccents.history}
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
                  color={colors.primary}
                />
              </View>
              <View style={styles.referralText}>
                <Text variant="titleMedium" style={styles.referralTitle}>
                  Refer & Earn
                </Text>
                <Text variant="bodyMedium" style={styles.referralSubtitle}>
                  You and your friend each earn 50 points when their first order
                  is delivered.
                </Text>
              </View>
              <TouchableRipple
                onPress={() => setActiveModal("refer")}
                borderless
              >
                <IconButton
                  icon="share-variant-outline"
                  size={22}
                  iconColor={colors.textMuted}
                />
              </TouchableRipple>
            </Surface>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(240).duration(360)}>
            <SectionTitle
              title="Recent Orders"
              actionLabel="View All"
              onPressAction={() => setActiveModal("orders")}
            />
            <Text variant="bodySmall" style={styles.recentOrdersHint}>
              Confirmed orders can be cancelled before delivery.
            </Text>
            <View style={styles.transactionsList}>
              {recentOrders.length === 0 ? (
                <Text variant="bodyMedium" style={{ color: colors.textMuted }}>
                  No orders yet. Tap Refill to place your first order.
                </Text>
              ) : (
                recentOrders.slice(0, 2).map((item, index) => (
                  <RecentOrderListItem
                    key={item.id?.toString() ?? `order-${index}`}
                    item={item}
                    onCancel={handleCancelOrder}
                    cancelling={cancellingOrderId === item.id}
                  />
                ))
              )}
            </View>
          </Animated.View>

          {/* <ShopLocationCard /> */}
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
          onRegisterReferral={handleRegisterReferral}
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
          unitPriceRs={shopPricing.newBottleRs}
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
        <RecentOrdersModal
          key="modal-orders"
          visible={activeModal === "orders"}
          orders={recentOrders}
          onClose={() => setActiveModal("none")}
          onCancelOrder={handleCancelOrder}
          cancellingOrderId={cancellingOrderId}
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

        <ReferralLinkedCelebration
          visible={celebration.visible}
          title={celebration.title}
          message={celebration.message}
          onDismiss={() =>
            setCelebration({ visible: false, title: "", message: "" })
          }
        />
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
  dialogKeyboardWrap: {
    flex: 1,
    justifyContent: "center",
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
    color: colors.textMuted,
  },
  greetingName: {
    color: colors.text,
    fontWeight: "800",
  },
  notificationDot: {
    position: "absolute",
    top: 14,
    right: 12,
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  quickActionsWrap: {
    flexDirection: "row",
    gap: spacing.sm,
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderCard: {
    backgroundColor: colors.surface,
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
    color: colors.primary,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    overflow: "hidden",
  },
  orderTitle: {
    color: colors.text,
    fontWeight: "800",
  },
  orderPrice: {
    color: colors.primary,
    fontWeight: "800",
    marginTop: 4,
  },
  orderPriceUnit: {
    color: colors.textMuted,
    fontWeight: "600",
    fontSize: 12,
  },
  orderMeta: {
    color: colors.textMuted,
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
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.surfaceMuted,
  },
  quantityValue: {
    minWidth: 40,
    textAlign: "center",
    color: colors.text,
    fontWeight: "700",
    borderColor: colors.surfaceMuted,
    borderWidth: 1,
  },
  refillButton: {
    borderRadius: radii.md,
    backgroundColor: colors.primary,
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
    backgroundColor: colors.surfaceMuted,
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
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  referralText: {
    flex: 1,
    gap: 4,
  },
  referralTitle: {
    color: colors.primary,
    fontWeight: "700",
  },
  referralSubtitle: {
    color: colors.textMuted,
    lineHeight: 21,
  },
  codePill: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  codeLabel: {
    color: colors.primary,
    fontWeight: "800",
  },
  recentOrdersHint: {
    color: colors.textMuted,
    marginBottom: spacing.xs,
    marginTop: -spacing.xs,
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
  profileDialogScroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl * 2,
    gap: spacing.sm,
  },
  profileDialogIntro: {
    marginBottom: spacing.xs,
    color: colors.textMuted,
    lineHeight: 22,
  },
  profileDialogName: {
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
});
}
