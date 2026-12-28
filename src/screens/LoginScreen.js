import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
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

import { AuthTextField } from "../components/AuthTextField";
import { KeyboardAwareScrollScreen } from "../components/KeyboardAwareScrollScreen";
import { radii, shadows, spacing } from "../constants/tokens";
import { getApiErrorMessage } from "../services/apiClient";
import { authApi } from "../services/authApi";
import { authAtom } from "../store/atoms";
import { useAppTheme } from "../theme";

export function LoginScreen({ navigation }) {
  const { colors, colorScheme } = useAppTheme();
  const setAuth = useSetAtom(authAtom);
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
      phone: "+92",
    },
  });

  const gradientColors =
    colorScheme === "dark"
      ? [colors.background, colors.surfaceMuted, colors.surface]
      : ["#F9FAFE", "#F1F3FF", "#FFFFFF"];

  const onSubmit = handleSubmit(async ({ email, phone }) => {
    setSubmitting(true);
    setRequestError("");
    try {
      await authApi.requestOtp(email, phone);
      setAuth((current) => ({
        ...current,
        pendingEmail: email,
        pendingPhone: phone,
      }));
      navigation.navigate("Otp", { email, phone });
    } catch (error) {
      const fallbackMessage =
        "Unable to send OTP. Check that the backend is running and reachable from this device.";

      setRequestError(getApiErrorMessage(error, fallbackMessage));
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <KeyboardAwareScrollScreen>
        <View style={styles.hero}>
          <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
            <MaterialCommunityIcons
              name="water-outline"
              size={36}
              color="#FFFFFF"
            />
          </View>
          <Text variant="headlineMedium" style={[styles.title, { color: colors.text }]}>
            Loyalty built for every refill
          </Text>
          <Text variant="bodyLarge" style={[styles.subtitle, { color: colors.textMuted }]}>
            Track points, rewards, referrals, and purchases in one premium
            customer app.
          </Text>
        </View>

        <Surface
          style={[
            styles.formCard,
            {
              backgroundColor:
                colorScheme === "dark" ? colors.surface : "rgba(255,255,255,0.9)",
            },
          ]}
          elevation={0}
        >
          <Text variant="titleLarge" style={[styles.formTitle, { color: colors.text }]}>
            Sign in
          </Text>
          <Controller
            control={control}
            name="email"
            rules={{
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address",
              },
            }}
            render={({ field: { onChange, value, onBlur } }) => (
              <AuthTextField
                label="Email"
                value={value}
                onChangeText={(text) => onChange(text.toLowerCase())}
                onBlur={onBlur}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                returnKeyType="next"
                left={<TextInput.Icon icon="email-outline" />}
                style={styles.input}
              />
            )}
          />
          {Boolean(errors.email) ? (
            <HelperText type="error" visible={Boolean(errors.email)}>
              {errors.email?.message}
            </HelperText>
          ) : null}
          <Controller
            control={control}
            name="phone"
            rules={{
              required: "Phone number is required",
              minLength: {
                value: 10,
                message: "Enter a valid phone number",
              },
            }}
            render={({ field: { onChange, value, onBlur } }) => (
              <AuthTextField
                label="Phone number"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                keyboardType="phone-pad"
                returnKeyType="done"
                onSubmitEditing={onSubmit}
                left={<TextInput.Icon icon="phone-outline" />}
                style={styles.input}
              />
            )}
          />
          {Boolean(errors.phone) ? (
            <HelperText type="error" visible={Boolean(errors.phone)}>
              {errors.phone?.message}
            </HelperText>
          ) : null}

          <HelperText type="error" visible={Boolean(requestError)}>
            {requestError}
          </HelperText>

          <Button
            mode="contained"
            onPress={onSubmit}
            loading={submitting}
            contentStyle={styles.buttonContent}
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
          >
            Send OTP
          </Button>

          <View style={styles.features}>
            <View style={styles.featureItem}>
              <MaterialCommunityIcons
                name="gift-outline"
                size={20}
                color={colors.primary}
              />
              <Text variant="bodyMedium" style={[styles.featureText, { color: colors.textMuted }]}>
                Instant reward redemption
              </Text>
            </View>
            <View style={styles.featureItem}>
              <MaterialCommunityIcons
                name="shield-check-outline"
                size={20}
                color={colors.primary}
              />
              <Text variant="bodyMedium" style={[styles.featureText, { color: colors.textMuted }]}>
                JWT-ready auth architecture
              </Text>
            </View>
          </View>
        </Surface>
      </KeyboardAwareScrollScreen>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hero: {
    gap: spacing.md,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontWeight: "800",
  },
  subtitle: {
    lineHeight: 24,
  },
  formCard: {
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.sm,
    ...shadows.card,
  },
  formTitle: {
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  input: {
    marginBottom: 0,
  },
  primaryButton: {
    borderRadius: radii.md,
    marginTop: spacing.sm,
  },
  buttonContent: {
    minHeight: 54,
  },
  features: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  featureText: {},
});