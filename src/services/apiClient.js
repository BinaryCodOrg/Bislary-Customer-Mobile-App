import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { create } from "axios";
import { NativeModules, Platform } from "react-native";

const SESSION_STORAGE_KEY = "water-loyalty-session";

function getHostFromExpo() {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.expoGoConfig?.debuggerHost ||
    Constants.manifest2?.extra?.expoClient?.hostUri ||
    "";

  return hostUri ? hostUri.split(":")[0] : "";
}

function getHostFromBundle() {
  const scriptURL = NativeModules?.SourceCode?.scriptURL || "";

  if (!scriptURL) {
    return "";
  }

  const match = scriptURL.match(/https?:\/\/([^/:]+)/);
  return match ? match[1] : "";
}

function getApiBaseUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  const expoHost = getHostFromExpo() || getHostFromBundle();

  if (expoHost) {
    return `http://${expoHost}:4000/api`;
  }

  return Platform.OS === "android"
    ? "http://10.0.2.2:4000/api"
    : "http://127.0.0.1:4000/api";
}

export const API_BASE_URL = getApiBaseUrl();

export const apiClient = create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

apiClient.interceptors.request.use(async (config) => {
  const session = await AsyncStorage.getItem(SESSION_STORAGE_KEY);

  if (session) {
    const parsed = JSON.parse(session);

    if (parsed?.token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${parsed.token}`,
      };
    }
  }

  return config;
});
