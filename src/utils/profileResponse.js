export function extractProfileFromUpdateResponse(data) {
  if (!data || typeof data !== "object") {
    return null;
  }

  if (data.profile && typeof data.profile === "object") {
    return data.profile;
  }

  if (data.name != null || data.email != null || data.deliverySociety != null) {
    return data;
  }

  return null;
}