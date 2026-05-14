import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAtom, useSetAtom } from 'jotai';

import { HomeDashboard } from '../screens/HomeDashboard';
import { LoginScreen } from '../screens/LoginScreen';
import { OtpVerificationScreen } from '../screens/OtpVerificationScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { rewardsApi } from '../services/rewardsApi';
import { transactionApi } from '../services/transactionApi';
import { userApi } from '../services/userApi';
import {
  authAtom,
  loyaltyAtom,
  notificationsAtom,
  profileAtom,
  rewardsAtom,
  transactionsAtom,
} from '../store/atoms';
import { useAppTheme } from '../theme';

const Stack = createNativeStackNavigator();
const SESSION_STORAGE_KEY = 'water-loyalty-session';

export function AppNavigator() {
  const { navigationTheme } = useAppTheme();
  const [auth, setAuth] = useAtom(authAtom);
  const setProfile = useSetAtom(profileAtom);
  const setLoyalty = useSetAtom(loyaltyAtom);
  const setRewards = useSetAtom(rewardsAtom);
  const setTransactions = useSetAtom(transactionsAtom);
  const setNotifications = useSetAtom(notificationsAtom);

  useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      try {
        const storedSession = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
        const parsed = storedSession ? JSON.parse(storedSession) : null;

        if (parsed?.token) {
          const [profile, loyalty, rewards, transactions, notifications] =
            await Promise.all([
              userApi.getProfile(),
              userApi.getLoyaltySummary(),
              rewardsApi.getRewards(),
              transactionApi.getTransactions(),
              userApi.getNotifications(),
            ]);

          if (!isMounted) {
            return;
          }

          setProfile(profile);
          setLoyalty(loyalty);
          setRewards(rewards);
          setTransactions(transactions);
          setNotifications(notifications);
          setAuth({
            isHydrated: true,
            isAuthenticated: true,
            token: parsed.token,
            refreshToken: parsed.refreshToken ?? '',
            pendingPhone: parsed.phone ?? '',
          });
          return;
        }

        if (isMounted) {
          setAuth((current) => ({ ...current, isHydrated: true }));
        }
      } catch {
        if (isMounted) {
          setAuth((current) => ({
            ...current,
            isHydrated: true,
            isAuthenticated: false,
            token: '',
            refreshToken: '',
          }));
        }
      }
    };

    const timer = setTimeout(bootstrap, 1100);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [
    setAuth,
    setLoyalty,
    setNotifications,
    setProfile,
    setRewards,
    setTransactions,
  ]);

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        {!auth.isHydrated ? (
          <Stack.Screen name="Splash" component={SplashScreen} />
        ) : auth.isAuthenticated ? (
          <Stack.Screen name="Dashboard" component={HomeDashboard} />
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Otp" component={OtpVerificationScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
