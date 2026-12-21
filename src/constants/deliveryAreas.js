/**
 * Delivery is limited to these housing societies.
 * Adjust map centers/radius with your shop if needed.
 * 31.428394, 74.347848
 */
export const DELIVERY_SOCIETIES = [
  {
    id: "pak-arab",
    label: "Pak Arab Housing Society",
    center: { latitude: 31.428394, longitude: 74.347848 },
    radiusKm: 1,
  },
  {
    id: "shadab",
    label: "Shadab Garden",
    center: { latitude: 31.428394, longitude: 74.347848 },
    radiusKm: 1,
  },
  {
    id: "vital",
    label: "Vital Homes",
    center: { latitude: 31.428394, longitude: 74.347848 },
    radiusKm: 1,
  },
];

export const DELIVERY_SOCIETY_IDS = DELIVERY_SOCIETIES.map((s) => s.id);

export function getSocietyById(id) {
  return DELIVERY_SOCIETIES.find((s) => s.id === id) ?? null;
}
