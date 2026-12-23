import { Redirect } from "expo-router";

// The app always opens at "/", which lives outside the (tabs) group. Redirecting
// to /home makes the home tab the entry screen while keeping a single copy of it
// inside the tab layout (tab bar included)
// Rendering Home here directly would create a second, tab-less route at "/"
export default function Index() {
  return <Redirect href="/home" />;
}
