import { useCallback } from "react";
import * as Notifications from "expo-notifications";

import { useTranslation } from "@/i18n";
import { useAppPermissions } from "@/hooks/use-app-permissions";
import {
  cancelReminderNotification,
  scheduleReminderNotification,
} from "@/services/notifications";
import type { MediaItem } from "@/types/media";

import { useScheduleStore } from "../store";
import type { ScheduleReminder } from "../types";

/** The reminder for one media id, if a reminder is set */
export function useScheduleReminder(
  mediaId: string,
): ScheduleReminder | undefined {
  return useScheduleStore((state) => state.byId.get(mediaId));
}

/** The schedule actions, stable across renders */
export function useScheduleActions() {
  const { t } = useTranslation();
  const add = useScheduleStore((state) => state.add);
  const remove = useScheduleStore((state) => state.remove);
  const dismissError = useScheduleStore((state) => state.dismissError);
  const setHint = useScheduleStore((state) => state.setHint);
  const setNotificationsEnabled = useAppPermissions(
    (state) => state.setNotificationsEnabled,
  );

  // Setting a reminder also asks for notification permission the first time
  // and schedules a local notification for the release date. The reminder is
  // saved either way (it lives in Firestore), but a denied request shows a
  // hint pointing at the Settings toggle
  const addReminderWithPermission = useCallback(
    async (media: MediaItem, date: string | null) => {
      const current = await Notifications.getPermissionsAsync();
      let granted = current.status === "granted";
      if (!granted) {
        const result = await Notifications.requestPermissionsAsync();
        granted = result.status === "granted";
      }
      setNotificationsEnabled(granted);
      if (!granted) {
        setHint({
          code: "notifications-denied",
          message: "Notification permission denied",
        });
      }
      await add(media, date);
      await scheduleReminderNotification(
        media.id,
        media.title,
        t("notification.reminderBody", { title: media.title }),
        date,
      );
    },
    [add, setHint, setNotificationsEnabled, t],
  );

  const removeReminder = useCallback(
    async (mediaId: string) => {
      await remove(mediaId);
      await cancelReminderNotification(mediaId);
    },
    [remove],
  );

  return {
    add: addReminderWithPermission,
    remove: removeReminder,
    dismissError,
  };
}
