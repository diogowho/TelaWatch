import { PlaceholderScreen } from "@/components/placeholder-screen";
import { AuthGate } from "@/features/auth";

export function ScheduleScreen() {
  return (
    <AuthGate>
      <PlaceholderScreen titleKey="schedule.title" />
    </AuthGate>
  );
}
