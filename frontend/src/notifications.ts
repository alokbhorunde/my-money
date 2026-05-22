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

// Schedule a daily recurring reminder
export async function scheduleDailyReminder() {
  // Clear any existing reminders first to avoid duplicates
  await cancelAllReminders();

  // Schedule for 8:00 PM every day
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Daily Check-in 📝',
      body: 'Add your today\'s expenses to keep your budget on track!',
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 20, // 8 PM
      minute: 0,
    },
  });
}

// Cancel all scheduled notifications
export async function cancelAllReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
