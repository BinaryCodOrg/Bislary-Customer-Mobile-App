import { Image, Linking, Platform, Pressable, StyleSheet } from "react-native";
import { Card, useTheme } from "react-native-paper";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SectionTitle } from "./SectionTitle";

const SHOP_LOCATION = {
  latitude: 31.425758,
  longitude: 74.342084,
  title: "Main Branch Shop",
  address: "123 Commercial Zone, Sector C",
};

export default function StaticLocationCard() {
  const theme = useTheme();

  // Static Map Image URL using OpenStreetMap static tiles
  const staticMapUrl = `https://static-maps.yandex.ru/1.x/?lang=en-US&ll=${SHOP_LOCATION.longitude},${SHOP_LOCATION.latitude}&z=15&l=map&pt=${SHOP_LOCATION.longitude},${SHOP_LOCATION.latitude},pm2rdm&size=600,300`;

  const openInMaps = () => {
    const { latitude, longitude, title } = SHOP_LOCATION;
    const label = encodeURIComponent(title);

    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${latitude},${longitude}`,
      android: `geo:0,0?q=${latitude},${longitude}(${label})`,
    });

    if (url) Linking.openURL(url);
  };

  return (
    <Animated.View entering={FadeInDown.delay(240).duration(360)}>
      <SectionTitle title="Location" />
      <Card style={styles.card} mode="elevated">
        <Card.Content style={styles.content}>
          <Pressable onPress={openInMaps}>
            <Image
              source={{ uri: staticMapUrl }}
              style={styles.mapImage}
              resizeMode="cover"
            />
          </Pressable>
        </Card.Content>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: 0,
    borderRadius: 16,
    overflow: "hidden",
  },
  mapImage: { height: 200, width: "100%" },
  content: { paddingTop: 0, paddingRight: 0, paddingLeft: 0, paddingBottom: 0 },
});
