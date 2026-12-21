const appJson = require("./app.json");

module.exports = {
  expo: {
    ...appJson.expo,
    android: {
      ...appJson.expo.android,
      config: {
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "",
        },
      },
      permissions: [
        ...(appJson.expo.android?.permissions || []),
        "ACCESS_COARSE_LOCATION",
        "ACCESS_FINE_LOCATION",
        "CAMERA",
      ],
    },
    ios: {
      ...appJson.expo.ios,
      config: {
        googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "",
      },
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          "HydraLink uses your location to place delivery pins inside your housing society.",
      },
    },
    plugins: [
      ...(appJson.expo.plugins || []),
      [
        "expo-location",
        {
          locationWhenInUsePermission:
            "Allow HydraLink to access your location to set your delivery pin.",
        },
      ],
      [
        "expo-camera",
        {
          cameraPermission:
            "Allow HydraLink to use the camera to scan referral QR codes.",
        },
      ],
    ],
  },
};