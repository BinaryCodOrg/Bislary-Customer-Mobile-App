import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSetAtom } from "jotai";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import {
  Button,
  HelperText,
  Surface,
  Text,
  TextInput,
} from "react-native-paper";

import { palette, radii, shadows, spacing } from "../constants/tokens";
import { getApiErrorMessage } from "../services/apiClient";
import { authApi } from "../services/authApi";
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
  rewardsAtom,
  transactionsAtom,
} from "../store/atoms";

const SESSION_STORAGE_KEY = "water-loyalty-session";

export function OtpVerificationScreen({ navigation, route }) {
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");
  const setAuth = useSetAtom(authAtom);
  const setProfile = useSetAtom(profileAtom);
  const setLoyalty = useSetAtom(loyaltyAtom);
  const setRewards = useSetAtom(rewardsAtom);
  const setTransactions = useSetAtom(transactionsAtom);
  const setNotifications = useSetAtom(notificationsAtom);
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

      const [freshProfile, loyalty, rewards, transactions, notifications] =
        await Promise.all([
          userApi.getProfile(),
          userApi.getLoyaltySummary(),
          rewardsApi.getRewards(),
          transactionApi.getTransactions(),
          userApi.getNotifications(),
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

      // navigation.reset({
      //   index: 0,
      //   routes: [{ name: "Dashboard" }],
      // });
    } catch (error) {
      const fallbackMessage =
        "Unable to verify OTP. Check backend connectivity and try again.";

      setRequestError(getApiErrorMessage(error, fallbackMessage));
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <View style={styles.container}>
      <Surface style={styles.card} elevation={0}>
        <Text variant="headlineSmall" style={styles.title}>
          Verify OTP
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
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
            <TextInput
              mode="outlined"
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
          style={styles.primaryButton}
          contentStyle={styles.buttonContent}
        >
          Continue
        </Button>

        <Button
          mode="text"
          onPress={() => navigation.goBack()}
          textColor={palette.primary}
        >
          Edit email address
        </Button>
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8FD",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.sm,
    ...shadows.card,
  },
  title: {
    color: palette.text,
    fontWeight: "800",
  },
  subtitle: {
    color: palette.textMuted,
    lineHeight: 24,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: palette.surface,
  },
  primaryButton: {
    marginTop: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: palette.primary,
  },
  buttonContent: {
    minHeight: 52,
  },
});
