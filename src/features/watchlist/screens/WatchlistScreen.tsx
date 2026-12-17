import { PlaceholderScreen } from "@/components/placeholder-screen";
import { AuthGate } from "@/features/auth";

export function WatchlistScreen() {
  return (
    <AuthGate>
      <PlaceholderScreen titleKey="watchlist.title" />
    </AuthGate>
  );
}
