import { useEffect } from "react";

import { useAuth } from "@/features/auth";

import { useScheduleStore } from "../store";

// Keeps the schedule store subscribed to the signed-in user's Firestore
// collection. Mounted once at the root and renders nothing
export function ScheduleSync() {
  const { user } = useAuth();
  const bindUser = useScheduleStore((state) => state.bindUser);
  const uid = user?.uid ?? null;

  useEffect(() => {
    bindUser(uid);
  }, [uid, bindUser]);

  return null;
}
