import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { NativeModules, Platform } from "react-native";

const SESSION_STORAGE_KEY = "water-loyalty-session";
const REQUEST_TIMEOUT_MS = 20000;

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

  if (Platform.OS === "android") {
    return "http://10.0.2.2:4000/api";
  }

  return "http://localhost:4000/api";
}

export const API_BASE_URL = getApiBaseUrl();

export function getApiErrorMessage(error, fallbackMessage) {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.code === "ECONNABORTED") {
    return `Request timed out. Confirm the backend is running at ${API_BASE_URL}.`;
  }

  if (!error?.response) {
    return `${fallbackMessage} (${API_BASE_URL}). If you installed an APK/dev build, run "npx expo run:android" after the latest app.json changes.`;
  }

  return fallbackMessage;
}

async function getAuthHeaders() {
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  try {
    const session = await AsyncStorage.getItem(SESSION_STORAGE_KEY);

    if (session) {
      const parsed = JSON.parse(session);

      if (parsed?.token) {
        headers.Authorization = `Bearer ${parsed.token}`;
      }
    }
  } catch {
    // AsyncStorage may be unavailable before native modules load (e.g. during login).
  }

  return headers;
}

async function request(method, url, data) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method,
      headers,
      body: data !== undefined ? JSON.stringify(data) : undefined,
      signal: controller.signal,
    });

    const text = await response.text();
    let responseData = null;

    if (text) {
      try {
        responseData = JSON.parse(text);
      } catch {
        responseData = { message: text };
      }
    }

    if (!response.ok) {
      const error = new Error(responseData?.message || "Request failed");
      error.response = { status: response.status, data: responseData };
      throw error;
    }

    return { data: responseData };
  } catch (error) {
    if (error.name === "AbortError") {
      const timeoutError = new Error("Request timed out");
      timeoutError.code = "ECONNABORTED";
      throw timeoutError;
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const apiClient = {
  get(url) {
    return request("GET", url);
  },
  post(url, data) {
    return request("POST", url, data);
  },
  patch(url, data) {
    return request("PATCH", url, data);
  },
  Put(url, data) {
    return request("PUT", url, data);
  },
};
