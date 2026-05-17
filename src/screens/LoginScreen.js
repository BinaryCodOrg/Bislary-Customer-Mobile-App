import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSetAtom } from 'jotai';
import { Controller, useForm } from 'react-hook-form';
import { Button, HelperText, Surface, Text, TextInput } from 'react-native-paper';

import { authApi } from '../services/authApi';
import { API_BASE_URL } from '../services/apiClient';
import { authAtom } from '../store/atoms';
import { palette, radii, shadows, spacing } from '../constants/tokens';

export function LoginScreen({ navigation }) {
  const setAuth = useSetAtom(authAtom);
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState('');
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      phone: '+91 98765 43210',
    },
  });

  const onSubmit = handleSubmit(async ({ phone }) => {
    setSubmitting(true);
    setRequestError('');
    try {
      await authApi.requestOtp(phone);
      setAuth((current) => ({ ...current, pendingPhone: phone }));
      navigation.navigate('Otp', { phone });
    } catch (error) {
      const backendMessage = error.response?.data?.message;
      const fallbackMessage =
        'Unable to send OTP. Check that the backend is running and reachable from this device.';

      setRequestError(
        `${backendMessage || fallbackMessage} API: ${API_BASE_URL}`,
      );
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <LinearGradient
      colors={['#F9FAFE', '#F1F3FF', '#FFFFFF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.hero}>
          <View style={styles.logoCircle}>
            <MaterialCommunityIcons name="water-outline" size={36} color="#FFFFFF" />
          </View>
          <Text variant="headlineMedium" style={styles.title}>
            Loyalty built for every refill
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            Track points, rewards, referrals, and purchases in one premium customer app.
          </Text>
        </View>

        <Surface style={styles.formCard} elevation={0}>
          <Text variant="titleLarge" style={styles.formTitle}>
            Sign in with phone
          </Text>
          <Controller
            control={control}
            name="phone"
            rules={{
              required: 'Phone number is required',
              minLength: {
                value: 10,
                message: 'Enter a valid phone number',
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
          <HelperText type="error" visible={Boolean(errors.phone)}>
            {errors.phone?.message}
          </HelperText>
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
              <MaterialCommunityIcons name="gift-outline" size={20} color={palette.primary} />
              <Text variant="bodyMedium" style={styles.featureText}>
                Instant reward redemption
              </Text>
            </View>
            <View style={styles.featureItem}>
              <MaterialCommunityIcons name="shield-check-outline" size={20} color={palette.primary} />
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
    justifyContent: 'center',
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
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.primary,
  },
  title: {
    color: palette.text,
    fontWeight: '800',
  },
  subtitle: {
    color: palette.textMuted,
    lineHeight: 24,
  },
  formCard: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.sm,
    ...shadows.card,
  },
  formTitle: {
    color: palette.text,
    fontWeight: '700',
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  featureText: {
    color: palette.textMuted,
  },
});
