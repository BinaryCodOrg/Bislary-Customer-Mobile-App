import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAtom, useSetAtom } from 'jotai';
import { Button, Divider, List, Surface, Switch, Text } from 'react-native-paper';

import { AppBottomSheet } from '../components/AppBottomSheet';
import { authApi } from '../services/authApi';
import { authAtom, profileAtom, themeModeAtom } from '../store/atoms';
import { useAppTheme } from '../theme';
import { radii, spacing } from '../constants/tokens';
import { getDeliveryCoordinates } from '../utils/deliveryAddress';

const SESSION_STORAGE_KEY = 'water-loyalty-session';

export function ProfileModal({ visible, onClose }) {
  const profile = useAtom(profileAtom)[0];
  const [themeMode, setThemeMode] = useAtom(themeModeAtom);
  const setAuth = useSetAtom(authAtom);
  const { colorScheme, themeMode: modeSetting, colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const isDark = colorScheme === 'dark';

  const darkModeDescription =
    modeSetting === 'system'
      ? `Following system (${isDark ? 'dark' : 'light'})`
      : isDark
        ? 'Dark theme on'
        : 'Light theme on';

  const onLogout = async () => {
    await authApi.logout();
    await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
    setAuth({
      isHydrated: true,
      isAuthenticated: false,
      token: '',
      refreshToken: '',
      pendingPhone: '',
    });
    onClose();
  };

  if (!profile) {
    return null;
  }

  const { latitude, longitude } = getDeliveryCoordinates(profile);

  return (
    <AppBottomSheet title="Profile" visible={visible} onClose={onClose}>
      <Surface style={styles.profileCard} elevation={0}>
        <View style={styles.avatar}>
          <Text variant="titleLarge" style={styles.avatarText}>
            {profile.avatarInitials}
          </Text>
        </View>
        <View style={styles.profileText}>
          <Text variant="titleLarge" style={styles.name}>
            {profile.name}
          </Text>
          <Text variant="bodyMedium" style={styles.meta}>
            {profile.phone}
          </Text>
          <Text variant="bodyMedium" style={styles.meta}>
            {profile.address}
          </Text>
          {latitude != null && longitude != null ? (
            <Text variant="bodySmall" style={styles.meta}>
              Delivery pin: {latitude.toFixed(5)}, {longitude.toFixed(5)}
            </Text>
          ) : null}
        </View>
      </Surface>

      <List.Item
        title="Dark mode"
        description={darkModeDescription}
        right={() => (
          <Switch
            value={isDark}
            onValueChange={(value) => setThemeMode(value ? 'dark' : 'light')}
          />
        )}
      />
      <Divider />
      <List.Item
        title="Membership tier"
        description={`${profile.tier} member progressing to ${profile.nextTier}`}
        left={(props) => <List.Icon {...props} icon="medal-outline" />}
      />
      <List.Item
        title="Referral code"
        description={profile.referralCode}
        left={(props) => <List.Icon {...props} icon="account-multiple-outline" />}
      />

      <Button mode="outlined" onPress={() => setThemeMode('system')}>
        Use system theme
      </Button>
      <Button mode="contained-tonal" onPress={onLogout}>
        Logout
      </Button>
    </AppBottomSheet>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    profileCard: {
      backgroundColor: colors.surfaceMuted,
      borderRadius: radii.lg,
      padding: spacing.lg,
      flexDirection: 'row',
      gap: spacing.md,
      alignItems: 'center',
    },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: radii.pill,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      color: '#FFFFFF',
      fontWeight: '800',
    },
    profileText: {
      flex: 1,
      gap: 2,
    },
    name: {
      color: colors.text,
      fontWeight: '800',
    },
    meta: {
      color: colors.textMuted,
    },
  });
}