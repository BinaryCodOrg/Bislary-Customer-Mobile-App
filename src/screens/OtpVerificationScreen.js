import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSetAtom } from "jotai";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet } from "react-native";
import {
  Button,
  HelperText,
  Surface,
  Text,
} from "react-native-paper";

import { AuthTextField } from "../components/AuthTextField";
import { KeyboardAwareScrollScreen } from "../components/KeyboardAwareScrollScreen";
import { radii, shadows, spacing } from "../constants/tokens";
import { getApiErrorMessage } from "../services/apiClient";
import { authApi } from "../services/authApi";
import { orderApi } from "../services/orderApi";
import { rewardsApi } from "../services/rewardsApi";
import { transactionApi } from "../services/transactionApi";
import {
  loadDeliveryProfileCache,
  mergeDeliveryProfile,
  saveDeliveryProfileCache,
} from "../services/deliveryProfileStorage";
import { userApi } from "../services/userApi";
import {
  authAtom,
  loyaltyAtom,
  notificationsAtom,
  profileAtom,
  recentOrdersAtom,
  rewardsAtom,
  transactionsAtom,
} from "../store/atoms";
import { useAppTheme } from "../theme";

const SESSION_STORAGE_KEY = "water-loyalty-session";

export function OtpVerificationScreen({ navigation, route }) {
  const { colors } = useAppTheme();
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");
  const setAuth = useSetAtom(authAtom);
  const setProfile = useSetAtom(profileAtom);
  const setLoyalty = useSetAtom(loyaltyAtom);
  const setRewards = useSetAtom(rewardsAtom);
  const setTransactions = useSetAtom(transactionsAtom);
  const setNotifications = useSetAtom(notificationsAtom);
  const setRecentOrders = useSetAtom(recentOrdersAtom);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      otp: "",
    },
  });

  const completeLogin = handleSubmit(async ({ otp }) => {
    setSubmitting(true);
    setRequestError("");
    try {
      const verification = await authApi.verifyOtp(
        route.params.email,
        route.params.phone,
        otp,
      );

      await AsyncStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({
          token: verification.token,
          refreshToken: verification.refreshToken,
          email: route.params.email,
          phone: route.params.phone,
        }),
      );

      const [freshProfile, loyalty, rewards, transactions, notifications, orders] =
        await Promise.all([
          userApi.getProfile(),
          userApi.getLoyaltySummary(),
          rewardsApi.getRewards(),
          transactionApi.getTransactions(),
          userApi.getNotifications(),
          orderApi.getRecentOrders(),
        ]);

      const cachedDeliveryProfile = await loadDeliveryProfileCache();
      const mergedProfile = mergeDeliveryProfile(
        freshProfile,
        cachedDeliveryProfile,
      );

      setAuth({
        isHydrated: true,
        isAuthenticated: verification.success,
        token: verification.token,
        refreshToken: verification.refreshToken,
        pendingPhone: route.params.phone,
        pendingEmail: route.params.email,
      });

      setProfile(mergedProfile);
      await saveDeliveryProfileCache(mergedProfile);
      setLoyalty(loyalty);
      setRewards(rewards);
      setTransactions(transactions);
      setNotifications(notifications);
      setRecentOrders(orders);
    } catch (error) {
      const fallbackMessage =
        "Unable to verify OTP. Check backend connectivity and try again.";

      setRequestError(getApiErrorMessage(error, fallbackMessage));
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <KeyboardAwareScrollScreen
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.scrollContent}
    >
      <Surface style={[styles.card, { backgroundColor: colors.surface }]} elevation={0}>
        <Text variant="headlineSmall" style={[styles.title, { color: colors.text }]}>
          Verify OTP
        </Text>
        <Text variant="bodyLarge" style={[styles.subtitle, { color: colors.textMuted }]}>
          Enter the 4-digit code sent to {route.params.email}
        </Text>

        <Controller
          control={control}
          name="otp"
          rules={{
            required: "OTP is required",
            minLength: {
              value: 4,
              message: "Enter the 4-digit OTP",
            },
          }}
          render={({ field: { onChange, value } }) => (
            <AuthTextField
              label="OTP"
              value={value}
              onChangeText={onChange}
              keyboardType="number-pad"
              maxLength={4}
              style={styles.input}
            />
          )}
        />
        <HelperText type="error" visible={Boolean(errors.otp)}>
          {errors.otp?.message}
        </HelperText>
        <HelperText type="error" visible={Boolean(requestError)}>
          {requestError}
        </HelperText>

        <Button
          mode="contained"
          onPress={completeLogin}
          loading={submitting}
          style={[styles.primaryButton, { backgroundColor: colors.primary }]}
          contentStyle={styles.buttonContent}
        >
          Continue
        </Button>

        <Button
          mode="text"
          onPress={() => navigation.goBack()}
          textColor={colors.primary}
        >
          Edit email address
        </Button>
      </Surface>
    </KeyboardAwareScrollScreen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    justifyContent: "center",
  },
  card: {
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.sm,
    ...shadows.card,
  },
  title: {
    fontWeight: "800",
  },
  subtitle: {
    lineHeight: 24,
    marginBottom: spacing.sm,
  },
  input: {},
  primaryButton: {
    marginTop: spacing.sm,
    borderRadius: radii.md,
  },
  buttonContent: {
    minHeight: 52,
  },
});