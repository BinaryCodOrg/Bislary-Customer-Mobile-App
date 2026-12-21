import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "hydralink-delivery-profile";

export async function saveDeliveryProfileCache(profile) {
  if (!profile?.email) {
    return;
  }

  const payload = {
    email: profile.email,
    name: profile.name,
    address: profile.address,
    deliverySociety: profile.deliverySociety,
    addressLine: profile.addressLine,
    latitude: profile.latitude,
    longitude: profile.longitude,
    deliveryPin: profile.deliveryPin,
    isDeliveryProfileComplete: profile.isDeliveryProfileComplete,
    savedAt: new Date().toISOString(),
  };

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export async function loadDeliveryProfileCache() {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Prefer server fields; fill gaps from local cache for the same email. */
export function mergeDeliveryProfile(serverProfile, cachedProfile) {
  if (!serverProfile) {
    return cachedProfile;
  }

  if (!cachedProfile || cachedProfile.email !== serverProfile.email) {
    return serverProfile;
  }

  const merged = { ...serverProfile };

  if (!merged.deliverySociety && cachedProfile.deliverySociety) {
    merged.deliverySociety = cachedProfile.deliverySociety;
  }
  if (!merged.addressLine && cachedProfile.addressLine) {
    merged.addressLine = cachedProfile.addressLine;
  }
  if (merged.latitude == null && cachedProfile.latitude != null) {
    merged.latitude = cachedProfile.latitude;
  }
  if (merged.longitude == null && cachedProfile.longitude != null) {
    merged.longitude = cachedProfile.longitude;
  }
  if (!merged.deliveryPin && cachedProfile.deliveryPin) {
    merged.deliveryPin = cachedProfile.deliveryPin;
  }
  if (!merged.name && cachedProfile.name) {
    merged.name = cachedProfile.name;
  }
  if (!merged.address && cachedProfile.address) {
    merged.address = cachedProfile.address;
  }
  if (!merged.isDeliveryProfileComplete && cachedProfile.isDeliveryProfileComplete) {
    merged.isDeliveryProfileComplete = true;
  }

  if (cachedProfile.isDeliveryProfileComplete) {
    return applyCompletedDeliveryCache(merged, cachedProfile);
  }

  return merged;
}

/** When the user saved delivery details locally, trust that snapshot over stale API fields. */
function applyCompletedDeliveryCache(merged, cachedProfile) {
  return {
    ...merged,
    isDeliveryProfileComplete: true,
    name: cachedProfile.name || merged.name,
    address: cachedProfile.address || merged.address,
    addressLine: cachedProfile.addressLine || merged.addressLine,
    deliverySociety: cachedProfile.deliverySociety || merged.deliverySociety,
    latitude:
      cachedProfile.latitude != null ? cachedProfile.latitude : merged.latitude,
    longitude:
      cachedProfile.longitude != null ? cachedProfile.longitude : merged.longitude,
    deliveryPin: cachedProfile.deliveryPin || merged.deliveryPin,
  };
}

/** Apply Save & Order result into jotai profile immediately (server may lag on legacy APIs). */
export function composeProfileAfterDeliverySave(
  previousProfile,
  serverProfile,
  {
    email,
    phone,
    name,
    societyId,
    addressLine,
    latitude,
    longitude,
    formattedAddress,
  },
) {
  const trimmedName = typeof name === "string" ? name.trim() : "";

  const savedLat =
    serverProfile?.latitude ??
    serverProfile?.deliveryPin?.latitude ??
    latitude ??
    null;
  const savedLng =
    serverProfile?.longitude ??
    serverProfile?.deliveryPin?.longitude ??
    longitude ??
    null;

  const serverSafe = { ...(serverProfile || {}) };
  delete serverSafe.name;

  return {
    ...(previousProfile || {}),
    ...serverSafe,
    email: serverProfile?.email || email || previousProfile?.email,
    phone: serverProfile?.phone || phone || previousProfile?.phone,
    name: trimmedName || previousProfile?.name || serverProfile?.name || "",
    deliverySociety:
      serverProfile?.deliverySociety || societyId || previousProfile?.deliverySociety,
    addressLine:
      serverProfile?.addressLine ||
      addressLine?.trim() ||
      previousProfile?.addressLine,
    latitude: savedLat,
    longitude: savedLng,
    address: serverProfile?.address || formattedAddress || previousProfile?.address,
    isDeliveryProfileComplete: true,
    deliveryPin:
      savedLat != null && savedLng != null
        ? {
            latitude: savedLat,
            longitude: savedLng,
            setAt: new Date().toISOString(),
          }
        : null,
    referralCode:
      serverProfile?.referralCode ?? previousProfile?.referralCode,
    tier: serverProfile?.tier ?? previousProfile?.tier,
    nextTier: serverProfile?.nextTier ?? previousProfile?.nextTier,
    avatarInitials:
      serverProfile?.avatarInitials ?? previousProfile?.avatarInitials,
  };
}