import { Platform } from "react-native";
import * as Linking from "expo-linking";

export interface MapPoint {
  latitude: number;
  longitude: number;
}

// Opens the phone's default maps app with directions to a place
// Android: geo: opens the default maps app (or a system chooser)
// iOS: the maps.apple.com directions link, which routes to the user's chosen
// default navigation app where the OS supports it (iOS 18.4+), else Apple Maps
export async function openDirections(
  destination: MapPoint & { label: string },
  origin?: MapPoint,
): Promise<void> {
  const { latitude, longitude, label } = destination;
  const url =
    Platform.OS === "android"
      ? `geo:0,0?q=${latitude},${longitude}(${encodeURIComponent(label)})`
      : // Pass our own position as saddr. "CurrentLocation" makes Apple Maps
        // resolve it itself, which fails with "directions not available"
        // when the Maps app has no location
        `https://maps.apple.com/?saddr=${origin ? `${origin.latitude},${origin.longitude}` : "CurrentLocation"}&daddr=${latitude},${longitude}&dirflg=d`;
  try {
    await Linking.openURL(url);
  } catch {
    // No app can handle the URL, oh well!
  }
}
