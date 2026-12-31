import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { userApi } from "./userApi";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

async function ensureAndroidChannel() {
  if (Platform.OS !== "android") {
    return;
  }
  await Notifications.setNotificationChannelAsync("orders", {
    name: "Order updates",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 120, 250],
    lightColor: "#1F8AEC",
  });
}

export async function registerForPushNotificationsAsync() {
  if (!Device.isDevice) {
    return null;
  }

  await ensureAndroidChannel();

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") {
    return null;
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

  let token;
  try {
    const tokenResponse = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    token = tokenResponse.data;
  } catch (error) {
    console.warn("[push] Expo push token unavailable:", error?.message || error);
    return null;
  }
  if (token) {
    try {
      await userApi.registerPushToken(token);
    } catch {
      // Token will retry on next app open.
    }
  }
  return token;
}

export function addPushNotificationListeners(onData) {
  const received = Notifications.addNotificationReceivedListener(() => {
    onData?.();
  });
  const response = Notifications.addNotificationResponseReceivedListener(() => {
    onData?.();
  });
  return () => {
    received.remove();
    response.remove();
  };
}