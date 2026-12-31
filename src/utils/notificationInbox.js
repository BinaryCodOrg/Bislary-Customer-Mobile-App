import AsyncStorage from "@react-native-async-storage/async-storage";

const VIEWED_AT_KEY = "hydralink_notifications_viewed_at";

export async function loadNotificationsViewedAt() {
  try {
    const raw = await AsyncStorage.getItem(VIEWED_AT_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

export async function saveNotificationsViewedAt(timestamp = Date.now()) {
  try {
    await AsyncStorage.setItem(VIEWED_AT_KEY, String(timestamp));
  } catch {
    // non-fatal
  }
  return timestamp;
}

/**
 * Apply server list without bringing back read indicators the user already cleared.
 */
export function mergeNotificationsFromServer(incoming, previous, viewedAtMs = 0) {
  const prevReadIds = new Set(
    (previous || []).filter((item) => item.read && item.id).map((item) => item.id),
  );

  const merged = (incoming || []).map((item) => {
    const createdMs = item.createdAt ? new Date(item.createdAt).getTime() : 0;
    const seenByViewedAt =
      viewedAtMs > 0 && createdMs > 0 && createdMs <= viewedAtMs;
    const read =
      Boolean(item.read) ||
      (item.id && prevReadIds.has(item.id)) ||
      seenByViewedAt;

    return { ...item, read };
  });

  const seen = new Set();
  return merged.filter((item) => {
    const key =
      item.id ||
      `${item.title}|${item.body}|${item.time}|${item.createdAt || ""}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}