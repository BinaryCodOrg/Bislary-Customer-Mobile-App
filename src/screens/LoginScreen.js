import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSetAtom } from "jotai";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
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
import { authAtom } from "../store/atoms";

export function LoginScreen({ navigation }) {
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
      colors={["#F9FAFE", "#F1F3FF", "#FFFFFF"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <View style={styles.hero}>
          <View style={styles.logoCircle}>
            <MaterialCommunityIcons
              name="water-outline"
              size={36}
              color="#FFFFFF"
            />
          </View>
          <Text variant="headlineMedium" style={styles.title}>
            Loyalty built for every refill
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            Track points, rewards, referrals, and purchases in one premium
            customer app.
          </Text>
        </View>

        <Surface style={styles.formCard} elevation={0}>
          <Text variant="titleLarge" style={styles.formTitle}>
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
            render={({ field: { onChange, value } }) => (
              <TextInput
                mode="outlined"
                label="Email"
                value={value}
                onChangeText={(text) => onChange(text.toLowerCase())}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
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
            render={({ field: { onChange, value } }) => (
              <TextInput
                mode="outlined"
                label="Phone number"
                value={value}
                onChangeText={onChange}
                keyboardType="phone-pad"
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
            style={styles.primaryButton}
          >
            Send OTP
          </Button>

          <View style={styles.features}>
            <View style={styles.featureItem}>
              <MaterialCommunityIcons
                name="gift-outline"
                size={20}
                color={palette.primary}
              />
              <Text variant="bodyMedium" style={styles.featureText}>
                Instant reward redemption
              </Text>
            </View>
            <View style={styles.featureItem}>
              <MaterialCommunityIcons
                name="shield-check-outline"
                size={20}
                color={palette.primary}
              />
              <Text variant="bodyMedium" style={styles.featureText}>
                JWT-ready auth architecture
              </Text>
            </View>
          </View>
        </Surface>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    gap: spacing.xl,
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
    backgroundColor: palette.primary,
  },
  title: {
    color: palette.text,
    fontWeight: "800",
  },
  subtitle: {
    color: palette.textMuted,
    lineHeight: 24,
  },
  formCard: {
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.sm,
    ...shadows.card,
  },
  formTitle: {
    color: palette.text,
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: palette.surface,
  },
  primaryButton: {
    borderRadius: radii.md,
    backgroundColor: palette.primary,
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
  featureText: {
    color: palette.textMuted,
  },
});
