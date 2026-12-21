const { getSocietyById } = require("../constants/deliveryAreas");

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

function distanceKm(lat1, lon1, lat2, lon2) {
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

function isLocationInSociety(societyId, latitude, longitude) {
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

function validateDeliveryAddress({
  deliverySociety,
  addressLine,
  latitude,
  longitude,
}) {
  if (!deliverySociety || !getSocietyById(deliverySociety)) {
    return "Delivery society must be Pak Arab, Shadab, or Vital.";
  }

  if (!addressLine?.trim() || addressLine.trim().length < 5) {
    return "Address line is too short.";
  }

  const hasLat = latitude != null && latitude !== "";
  const hasLng = longitude != null && longitude !== "";

  if (hasLat !== hasLng) {
    return "Add both map coordinates or leave the delivery pin empty.";
  }

  if (hasLat && hasLng) {
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return "Invalid map coordinates.";
    }

    if (!isLocationInSociety(deliverySociety, lat, lng)) {
      return "Map pin is outside the selected society.";
    }
  }

  return null;
}

function buildFormattedAddress({ deliverySociety, addressLine, latitude, longitude }) {
  const society = getSocietyById(deliverySociety);
  const societyLabel = society?.label ?? deliverySociety;
  const hasLat = latitude != null && longitude != null;
  const coords = hasLat
    ? ` (Map: ${Number(latitude).toFixed(5)}, ${Number(longitude).toFixed(5)})`
    : "";

  return `${addressLine.trim()}, ${societyLabel}${coords}`;
}

module.exports = {
  validateDeliveryAddress,
  buildFormattedAddress,
  isLocationInSociety,
};