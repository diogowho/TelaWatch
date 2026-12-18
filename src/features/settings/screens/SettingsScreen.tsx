import { PlaceholderScreen } from "@/components/placeholder-screen";
import { AuthGate } from "@/features/auth";

export function SettingsScreen() {
  return (
    <AuthGate>
      <PlaceholderScreen titleKey="settings.title" />
    </AuthGate>
  );
}
