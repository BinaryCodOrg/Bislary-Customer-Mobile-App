import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAtom, useSetAtom } from "jotai";
import { useEffect } from "react";

import { HomeDashboard } from "../screens/HomeDashboard";
import { LoginScreen } from "../screens/LoginScreen";
import { OtpVerificationScreen } from "../screens/OtpVerificationScreen";
import { SplashScreen } from "../screens/SplashScreen";
import { orderApi } from "../services/orderApi";
import { rewardsApi } from "../services/rewardsApi";
import { transactionApi } from "../services/transactionApi";
import {
  loadDeliveryProfileCache,
  mergeDeliveryProfile,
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

const Stack = createNativeStackNavigator();
const SESSION_STORAGE_KEY = "water-loyalty-session";

export function AppNavigator() {
  const { navigationTheme } = useAppTheme();
  const [auth, setAuth] = useAtom(authAtom);
  const setProfile = useSetAtom(profileAtom);
  const setLoyalty = useSetAtom(loyaltyAtom);
  const setRewards = useSetAtom(rewardsAtom);
  const setTransactions = useSetAtom(transactionsAtom);
  const setNotifications = useSetAtom(notificationsAtom);
  const setRecentOrders = useSetAtom(recentOrdersAtom);

  useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      try {
        const storedSession = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
        const parsed = storedSession ? JSON.parse(storedSession) : null;

        if (parsed?.token) {
          // 1. First set auth state so API client interceptors pick up the token
          setAuth({
            isHydrated: false, // Keep false while fetching profile/dashboard data
            isAuthenticated: true,
            token: parsed.token,
            refreshToken: parsed.refreshToken ?? "",
            pendingPhone: parsed.phone ?? "",
            pendingEmail: parsed.email ?? "",
          });

          // 2. Fetch authenticated user data
          const [profile, loyalty, rewards, transactions, notifications, orders] =
            await Promise.all([
              userApi.getProfile(),
              userApi.getLoyaltySummary(),
              rewardsApi.getRewards(),
              transactionApi.getTransactions(),
              userApi.getNotifications(),
              orderApi.getRecentOrders(),
            ]);

          if (!isMounted) return;

          const cachedDeliveryProfile = await loadDeliveryProfileCache();
          setProfile(mergeDeliveryProfile(profile, cachedDeliveryProfile));
          setLoyalty(loyalty);
          setRewards(rewards);
          setTransactions(transactions);
          setNotifications(notifications);
          setRecentOrders(orders);

          // 3. Mark as hydrated once data is loaded so Splash screen dismisses safely
          setAuth((current) => ({ ...current, isHydrated: true }));
          return;
        }

        if (isMounted) {
          setAuth((current) => ({ ...current, isHydrated: true }));
        }
      } catch (error) {
        console.error("Auto-login bootstrap failed:", error);

        // Clear invalid/expired session data on failure
        await AsyncStorage.removeItem(SESSION_STORAGE_KEY);

        if (isMounted) {
          setAuth({
            isHydrated: true,
            isAuthenticated: false,
            token: "",
            refreshToken: "",
            pendingPhone: "",
            pendingEmail: "",
          });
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
      <Stack.Navigator
        screenOptions={{ headerShown: false, animation: "fade" }}
      >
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
