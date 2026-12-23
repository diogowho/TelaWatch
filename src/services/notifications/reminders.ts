import * as Notifications from "expo-notifications";

// Show reminder alerts even while the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Deterministic identifier so a reminder can be cancelled by media id
const reminderIdentifier = (mediaId: string) => `reminder:${mediaId}`;

// Fires once at 10:00 local time on the release date
export async function scheduleReminderNotification(
  mediaId: string,
  title: string,
  body: string,
  date: string | null,
): Promise<void> {
  // TV reminders have no air date to fire on
  if (!date) return;
  const fireAt = new Date(`${date}T10:00:00`);
  // A trigger in the past would never fire
  if (fireAt.getTime() <= Date.now()) return;
  const { status } = await Notifications.getPermissionsAsync();
  // The schedule screen already asked, so this is just a guard
  if (status !== "granted") return;
  await Notifications.scheduleNotificationAsync({
    identifier: reminderIdentifier(mediaId),
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: fireAt,
    },
  });
}

export async function cancelReminderNotification(
  mediaId: string,
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(
    reminderIdentifier(mediaId),
  );
}
