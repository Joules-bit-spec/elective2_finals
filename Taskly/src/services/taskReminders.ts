import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { getReminderDate } from "../utils/taskDates";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestTaskReminderPermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;

  if (Platform.OS === "android") {
    try {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "Task reminders",
        importance: AndroidImportance.DEFAULT,
      });

      androidChannelAvailable = true;
    } catch (error) {
      androidChannelAvailable = false;

      console.warn(
        "Could not create custom notification channel. Using the default channel instead.",
        error
      );
    }
  }

  const currentPermission = await Notifications.getPermissionsAsync();

  if (currentPermission.granted) return true;

  const requestedPermission = await Notifications.requestPermissionsAsync();

  return requestedPermission.granted;
}

export async function scheduleTaskReminder(
  taskId: string,
  title: string,
  dueDate: string
): Promise<string> {
  const reminderDate = getReminderDate(dueDate);
  if (!reminderDate) {
    throw new Error("Enter a valid due date before enabling a reminder.");
  }
  if (reminderDate.getTime() <= Date.now()) {
    throw new Error("The 9:00 AM reminder time for this date has already passed.");
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Task due today",
      body: title,
      data: { taskId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderDate,
      ...(Platform.OS === "android" && androidChannelAvailable
        ? { channelId: CHANNEL_ID }
        : {}),
      },
  });
}

export async function cancelTaskReminder(
  reminderId: string | undefined
): Promise<void> {
  if (!reminderId || Platform.OS === "web") return;
  await Notifications.cancelScheduledNotificationAsync(reminderId);
}

const CHANNEL_ID = "task-reminders";

// Tracks whether Android successfully created our custom channel.
let androidChannelAvailable = false;
