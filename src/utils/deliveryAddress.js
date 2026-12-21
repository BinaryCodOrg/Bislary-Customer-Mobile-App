import { DELIVERY_SOCIETIES, getSocietyById } from "../constants/deliveryAreas";

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

export function distanceKm(lat1, lon1, lat2, lon2) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function isLocationInSociety(societyId, latitude, longitude) {
  const society = getSocietyById(societyId);
  if (!society || latitude == null || longitude == null) {
    return false;
  }

  return (
    distanceKm(
      society.center.latitude,
      society.center.longitude,
      latitude,
      longitude,
    ) <= society.radiusKm
  );
}

export function buildFormattedAddress({ societyId, addressLine, latitude, longitude }) {
  const society = getSocietyById(societyId);
  const societyLabel = society?.label ?? societyId;
  const coords =
    latitude != null && longitude != null
      ? ` (Map: ${latitude.toFixed(5)}, ${longitude.toFixed(5)})`
      : "";

  return `${addressLine.trim()}, ${societyLabel}${coords}`;
}

export function validateDeliveryAddress({
  societyId,
  addressLine,
  latitude,
  longitude,
}) {
  if (!societyId || !getSocietyById(societyId)) {
    return "Select a delivery society (Pak Arab, Shadab, or Vital).";
  }

  if (!addressLine?.trim() || addressLine.trim().length < 5) {
    return "Enter house / block / street details (at least 5 characters).";
  }

  const hasLat = latitude != null && latitude !== "";
  const hasLng = longitude != null && longitude !== "";

  if (hasLat !== hasLng) {
    return "Set both coordinates on the map or skip the delivery pin.";
  }

  if (hasLat && hasLng) {
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (!isLocationInSociety(societyId, lat, lng)) {
      return "The map pin must be inside the selected society boundary.";
    }
  }

  return null;
}

export function parseDeliveryFromAddress(address) {
  if (!address || typeof address !== "string") {
    return null;
  }

  const mapMatch = address.match(/\(Map:\s*([-0-9.]+),\s*([-0-9.]+)\)/i);
  if (!mapMatch) {
    return null;
  }

  let deliverySociety = null;
  for (const society of DELIVERY_SOCIETIES) {
    if (address.includes(society.label)) {
      deliverySociety = society.id;
      break;
    }
  }

  const linePart = address.split(",")[0]?.trim() ?? "";

  return {
    deliverySociety,
    addressLine: linePart.length >= 5 ? linePart : "",
    latitude: Number(mapMatch[1]),
    longitude: Number(mapMatch[2]),
  };
}

export function getDeliveryCoordinates(profile) {
  if (!profile) {
    return { latitude: null, longitude: null };
  }

  if (profile.deliveryPin?.latitude != null && profile.deliveryPin?.longitude != null) {
    return {
      latitude: profile.deliveryPin.latitude,
      longitude: profile.deliveryPin.longitude,
    };
  }

  if (profile.latitude != null && profile.longitude != null) {
    return {
      latitude: profile.latitude,
      longitude: profile.longitude,
    };
  }

  const parsed = parseDeliveryFromAddress(profile.address);
  if (parsed) {
    return {
      latitude: parsed.latitude,
      longitude: parsed.longitude,
    };
  }

  return { latitude: null, longitude: null };
}

/** True when the user has already saved area + street + delivery pin (server or legacy fields). */
export function isDeliveryProfileComplete(profile) {
  if (!profile?.name?.trim()) {
    return false;
  }

  if (profile.isDeliveryProfileComplete) {
    return true;
  }

  const parsed = parseDeliveryFromAddress(profile.address);
  const societyId = profile.deliverySociety || parsed?.deliverySociety;
  const addressLine = profile.addressLine?.trim() || parsed?.addressLine;
  const { latitude, longitude } = getDeliveryCoordinates(profile);

  return Boolean(
    societyId && addressLine && addressLine.trim().length >= 5,
  );
}