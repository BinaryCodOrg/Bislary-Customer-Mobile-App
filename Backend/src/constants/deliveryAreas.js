/** Keep in sync with src/constants/deliveryAreas.js in the mobile app. */
const DELIVERY_SOCIETIES = [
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

const DELIVERY_SOCIETY_IDS = DELIVERY_SOCIETIES.map((society) => society.id);

function getSocietyById(id) {
  return DELIVERY_SOCIETIES.find((society) => society.id === id) ?? null;
}

module.exports = {
  DELIVERY_SOCIETIES,
  DELIVERY_SOCIETY_IDS,
  getSocietyById,
};