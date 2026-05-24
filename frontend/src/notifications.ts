import * as Notifications from 'expo-notifications';
import { Alert, Linking, Platform } from 'react-native';

// Configure how notifications behave when the app is in the foreground
export function setupNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });

  // Set up interactive category
  Notifications.setNotificationCategoryAsync('reminder', [
    {
      identifier: 'add_expense',
      buttonTitle: '+ Add expense',
      options: {
        opensAppToForeground: true,
      },
    },
  ]).catch((err) => {
    console.error('Failed to set notification category:', err);
  });
}

// Request permission to send notifications
export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    Alert.alert(
      'Notifications Disabled',
      'To receive daily reminders, please enable notifications for Myfin in your device settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Open Settings', 
          onPress: () => {
            if (Platform.OS === 'ios') {
              Linking.openURL('app-settings:');
            } else {
              Linking.openSettings();
            }
          } 
        },
      ]
    );
    return false;
  }

  return true;
}

const SUBTITLE_POOL = [
  "Don't let it slip — log it now.",
  "Your wallet remembers everything. Do you?",
  "Every rupee counts — log it now.",
  "Takes 10 seconds. Do it now.",
  "Keep your records clean — add it now.",
];

// Schedule a daily recurring reminder
export async function scheduleDailyReminder() {
  // Clear any existing reminders first to avoid duplicates
  await cancelAllReminders();

  // Schedule a weekly notification for each day of the week (1 = Sunday, ..., 7 = Saturday)
  // Each weekday has a randomly picked subtitle from the pool
  for (let weekday = 1; weekday <= 7; weekday++) {
    const randomIndex = Math.floor(Math.random() * SUBTITLE_POOL.length);
    const bodyText = SUBTITLE_POOL[randomIndex];

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Add your today's expenses",
        body: bodyText,
        categoryIdentifier: 'reminder',
        data: { url: 'myfin://add' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday,
        hour: 20, // 8:00 PM
        minute: 0,
      },
    });
  }
}

// Cancel all scheduled notifications
export async function cancelAllReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
